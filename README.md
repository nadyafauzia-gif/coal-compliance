# Compliance Perizinan Tambang Batubara

Dashboard edukatif dan alat bantu kontrol internal untuk kepatuhan perizinan usaha pertambangan batubara di Indonesia. Dashboard ini menyesuaikan diri dengan **tahap kegiatan** dan **karakteristik kegiatan** yang dipilih perusahaan, lalu menunjukkan:

- izin dan dokumen yang harus dilengkapi, beserta konsekuensi hukum bila belum ada;
- kelengkapan dokumen RKAB tahap operasi produksi per matrik dan aspek evaluasi (Kepmen ESDM 341.K/2025);
- timeline pengurusan dari tanggal mulai pengajuan, berdasarkan batas waktu layanan (SLA) dalam regulasi, termasuk jalur kritis dan jendela pengajuan RKAB;
- peta keterkaitan antar izin dan simulasi dampak bila satu izin belum terpenuhi;
- kalender kepatuhan tahunan (tenggat, jendela pengajuan, laporan berkala & khusus, jangka waktu sanksi) dan peta status regulasi;
- **Data & laporan** (tombol di kanan atas): ekspor isian ke Excel (.xlsx), muat kembali dari Excel dengan tabel perbandingan dan tombol "Ekspor cadangan dulu" sebelum diterapkan, serta **laporan manajemen Word (.docx)** dalam bahasa Indonesia atau Inggris: ringkasan eksekutif, kesiapan perizinan, jalur kritis & Gantt, kesiapan RKAB, paparan hukum dengan saran pengendalian, gerbang & kewajiban finansial, rencana aksi (PIC & target), dan lampiran A–E. Di Chrome/Edge muncul jendela untuk memilih folder dan nama file; browser lain menyimpan ke folder unduhan;
- **Perpanjangan IUP** (menu baru): tanggal terbit/berakhir IUP OP diisi sekali di Profil kegiatan (langkah 4), peringatan bila sisa umur IUP OP di bawah ambang (bawaan 3 tahun), status jendela pengajuan (PP 96/2021 Pasal 59: paling cepat 5 tahun, paling lambat 1 tahun sebelum berakhir), Timeline Gantt khusus perpanjangan, dokumen permohonan dengan PIC & target, kesiapan kinerja, dan kewajiban setelah SK. Jendela perpanjangan juga tampil di Kalender; sisa masa izin di Reklamasi terisi otomatis;
- **Dua bahasa (ID | EN)**: tombol di kanan atas. Menu, status, nama izin, dan isi laporan diterjemahkan; teks pasal, dasar hukum, dan judul regulasi tetap dalam bahasa Indonesia;
- **Status izin 7 tingkat** (Belum dicek, Belum ada, Disiapkan, Diajukan, Lengkap, Kedaluwarsa, Tidak berlaku) serta **PIC & target** per izin di detail Checklist, yang dibandingkan dengan jadwal model;
- **menu Reklamasi**: simulasi jaminan reklamasi dari standar biaya reklamasi (SBR) per provinsi 2025–2035 dan wilayah laut, termasuk penyesuaian jaminan lama dan jadwal penempatan (Kepmen ESDM 442.K/2026 Lampiran II);
- **modul Pelabuhan**: kebutuhan dokumen persetujuan Tersus untuk sementara melayani kepentingan umum (Permenhub PM 52/2021), aktif bila pelabuhan perusahaan berstatus demikian atau perusahaan memakai Tersus pihak lain;
- **matriks kepatuhan Permen ESDM 17/2025**: 43 ketentuan Pasal 2–35 dipetakan ke aspek kelengkapan, timeline, checklist izin, kalender, dan sanksi, dengan penilaian mandiri per ketentuan.

> **Disclaimer.** Bahan edukasi, bukan nasihat hukum. Isi disarikan dari regulasi per **21 Oktober 2026** dan dapat berubah. Selalu verifikasi ke JDIH Kementerian ESDM dan instansi penerbit sebelum mengambil keputusan.

---

## Isi repositori

