import { QUESTIONS, SUBJECTS } from '../data/questions';
import {
  AnswerValue,
  ExamMode,
  ExamResult,
  PredicateLabel,
  Question,
  QuestionGradeStatus,
  QuestionType,
  SubjectId,
  SubjectInfo,
  TopicSummary,
} from '../types/exam';
import { generateDynamicMathExam } from './mathGenerator';

const HISTORY_STORAGE_KEY = 'cerdas5_exam_history_v2';
const SEEN_STORAGE_KEY = 'cerdas5_seen_questions_v2';

const SUBJECT_TYPE_QUOTAS: Record<
  Exclude<SubjectId, 'tryout' | 'matematika'>,
  Record<QuestionType, number>
> = {
  ipas: { multiple_choice: 6, short_answer: 2, matching: 0, essay: 2 },
  bahasa_indonesia: { multiple_choice: 6, short_answer: 2, matching: 0, essay: 2 },
  pancasila: { multiple_choice: 6, short_answer: 2, matching: 0, essay: 2 },
  bahasa_inggris: { multiple_choice: 5, short_answer: 3, matching: 0, essay: 2 },
  pai: { multiple_choice: 6, short_answer: 2, matching: 0, essay: 2 },
  bahasa_arab: { multiple_choice: 6, short_answer: 2, matching: 0, essay: 2 },
};

const TYPE_SECTION_ORDER: QuestionType[] = [
  'multiple_choice',
  'short_answer',
  'matching',
  'essay',
];

export interface BuildExamOptions {
  rng?: () => number;
  excludeIds?: string[];
  recordSeen?: boolean;
  sessionTag?: string;
}

export function getSubjectInfo(subjectId: SubjectId): SubjectInfo {
  const found = SUBJECTS.find((s) => s.id === subjectId);
  if (!found) {
    return SUBJECTS[0];
  }
  return found;
}

export function getSubjectPoolCount(subjectId: SubjectId): number {
  if (subjectId === 'tryout') {
    return QUESTIONS.length;
  }
  return QUESTIONS.filter((q) => q.subjectId === subjectId).length;
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const clampedJ = Math.min(i, Math.max(0, j));
    const tmp = arr[i];
    arr[i] = arr[clampedJ];
    arr[clampedJ] = tmp;
  }
  return arr;
}

/**
 * Shuffles A-D choices on multiple_choice questions while keeping correctIndex synchronized.
 */
