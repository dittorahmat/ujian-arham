# Cerdas 5 — Aplikasi Ujian Kelas 5 SD

Aplikasi web interaktif untuk latihan dan simulasi **Asesmen Sumatif Akhir Semester (ASAS) Ganjil Kelas 5 SD** (Kurikulum Merdeka — PKBM HAQI School, Tahun Pelajaran 2026/2027). Seluruh bank soal, format penilaian, dan diagram SVG disusun tepat mengikuti dokumen **Kisi-Kisi ASAS Ganjil Kelas V** untuk 7 mata pelajaran serta dirancang ramah layar ponsel (*mobile-friendly*) maupun desktop.

## Daftar Mata Pelajaran & Distribusi Soal

| Mata Pelajaran | Materi Pokok Kisi-Kisi | Bank Soal | Soal / Sesi | Format per Sesi | Durasi |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **IPAS** | Bunyi & Pendengaran (sumber/perambatan, sifat gelombang, pemantulan/gema, audiosonik–infrasonik–ultrasonik, bagian telinga, kesehatan & percobaan) | 36 soal | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Matematika** | KPK, FPB & Pecahan (bilangan prima & pohon faktor, FPB, KPK & soal cerita berulang, perbedaan FPB/KPK, ubah bentuk pecahan, bandingkan pecahan `>`, `=`, `<`) | **Dinamis** (parametrik) | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Bahasa Indonesia** | Ide pokok & kalimat utama, isi & pesan teks wawancara, idiom, sikap & persiapan wawancara, kata tanya 5W+1H | 36 soal | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Pendidikan Pancasila** | Keragaman budaya & Bhinneka Tunggal Ika, ragam budaya daerah, sikap terhadap perbedaan, provinsi & ibu kota, pelestarian budaya, sila-sila Pancasila | 36 soal | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Bahasa Inggris** | *Describing People*: *Body Shape*, *Hair*, *Face/Eyes/Skin/Facial Hair*, *Reading Descriptive Text*, *Writing & Speaking* | 36 soal | 10 soal | 5 PG · 3 Isian · 2 Uraian | 20 mnt |
| **PAI** | Menyayangi Anak Yatim (Al-Ma'un), Asmaulhusna (*Al-Qawiyyu, Al-Qayyum, Al-Muhyi, Al-Mumit, Al-Ba'its*), Aku Anak Saleh (*birrul walidain*, adab guru, jujur, khalifah), Hidup Lapang dengan Berbagi (zakat, infak, sedekah, hadiah) | 38 soal | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Bahasa Arab** | `أَعْضَاءُ الْجِسْمِ` (Anggota Tubuh & kata tunjuk berpasangan/tunggal) dan `حَدِيقَةُ الْحَيَوَانَاتِ` (Kebun Binatang & kalimat sederhana) | 38 soal | 10 soal | 6 PG · 2 Isian · 2 Uraian | 20 mnt |
| **Tryout Campuran** | Gabungan seimbang 2 soal acak dari seluruh 7 mata pelajaran | 220+ & dinamis | 14 soal | Campuran 7 mapel | 25 mnt |

Dokumen kisi-kisi resmi dapat diunduh langsung dari halaman Beranda atau Panduan melalui berkas `public/assets/aistudio/KISI-KISI_ASAS_KELAS_5_GANJIL_c8e5afa7.pdf`.

## Fitur Utama

- **Soal Acak & Anti-Duplikat Setiap Sesi**:
  - **220 soal terkurasi** (minimal 3× kuota sesi untuk tiap mapel) dengan pelacakan `localStorage` (`cerdas5_seen_questions_v2`) sehingga **3 sesi berturut-turut** tidak mengulang soal yang sama.
  - **Pengacakan otomatis urutan soal & posisi opsi A–D** setiap kali ujian atau latihan dimulai.
  - **Generator Matematika Dinamis** (`src/utils/mathGenerator.ts`) yang membangkitkan pohon faktor, pasangan FPB/KPK, soal cerita KPK, pecahan campuran/biasa, serta pasangan perbandingan pecahan secara baru setiap sesi.
- **Mode Ujian & Mode Latihan**:
  - **Mode Ujian**: Hitung mundur waktu, penanda ragu-ragu, dan pembahasan lengkap tampil setelah ujian dikumpulkan.
  - **Mode Latihan**: Tanpa batas waktu dengan tombol periksa jawaban & pembahasan langsung di tiap soal.
