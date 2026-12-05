# AGENTS.md — Panduan Pengembangan Cerdas 5

Dokumen ini menjadi acuan teknis bagi pengembang dan agen kode saat memelihara, mengaudit, atau memperluas aplikasi **Cerdas 5 (Aplikasi Ujian Kelas 5 SD — ASAS Ganjil)**.

## Gambaran Arsitektur

- **Stack**: React 19, Vite 8, TypeScript, Tailwind CSS v4 (`@import "tailwindcss";` di `src/index.css`), `lucide-react`.
- **Sifat Aplikasi**: Single-Page Application (SPA) murni sisi klien tanpa backend atau kunci API.
- **Entry Points**: `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Tampilan Utama**: `home`, `exam`, `result`, `history`, `guide` dikelola lewat state `AppView` di `src/App.tsx`.
- **Autostart QA Hook**: `src/App.tsx` mendukung parameter query `?autostart=1&subject=<SubjectId>` (default `matematika`) untuk langsung membuka ruang ujian saat pengujian browser otomatis.

## Sumber Kebenaran Kisi-Kisi (Wajib Ditaati)

- **Dokumen Resmi Aktif**: `public/assets/aistudio/KISI-KISI_ASAS_KELAS_5_GANJIL_c8e5afa7.pdf` (11 halaman — Kisi-Kisi ASAS Ganjil Kelas V PKBM HAQI School 2026/2027).
- **Catatan Penting**: File PDF lama (`KISI-KISI_SOAL_PENILAIAN_SUMATIF_HARIAN_KE_7_0ef84787.pdf`) merupakan dokumen Kelas 4 dan **tidak boleh digunakan** sebagai acuan materi soal.
- **Cakupan Ketat 7 Mata Pelajaran** (jangan melebar di luar indikator berikut):
  1. **IPAS** (`src/data/ipasQuestions.ts`): Bunyi dan Pendengaran — sumber & perambatan bunyi (padat/cair/gas/ruang hampa), sifat gelombang (frekuensi, amplitudo, kecepatan), pemantulan/gema & ekolokasi, audiosonik/infrasonik/ultrasonik, bagian-bagian & fungsi telinga, kesehatan telinga & percobaan bunyi.
  2. **Matematika** (`src/utils/mathGenerator.ts`): Bilangan prima & pohon faktor, FPB dua bilangan, KPK dua bilangan & soal cerita kejadian berulang, perbedaan FPB dan KPK, mengubah pecahan campuran ↔ pecahan biasa, membandingkan dua pecahan (`>`, `=`, `<`).
  3. **Bahasa Indonesia** (`src/data/bindoQuestions.ts`): Ide pokok & kalimat utama paragraf, isi & pesan teks wawancara, makna & penggunaan idiom, sikap & persiapan wawancara, kata tanya 5W+1H.
  4. **Pendidikan Pancasila** (`src/data/pancasilaQuestions.ts`): Pentingnya keragaman budaya & Bhinneka Tunggal Ika, ragam budaya daerah, sikap terhadap perbedaan budaya, provinsi & ibu kota di Indonesia, pelestarian budaya daerah, bunyi sila-sila Pancasila.
  5. **Bahasa Inggris** (`src/data/englishQuestions.ts`): *Describing People* — *Body Shape* (`tall`, `short`, `fat`, `thin`), *Hair* (`long`, `short`, `straight`, `curly`, `blonde`, `brunette`, `bald`), *Face, Eyes, Skin, and Facial Hair* (`round`, `oval`, `small`, `light`, `medium`, `tan`, `beard`, `moustache`), *Reading Descriptive Text*, *Writing & Speaking*.
  6. **PAI** (`src/data/paiQuestions.ts`): Menyayangi Anak Yatim (Surah Al-Ma'un & hadis), Asmaulhusna (`Al-Qawiyyu`, `Al-Qayyum`, `Al-Muhyi`, `Al-Mumit`, `Al-Ba'its`), Aku Anak Saleh (`birrul walidain`, adab guru, jujur, menghargai perbedaan, khalifah), Hidup Lapang dengan Berbagi (zakat fitrah, infak, sedekah, hadiah, `muzakki`, `mustahik`).
  7. **Bahasa Arab** (`src/data/arabQuestions.ts`): `أَعْضَاءُ الْجِسْمِ` (Anggota Tubuh + kata tunjuk anggota tubuh berpasangan `هٰذِهِ` vs tunggal `هٰذَا` + transliterasi) dan `حَدِيقَةُ الْحَيَوَانَاتِ` (Kebun Binatang + transliterasi + kalimat sederhana).

## Invarian Teknis (Jangan Dilanggar)