export function shuffleQuestionOptions(
  question: Question,
  rng: () => number = Math.random
): Question {
  if (
    question.type !== 'multiple_choice' ||
    !question.options ||
    question.correctIndex === undefined
  ) {
    return question;
  }

  const indexed = question.options.map((text, origIdx) => ({
    text,
    isCorrect: origIdx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed, rng);
  const nextCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: [shuffled[0].text, shuffled[1].text, shuffled[2].text, shuffled[3].text],
    correctIndex: nextCorrectIndex,
  };
}

function loadSeenMap(): Partial<Record<SubjectId, string[]>> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadSeenQuestionIds(subjectId: SubjectId): string[] {
  const map = loadSeenMap();
  const list = map[subjectId];
  return Array.isArray(list) ? list : [];
}

function recordSeenQuestionIds(
  subjectId: SubjectId,
  pickedIds: string[],
  totalPoolSize: number
): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const map = loadSeenMap();
    const prev = Array.isArray(map[subjectId]) ? map[subjectId]! : [];
    const merged = Array.from(new Set([...prev, ...pickedIds]));
    // Once the whole curated pool has been seen, reset history to only the just-served session
    // so the next session avoids immediate repeats from the previous session.
    map[subjectId] = merged.length >= totalPoolSize ? [...pickedIds] : merged;
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearSeenQuestionsStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(SEEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function pickFromBucket(
  candidates: Question[],
  quota: number,
  seenSet: Set<string>,
  excludeSet: Set<string>,
  rng: () => number
): Question[] {
  if (quota <= 0 || candidates.length === 0) return [];

  const freshUnseen = shuffleArray(
    candidates.filter((q) => !seenSet.has(q.id) && !excludeSet.has(q.id)),
    rng
  );
  const seenButNotExcluded = shuffleArray(
    candidates.filter((q) => seenSet.has(q.id) && !excludeSet.has(q.id)),
    rng
  );
  const excludedFallback = shuffleArray(
    candidates.filter((q) => excludeSet.has(q.id)),
    rng
  );

  return [...freshUnseen, ...seenButNotExcluded, ...excludedFallback].slice(0, quota);
}

/**
 * Builds a varied, non-repeating question set for a given subject or balanced 14-question Tryout Campuran.
 * - Matematika uses a parametric dynamic generator (fresh numbers, angles, clock hours, and diagrams each session).
 * - Other subjects draw unseen questions first (tracked per subject in localStorage), keep pedagogical section ordering
 *   (PG -> Isian Singkat -> Menjodohkan -> Uraian), and shuffle A-D option positions.
 */
export function buildExamQuestions(
  subjectId: SubjectId,
  options: BuildExamOptions = {}
): Question[] {
  const rng = options.rng ?? Math.random;
  const excludeSet = new Set(options.excludeIds ?? []);
  const shouldRecordSeen = options.recordSeen !== false;
  const sessionTag =
    options.sessionTag ?? `${Date.now().toString(36)}-${Math.floor(rng() * 10000)}`;

  if (subjectId === 'matematika') {
    const generated = generateDynamicMathExam(rng, sessionTag);
    return generated.map((q) => shuffleQuestionOptions(q, rng));
  }

  if (subjectId !== 'tryout') {
    const pool = QUESTIONS.filter((q) => q.subjectId === subjectId);
    const seenSet = new Set(loadSeenQuestionIds(subjectId));
    const quotas = SUBJECT_TYPE_QUOTAS[subjectId];
    const selected: Question[] = [];

    for (const qType of TYPE_SECTION_ORDER) {
      const bucket = pool.filter((q) => q.type === qType);
      const picked = pickFromBucket(bucket, quotas[qType], seenSet, excludeSet, rng);
      selected.push(...picked);
    }

    if (shouldRecordSeen) {
      recordSeenQuestionIds(
        subjectId,
        selected.map((q) => q.id),
        pool.length
      );
    }

    return selected.map((q) => shuffleQuestionOptions(q, rng));
  }

  // Tryout Campuran: 2 fresh questions per subject across all 7 subjects (14 total)
  const coreSubjects: Array<Exclude<SubjectId, 'tryout'>> = [
    'ipas',
    'matematika',
    'bahasa_indonesia',
    'pancasila',
    'bahasa_inggris',
    'pai',
    'bahasa_arab',
  ];

  const tryoutSeenSet = new Set(loadSeenQuestionIds('tryout'));
  const selected: Question[] = [];
  const curatedPickedIds: string[] = [];

  for (const core of coreSubjects) {
    if (core === 'matematika') {
      const mathDyn = generateDynamicMathExam(rng, sessionTag);
      const pgChoices = shuffleArray(
        mathDyn.filter((q) => q.type === 'multiple_choice'),
        rng
      );
      const shortChoices = shuffleArray(
        mathDyn.filter((q) => q.type === 'short_answer'),
        rng
      );
      if (pgChoices[0]) selected.push(pgChoices[0]);
      if (shortChoices[0]) selected.push(shortChoices[0]);
      continue;
    }

    const pool = QUESTIONS.filter((q) => q.subjectId === core);
    const pgPool = pool.filter((q) => q.type === 'multiple_choice');
    const nonPgPool = pool.filter(
      (q) => q.type === 'matching' || q.type === 'short_answer'
    );

    const pickedPg = pickFromBucket(pgPool, 1, tryoutSeenSet, excludeSet, rng);
    const pickedNonPg = pickFromBucket(nonPgPool, 1, tryoutSeenSet, excludeSet, rng);

    for (const q of [...pickedPg, ...pickedNonPg]) {
      selected.push(q);
      curatedPickedIds.push(q.id);
    }
  }

  if (shouldRecordSeen && curatedPickedIds.length > 0) {
    const totalCuratedNonMath = QUESTIONS.filter((q) => q.subjectId !== 'matematika').length;
    recordSeenQuestionIds('tryout', curatedPickedIds, totalCuratedNonMath);
  }

  return selected.map((q) => shuffleQuestionOptions(q, rng));
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

export function validateStudentName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Nama siswa wajib diisi sebelum memulai ujian.';
  }
  if (trimmed.length < 2) {
    return 'Nama siswa minimal terdiri dari 2 huruf.';
  }
  if (trimmed.length > 50) {
    return 'Nama siswa maksimal 50 karakter.';
  }
  return null;
}

/**
 * Normalizes student text answers for fair grading (lowercase, strip Arabic harakat/diacritics, strip punctuation, normalize spaces).
 */
export function normalizeAnswerText(input: string): string {
  return input
    .normalize('NFKD')
    // Strip Arabic diacritics / harakat & combining marks
    .replace(/[\u064B-\u065F\u0670\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[?!:;"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isAnswerProvided(question: Question, answer: AnswerValue | undefined): boolean {
  if (!answer) return false;
  switch (answer.type) {
    case 'multiple_choice':
      return typeof answer.selectedIndex === 'number' && answer.selectedIndex >= 0;
    case 'short_answer':
    case 'essay':
      return answer.text.trim().length > 0;
    case 'matching': {
      const totalPairs = question.matchingPairs?.length ?? 0;
      if (totalPairs === 0) return false;
      const filled = Object.values(answer.matches).filter((v) => v.trim().length > 0).length;
      return filled === totalPairs;
    }
  }
}

export function gradeQuestion(
  question: Question,
  answer: AnswerValue | undefined
): { status: QuestionGradeStatus; matchedConcepts?: number; totalConcepts?: number } {
  if (!isAnswerProvided(question, answer) || !answer) {
    return { status: 'unanswered' };
  }

  switch (question.type) {
    case 'multiple_choice': {
      if (answer.type !== 'multiple_choice') return { status: 'incorrect' };
      return {
        status: answer.selectedIndex === question.correctIndex ? 'correct' : 'incorrect',
      };
    }

    case 'short_answer': {
      if (answer.type !== 'short_answer') return { status: 'incorrect' };
      const normalized = normalizeAnswerText(answer.text);
      const accepted = (question.acceptedAnswers ?? []).map(normalizeAnswerText);
      // Also strip trailing period for numeric or short phrases
      const stripped = normalized.replace(/\.$/, '');
      const isMatch = accepted.some((acc) => acc === normalized || acc === stripped);
      return { status: isMatch ? 'correct' : 'incorrect' };
    }

    case 'matching': {
      if (answer.type !== 'matching') return { status: 'incorrect' };
      const pairs = question.matchingPairs ?? [];
      const allCorrect =
        pairs.length > 0 &&
        pairs.every((pair, idx) => answer.matches[idx] === pair.answer);
      return { status: allCorrect ? 'correct' : 'incorrect' };
    }

    case 'essay': {
      if (answer.type !== 'essay') return { status: 'incorrect' };
      const normalized = normalizeAnswerText(answer.text);
      const groups = question.keywordGroups ?? [];
      if (groups.length === 0) {
        return { status: normalized.length >= 8 ? 'correct' : 'incorrect' };
      }
      let matchedConcepts = 0;
      for (const synonyms of groups) {
        const hit = synonyms.some((kw) => normalized.includes(normalizeAnswerText(kw)));
        if (hit) matchedConcepts += 1;
      }
      const required = question.minKeywordsToPass ?? Math.ceil(groups.length * 0.6);
      return {
        status: matchedConcepts >= required ? 'correct' : 'incorrect',
        matchedConcepts,
        totalConcepts: groups.length,
      };
    }
  }
}

export function getQuestionTypeLabel(type: Question['type']): string {
  switch (type) {
    case 'multiple_choice':
      return 'Pilihan Ganda';
    case 'short_answer':
      return 'Isian Singkat';
    case 'matching':
      return 'Menjodohkan';
    case 'essay':
      return 'Uraian';
  }
}

export function getPredicate(score: number): {
  predicate: PredicateLabel;
  feedbackMessage: string;
} {
  if (score >= 85) {
    return {
      predicate: 'Sangat Baik',
      feedbackMessage:
        'Hebat sekali! Pemahaman materimu sesuai kisi-kisi ASAS Ganjil Kelas 5 sudah sangat matang. Pertahankan!',
    };
  }
  if (score >= 70) {
    return {
      predicate: 'Baik',
      feedbackMessage:
        'Bagus! Kamu sudah menguasai sebagian besar materi kisi-kisi. Tinjau lagi beberapa soal yang masih keliru.',
    };
  }
  if (score >= 55) {
    return {
      predicate: 'Cukup',
      feedbackMessage:
        'Usaha yang baik! Baca kembali pembahasan setiap soal di bawah agar persiapan asesmen semakin mantap.',
    };
  }
  return {
    predicate: 'Perlu Bimbingan',
    feedbackMessage:
      'Jangan berkecil hati! Pelajari pembahasan dan kunci uraian secara bertahap lalu ulangi menggunakan Mode Latihan.',
  };
}

export function evaluateExam(params: {
  questions: Question[];
  answers: Record<string, AnswerValue>;
  studentName: string;
  subjectId: SubjectId;
  mode: ExamMode;
  timeSpentSeconds: number;
  durationSeconds: number;
  completedAt?: string;
  resultId?: string;
}): ExamResult {
  const {
    questions,
    answers,
    studentName,
    subjectId,
    mode,
    timeSpentSeconds,
    durationSeconds,
  } = params;

  const subjectInfo = getSubjectInfo(subjectId);
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const topicMap = new Map<
    string,
    { topic: string; subjectLabel: string; correct: number; total: number }
  >();

  for (const question of questions) {
    const topicKey = `${question.subjectLabel}::${question.topic}`;
    const existing = topicMap.get(topicKey) ?? {
      topic: question.topic,
      subjectLabel: question.subjectLabel,
      correct: 0,
      total: 0,
    };
    existing.total += 1;

    const graded = gradeQuestion(question, answers[question.id]);
    if (graded.status === 'unanswered') {
      unansweredCount += 1;
    } else if (graded.status === 'correct') {
      correctCount += 1;
      existing.correct += 1;
    } else {
      incorrectCount += 1;
    }
    topicMap.set(topicKey, existing);
  }

  const totalQuestions = questions.length;
  const score =
    totalQuestions === 0
      ? 0
      : Math.round((correctCount / totalQuestions) * 100);
  const { predicate, feedbackMessage } = getPredicate(score);

  const topicBreakdown: TopicSummary[] = Array.from(topicMap.values()).map(
    (entry) => ({
      ...entry,
      percentage:
        entry.total === 0 ? 0 : Math.round((entry.correct / entry.total) * 100),
    })
  );

  return {
    id: params.resultId ?? `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    studentName: studentName.trim(),
    subjectId,
    subjectName: subjectInfo.name,
    mode,
    completedAt: params.completedAt ?? new Date().toISOString(),
    score,
    predicate,
    feedbackMessage,
    correctCount,
    incorrectCount,
    unansweredCount,
    totalQuestions,
    timeSpentSeconds: Math.max(0, Math.round(timeSpentSeconds)),
    durationSeconds,
    answers: { ...answers },
    questionIds: questions.map((q) => q.id),
    questionsSnapshot: questions.map((q) => ({ ...q })),
    topicBreakdown,
  };
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationIndo(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return `${secs} detik`;
  }
  if (secs === 0) {
    return `${mins} menit`;
  }
  return `${mins} menit ${secs} detik`;
}

export function formatDateIndo(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function computeHistoryStats(history: ExamResult[]): {
  totalExams: number;
  averageScore: number;
  highestScore: number;
  bestScoreBySubject: Partial<Record<SubjectId, number>>;
} {
  if (history.length === 0) {
    return {
      totalExams: 0,
      averageScore: 0,
      highestScore: 0,
      bestScoreBySubject: {},
    };
  }

  let sum = 0;
  let highest = 0;
  const bestScoreBySubject: Partial<Record<SubjectId, number>> = {};

  for (const item of history) {
    sum += item.score;
    if (item.score > highest) {
      highest = item.score;
    }
    const prevBest = bestScoreBySubject[item.subjectId];
    if (prevBest === undefined || item.score > prevBest) {
      bestScoreBySubject[item.subjectId] = item.score;
    }
  }

  return {
    totalExams: history.length,
    averageScore: Math.round(sum / history.length),
    highestScore: highest,
    bestScoreBySubject,
  };
}

export function loadHistory(): ExamResult[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: ExamResult[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function addHistoryEntry(entry: ExamResult): ExamResult[] {
  const current = loadHistory();
  const updated = [entry, ...current].slice(0, 50);
  saveHistory(updated);
  return updated;
}

export function clearHistoryStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