- **Diagram Edukatif & Kertas Coretan**:
  - Diagram SVG bawaan untuk anatomi telinga (`ear_anatomy`), perbandingan gelombang bunyi (`sound_wave`), pohon faktor dinamis (`factor_tree`), batang pecahan (`fraction_compare`), dan ilustrasi *Describing People* (`person_body_shape`, `person_hair`, `person_face`).
  - **Kertas Coretan** berpetak interaktif (mendukung mouse & layar sentuh) untuk menghitung pohon faktor, FPB/KPK, dan pecahan.
- **Ramah Ponsel (*Mobile-Friendly*) & Pintasan Keyboard**:
  - Navigasi bawah khusus jempol (*thumb-zone*) dan laci bawah (*bottom sheet*) untuk daftar nomor soal & kertas coretan pada ponsel, tanpa geser menyamping.
  - Pintasan keyboard di desktop: tombol `A–D` untuk memilih jawaban pilihan ganda, panah `←` / `→` untuk berpindah soal, dan `Esc` untuk menutup modal/menu.
- **Rapor, Cetak & Riwayat Lokal**:
  - Penilaian otomatis per topik kisi-kisi dengan predikat nilai (**85–100** Sangat Baik, **70–84** Baik, **55–69** Cukup, **0–54** Perlu Bimbingan), cetak rapor (`window.print()`), dan riwayat tersimpan di perangkat (`cerdas5_exam_history_v2`).

## Menjalankan Secara Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan (port 3000)
npm run dev

# 3. Jalankan pengujian unit logika ujian & generator Matematika
npx --yes tsx --test src/utils/examEngine.test.ts

# 4. Pemeriksaan tipe TypeScript & build produksi
npm run lint
npm run build
```

## Struktur Proyek

```text
├── public/assets/aistudio/      # Dokumen PDF Kisi-Kisi ASAS Ganjil Kelas 5
├── src/
│   ├── components/
│   │   ├── TopBar.tsx           # Header responsif + menu drawer seluler
│   │   ├── HomeView.tsx         # Pengaturan siswa, mode, dan katalog 7 mapel + tryout
│   │   ├── ExamWorkspace.tsx    # Ruang ujian, bottom bar seluler & bottom sheet
│   │   ├── QuestionDiagram.tsx  # Diagram SVG (telinga, gelombang bunyi, pohon faktor, pecahan, orang)
│   │   ├── ScratchpadCanvas.tsx # Kertas coretan berpetak (mouse & touch)
│   │   ├── ResultView.tsx       # Rapor skor, penguasaan per topik, dan ulasan soal
│   │   ├── HistoryView.tsx      # Riwayat nilai (kartu di ponsel, tabel di desktop)
│   │   └── GuideView.tsx        # Panduan ujian & tautan unduh kisi-kisi PDF
│   ├── data/
│   │   ├── subjects.ts          # Metadata 7 mata pelajaran & Tryout Campuran
│   │   ├── ipasQuestions.ts     # Bank soal IPAS (Bunyi & Pendengaran)
│   │   ├── bindoQuestions.ts    # Bank soal B. Indonesia (Ide Pokok, Wawancara, Idiom, 5W+1H)
│   │   ├── pancasilaQuestions.ts# Bank soal Pendidikan Pancasila (Keragaman Budaya & Sila)
│   │   ├── englishQuestions.ts  # Bank soal B. Inggris (Describing People)
│   │   ├── paiQuestions.ts      # Bank soal PAI Kelas V (Anak Yatim, Asmaulhusna, Saleh, Berbagi)
│   │   ├── arabQuestions.ts     # Bank soal B. Arab (Anggota Tubuh & Kebun Binatang)
│   │   └── questions.ts         # Agregator bank soal terkurasi
│   ├── types/exam.ts            # Definisi tipe TypeScript
│   └── utils/
│       ├── mathGenerator.ts     # Generator soal Matematika dinamis (KPK, FPB, Pecahan)
│       ├── examEngine.ts        # Pemilihan soal anti-duplikat, penilaian & localStorage
│       └── examEngine.test.ts   # Pengujian unit (node:test)
└── vite.config.ts
```
