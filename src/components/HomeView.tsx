import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BookText,
  Calculator,
  Clock,
  Compass,
  FileText,
  FlaskConical,
  Globe2,
  Languages,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { QUESTIONS, SUBJECTS } from '../data/questions';
import { ExamMode, SubjectId } from '../types/exam';
import { getSubjectPoolCount } from '../utils/examEngine';

const HERO_IMAGE = '/src/assets/images/hero_belajar_kelas5_1796378891304.jpg';
const SCIENCE_IMAGE = '/src/assets/images/banner_matematika_ipas_1796378892604.jpg';
const HUMANITIES_IMAGE = '/src/assets/images/banner_bahasa_pancasila_1796378893536.jpg';
const KISI_KISI_PDF =
  '/assets/aistudio/KISI-KISI_ASAS_KELAS_5_GANJIL_c8e5afa7.pdf';

interface HomeViewProps {
  studentName: string;
  onStudentNameChange: (value: string) => void;
  selectedSubject: SubjectId;
  onSelectSubject: (id: SubjectId) => void;
  selectedMode: ExamMode;
  onSelectMode: (mode: ExamMode) => void;
  nameError: string | null;
  bestScoreBySubject: Partial<Record<SubjectId, number>>;
  totalCompletedExams: number;
  onStartExam: (subjectOverride?: SubjectId) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}

function getSubjectIcon(subjectId: SubjectId) {
  switch (subjectId) {
    case 'ipas':
      return <FlaskConical className="h-5 w-5 text-emerald-700" aria-hidden="true" />;
    case 'matematika':
      return <Calculator className="h-5 w-5 text-sky-700" aria-hidden="true" />;
    case 'bahasa_indonesia':
      return <BookOpen className="h-5 w-5 text-amber-700" aria-hidden="true" />;
    case 'pancasila':
      return <ShieldCheck className="h-5 w-5 text-rose-700" aria-hidden="true" />;
    case 'bahasa_inggris':
      return <Globe2 className="h-5 w-5 text-indigo-700" aria-hidden="true" />;
    case 'pai':
      return <BookText className="h-5 w-5 text-teal-700" aria-hidden="true" />;
    case 'bahasa_arab':
      return <Languages className="h-5 w-5 text-violet-700" aria-hidden="true" />;
    case 'tryout':
      return <Layers className="h-5 w-5 text-slate-800" aria-hidden="true" />;
  }
}

