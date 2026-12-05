import { useMemo, useState } from 'react';
import { ArrowRight, Award, BookOpen, Trash2 } from 'lucide-react';
import { SUBJECTS } from '../data/questions';
import { ExamResult, SubjectId } from '../types/exam';
import { computeHistoryStats, formatDateIndo, formatDurationIndo } from '../utils/examEngine';

interface HistoryViewProps {
  history: ExamResult[];
  onViewResult: (result: ExamResult) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
}

export function HistoryView({
  history,
  onViewResult,
  onClearHistory,
  onStartNew,
}: HistoryViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => computeHistoryStats(history), [history]);

  const filteredHistory = useMemo(() => {
    if (subjectFilter === 'all') return history;
    return history.filter((entry) => entry.subjectId === subjectFilter);
  }, [history, subjectFilter]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-sky-700">Perkembangan Belajar</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">
            Riwayat Nilai Ujian
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seluruh hasil ujian yang dikerjakan di perangkat ini tersimpan otomatis untuk memantau kemajuan belajarmu.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus Semua Riwayat
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs">
                <span className="font-medium text-rose-900">Yakin hapus?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary Stats Row */}
      <section
        aria-label="Statistik riwayat ujian"
        className="mt-6 grid grid-cols-3 gap-2.5 sm:mt-7 sm:gap-4"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Total Ujian</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums sm:text-3xl">
            {stats.totalExams}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Rata-rata</p>
          <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums sm:text-3xl">
            {stats.averageScore}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Tertinggi</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums sm:text-3xl">
            {stats.highestScore}
          </p>
        </div>
      </section>

      {history.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Belum ada riwayat ujian
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Selesaikan satu paket ujian atau latihan terlebih dahulu agar nilai dan pembahasanmu muncul di halaman ini.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
          >
            Mulai Ujian Pertama
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      ) : (
        <section className="mt-7 sm:mt-8">
          {/* Subject Filter Controls (horizontal scroll on phones, wrap on desktop) */}
          <div
            role="group"
            aria-label="Filter mata pelajaran riwayat"
            className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto rounded-xl bg-slate-100 p-1.5 md:flex-wrap"
          >
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              aria-pressed={subjectFilter === 'all'}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 md:min-h-0 ${
                subjectFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Mapel ({history.length})
            </button>
            {SUBJECTS.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSubjectFilter(subj.id)}
                aria-pressed={subjectFilter === subj.id}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 md:min-h-0 ${
                  subjectFilter === subj.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {subj.shortName}
              </button>
            ))}
          </div>

          {/* History List (Mobile Cards) + Table (Desktop) */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {filteredHistory.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                Belum ada riwayat ujian untuk mata pelajaran ini.
              </div>
            ) : (
              <>
                {/* Mobile Stacked Cards */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {filteredHistory.map((item) => (
                    <article key={item.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-base font-bold text-slate-900">
                            {item.subjectName}
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.studentName} · {formatDateIndo(item.completedAt)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-2xl font-bold leading-none text-slate-900 tabular-nums">
                            {item.score}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700">
                            <Award className="h-3 w-3" aria-hidden="true" />
                            {item.predicate}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 tabular-nums">
                        <span>{item.mode === 'ujian' ? 'Mode Ujian' : 'Mode Latihan'}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Benar {item.correctCount}/{item.totalQuestions}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDurationIndo(item.timeSpentSeconds)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onViewResult(item)}
                        className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-50 active:scale-[0.99]"
                      >
                        Lihat Pembahasan
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th scope="col" className="px-5 py-3.5">Siswa &amp; Mapel</th>
                        <th scope="col" className="px-5 py-3.5">Mode</th>
                        <th scope="col" className="px-5 py-3.5">Benar</th>
                        <th scope="col" className="px-5 py-3.5">Durasi</th>
                        <th scope="col" className="px-5 py-3.5">Nilai &amp; Predikat</th>
                        <th scope="col" className="px-5 py-3.5 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">{item.subjectName}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.studentName} · {formatDateIndo(item.completedAt)}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                            {item.mode === 'ujian' ? 'Mode Ujian' : 'Mode Latihan'}
                          </td>
                          <td className="px-5 py-4 font-mono text-slate-800 tabular-nums whitespace-nowrap">
                            {item.correctCount}/{item.totalQuestions}
                          </td>
                          <td className="px-5 py-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                            {formatDurationIndo(item.timeSpentSeconds)}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                                {item.score}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                                <Award className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                                {item.predicate}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onViewResult(item)}
                              className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-900"
                            >
                              Lihat Pembahasan
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
