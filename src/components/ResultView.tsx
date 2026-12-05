import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  MinusCircle,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AnswerValue, ExamResult, Question, QuestionGradeStatus } from '../types/exam';
import {
  formatDateIndo,
  formatDurationIndo,
  getQuestionById,
  getQuestionTypeLabel,
  gradeQuestion,
} from '../utils/examEngine';
import { QuestionDiagram } from './QuestionDiagram';

interface ResultViewProps {
  result: ExamResult;
  onRetry: () => void;
  onBackHome: () => void;
  onOpenHistory: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ResultView({
  result,
  onRetry,
  onBackHome,
  onOpenHistory,
}: ResultViewProps) {
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct'>('all');

  const reviewItems = useMemo(() => {
    const items: Array<{
      number: number;
      question: Question;
      answer: AnswerValue | undefined;
      status: QuestionGradeStatus;
      matchedConcepts?: number;
      totalConcepts?: number;
    }> = [];

    const snapshotMap = new Map<string, Question>();
    for (const q of result.questionsSnapshot ?? []) {
      snapshotMap.set(q.id, q);
    }

    result.questionIds.forEach((id, idx) => {
      const question = snapshotMap.get(id) ?? getQuestionById(id);
      if (!question) return;
      const answer: AnswerValue | undefined = result.answers[id];
      const graded = gradeQuestion(question, answer);
      items.push({
        number: idx + 1,
        question,
        answer,
        status: graded.status,
        matchedConcepts: graded.matchedConcepts,
        totalConcepts: graded.totalConcepts,
      });
    });

    return items;
  }, [result]);

  const filteredReview = useMemo(() => {
    if (reviewFilter === 'all') return reviewItems;
    if (reviewFilter === 'correct') {
      return reviewItems.filter((item) => item.status === 'correct');
    }
    return reviewItems.filter((item) => item.status !== 'correct');
  }, [reviewItems, reviewFilter]);

  const predicateTone =
    result.score >= 85
      ? 'text-emerald-700'
      : result.score >= 70
        ? 'text-sky-700'
        : result.score >= 55
          ? 'text-amber-700'
          : 'text-rose-700';

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Report Header Card */}
      <section
        aria-labelledby="result-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Rapor ASAS Ganjil Kelas 5 · {result.subjectName} · {result.mode === 'ujian' ? 'Mode Ujian' : 'Mode Latihan'}
            </p>
            <h1
              id="result-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              {result.studentName}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Selesai pada {formatDateIndo(result.completedAt)}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-700 sm:mt-4">
              {result.feedbackMessage}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 md:w-auto md:flex-col md:px-7 md:py-5">
            <div>
              <span className="block text-xs font-semibold text-slate-500">Nilai Akhir</span>
              <p className={`mt-1 inline-flex items-center gap-1.5 text-sm font-bold md:hidden ${predicateTone}`}>
                <Award className="h-4 w-4" aria-hidden="true" />
                {result.predicate}
              </p>
            </div>
            <div className="text-right md:text-center">
              <p className={`font-mono text-4xl font-bold tabular-nums sm:text-5xl md:mt-1 ${predicateTone}`}>
                {result.score}
              </p>
              <p className={`mt-1.5 hidden items-center justify-center gap-1.5 text-sm font-bold md:inline-flex ${predicateTone}`}>
                <Award className="h-4 w-4" aria-hidden="true" />
                {result.predicate}
              </p>
            </div>
          </div>
        </div>

        {/* Quantitative Metrics Row */}
        <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Jawaban Benar
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {result.correctCount}
              <span className="text-sm font-normal text-slate-400">/{result.totalQuestions}</span>
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
              Perlu Perbaikan
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {result.incorrectCount}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MinusCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Tidak Dijawab
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {result.unansweredCount}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
              Waktu Pengerjaan
            </dt>
            <dd className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
              {formatDurationIndo(result.timeSpentSeconds)}
            </dd>
          </div>
        </dl>