1. **Anti-Duplikat & Pengacakan Tiap Sesi (`src/utils/examEngine.ts`)**
   - `buildExamQuestions()` memprioritaskan soal yang belum pernah muncul lewat `localStorage` (`cerdas5_seen_questions_v2`) dan mengacak posisi opsi A–D lewat `shuffleQuestionOptions()` sambil menjaga sinkronisasi `correctIndex`.
   - Setiap berkas bank soal terkurasi (`src/data/*Questions.ts`) wajib menyediakan minimal **3× kuota per sesi** per jenis soal agar tiga sesi berturut-turut menghasilkan **0 soal berulang** (diverifikasi oleh `examEngine.test.ts`).
   - Kuota sesi aktif (`SUBJECT_TYPE_QUOTAS`): 10 soal/sesi untuk semua 7 mapel (6 PG / 2 Isian / 2 Uraian, kecuali Bahasa Inggris: 5 PG / 3 Isian / 2 Uraian) dan 14 soal/sesi untuk `tryout` (2 soal/mapel).
2. **Persistensi `localStorage` & Snapshot Soal**
   - Kunci aktif: `cerdas5_seen_questions_v2` (riwayat soal yang sudah pernah keluar per mapel) dan `cerdas5_exam_history_v2` (maksimal 50 entri riwayat hasil ujian).
   - `evaluateExam()` menyimpan `questionsSnapshot` di dalam `ExamResult`. `ResultView` wajib membaca `questionsSnapshot` terlebih dahulu agar ulasan soal Matematika dinamis dan urutan opsi teracak selalu cocok dengan saat pengerjaan.
3. **Normalisasi Jawaban & Harakat Arab**
   - `normalizeAnswerText()` menormalkan huruf kecil, tanda baca, spasi, serta menghapus harakat/diakritik Arab (`\u064B-\u065F`, `\u0670`) agar jawaban siswa dengan atau tanpa harakat dinilai adil.
4. **Diagram SVG (`src/types/exam.ts` & `src/components/QuestionDiagram.tsx`)**
   - Jenis diagram yang didukung: `ear_anatomy` (`earHighlight: 1..6`), `sound_wave` (`waveMode: 'pitch' | 'loudness'`), `factor_tree` (`factorRoot`, `factorPairs`, `hideLastFactor`), `fraction_compare` (`fracA`, `fracB`), `person_body_shape` (`bodyVariant`), `person_hair` (`hairVariant`), dan `person_face` (`faceVariant`).
   - Setiap penambahan tipe diagram wajib memperbarui union `QuestionDiagramType`, antarmuka `DiagramParams`, dan seluruh cabang `switch` di `QuestionDiagram.tsx`.
5. **Aturan Penambahan Soal Baru**
   - Gunakan pola ID unik `mapel5-pg-XX`, `mapel5-is-XX`, `mapel5-ur-XX`.
   - Soal `short_answer` wajib menyediakan variasi `acceptedAnswers` yang wajar (termasuk tanpa harakat/transliterasi untuk Bahasa Arab).
   - Soal `essay` wajib memiliki `sampleAnswer`, `keywordGroups` (tiap grup berisi sinonim satu konsep), dan `minKeywordsToPass`.

## Pedoman UI & Mobile-Friendly

- **Bahasa UI**: Bahasa Indonesia yang ramah siswa SD kelas 5 (kecuali konten soal Bahasa Inggris dan kosakata/kalimat Bahasa Arab).
- **Tanpa Dialog Browser Bawaan**: Jangan gunakan `window.alert`, `window.confirm`, atau `window.prompt` (tidak berfungsi baik di dalam iframe). Gunakan modal konfirmasi dalam DOM.
- **Ergonomi Seluler (`375px–430px`)**:
  - Target sentuh minimal `44px × 44px` (`min-h-[44px]`) untuk tombol navigasi, pilihan jawaban, dan aksi utama.
  - Input teks dan `<select>` memakai `text-base` (`16px`) di layar seluler agar Safari iOS tidak melakukan auto-zoom.
  - Gabungan tinggi elemen *sticky/fixed* di layar ujian seluler (header + bilah navigasi bawah) wajib `< 15%` dari tinggi viewport (`844px`).
  - Gunakan daftar kartu bertumpuk (`md:hidden` / `sm:hidden`) sebagai pengganti tabel lebar di layar sempit (`HistoryView` dan `GuideView`), serta pertahankan `overflow-x: clip` pada `html, body`.
- **Tipografi**: `Bricolage Grotesque` (`font-display`), `Plus Jakarta Sans` (`font-sans`), dan `IBM Plex Mono` (`font-mono tabular-nums`).

## Verifikasi Wajib Sebelum Selesai

Setiap perubahan pada bank soal, generator Matematika, logika penilaian, atau tampilan wajib lolos seluruh perintah berikut:

```bash
# 1. Pengujian unit (node:test via tsx)
npx --yes tsx --test src/utils/examEngine.test.ts

# 2. Pengecekan tipe TypeScript
npm run lint

# 3. Build produksi Vite
npm run build
```

Catatan TypeScript: `tsconfig.json` tidak mengaktifkan `strictNullChecks`, namun tetap tangani properti opsional secara aman dengan pemeriksaan eksplisit atau nilai fallback.