```
.
├── index.html          # Halaman dashboard (markup + gaya)
├── app.js              # Logika dashboard
├── dash-shim.js        # Runtime ringan: memuat data/*.json, menyimpan pilihan di browser
├── data/               # Seluruh konten dashboard (JSON). Nama folder harus huruf kecil: data
│   ├── izin.json           # 42 izin/dokumen/laporan: tahap, kondisi pemicu, dasar hukum, dokumen, SLA, sanksi
│   ├── relasi.json         # Keterkaitan antar izin (prasyarat, mengikat, gerbang, turunan)
│   ├── tahap.json          # 7 tahap kegiatan
│   ├── kondisi.json        # 10 pertanyaan karakteristik kegiatan + dasar hukum tiap pilihan
│   ├── dokumen_rkab.json   # Dokumen RKAB Eksplorasi & OP per matrik (Kepmen 341.K/2025)
│   ├── aspek_rkab.json     # 8 aspek evaluasi RKAB OP
│   ├── syarat_rkab.json    # Syarat Pasal 5 Permen ESDM 17/2025 (Eksplorasi & OP)
│   ├── sanksi.json         # Konsekuensi hukum (pidana & administratif)
│   ├── eskalasi.json       # Tangga sanksi administratif
│   ├── kalender.json       # Tenggat tahunan, tenggat sejak peristiwa, tata waktu evaluasi RKAB
│   ├── regulasi.json       # Daftar regulasi beserta statusnya
│   ├── permen17.json       # Matriks ketentuan Permen ESDM 17/2025 (pasal, aspek, izin, tenggat, sanksi)
│   ├── skenario_rkab.json  # Skenario lama evaluasi RKAB (Pasal 6, 7, 13)
│   ├── dokumen_pelabuhan.json # Dokumen Tersus untuk kepentingan umum (Permenhub PM 52/2021)
│   ├── pelabuhan_info.json    # Alur persetujuan & risiko Tersus untuk kepentingan umum
│   ├── sbr.json               # Standar biaya reklamasi per provinsi & laut (Kepmen 442.K/2026 Lampiran II)
│   ├── reklamasi_info.json    # Perubahan 344 → 442, ketentuan baru, asumsi simulasi
│   ├── perpanjangan_info.json # Ketentuan, dokumen, indikator kinerja, dan kewajiban perpanjangan IUP OP
│   └── i18n_en.json           # Kamus tampilan Indonesia → Inggris (dibuat oleh tools/i18n_en.py)
├── tools/gen_data.py   # Skrip sumber yang menghasilkan file data/*.json
├── tools/i18n_en.py    # Kamus terjemahan; jalankan: python tools/i18n_en.py data/i18n_en.json
└── .nojekyll           # Agar GitHub Pages menyajikan file apa adanya
```

Tidak ada proses build. Semua file statis; satu-satunya dependensi eksternal adalah **d3 v7** (dari CDN jsDelivr) dan font dari Google Fonts.

---

## Deploy ke GitHub Pages

1. Buat repositori baru di GitHub, misalnya `compliance-tambang-batubara`.
2. Unggah seluruh isi folder ini ke branch `main` (lewat tombol **Add file → Upload files**, atau dengan git):
   ```bash
   git init
   git add .
   git commit -m "Dashboard compliance perizinan tambang batubara"
   git branch -M main
   git remote add origin https://github.com/<username>/compliance-tambang-batubara.git
   git push -u origin main
   ```
3. Buka **Settings → Pages**. Pada **Build and deployment**, pilih **Source: Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu 1–2 menit. Dashboard tersedia di `https://<username>.github.io/compliance-tambang-batubara/`.

**Catatan visibilitas:** di akun GitHub gratis, GitHub Pages hanya untuk repositori **publik**, sehingga siapa pun yang tahu tautannya dapat membuka dashboard dan isi `data/`. Isi bawaan hanya berupa ringkasan regulasi publik. **Jangan menyimpan data internal perusahaan** (status izin aktual, nomor SK, nilai jaminan) di folder `data/` repositori publik. Status yang diisi pengguna di dashboard tidak dikirim ke mana pun; status itu tersimpan di browser masing-masing pengguna.

---

## Menjalankan secara lokal

Dashboard memuat file JSON dengan `fetch`, sehingga **tidak bisa dibuka langsung dengan klik dua kali** (`file://`). Jalankan server lokal dari folder repositori:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

---

## Cara pakai singkat

Tampilan memakai gaya **Soft & Friendly**: menu ikon di kiri, pilihan teks di bagian atas tiap halaman, kartu dan tombol berbayangan lembut, serta tombol tema terang/gelap di bawah menu.

1. Buka **Profil kegiatan** (ikon orang, atau tombol *Ubah profil* di kanan atas). Pilih **tahap kegiatan** pada jalur 7 tahap, jawab **karakteristik kegiatan** (hanya pertanyaan yang relevan dengan tahap yang tampil), lalu isi **tanggal mulai pengajuan**. Panel kanan langsung menunjukkan perkiraan tanggal siap dan izin yang dipicu.
2. Menu ikon di kiri: Ringkasan, Profil kegiatan, Checklist izin, Timeline, Keterkaitan, Dokumen RKAB, Pelabuhan, Reklamasi, Kalender, Permen 17, Regulasi. Arahkan kursor ke ikon untuk melihat namanya.
3. Di atas tiap halaman ada pilihan bagian, misalnya Ringkasan: Ikhtisar · Yang harus dilengkapi · Risiko & gerbang · Permen 17/2025 · Sorotan regulasi.
4. Tandai **status** tiap izin di Checklist, centang **dokumen RKAB** yang siap, dan ubah status dokumen di menu **Pelabuhan**. Ringkasan, timeline, dan risiko hukum ikut diperbarui.
5. Tombol bulat di kanan atas: kaca pembesar membuka pencarian izin, lonceng membuka Kalender (titik merah bila tenggat laporan triwulanan tinggal 30 hari atau kurang).

Pilihan profil, bahasa tampilan, status izin, PIC & target, centang dokumen dan butir laporan, penilaian Permen 17, status dokumen pelabuhan, isian simulasi jaminan reklamasi, pilihan tema, dan durasi yang diubah **tersimpan di localStorage browser** pengguna masing-masing. Data ini tidak dibagikan antar pengguna atau antar perangkat. Tombol **Hapus data tersimpan** ada di bagian bawah halaman.

