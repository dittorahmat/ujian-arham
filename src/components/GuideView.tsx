import { ArrowRight, BookOpen, Clock, FileText, Keyboard, PenTool } from 'lucide-react';

const KISI_KISI_PDF =
  '/assets/aistudio/KISI-KISI_ASAS_KELAS_5_GANJIL_c8e5afa7.pdf';

interface GuideViewProps {
  onStartExam: () => void;
}

export function GuideView({ onStartExam }: GuideViewProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-sky-700">Untuk Siswa &amp; Orang Tua</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">
            Panduan Ujian &amp; Kisi-Kisi ASAS Ganjil Kelas 5
          </h1>
        </div>
        <a
          href={KISI_KISI_PDF}
          download="Kisi-Kisi-ASAS-Ganjil-Kelas-5.pdf"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-600 hover:bg-sky-50 hover:text-sky-800 whitespace-nowrap shrink-0"
        >
          <FileText className="h-4 w-4 text-sky-700" aria-hidden="true" />
          Unduh Dokumen Kisi-Kisi (PDF)
        </a>
      </div>
      <p className="mt-2 text-base leading-relaxed text-slate-600">
        Seluruh paket soal pada aplikasi ini telah disesuaikan dengan Kisi-Kisi ASAS Ganjil Kelas V mencakup 7 mata pelajaran: IPAS, Matematika, Bahasa Indonesia, Pendidikan Pancasila, Bahasa Inggris, PAI, dan Bahasa Arab.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <Clock className="h-5 w-5 text-sky-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            01. Mode Ujian vs Mode Latihan
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Gunakan <strong className="text-slate-900">Mode Ujian</strong> untuk simulasi berwaktu dengan pembahasan muncul setelah selesai. Gunakan <strong className="text-slate-900">Mode Latihan</strong> untuk belajar tanpa batas waktu dan langsung memeriksa kunci serta pembahasan di tiap nomor.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <PenTool className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            02. Format Soal Sesuai Kisi-Kisi
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Setiap mata pelajaran mencakup <strong className="text-slate-900">Pilihan Ganda</strong>, <strong className="text-slate-900">Isian Singkat</strong>, dan <strong className="text-slate-900">Uraian</strong> yang dinilai berdasarkan konsep kunci beserta contoh jawaban lengkap, diacak otomatis tanpa berulang tiap sesi.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <Keyboard className="h-5 w-5 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            03. Kertas Coretan &amp; Pintasan Keyboard
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Buka tab <strong className="text-slate-900">Kertas Coretan</strong> saat membuat pohon faktor, menghitung KPK dan FPB, atau mengubah pecahan. Pada soal pilihan ganda, gunakan tombol <span className="font-mono font-semibold text-slate-900">A–D</span> dan panah kiri/kanan.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <BookOpen className="h-5 w-5 text-indigo-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            04. Rapor &amp; Cetak Hasil Belajar
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Setelah selesai, lihat rincian penguasaan tiap subbab kisi-kisi, filter soal yang masih perlu dipelajari, lalu klik <strong className="text-slate-900">Cetak Rapor</strong> untuk menyimpan evaluasi belajar anak.
          </p>
        </section>
      </div>

      {/* Predicate Table (Desktop) + Stacked Rows (Mobile) */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Acuan Predikat Nilai
        </h2>

        {/* Mobile Stacked List */}
        <div className="mt-4 divide-y divide-slate-100 sm:hidden">
          {[
            {
              range: '85 – 100',
              label: 'Sangat Baik',
              tone: 'text-emerald-700',
              note: 'Materi kisi-kisi dikuasai dengan sangat baik. Siap mencoba Tryout Campuran!',
            },
            {
              range: '70 – 84',
              label: 'Baik',
              tone: 'text-sky-700',
              note: 'Pemahaman sudah baik. Ulangi sedikit topik yang masih keliru.',
            },
            {
              range: '55 – 69',
              label: 'Cukup',
              tone: 'text-amber-700',
              note: 'Pelajari kembali pembahasan dan contoh uraian bersama orang tua.',
            },
            {
              range: '0 – 54',
              label: 'Perlu Bimbingan',
              tone: 'text-rose-700',
              note: 'Ulangi materi secara bertahap menggunakan Mode Latihan.',
            },
          ].map((row) => (
            <div key={row.range} className="py-3 first:pt-1 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{row.label}</span>
                <span className={`font-mono text-sm font-semibold tabular-nums ${row.tone}`}>
                  {row.range}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{row.note}</p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <tr>
                <th scope="col" className="py-2.5 pr-4">Rentang Nilai</th>
                <th scope="col" className="py-2.5 pr-4">Predikat</th>
                <th scope="col" className="py-2.5">Rekomendasi Belajar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-emerald-700">85 – 100</td>
                <td className="py-3 pr-4 font-semibold text-slate-900">Sangat Baik</td>
                <td className="py-3">Materi kisi-kisi dikuasai dengan sangat baik. Siap mencoba Tryout Campuran!</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-sky-700">70 – 84</td>
                <td className="py-3 pr-4 font-semibold text-slate-900">Baik</td>
                <td className="py-3">Pemahaman sudah baik. Ulangi sedikit topik yang masih keliru.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-amber-700">55 – 69</td>
                <td className="py-3 pr-4 font-semibold text-slate-900">Cukup</td>
                <td className="py-3">Pelajari kembali pembahasan dan contoh uraian bersama orang tua.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-rose-700">0 – 54</td>
                <td className="py-3 pr-4 font-semibold text-slate-900">Perlu Bimbingan</td>
                <td className="py-3">Ulangi materi secara bertahap menggunakan Mode Latihan.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={onStartExam}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 sm:min-h-0 sm:w-auto"
        >
          Kembali &amp; Mulai Ujian
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
}
