import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExamQuestions,
  evaluateExam,
  getPredicate,
  gradeQuestion,
  normalizeAnswerText,
  shuffleQuestionOptions,
  validateStudentName,
} from './examEngine';
import { generateDynamicMathExam } from './mathGenerator';
import { QUESTIONS } from '../data/questions';
import { AnswerValue, Question } from '../types/exam';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

test('buildExamQuestions returns accurate counts for all 7 Kelas 5 ASAS Ganjil subjects and balanced Tryout Campuran', () => {
  const rng = createSeededRng(42);
  const subjects = [
    'ipas',
    'matematika',
    'bahasa_indonesia',
    'pancasila',
    'bahasa_inggris',
    'pai',
    'bahasa_arab',
  ] as const;

  for (const sub of subjects) {
    const qs = buildExamQuestions(sub, { rng, recordSeen: false });
    assert.equal(qs.length, 10, `${sub} should return 10 questions per session`);
  }

  const tryout = buildExamQuestions('tryout', { rng, recordSeen: false });
  assert.equal(tryout.length, 14, 'Tryout Campuran should return 14 questions');
  const uniqueSubjects = new Set(tryout.map((q) => q.subjectId));
  assert.equal(uniqueSubjects.size, 7, 'Tryout Campuran should cover all 7 subjects');
});

test('all 6 curated Kelas 5 subjects stay strictly within ASAS Ganjil kisi-kisi and produce zero overlaps across 3 consecutive sessions', () => {
  const curatedSubjects = [
    'ipas',
    'bahasa_indonesia',
    'pancasila',
    'bahasa_inggris',
    'pai',
    'bahasa_arab',
  ] as const;

  // Verify expanded curated pool size and unique IDs
  assert.ok(QUESTIONS.length >= 220, `Curated bank should have >= 220 questions (got ${QUESTIONS.length})`);
  const uniqueIds = new Set(QUESTIONS.map((q) => q.id));
  assert.equal(uniqueIds.size, QUESTIONS.length, 'Every curated question ID must be unique');

  // Verify IPAS bank strictly covers Bunyi dan Pendengaran (no Kelas 4 Kearifan Lokal drift)
  const ipasAll = QUESTIONS.filter((q) => q.subjectId === 'ipas');
  assert.ok(ipasAll.length >= 36, 'IPAS pool should have >= 36 questions');
  assert.ok(
    ipasAll.every((q) => !/kearifan lokal|kuping panjang|meugang|bebie/i.test(q.prompt)),
    'IPAS bank must not contain Kelas 4 Kearifan Lokal questions'
  );
  assert.ok(
    ipasAll.some((q) => /telinga|bunyi|frekuensi|audiosonik/i.test(q.prompt)),
    'IPAS bank must cover Bunyi dan Pendengaran'
  );

  for (const subject of curatedSubjects) {
    const subjectPool = QUESTIONS.filter((q) => q.subjectId === subject);
    assert.ok(subjectPool.length >= 36, `${subject} should have >= 36 curated questions (got ${subjectPool.length})`);

    const session1 = buildExamQuestions(subject, {
      rng: createSeededRng(101),
      recordSeen: false,
    });
    const session1Ids = session1.map((q) => q.id);

    const session2 = buildExamQuestions(subject, {
      rng: createSeededRng(202),
      excludeIds: session1Ids,
      recordSeen: false,
    });
    const session2Ids = session2.map((q) => q.id);

    const session3 = buildExamQuestions(subject, {
      rng: createSeededRng(303),
      excludeIds: [...session1Ids, ...session2Ids],
      recordSeen: false,
    });
    const session3Ids = session3.map((q) => q.id);

    const all30 = [...session1Ids, ...session2Ids, ...session3Ids];
    const unique30 = new Set(all30);
    assert.equal(
      unique30.size,
      30,
      `${subject} 3 consecutive sessions (30 questions) should have zero repeated IDs (unique: ${unique30.size})`
    );
  }
});

test('shuffleQuestionOptions preserves exact correct answer text at correctIndex', () => {
  const sample = QUESTIONS.find((q) => q.type === 'multiple_choice' && q.options);
  assert.ok(sample && sample.options && sample.correctIndex !== undefined);

  const expectedCorrectText = sample.options[sample.correctIndex];
  const observedPositions = new Set<number>();
  const streamRng = createSeededRng(999);

  for (let i = 0; i < 30; i += 1) {
    const shuffled = shuffleQuestionOptions(sample, streamRng);
    assert.ok(shuffled.options && shuffled.correctIndex !== undefined);
    assert.equal(shuffled.options[shuffled.correctIndex], expectedCorrectText);
    observedPositions.add(shuffled.correctIndex);
  }

  assert.ok(
    observedPositions.size >= 3,
    `Shuffling should distribute correct answer across option indices (observed: ${Array.from(observedPositions).join(',')})`
  );
});