---

## Memperbarui konten

Konten ada di `data/*.json` dan bisa diedit langsung. Beberapa kolom penting di `izin.json`:

| Kolom | Arti |
|---|---|
| `tahap` | Tahap yang membutuhkan izin ini, misalnya `"T4,T5,T6"` |
| `sifat` | `Wajib`, `Kondisional`, atau `Tujuan` (titik mulai kegiatan fisik) |
| `kondisi_key` | Flag pemicu izin kondisional (harus cocok dengan kolom `flags` di `kondisi.json`) |
| `durasi`, `durasi_satuan` | Lama pengurusan (`hari kerja` / `hari kalender`); `null` untuk kewajiban berulang |
| `durasi_jenis` | `Regulasi` (SLA tertulis) atau `Estimasi` (SLA tidak ditemukan) |
| `sanksi_ids` | Rujukan ke `sanksi.json` |

Keterkaitan antar izin, yang menentukan urutan di timeline dan peta, diatur di `relasi.json` dengan kolom `dari`, `ke`, dan `jenis`.

Cara lain adalah mengubah `tools/gen_data.py` lalu menjalankan:

```bash
python tools/gen_data.py data
```

Perintah ini menulis ulang **semua** file di `data/`, jadi pilih salah satu cara saja (edit JSON langsung atau lewat skrip) agar perubahan tidak tertimpa.

---

## Asumsi dan keterbatasan

- **Durasi timeline** adalah batas waktu layanan pemerintah sejak dokumen dinyatakan lengkap. Waktu penyusunan dokumen oleh perusahaan **tidak termasuk**, kecuali item yang ditandai pihak "Perusahaan".
- Durasi bertanda **Estimasi** dipakai untuk izin yang SLA-nya tidak ditemukan dalam regulasi yang ditelusuri: studi kelayakan, IUP OP, KTT, pertek/SLO, bahan peledak, Tersus, SDA, Andalalin, IUJP, dan pencampuran batubara. Angkanya bisa diubah di tab Timeline.
- **Hari kerja** dihitung Senin–Jumat, belum memperhitungkan libur nasional dan cuti bersama.
- Aturan **jendela RKAB** mengikuti Permen ESDM 17/2025 Pasal 4: pengajuan 1 Oktober–15 November untuk tahun berikutnya; paling lambat 30 hari sejak IUP/perpanjangan terbit; bila izin terbit setelah 15 November, sebelum akhir tahun dan berlaku tahun berikutnya.
- **Skenario evaluasi RKAB** (13, 20, 29, atau 58 hari kerja) adalah interpretasi Pasal 6, 7 dan 13. Pasal 6 menyebut batas per tahap, bukan total; total per skenario adalah perhitungan dashboard ini.
- **Skor kepatuhan Permen 17** adalah penilaian mandiri pengguna, bukan hasil audit.
- Pemetaan izin kondisional dan sanksi adalah ringkasan. Beberapa butir perlu diverifikasi ke teks resmi: ketentuan DMO tahunan, ancaman pidana lingkungan/kehutanan, dan ketentuan teknis pencampuran batubara yang menunggu Kepmen pelaksana.

---

## Regulasi utama yang dirujuk

- UU 4/2009 jo UU 3/2020 jo UU 2/2025 (Minerba); PP 96/2021 jo PP 25/2024 jo PP 39/2025
- PP 28/2025 (Perizinan Berusaha Berbasis Risiko: SLA AMDAL, KKPR, PPKH)
- UU 17/2008 tentang Pelayaran beserta perubahannya; PP 31/2021; Permenhub PM 52/2021 (Terminal Khusus & TUKS, termasuk Tersus untuk kepentingan umum)
- Permen ESDM 17/2025 jo Permen ESDM 6/2026 (RKAB & pelaporan)
- Kepmen ESDM 341.K/MB.01/MEM.B/2025 (pedoman teknis RKAB), menggantikan acuan Kepmen 373.K/2023
- Kepmen ESDM 442.K/MB.01/MEM.B/2026 (reklamasi & pascatambang; mencabut Kepmen 344.K/2025 sejak 26 November 2026)
- Kepmen ESDM 365.K/MB.01/MEM.B/2026 (kontraktor afiliasi & jasa pertambangan lokal)
- Permen ESDM 26/2018 dan Kepmen ESDM 1827 K/30/MEM/2018 (kaidah pertambangan yang baik)
- UU 32/2009, UU 41/1999, UU 18/2013 (masing-masing jo UU 6/2023); PP 22/2021, PP 23/2021, PP 24/2021 jo PP 45/2025, PP 21/2021

Daftar lengkap beserta status dan tautan sumber ada di tab **Regulasi** dan file `data/regulasi.json`.

---

## Lisensi

Tambahkan lisensi sesuai kebutuhan organisasi Anda sebelum dipublikasikan, misalnya MIT untuk kode dan CC BY 4.0 untuk konten.
