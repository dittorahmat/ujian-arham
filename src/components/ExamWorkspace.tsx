import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Grid2x2,
  LogOut,
  PenTool,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerValue, ExamMode, Question, SubjectInfo } from '../types/exam';
import {
  formatTimer,
  getQuestionTypeLabel,
  gradeQuestion,
  isAnswerProvided,
} from '../utils/examEngine';
import { QuestionDiagram } from './QuestionDiagram';
import { ScratchpadCanvas } from './ScratchpadCanvas';

interface ExamWorkspaceProps {
  studentName: string;
  subjectInfo: SubjectInfo;
  mode: ExamMode;
  questions: Question[];
  onFinish: (answers: Record<string, AnswerValue>, timeSpentSeconds: number) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ExamWorkspace({
  studentName,
  subjectInfo,
  mode,
  questions,
  onFinish,
  onExit,
}: ExamWorkspaceProps) {
  const durationSeconds = subjectInfo.durationMinutes * 60;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sideTab, setSideTab] = useState<'navigator' | 'scratchpad'>('navigator');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [showMobileSheet, setShowMobileSheet] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;
  const hasAutoSubmittedRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentQuestion.id];
  const isCurrentAnswered = isAnswerProvided(currentQuestion, currentAnswer);
  const isCurrentFlagged = Boolean(flaggedIds[currentQuestion.id]);
  const isCurrentChecked = mode === 'latihan' && Boolean(checkedIds[currentQuestion.id]);

  const currentGrade = useMemo(() => {
    if (!isCurrentChecked) return null;
    return gradeQuestion(currentQuestion, currentAnswer);
  }, [isCurrentChecked, currentQuestion, currentAnswer]);

  // Deterministically ordered right-hand choices for matching questions (alphabetical so not in 1-to-1 order)
  const matchingRightOptions = useMemo(() => {
    if (currentQuestion.type !== 'matching' || !currentQuestion.matchingPairs) {
      return [];
    }
    return [...currentQuestion.matchingPairs]
      .map((p) => p.answer)
      .sort((a, b) => a.localeCompare(b));
  }, [currentQuestion]);

  const remainingSeconds = Math.max(0, durationSeconds - elapsedSeconds);
  const isTimeLow = mode === 'ujian' && remainingSeconds <= 120;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (mode === 'ujian' && next >= durationSeconds && !hasAutoSubmittedRef.current) {
          hasAutoSubmittedRef.current = true;
          window.setTimeout(() => {
            onFinish(answersRef.current, durationSeconds);
          }, 0);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [mode, durationSeconds, onFinish]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      if (currentQuestion.type !== 'multiple_choice') return;
      if (mode === 'latihan' && checkedIds[currentQuestion.id]) return;
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          type: 'multiple_choice',
          selectedIndex: optionIndex,
        },
      }));
    },
    [currentQuestion.id, currentQuestion.type, mode, checkedIds]
  );

  const updateTextAnswer = (kind: 'short_answer' | 'essay', text: string) => {
    if (mode === 'latihan' && checkedIds[currentQuestion.id]) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        type: kind,
        text,
      },
    }));
  };

  const updateMatchingAnswer = (pairIndex: number, chosenRight: string) => {
    if (mode === 'latihan' && checkedIds[currentQuestion.id]) return;
    setAnswers((prev) => {
      const existing = prev[currentQuestion.id];
      const currentMatches =
        existing && existing.type === 'matching' ? { ...existing.matches } : {};
      currentMatches[pairIndex] = chosenRight;
      return {
        ...prev,
        [currentQuestion.id]: {
          type: 'matching',
          matches: currentMatches,
        },
      };
    });
  };

  const toggleFlag = useCallback(() => {
    setFlaggedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  }, [currentQuestion.id]);

  const handleCheckPracticeAnswer = () => {
    if (!isCurrentAnswered) return;
    setCheckedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  // Keyboard shortcuts (ignored while typing in input/textarea/select)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal || showExitModal || showMobileSheet) {
        if (e.key === 'Escape') {
          setShowSubmitModal(false);
          setShowExitModal(false);
          setShowMobileSheet(false);
        }
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const lower = e.key.toLowerCase();
      if (currentQuestion.type === 'multiple_choice') {
        if (lower === 'a' || e.key === '1') selectOption(0);
        else if (lower === 'b' || e.key === '2') selectOption(1);
        else if (lower === 'c' || e.key === '3') selectOption(2);
        else if (lower === 'd' || e.key === '4') selectOption(3);
      }

      if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentQuestion.type, questions.length, selectOption, showSubmitModal, showExitModal, showMobileSheet]);

  const summaryCounts = useMemo(() => {
    let answered = 0;
    let flagged = 0;
    for (const q of questions) {
      if (isAnswerProvided(q, answers[q.id])) answered += 1;
      if (flaggedIds[q.id]) flagged += 1;
    }
    return {
      answered,
      flagged,
      unanswered: questions.length - answered,
    };
  }, [questions, answers, flaggedIds]);

  const firstUnansweredIndex = useMemo(() => {
    return questions.findIndex((q) => !isAnswerProvided(q, answers[q.id]));
  }, [questions, answers]);

  const promptSizeClass =
    fontScale === 'xlarge'
      ? 'text-xl leading-relaxed'
      : fontScale === 'large'
        ? 'text-lg leading-relaxed'
        : 'text-base leading-relaxed';

  const optionSizeClass =
    fontScale === 'xlarge'
      ? 'text-lg'
      : fontScale === 'large'
        ? 'text-base'
        : 'text-sm sm:text-base';

  const handleConfirmFinish = () => {
    setShowSubmitModal(false);
    onFinish(answers, elapsedRef.current);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Focused Exam Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              aria-label="Keluar dari ruang ujian"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:h-9 sm:w-9"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                <span className="sm:hidden">{subjectInfo.shortName}</span>
                <span className="hidden sm:inline">{subjectInfo.name}</span>
              </p>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                {studentName} · {mode === 'ujian' ? 'Ujian' : 'Latihan'}
              </p>
            </div>
          </div>

          <div
            aria-live="polite"
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 sm:gap-2 sm:px-3 sm:text-sm ${
              isTimeLow
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>
              {mode === 'ujian' ? formatTimer(remainingSeconds) : formatTimer(elapsedSeconds)}
            </span>
            {isTimeLow && (
              <span className="hidden font-sans text-xs font-semibold sm:inline">
                · Hampir Habis
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="sm:hidden">Selesai</span>
            <span className="hidden sm:inline">Selesai Ujian</span>
          </button>
        </div>

        <div className="h-1 w-full bg-slate-100" aria-hidden="true">
          <div
            className="h-full bg-sky-600 transition-all duration-200"
            style={{ width: `${(summaryCounts.answered / questions.length) * 100}%` }}
          />
        </div>
      </header>

      {/* Main Two-Zone Workspace */}
      <main className="mx-auto max-w-6xl px-3.5 pb-24 pt-4 sm:px-6 sm:py-5 lg:px-8 lg:pb-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Zone: Active Question Card */}
          <section
            aria-labelledby="question-heading"
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-8"
          >
            {/* Question Metadata + Font Size Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-900 tabular-nums">
                  Soal {currentIndex + 1} dari {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-sky-700">
                  {getQuestionTypeLabel(currentQuestion.type)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.topic}</span>
              </div>

              <div
                role="group"
                aria-label="Ukuran huruf soal"
                className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5"
              >
                {(['normal', 'large', 'xlarge'] as const).map((size, idx) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontScale(size)}
                    aria-label={
                      size === 'normal'
                        ? 'Ukuran huruf standar'
                        : size === 'large'
                          ? 'Ukuran huruf besar'
                          : 'Ukuran huruf sangat besar'
                    }
                    aria-pressed={fontScale === size}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      fontScale === size
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {idx === 0 ? 'A-' : idx === 1 ? 'A' : 'A+'}
                  </button>
                ))}
              </div>
            </div>

            {currentQuestion.passage && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">Bacalah syair/teks berikut dengan cermat:</p>
                <p className={`mt-2 whitespace-pre-line font-normal text-slate-800 ${promptSizeClass}`}>
                  {currentQuestion.passage}
                </p>
              </div>
            )}

            {currentQuestion.diagram && (
              <QuestionDiagram
                type={currentQuestion.diagram}
                params={currentQuestion.diagramParams}
              />
            )}

            <h1
              id="question-heading"
              className={`mt-4 whitespace-pre-line font-sans font-semibold text-slate-900 ${promptSizeClass}`}
            >
              {currentQuestion.prompt}
            </h1>

            {/* 1. MULTIPLE CHOICE */}
            {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
              <div
                role="radiogroup"
                aria-labelledby="question-heading"
                className="mt-4 space-y-2.5"
              >
                {currentQuestion.options.map((optionText, optIdx) => {
                  const selectedIdx =
                    currentAnswer?.type === 'multiple_choice'
                      ? currentAnswer.selectedIndex
                      : undefined;
                  const isSelected = selectedIdx === optIdx;
                  const isCorrectOption = optIdx === currentQuestion.correctIndex;

                  let containerStyle =
                    'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-slate-50/70';
                  let badgeStyle = 'border-slate-300 bg-slate-50 text-slate-700';

                  if (isCurrentChecked) {
                    if (isCorrectOption) {
                      containerStyle = 'border-emerald-500 bg-emerald-50/70 text-slate-900';
                      badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
                    } else if (isSelected && !isCorrectOption) {
                      containerStyle = 'border-rose-400 bg-rose-50/70 text-slate-900';
                      badgeStyle = 'border-rose-600 bg-rose-600 text-white';
                    } else {
                      containerStyle = 'border-slate-200 bg-white text-slate-500 opacity-80';
                    }
                  } else if (isSelected) {
                    containerStyle = 'border-sky-600 bg-sky-50/70 text-slate-900 ring-1 ring-sky-600';
                    badgeStyle = 'border-sky-600 bg-sky-600 text-white';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectOption(optIdx)}
                      className={`flex min-h-[54px] w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 sm:gap-3.5 sm:px-4 ${containerStyle}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-semibold ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className={`flex-1 font-medium ${optionSizeClass}`}>
                        {optionText}
                      </span>
                      {isCurrentChecked && isCorrectOption && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Benar
                        </span>
                      )}
                      {isCurrentChecked && isSelected && !isCorrectOption && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0">
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          Kurang Tepat
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. SHORT ANSWER (ISIAN SINGKAT) */}
            {currentQuestion.type === 'short_answer' && (
              <div className="mt-5">
                <label
                  htmlFor={`short-answer-${currentQuestion.id}`}
                  className="block text-sm font-semibold text-slate-700"
                >
                  Jawaban Isian Singkat
                </label>
                <input
                  id={`short-answer-${currentQuestion.id}`}
                  type="text"
                  value={currentAnswer?.type === 'short_answer' ? currentAnswer.text : ''}
                  onChange={(e) => updateTextAnswer('short_answer', e.target.value)}
                  disabled={isCurrentChecked}
                  placeholder={currentQuestion.inputPlaceholder ?? 'Ketik jawaban singkatmu di sini...'}
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50 disabled:text-slate-600"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Penulisan huruf besar atau kecil tidak memengaruhi penilaian.
                </p>
              </div>
            )}

            {/* 3. MATCHING (MENJODOHKAN) */}
            {currentQuestion.type === 'matching' && currentQuestion.matchingPairs && (
              <div className="mt-5 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Pilih pasangan deskripsi yang tepat untuk setiap item di bawah ini:
                </p>
                {currentQuestion.matchingPairs.map((pair, pairIdx) => {
                  const chosen =
                    currentAnswer?.type === 'matching'
                      ? currentAnswer.matches[pairIdx] ?? ''
                      : '';
                  const isPairRight = isCurrentChecked && chosen === pair.answer;
                  const isPairWrong = isCurrentChecked && chosen !== pair.answer;

                  return (
                    <div
                      key={pair.prompt}
                      className={`flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                        isPairRight
                          ? 'border-emerald-400 bg-emerald-50/60'
                          : isPairWrong
                            ? 'border-rose-300 bg-rose-50/60'
                            : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <label
                        htmlFor={`match-${currentQuestion.id}-${pairIdx}`}
                        className="font-semibold text-slate-900 sm:w-2/5"
                      >
                        {pairIdx + 1}. {pair.prompt}
                      </label>
                      <select
                        id={`match-${currentQuestion.id}-${pairIdx}`}
                        value={chosen}
                        disabled={isCurrentChecked}
                        onChange={(e) => updateMatchingAnswer(pairIdx, e.target.value)}
                        className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-medium text-slate-800 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:bg-slate-100 sm:w-3/5 sm:text-sm"
                      >
                        <option value="">-- Pilih deskripsi yang cocok --</option>
                        {matchingRightOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. ESSAY (URAIAN) */}
            {currentQuestion.type === 'essay' && (
              <div className="mt-5">
                <label
                  htmlFor={`essay-${currentQuestion.id}`}
                  className="block text-sm font-semibold text-slate-700"
                >
                  Jawaban Uraian
                </label>
                <textarea
                  id={`essay-${currentQuestion.id}`}
                  rows={4}
                  value={currentAnswer?.type === 'essay' ? currentAnswer.text : ''}
                  onChange={(e) => updateTextAnswer('essay', e.target.value)}
                  disabled={isCurrentChecked}
                  placeholder="Tuliskan jawaban uraianmu secara jelas dan lengkap di sini..."
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50 disabled:text-slate-600"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Tulis poin-poin penting dengan bahasamu sendiri. Setelah selesai, sistem akan memeriksa kata kunci inti dan menampilkan contoh jawaban lengkap.
                </p>
              </div>
            )}

            {/* Practice Mode Immediate Check & Explanation */}
            {mode === 'latihan' && (
              <div className="mt-5">
                {!isCurrentChecked ? (
                  <button
                    type="button"
                    onClick={handleCheckPracticeAnswer}
                    disabled={!isCurrentAnswered}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Periksa Jawaban &amp; Lihat Pembahasan
                  </button>
                ) : (
                  <div
                    role="status"
                    className={`rounded-xl border p-4 sm:p-5 ${
                      currentGrade?.status === 'correct'
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-amber-200 bg-amber-50/60'
                    }`}
                  >
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      {currentGrade?.status === 'correct' ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                          Jawabanmu Benar!
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
                          {currentQuestion.type === 'multiple_choice' && currentQuestion.correctIndex !== undefined
                            ? `Jawaban yang tepat adalah ${OPTION_LETTERS[currentQuestion.correctIndex]}`
                            : currentQuestion.type === 'short_answer' && currentQuestion.acceptedAnswers
                              ? `Kunci jawaban: ${currentQuestion.acceptedAnswers[0]}`
                              : currentQuestion.type === 'essay'
                                ? 'Jawaban uraian masih perlu dilengkapi dengan konsep kunci'
                                : 'Masih ada pasangan yang belum tepat'}
                        </>
                      )}
                    </p>

                    {currentQuestion.type === 'essay' && currentQuestion.sampleAnswer && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-800">
                        <span className="font-semibold text-slate-900">Contoh Jawaban Lengkap: </span>
                        {currentQuestion.sampleAnswer}
                      </p>
                    )}

                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">Pembahasan: </span>
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Quick Utilities (Flag + Scratchpad) */}
            <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4 lg:hidden">
              <button
                type="button"
                onClick={toggleFlag}
                aria-pressed={isCurrentFlagged}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isCurrentFlagged
                    ? 'border-amber-400 bg-amber-50 text-amber-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isCurrentFlagged ? 'Ragu-ragu' : 'Tandai Ragu'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSideTab('scratchpad');
                  setShowMobileSheet(true);
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <PenTool className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                Kertas Coretan
              </button>
            </div>

            {/* Desktop Bottom Question Controls */}
            <div className="mt-6 hidden flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 lg:flex">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={toggleFlag}
                aria-pressed={isCurrentFlagged}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isCurrentFlagged
                    ? 'border-amber-400 bg-amber-50 text-amber-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Flag className="h-4 w-4" aria-hidden="true" />
                {isCurrentFlagged ? 'Ditandai Ragu-ragu' : 'Tandai Ragu-ragu'}
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  Selanjutnya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  Kumpulkan Ujian
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* Right Zone (Desktop): Question Navigator & Scratchpad Deck */}
          <aside className="hidden rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 lg:sticky lg:top-24 lg:block">
            <div
              role="tablist"
              aria-label="Alat bantu ujian"
              className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sideTab === 'navigator'}
                onClick={() => setSideTab('navigator')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  sideTab === 'navigator'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
                Nomor Soal
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sideTab === 'scratchpad'}
                onClick={() => setSideTab('scratchpad')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  sideTab === 'scratchpad'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                Kertas Coretan
              </button>
            </div>

            {sideTab === 'navigator' ? (
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Progres Pengerjaan</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {summaryCounts.answered}/{questions.length} terjawab
                  </span>
                </div>

                <div
                  className="mt-3 grid grid-cols-5 gap-2"
                  role="navigation"
                  aria-label="Daftar nomor soal"
                >
                  {questions.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const isAnswered = isAnswerProvided(q, answers[q.id]);
                    const isFlagged = Boolean(flaggedIds[q.id]);

                    let btnClass =
                      'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
                    let statusText = 'belum dijawab';

                    if (isFlagged) {
                      btnClass =
                        'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100';
                      statusText = isAnswered ? 'dijawab dan ragu-ragu' : 'ragu-ragu';
                    } else if (isAnswered) {
                      btnClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 hover:bg-emerald-100';
                      statusText = 'sudah dijawab';
                    }

                    if (isCurrent) {
                      btnClass += ' ring-2 ring-sky-600 ring-offset-1 border-sky-600 font-bold';
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={`Soal nomor ${idx + 1} (${getQuestionTypeLabel(q.type)}), ${statusText}${isCurrent ? ', sedang dibuka' : ''}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`relative flex h-11 items-center justify-center rounded-xl border font-mono text-sm font-semibold tabular-nums transition-colors ${btnClass}`}
                      >
                        {idx + 1}
                        {isFlagged && (
                          <span
                            aria-hidden="true"
                            className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-600"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border-2 border-sky-600 bg-white" aria-hidden="true" />
                    <span>Aktif</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-emerald-500 bg-emerald-50" aria-hidden="true" />
                    <span>Dijawab ({summaryCounts.answered})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-amber-400 bg-amber-50" aria-hidden="true" />
                    <span>Ragu-ragu ({summaryCounts.flagged})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-slate-200 bg-white" aria-hidden="true" />
                    <span>Kosong ({summaryCounts.unanswered})</span>
                  </div>
                </div>

                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Soal mencakup Pilihan Ganda, Isian Singkat, dan Uraian sesuai kisi-kisi ASAS Ganjil Kelas 5.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <ScratchpadCanvas />
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Mobile Thumb-Zone Bottom Navigation Bar (keeps combined mobile sticky height < 15%) */}
      <nav
        aria-label="Navigasi soal seluler"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-3 pt-1.5 pb-safe backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex h-12 max-w-2xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            aria-label="Soal sebelumnya"
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebel.</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSideTab('navigator');
              setShowMobileSheet(true);
            }}
            aria-label="Buka daftar nomor soal dan kertas coretan"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
          >
            <Grid2x2 className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {currentIndex + 1}/{questions.length}
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="truncate">Daftar Soal</span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-sky-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>Lanjut</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>Kumpul</span>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Sheet: Question Navigator & Scratchpad */}
      {showMobileSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Daftar nomor soal dan kertas coretan"
          className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMobileSheet(false);
          }}
        >
          <div className="max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white px-4 pt-3 pb-safe shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300" aria-hidden="true" />
            <div className="flex items-center justify-between gap-2 pb-3">
              <div
                role="tablist"
                aria-label="Pilih alat bantu ujian"
                className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'navigator'}
                  onClick={() => setSideTab('navigator')}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    sideTab === 'navigator'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Nomor Soal
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'scratchpad'}
                  onClick={() => setSideTab('scratchpad')}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    sideTab === 'scratchpad'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                  Kertas Coretan
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileSheet(false)}
                aria-label="Tutup panel"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {sideTab === 'navigator' ? (
              <div className="pb-4 pt-1">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Progres Pengerjaan</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {summaryCounts.answered}/{questions.length} terjawab
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-5 gap-2.5">
                  {questions.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const isAnswered = isAnswerProvided(q, answers[q.id]);
                    const isFlagged = Boolean(flaggedIds[q.id]);

                    let btnClass =
                      'border-slate-200 bg-white text-slate-700';
                    if (isFlagged) {
                      btnClass = 'border-amber-400 bg-amber-50 text-amber-900';
                    } else if (isAnswered) {
                      btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    }
                    if (isCurrent) {
                      btnClass += ' ring-2 ring-sky-600 ring-offset-1 border-sky-600 font-bold';
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setCurrentIndex(idx);
                          setShowMobileSheet(false);
                        }}
                        aria-label={`Pindah ke soal nomor ${idx + 1}`}
                        className={`relative flex h-12 items-center justify-center rounded-xl border font-mono text-sm font-semibold tabular-nums transition-colors ${btnClass}`}
                      >
                        {idx + 1}
                        {isFlagged && (
                          <span
                            aria-hidden="true"
                            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-600"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border-2 border-sky-600 bg-white" aria-hidden="true" />
                    <span>Aktif</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-emerald-500 bg-emerald-50" aria-hidden="true" />
                    <span>Dijawab ({summaryCounts.answered})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-amber-400 bg-amber-50" aria-hidden="true" />
                    <span>Ragu-ragu ({summaryCounts.flagged})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-slate-200 bg-white" aria-hidden="true" />
                    <span>Kosong ({summaryCounts.unanswered})</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pb-4 pt-1">
                <ScratchpadCanvas />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
            <h2
              id="submit-dialog-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Kumpulkan Jawaban Ujian?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Periksa kembali ringkasan pengerjaanmu sebelum melihat nilai akhir dan pembahasan.
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
              <div>
                <dt className="text-xs text-slate-500">Dijawab</dt>
                <dd className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {summaryCounts.answered}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Ragu-ragu</dt>
                <dd className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums">
                  {summaryCounts.flagged}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Belum Diisi</dt>
                <dd className="mt-1 font-mono text-xl font-bold text-slate-700 tabular-nums">
                  {summaryCounts.unanswered}
                </dd>
              </div>
            </dl>

            {summaryCounts.unanswered > 0 && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Masih ada {summaryCounts.unanswered} soal yang belum dijawab.
                  </p>
                  {firstUnansweredIndex !== -1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIndex(firstUnansweredIndex);
                        setShowSubmitModal(false);
                      }}
                      className="mt-1 font-semibold text-amber-800 underline hover:text-amber-950"
                    >
                      Buka soal nomor {firstUnansweredIndex + 1} sekarang
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={handleConfirmFinish}
                className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Kumpulkan Jawaban
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="exit-dialog-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Keluar dari Ujian?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Jawaban yang sudah kamu pilih pada sesi ini tidak akan disimpan ke riwayat nilai jika kamu keluar sekarang.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Lanjutkan Ujian
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