        {/* Action Buttons */}
        <div className="no-print mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:pt-6">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 active:scale-[0.98] whitespace-nowrap sm:min-h-0 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Ulangi Ujian Ini
          </button>
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-0 sm:px-4"
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              Mapel Lain
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-0 sm:px-4"
            >
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              Cetak Rapor
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenHistory}
            className="min-h-[44px] text-center text-sm font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap sm:ml-auto sm:min-h-0 sm:text-right"
          >
            Lihat Semua Riwayat
          </button>
        </div>
      </section>

      {/* Topic Mastery Breakdown */}
      <section aria-labelledby="topic-heading" className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 id="topic-heading" className="font-display text-xl font-bold text-slate-900">
          Penguasaan Per Topik Kisi-Kisi
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Gunakan ringkasan ini untuk mengetahui subbab mana yang sudah dikuasai dan mana yang perlu diulang.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {result.topicBreakdown.map((item) => {
            const barColor =
              item.percentage >= 80
                ? 'bg-emerald-600'
                : item.percentage >= 50
                  ? 'bg-sky-600'
                  : 'bg-amber-500';
            return (
              <div key={`${item.subjectLabel}-${item.topic}`} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">
                    {item.topic}
                    {result.subjectId === 'tryout' && (
                      <span className="text-xs text-slate-500"> · {item.subjectLabel}</span>
                    )}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    {item.correct}/{item.total} ({item.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Answer Review & Step-by-Step Explanations */}
      <section aria-labelledby="pembahasan-heading" className="mt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="pembahasan-heading" className="font-display text-2xl font-bold text-slate-900">
              Tinjau Jawaban &amp; Pembahasan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Mencakup koreksi Pilihan Ganda, Isian Singkat, Menjodohkan, dan rubrik jawaban Uraian.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter pembahasan soal"
            className="no-print no-scrollbar flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              aria-pressed={reviewFilter === 'all'}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:min-h-0 ${
                reviewFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({reviewItems.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('incorrect')}
              aria-pressed={reviewFilter === 'incorrect'}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:min-h-0 ${
                reviewFilter === 'incorrect'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Perlu Dipelajari ({result.incorrectCount + result.unansweredCount})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('correct')}
              aria-pressed={reviewFilter === 'correct'}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:min-h-0 ${
                reviewFilter === 'correct'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Benar ({result.correctCount})
            </button>
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Tidak ada soal pada kategori filter ini.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {filteredReview.map(({ number, question, answer, status, matchedConcepts, totalConcepts }) => (
              <article
                key={question.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-slate-500">
                    <span className="font-mono font-bold text-slate-900">Soal {number}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-sky-700">
                      {getQuestionTypeLabel(question.type)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{question.subjectLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{question.topic}</span>
                  </div>

                  {status === 'correct' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Benar
                    </span>
                  ) : status === 'incorrect' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Belum Tepat
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                      <MinusCircle className="h-4 w-4" aria-hidden="true" />
                      Tidak Dijawab
                    </span>
                  )}
                </div>

                {question.passage && (
                  <p className="mt-3 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                    {question.passage}
                  </p>
                )}

                {question.diagram && (
                  <QuestionDiagram type={question.diagram} params={question.diagramParams} />
                )}

                <h3 className="mt-3 whitespace-pre-line font-sans text-base font-semibold text-slate-900">
                  {question.prompt}
                </h3>

                {/* Multiple Choice Review */}
                {question.type === 'multiple_choice' && question.options && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {question.options.map((opt, idx) => {
                      const isCorrect = idx === question.correctIndex;
                      const isChosen =
                        answer?.type === 'multiple_choice' && answer.selectedIndex === idx;

                      let style = 'border-slate-200 bg-white text-slate-600';
                      if (isCorrect) {
                        style = 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium';
                      } else if (isChosen && !isCorrect) {
                        style = 'border-rose-400 bg-rose-50/70 text-rose-950 font-medium';
                      }

                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${style}`}
                        >
                          <span>
                            <span className="mr-2 font-mono font-semibold">
                              {OPTION_LETTERS[idx]}.
                            </span>
                            {opt}
                          </span>
                          {isCorrect && (
                            <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                              Kunci
                            </span>
                          )}
                          {isChosen && !isCorrect && (
                            <span className="text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0">
                              Pilihanmu
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Short Answer Review */}
                {question.type === 'short_answer' && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm">
                      <p className="text-xs font-semibold text-slate-500">Jawabanmu</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {answer?.type === 'short_answer' && answer.text.trim()
                          ? answer.text
                          : '— (Belum diisi)'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm">
                      <p className="text-xs font-semibold text-emerald-800">Kunci Jawaban</p>
                      <p className="mt-1 font-semibold text-emerald-950">
                        {question.acceptedAnswers?.[0] ?? ''}
                      </p>
                    </div>
                  </div>
                )}

                {/* Matching Review */}
                {question.type === 'matching' && question.matchingPairs && (
                  <div className="mt-4 space-y-2">
                    {question.matchingPairs.map((pair, pairIdx) => {
                      const chosen =
                        answer?.type === 'matching' ? answer.matches[pairIdx] : undefined;
                      const isRight = chosen === pair.answer;
                      return (
                        <div
                          key={pair.prompt}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-sm ${
                            isRight
                              ? 'border-emerald-300 bg-emerald-50/60'
                              : 'border-rose-200 bg-rose-50/50'
                          }`}
                        >
                          <span className="font-semibold text-slate-900">{pair.prompt}</span>
                          <span className="text-xs text-slate-700">
                            Pilihanmu:{' '}
                            <strong className={isRight ? 'text-emerald-800' : 'text-rose-800'}>
                              {chosen || '—'}
                            </strong>
                            {!isRight && (
                              <>
                                {' · '}Kunci:{' '}
                                <strong className="text-emerald-800">{pair.answer}</strong>
                              </>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Essay Review */}
                {question.type === 'essay' && (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-500">Jawaban Uraianmu</p>
                        {totalConcepts !== undefined && matchedConcepts !== undefined && (
                          <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                            Konsep kunci terpenuhi: {matchedConcepts}/{totalConcepts}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-line text-slate-900">
                        {answer?.type === 'essay' && answer.text.trim()
                          ? answer.text
                          : '— (Belum diisi)'}
                      </p>
                    </div>
                    {question.sampleAnswer && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm">
                        <p className="text-xs font-semibold text-emerald-800">Contoh Jawaban Lengkap</p>
                        <p className="mt-1 leading-relaxed text-emerald-950">
                          {question.sampleAnswer}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">Pembahasan: </span>
                  {question.explanation}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