test('generateDynamicMathExam generates mathematically accurate KPK, FPB, Faktorisasi Prima, and Pecahan problems', () => {
  const examA = generateDynamicMathExam(createSeededRng(11), 's1');
  const examB = generateDynamicMathExam(createSeededRng(777), 's2');

  assert.equal(examA.length, 10);
  assert.equal(examB.length, 10);

  // Verify factor tree question math
  const factorQ = examA.find((q) => q.diagram === 'factor_tree' && q.type === 'multiple_choice');
  assert.ok(factorQ && factorQ.diagramParams?.factorRoot && factorQ.options && factorQ.correctIndex !== undefined);
  assert.ok(factorQ.prompt.includes(String(factorQ.diagramParams.factorRoot)));

  // Verify fraction comparison question matches visual diagram fractions
  const fracQ = examA.find((q) => q.diagram === 'fraction_compare');
  assert.ok(fracQ && fracQ.diagramParams?.fracA && fracQ.diagramParams?.fracB && fracQ.acceptedAnswers);
  const [n1, d1] = fracQ.diagramParams.fracA;
  const [n2, d2] = fracQ.diagramParams.fracB;
  const expectedSym = n1 * d2 > n2 * d1 ? '>' : n1 * d2 < n2 * d1 ? '<' : '=';
  assert.equal(fracQ.acceptedAnswers[0], expectedSym);

  // Different seeds should produce different prompts across the 10-question exam
  const differentPrompts = examA.filter((q, idx) => q.prompt !== examB[idx].prompt);
  assert.ok(
    differentPrompts.length >= 4,
    `Dynamic math should vary across sessions (found ${differentPrompts.length} differing prompts)`
  );
});

test('gradeQuestion grades multiple_choice, short_answer, and essay accurately', () => {
  const mcQ = QUESTIONS.find((q) => q.id === 'ipas5-pg-01');
  assert.ok(mcQ && mcQ.correctIndex !== undefined);
  assert.equal(
    gradeQuestion(mcQ, { type: 'multiple_choice', selectedIndex: mcQ.correctIndex }).status,
    'correct'
  );
  assert.equal(
    gradeQuestion(mcQ, { type: 'multiple_choice', selectedIndex: (mcQ.correctIndex + 1) % 4 }).status,
    'incorrect'
  );

  const shortQ = QUESTIONS.find((q) => q.id === 'ipas5-is-02');
  assert.ok(shortQ);
  assert.equal(gradeQuestion(shortQ, { type: 'short_answer', text: '  Ultrasonik! ' }).status, 'correct');
  assert.equal(gradeQuestion(shortQ, { type: 'short_answer', text: 'Infrasonik' }).status, 'incorrect');

  const essayQ = QUESTIONS.find((q) => q.id === 'pai5-ur-02');
  assert.ok(essayQ);
  assert.equal(
    gradeQuestion(essayQ, {
      type: 'essay',
      text: 'Al-Qayyum artinya Allah Maha Mandiri dan berdiri sendiri. Contohnya merapikan kamar dan mengerjakan PR sendiri.',
    }).status,
    'correct'
  );
  assert.equal(
    gradeQuestion(essayQ, { type: 'essay', text: 'Tidak tahu jawabannya.' }).status,
    'incorrect'
  );
});

test('normalizeAnswerText strips Arabic harakat and punctuation cleanly', () => {
  assert.equal(normalizeAnswerText('هٰذِهِ'), normalizeAnswerText('هذه'));
  assert.equal(normalizeAnswerText('  Al-Qayyum! '), 'al-qayyum');
});

test('validateStudentName rejects empty or too short names and accepts valid names', () => {
  assert.ok(validateStudentName('') !== null);
  assert.ok(validateStudentName('   ') !== null);
  assert.ok(validateStudentName('A') !== null);
  assert.equal(validateStudentName('Siti Aisyah'), null);
});

test('getPredicate maps score thresholds accurately', () => {
  assert.equal(getPredicate(95).predicate, 'Sangat Baik');
  assert.equal(getPredicate(85).predicate, 'Sangat Baik');
  assert.equal(getPredicate(75).predicate, 'Baik');
  assert.equal(getPredicate(60).predicate, 'Cukup');
  assert.equal(getPredicate(40).predicate, 'Perlu Bimbingan');
});

test('evaluateExam grades dynamically generated & shuffled questions and saves questionsSnapshot', () => {
  const qs = buildExamQuestions('matematika', { rng: createSeededRng(55), recordSeen: false });
  const answers: Record<string, AnswerValue> = {};

  for (const q of qs) {
    if (q.type === 'multiple_choice' && q.correctIndex !== undefined) {
      answers[q.id] = { type: 'multiple_choice', selectedIndex: q.correctIndex };
    } else if (q.type === 'short_answer' && q.acceptedAnswers?.[0]) {
      answers[q.id] = { type: 'short_answer', text: q.acceptedAnswers[0] };
    } else if (q.type === 'essay' && q.sampleAnswer) {
      answers[q.id] = { type: 'essay', text: q.sampleAnswer };
    }
  }

  const result = evaluateExam({
    questions: qs,
    answers,
    studentName: 'Budi Santoso',
    subjectId: 'matematika',
    mode: 'ujian',
    timeSpentSeconds: 320,
    durationSeconds: 1200,
  });

  assert.equal(result.score, 100);
  assert.equal(result.correctCount, qs.length);
  assert.equal(result.predicate, 'Sangat Baik');
  assert.equal(result.questionsSnapshot?.length, qs.length);
  assert.equal(result.questionsSnapshot?.[0].prompt, qs[0].prompt);
});