export function HomeView({
  studentName,
  onStudentNameChange,
  selectedSubject,
  onSelectSubject,
  selectedMode,
  onSelectMode,
  nameError,
  bestScoreBySubject,
  totalCompletedExams,
  onStartExam,
  nameInputRef,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [sciImgFailed, setSciImgFailed] = useState(false);
  const [humImgFailed, setHumImgFailed] = useState(false);

  const activeSubjectInfo =
    SUBJECTS.find((s) => s.id === selectedSubject) ?? SUBJECTS[0];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartExam();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero Section: Balanced 2-Column Split */}
      <section aria-labelledby="hero-heading" className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-sky-700 sm:text-sm">
              ASAS Ganjil Kelas 5 · Sesuai Kisi-Kisi Resmi (7 Mata Pelajaran)
            </p>
            <h1
              id="hero-heading"
              className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-slate-900 text-balance sm:text-4xl"
            >
              Latihan dan simulasi ujian lengkap sesuai kisi-kisi sekolah
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Mencakup IPAS, Matematika, Bahasa Indonesia, Pendidikan Pancasila, Bahasa Inggris, PAI, dan Bahasa Arab. Soal dan urutan pilihan diacak otomatis tanpa berulang tiap sesi agar latihan selalu segar.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} noValidate className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="student-name-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Nama Lengkap Siswa
              </label>
              <input
                ref={nameInputRef}
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(e) => onStudentNameChange(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                autoComplete="name"
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'student-name-error' : 'student-name-help'}
                className={`mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-sky-600 focus:ring-sky-100'
                }`}
              />
              {nameError ? (
                <p
                  id="student-name-error"
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-sm font-medium text-rose-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {nameError}
                </p>
              ) : (
                <p id="student-name-help" className="mt-1.5 text-xs text-slate-500">
                  Nama akan ditampilkan pada lembar ujian dan rapor hasil akhir.
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800">
                Pilih Mode Pengerjaan
              </span>
              <div
                role="group"
                aria-label="Mode pengerjaan ujian"
                className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  onClick={() => onSelectMode('ujian')}
                  aria-pressed={selectedMode === 'ujian'}
                  className={`min-h-[44px] truncate rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'ujian'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mode Ujian
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMode('latihan')}
                  aria-pressed={selectedMode === 'latihan'}
                  className={`min-h-[44px] truncate rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    selectedMode === 'latihan'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mode Latihan
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {selectedMode === 'ujian'
                  ? 'Menggunakan hitung mundur waktu seperti ASAS di sekolah. Pembahasan tampil setelah selesai.'
                  : 'Tanpa batas waktu. Kamu bisa memeriksa jawaban dan membaca pembahasan langsung di tiap soal.'}
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-600">
                <span className="font-semibold text-slate-900">
                  {activeSubjectInfo.name}
                </span>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span className="tabular-nums">{activeSubjectInfo.questionCount} soal</span>
                {selectedMode === 'ujian' && (
                  <>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeSubjectInfo.durationMinutes} menit</span>
                  </>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 sm:w-auto"
              >
                Mulai {activeSubjectInfo.shortName}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        {/* Right: Study Desk Illustration */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Meja belajar siswa SD dengan buku kotak matematika, penggaris kayu, kompas, kaca pembesar, dan bola dunia Indonesia"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-48 w-full object-cover sm:h-64 lg:h-full"
            />
          ) : (
            <div className="flex h-48 w-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 p-8 text-center sm:h-64 lg:h-full">
              <Compass className="h-12 w-12 text-sky-600" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-slate-800">
                Ruang ASAS Ganjil Kelas 5
              </p>
              <p className="mt-1 text-sm text-slate-600">
                IPAS, Matematika, Bahasa Indonesia, Pancasila, Bahasa Inggris, PAI &amp; Bahasa Arab
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Compact Quantitative Overview Strip */}
      <section
        aria-label="Ringkasan bank soal"
        className="mt-8 grid grid-cols-2 gap-4 border-y border-slate-200 py-5 sm:grid-cols-4"
      >
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">7</p>
          <p className="mt-0.5 text-sm text-slate-600">Mata pelajaran + tryout campuran</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {QUESTIONS.length}+
          </p>
          <p className="mt-0.5 text-sm text-slate-600">Bank soal + angka Matematika dinamis</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">Acak</p>
          <p className="mt-0.5 text-sm text-slate-600">Anti-duplikat soal &amp; acak opsi A–D tiap sesi</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalCompletedExams}
          </p>
          <p className="mt-0.5 text-sm text-slate-600">Ujian selesai tersimpan di perangkat ini</p>
        </div>
      </section>

      {/* Subject Selection Grid */}
      <section id="daftar-mapel" aria-labelledby="mapel-heading" className="mt-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="mapel-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Pilih Mata Pelajaran (Kisi-Kisi ASAS Ganjil Kelas 5)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Seluruh 7 mata pelajaran beserta tryout gabungan disusun tepat mengikuti setiap indikator pada kisi-kisi ASAS Ganjil Kelas 5.
            </p>
          </div>

          <a
            href={KISI_KISI_PDF}
            download="Kisi-Kisi-ASAS-Ganjil-Kelas-5.pdf"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-600 hover:bg-sky-50 hover:text-sky-800 whitespace-nowrap shrink-0 sm:min-h-0"
          >
            <FileText className="h-4 w-4 text-sky-700" aria-hidden="true" />
            Unduh Kisi-Kisi (PDF)
          </a>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.map((subject) => {
            const isSelected = selectedSubject === subject.id;
            const bestScore = bestScoreBySubject[subject.id];
            return (
              <article
                key={subject.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition-colors ${
                  isSelected
                    ? 'border-sky-600 ring-2 ring-sky-100'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                      {getSubjectIcon(subject.id)}
                    </div>
                    {bestScore !== undefined && (
                      <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                        Terbaik: {bestScore}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3.5 font-display text-lg font-bold text-slate-900">
                    {subject.name}
                  </h3>

                  <p className="mt-0.5 text-xs font-medium text-sky-700">
                    {subject.babLabel}
                  </p>

                  {/* Unboxed metadata */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                    <span>{subject.questionCount} soal/sesi</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {subject.id === 'matematika'
                        ? 'Angka dinamis'
                        : subject.id === 'tryout'
                          ? 'Acak 7 mapel'
                          : `${getSubjectPoolCount(subject.id)} bank soal`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {subject.durationMinutes} mnt
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectSubject(subject.id)}
                    className={`min-h-[44px] px-1 text-xs font-semibold transition-colors whitespace-nowrap sm:min-h-0 ${
                      isSelected
                        ? 'text-sky-700'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isSelected ? 'Sedang dipilih' : 'Pilih mapel'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectSubject(subject.id);
                      onStartExam(subject.id);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-sky-600 hover:bg-sky-50 hover:text-sky-700 active:scale-[0.98] whitespace-nowrap shrink-0 sm:min-h-0 sm:px-3 sm:py-1.5"
                  >
                    Kerjakan
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Two-Column Highlights */}
      <section aria-labelledby="fitur-heading" className="mt-14">
        <h2
          id="fitur-heading"
          className="font-display text-2xl font-bold tracking-tight text-slate-900"
        >
          Lengkap sesuai format ASAS Ganjil Kelas 5 di sekolah
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
              {!sciImgFailed ? (
                <img
                  src={SCIENCE_IMAGE}
                  alt="Ilustrasi perlengkapan belajar Matematika dan IPAS siswa kelas 5 SD"
                  referrerPolicy="no-referrer"
                  onError={() => setSciImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-sky-50 text-sky-700">
                  <Calculator className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-sky-700">Matematika &amp; IPAS</p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                Diagram telinga, pohon faktor, pecahan &amp; kertas coretan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Berlatih memahami bunyi &amp; bagian-bagian telinga, pohon faktor, FPB &amp; KPK dinamis, serta mengubah dan membandingkan pecahan lengkap dengan Kertas Coretan di layar.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
              {!humImgFailed ? (
                <img
                  src={HUMANITIES_IMAGE}
                  alt="Ilustrasi buku cerita terbuka, pembatas buku batik Nusantara, pensil kayu, dan bola dunia"
                  referrerPolicy="no-referrer"
                  onError={() => setHumImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-amber-50 text-amber-700">
                  <BookOpen className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-amber-700">Bahasa, Pancasila, PAI &amp; Bahasa Arab</p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                Pilihan ganda, isian singkat &amp; uraian terarah
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Mencakup teks wawancara &amp; idiom, keragaman budaya &amp; provinsi, gambar Describing People, Asmaulhusna &amp; zakat/sedekah, serta kosakata anggota tubuh dan kebun binatang berharakat.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
