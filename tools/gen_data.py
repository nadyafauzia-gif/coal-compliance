import json, os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

FASE = {
    "F1": "Korporasi & wilayah",
    "F2": "Teknis & geologi",
    "F3": "Tata ruang & lingkungan",
    "F4": "Lahan, hutan & laut",
    "F5": "Finansial & jaminan",
    "F6": "Gerbang RKAB",
    "F7": "Operasional & penjualan",
}

def I(id, fase, urut, nama, singkat, instansi, dasar, sifat, masa, rkab, dokumen, fungsi, konsekuensi, sanksi="", kondisi="", tenggat=""):
    return dict(id=id, fase=fase, fase_nama=FASE[fase], urut=urut, nama=nama, singkat=singkat,
                instansi=instansi, dasar_hukum=dasar, sifat=sifat, kondisi=kondisi, masa_berlaku=masa,
                syarat_rkab=rkab, tenggat=tenggat, dokumen=" | ".join(dokumen), fungsi=fungsi,
                konsekuensi=konsekuensi, sanksi_ids=sanksi, status_awal="Belum dicek")

izin = [
 I("I01","F1",1,"Badan usaha & NIB (OSS)","NIB / OSS",
   "Kementerian Investasi/BKPM (OSS), Kementerian Hukum",
   "PP 28/2025 (perizinan berusaha berbasis risiko); Permen ESDM 7/2026; PP 39/2025 (modal minimum & kompetensi pengurus)",
   "Wajib","Selama badan usaha berdiri; data wajib dimutakhirkan","Ya",
   ["Akta pendirian & perubahan terakhir + SK Kementerian Hukum","NIB dengan KBLI pertambangan batubara",
    "NPWP badan & status konfirmasi wajib pajak","Susunan direksi, komisaris, pemegang saham & pemilik manfaat",
    "Bukti pemenuhan modal & kompetensi pengurus sesuai PP 39/2025"],
   "Identitas hukum perusahaan. Persyaratan administratif RKAB tidak lagi diunggah manual, melainkan ditarik otomatis dari OSS, sehingga data OSS yang tidak mutakhir langsung menghambat RKAB.",
   "Data OSS tidak sinkron membuat RKAB dikembalikan. Peralihan saham atau pengendali tanpa persetujuan berisiko pidana.",
   "S05"),
 I("I02","F1",2,"WIUP & koordinat terdaftar","WIUP",
   "Kementerian ESDM – Ditjen Minerba (MODI/MinerbaOne)",
   "UU 4/2009 jo UU 3/2020 jo UU 2/2025; PP 25/2023 (Wilayah Pertambangan); PP 39/2025",
   "Wajib","Mengikuti IUP","Tidak langsung",
   ["Peta & daftar koordinat WIUP","Shapefile batas WIUP yang terdaftar di MODI",
    "Bukti bebas tumpang tindih dengan WIUP lain, kawasan konservasi, dan tata ruang"],
   "Batas hukum tempat semua kegiatan boleh dilakukan. Peta RKAB, AMDAL, dan PPKH seluruhnya di-overlay terhadap batas ini.",
   "Menambang di luar WIUP sama dengan menambang tanpa izin. IUP terbitan sebelum UU 2/2025 yang bermasalah tumpang tindih dicabut dan wilayahnya kembali ke negara (PP 39/2025).",
   "S01"),
 I("I03","F1",3,"IUP Eksplorasi (riwayat tahap)","IUP Eksplorasi",
   "Menteri ESDM",
   "PP 96/2021 jo PP 25/2024 jo PP 39/2025; Permen ESDM 17/2025 Pasal 19 ayat (3)",
   "Wajib","Batubara: hingga 7 tahun","Tidak",
   ["SK IUP Eksplorasi","Laporan berkala kegiatan eksplorasi","Laporan akhir: laporan lengkap eksplorasi & laporan studi kelayakan",
    "Bukti iuran tetap tahap eksplorasi","Bukti jaminan reklamasi tahap eksplorasi"],
   "Tahap yang menghasilkan data sumber daya, cadangan, dan studi kelayakan, yaitu bahan wajib untuk naik ke IUP Operasi Produksi.",
   "Memegang IUP Eksplorasi tetapi melakukan kegiatan operasi produksi adalah tindak pidana.",
   "S03"),
 I("I04","F1",4,"IUP Operasi Produksi","IUP OP",
   "Menteri ESDM (melalui OSS)",
   "UU 4/2009 jo UU 3/2020 jo UU 2/2025; PP 96/2021 Pasal 36–40 jo PP 39/2025",
   "Wajib","Batubara: 20 tahun, dapat diperpanjang 2 × 10 tahun","Ya",
   ["SK IUP OP beserta peta & koordinat WIUP","Persyaratan administratif peningkatan tahap",
    "Persyaratan teknis: laporan lengkap eksplorasi, studi kelayakan disetujui, rencana reklamasi & pascatambang",
    "Persyaratan lingkungan: persetujuan lingkungan","Persyaratan finansial: laporan keuangan diaudit, bukti iuran tetap"],
   "Memberi hak untuk menambang, tetapi bukan izin untuk mulai menambang. Kegiatan fisik baru sah setelah RKAB disetujui serta lahan, hutan, dan ruang laut selesai.",
   "Menambang tanpa IUP OP diancam pidana. Perpanjangan IUP OP pada tahun berjalan mewajibkan penyesuaian RKAB tahun berjalan (Permen 17/2025 Pasal 10).",
   "S01", tenggat="RKAB pertama paling lambat 30 hari kalender sejak IUP terbit"),

 I("I05","F2",1,"Laporan estimasi sumber daya & cadangan (Competent Person)","Laporan SD & cadangan (CP)",
   "Disusun Competent Person; dievaluasi Ditjen Minerba",
   "Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 2; Kepmen ESDM 341.K/MB.01/MEM.B/2025",
   "Wajib","Dimutakhirkan untuk setiap pengajuan RKAB","Ya",
   ["Laporan estimasi sumber daya & cadangan bertanda tangan Competent Person","Bukti registrasi/keanggotaan Competent Person",
    "Database bor & model geologi","Rekonsiliasi cadangan terhadap produksi kumulatif"],
   "Menjadi dasar tonase yang boleh direncanakan. Rencana produksi yang tidak didukung cadangan tidak akan lolos evaluasi.",
   "Tanpa laporan CP, syarat RKAB tidak terpenuhi. Dokumen yang tidak sah dapat berujung pencabutan izin tanpa peringatan.",
   "S09,S02"),
 I("I06","F2",2,"Persetujuan studi kelayakan","Studi kelayakan",
   "Menteri ESDM – Ditjen Minerba",
   "PP 96/2021; Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 7–8 & Pasal 34",
   "Wajib","Sepanjang umur tambang; wajib diubah bila kondisi Pasal 34 terjadi","Ya",
   ["Dokumen studi kelayakan & surat persetujuannya","Kapasitas produksi maksimum tahunan","Rencana lokasi penambangan, disposal & rona akhir",
    "Metode penambangan","Skema komersial/keekonomian batubara"],
   "Plafon pertama: tingkat produksi dan lokasi tambang di RKAB tidak boleh melebihi kapasitas dan lokasi dalam studi kelayakan.",
   "Penambahan cadangan, perubahan metode, rona akhir, kapasitas, atau skema keekonomian tanpa persetujuan perubahan studi kelayakan membuat RKAB ditolak.",
   "S11"),
 I("I07","F2",3,"Pengesahan Kepala Teknik Tambang (KTT)","KTT",
   "Kepala Inspektur Tambang",
   "Permen ESDM 26/2018; Kepmen ESDM 1827 K/30/MEM/2018; Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 5",
   "Wajib","Melekat pada orang; diganti bila KTT berhenti","Ya",
   ["SK pengesahan KTT dari Kepala Inspektur Tambang","Sertifikat kompetensi pengawas operasional sesuai skala",
    "Struktur organisasi keselamatan & pengawas operasional","Pengesahan PJO kontraktor oleh KTT"],
   "Penanggung jawab tertinggi keselamatan dan teknis di lapangan. Tanpa KTT, RKAB tidak dapat diajukan.",
   "Kegiatan tanpa KTT yang disahkan berisiko penghentian sementara, dan RKAB tidak memenuhi syarat.",
   "S16,S11"),
 I("I08","F2",4,"Persetujuan rencana reklamasi tahap OP","Rencana reklamasi",
   "Dirjen Minerba (pelimpahan Kepmen 344.K/2025)",
   "PP 78/2010; Permen ESDM 26/2018; Kepmen ESDM 344.K/MB.01/MEM.B/2025",
   "Wajib","Per periode 5 tahun","Tidak langsung",
   ["Dokumen rencana reklamasi 5 tahunan sesuai format Kepmen 344.K/2025","Peta & shapefile bukaan lahan dan area reklamasi, citra drone terkini",
    "Rencana biaya berdasar standar biaya per provinsi","Kriteria keberhasilan reklamasi","Fasilitas pembibitan (nursery) bagi pemegang AMDAL"],
   "Menentukan besaran jaminan reklamasi. Isinya wajib konsisten dengan studi kelayakan dan dokumen lingkungan.",
   "Bila keberhasilan reklamasi di bawah 60% dua periode berturut-turut, pemerintah menunjuk pihak ketiga dengan biaya ditanggung pemegang izin.",
   "S15", tenggat="Diajukan paling lambat 45 hari kerja setelah IUP OP; perubahan paling lambat 31 Juli"),
 I("I09","F2",5,"Persetujuan rencana pascatambang","Rencana pascatambang",
   "Dirjen Minerba",
   "PP 78/2010; Kepmen ESDM 344.K/MB.01/MEM.B/2025",
   "Wajib","Hingga pascatambang selesai: 5 tahun setelah IUP berakhir (+3 tahun)","Tidak",
   ["Rencana pascatambang: profil wilayah, rona akhir, pembongkaran fasilitas, program sosial-ekonomi, pemantauan, biaya",
    "Surat persetujuan rencana pascatambang","Jadwal penempatan jaminan pascatambang tahunan"],
   "Disusun sejak tahap eksplorasi sebagai prasyarat IUP OP, dan menjadi dasar besaran jaminan pascatambang.",
   "Izin yang berakhir atau dicabut tanpa pascatambang dan jaminannya diancam pidana dan tetap wajib membayar dananya.",
   "S06"),
 I("I10","F2",6,"Peta digital kegiatan (realisasi & rencana)","Peta digital RKAB",
   "Disusun perusahaan; dievaluasi Ditjen Minerba",
   "Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 4; Kepmen ESDM 341.K/MB.01/MEM.B/2025",
   "Wajib","Setiap pengajuan RKAB","Ya",
   ["Peta realisasi & rencana eksplorasi lanjutan","Peta realisasi & rencana penambangan","Peta realisasi & rencana bukaan lahan",
    "Peta kawasan hutan di dalam WIUP sesuai PPKH","Peta rencana penimbunan OB yang di-overlay batas final studi kelayakan/dokumen lingkungan"],
   "Bukti spasial bahwa rencana tahun depan berada di dalam WIUP, studi kelayakan, dokumen lingkungan, dan areal PPKH.",
   "Rencana di luar area yang disetujui membuat RKAB ditolak. Kegiatan hanya boleh di dalam wilayah yang disetujui RKAB (Pasal 9 ayat (2)).",
   "S11"),
 I("I11","F2",7,"Pemasangan & pemeliharaan tanda batas WIUP","Tanda batas WIUP",
   "Perusahaan; dilaporkan ke Ditjen Minerba",
   "Permen ESDM 17/2025 Pasal 19 ayat (2) huruf h & ayat (4) huruf a",
   "Wajib","Dipelihara selama IUP berlaku","Tidak",
   ["Laporan pelaksanaan pemasangan tanda batas","Koordinat patok yang terverifikasi","Laporan pemeliharaan tanda batas dalam laporan berkala"],
   "Membuktikan di lapangan di mana WIUP berakhir, sekaligus melindungi dari klaim tumpang tindih.",
   "Tidak melaporkan pemasangan dan pemeliharaan tanda batas termasuk pelanggaran kewajiban pelaporan.",
   "S11"),
 I("I12","F2",8,"Sistem Manajemen Keselamatan Pertambangan (SMKP)","SMKP",
   "Kepala Inspektur Tambang",
   "Permen ESDM 26/2018; Kepmen ESDM 1827 K/30/MEM/2018; Permen ESDM 17/2025 Pasal 19–20",
   "Wajib","Berkelanjutan; audit internal setiap laporan berkala","Tidak",
   ["Kebijakan & manual SMKP","Laporan audit internal SMKP","Laporan audit eksternal SMKP","Statistik kecelakaan, kejadian berbahaya & penyakit akibat kerja"],
   "Kerangka keselamatan yang hasil auditnya wajib masuk laporan berkala setiap triwulan.",
   "Audit yang tidak dilaporkan memicu sanksi administratif bertingkat.",
   "S11,S18"),
 I("I13","F2",9,"Persetujuan gudang & penggunaan bahan peledak","Bahan peledak",
   "Kepala Inspektur Tambang & Polri",
   "Permen ESDM 26/2018; Permen ESDM 17/2025 Pasal 12 ayat (3) huruf a–b",
   "Kondisional","Mengikuti izin/RKAB berjalan","Lampiran",
   ["Persetujuan gudang bahan peledak","Izin pembelian & penyimpanan dari Polri","Juru ledak bersertifikat",
    "Lampiran RKAB: pembelian/penggunaan bahan peledak & peledakan tidur"],
   "Diperlukan hanya bila metode penambangan memakai peledakan. Lampirannya dapat diubah sewaktu-waktu tanpa mengubah RKAB.",
   "Peledakan tanpa persetujuan menghentikan kegiatan dan berimplikasi pidana di luar UU Minerba.",
   "S11", kondisi="Jika metode penambangan memakai peledakan"),
 I("I14","F2",10,"Lampiran RKAB: BBM & fasilitas impor","Lampiran BBM & impor",
   "Ditjen Minerba",
   "Permen ESDM 17/2025 Pasal 12 ayat (3) huruf c–d",
   "Kondisional","Mengikuti RKAB; dapat diubah sewaktu-waktu","Lampiran",
   ["Rencana penyimpanan/penimbunan bahan bakar cair tahunan","Fasilitas impor, re-ekspor, impor sementara, atau pemindahtanganan barang"],
   "Lampiran persetujuan RKAB untuk fasilitas penunjang.",
   "Fasilitas tanpa lampiran persetujuan tidak dapat digunakan atau diimpor.",
   "S11", kondisi="Jika memiliki tangki BBM atau mengimpor barang modal"),

 I("I15","F3",1,"Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR) darat","KKPR",
   "Kementerian ATR/BPN (melalui OSS)",
   "UU 26/2007 jo UU 6/2023; PP 21/2021",
   "Wajib","Mengikuti kegiatan","Tidak",
   ["Persetujuan/konfirmasi KKPR untuk pit, disposal, hauling road, stockpile & pelabuhan","Bukti kesesuaian dengan RTRW provinsi/kabupaten"],
   "Prasyarat dokumen lingkungan: lokasi harus sesuai tata ruang sebelum AMDAL dinilai.",
   "Tanpa KKPR, persetujuan lingkungan tidak dapat diproses dan kegiatan rawan dinyatakan melanggar tata ruang.",
   "S13"),
 I("I16","F3",2,"Persetujuan lingkungan (AMDAL – SKKL)","Persetujuan lingkungan",
   "Kementerian LH/BPLH atau gubernur/bupati sesuai kewenangan",
   "UU 32/2009 jo UU 6/2023; PP 22/2021; Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 7–8",
   "Wajib","Selama kegiatan; wajib adendum bila kapasitas atau lokasi berubah","Ya",
   ["SK Kelayakan Lingkungan Hidup (SKKL)","ANDAL & RKL-RPL","Laporan pelaksanaan RKL-RPL berkala","Adendum bila kapasitas atau lokasi berubah"],
   "Plafon kedua, bersama studi kelayakan: kapasitas dan lokasi di RKAB tidak boleh melampaui yang tercantum di sini. Rencana reklamasi dan PPKH juga bergantung padanya.",
   "Berusaha tanpa persetujuan lingkungan yang menimbulkan kerusakan diancam pidana, ditambah sanksi administratif hingga pencabutan.",
   "S13"),
 I("I17","F3",3,"Persetujuan teknis & SLO pembuangan air limbah","Pertek & SLO air limbah",
   "Kementerian LH/BPLH atau pemerintah daerah",
   "PP 22/2021; Permen ESDM 17/2025 Pasal 19 ayat (2) huruf b",
   "Wajib","Selama ada pembuangan air limbah","Tidak",
   ["Persetujuan teknis pembuangan air limbah (titik penaatan settling pond)","Surat Kelayakan Operasional (SLO)",
    "Hasil pemantauan kualitas air limbah (dilaporkan triwulanan)"],
   "Air tambang dan limbah domestik hanya boleh dibuang setelah pertek dan SLO terbit, dan kualitasnya dilaporkan dalam laporan berkala.",
   "Membuang air limbah tanpa pertek atau melampaui baku mutu memicu sanksi administratif dan, bila berulang, pidana.",
   "S14"),
 I("I18","F3",4,"Rincian teknis penyimpanan Limbah B3","TPS Limbah B3",
   "Kementerian LH/BPLH (melalui OSS)",
   "PP 22/2021",
   "Wajib","Selama menghasilkan limbah B3","Tidak",
   ["Rincian teknis TPS Limbah B3","Manifest elektronik pengangkutan","Kontrak dengan pengangkut/pengolah berizin","Logbook & neraca limbah B3"],
   "Oli bekas, aki, dan majun terkontaminasi dari armada tambang wajib disimpan dan diserahkan sesuai ketentuan.",
   "Pengelolaan limbah B3 yang tidak sesuai memicu sanksi administratif dan pidana lingkungan.",
   "S14"),
 I("I19","F3",5,"Persetujuan penggunaan sumber daya air","Izin sumber daya air",
   "Kementerian PU / Balai Wilayah Sungai",
   "UU 17/2019 tentang Sumber Daya Air",
   "Kondisional","Sesuai masa persetujuan","Tidak",
   ["Persetujuan penggunaan air permukaan/air tanah","Rencana kebutuhan air (washing, penyiraman jalan, domestik)"],
   "Diperlukan bila mengambil air sungai atau air tanah untuk operasi.",
   "Pengambilan air tanpa persetujuan dapat dihentikan dan dikenai sanksi.",
   "", kondisi="Jika mengambil air permukaan atau air tanah"),
 I("I20","F3",6,"Andalalin & penggunaan/persilangan jalan umum","Andalalin",
   "Kementerian Perhubungan / Dinas Perhubungan",
   "UU 22/2009 tentang Lalu Lintas dan Angkutan Jalan; ketentuan jalan pertambangan UU Minerba",
   "Kondisional","Sesuai persetujuan","Tidak",
   ["Dokumen analisis dampak lalu lintas","Persetujuan persilangan (crossing) atau penggunaan jalan umum"],
   "Diperlukan bila hauling melintasi atau memakai jalan umum.",
   "Hauling di jalan umum tanpa persetujuan dapat dihentikan aparat.",
   "", kondisi="Jika hauling memakai atau menyilang jalan umum"),

 I("I21","F4",1,"Persetujuan Penggunaan Kawasan Hutan (PPKH)","PPKH",
   "Kementerian Kehutanan",
   "UU 41/1999 jo UU 6/2023; PP 23/2021; Permen ESDM 17/2025 Pasal 5, 9 & 16 ayat (1) huruf d",
   "Kondisional","Mengikuti masa PPKH/IUP","Ya",
   ["SK PPKH & peta lampirannya","Berita acara tata batas areal PPKH","Bukti PNBP penggunaan kawasan hutan",
    "Bukti pemenuhan kewajiban rehabilitasi DAS/kompensasi","Laporan pemenuhan kewajiban PPKH"],
   "Peta kawasan hutan menjadi syarat RKAB, dan PPKH adalah gerbang kegiatan fisik: RKAB yang sudah disetujui pun belum boleh dijalankan di kawasan hutan tanpa PPKH.",
   "Menambang di kawasan hutan tanpa PPKH diancam pidana kehutanan dan denda administratif penertiban kawasan hutan.",
   "S12,S11", kondisi="Jika WIUP berada di kawasan hutan produksi atau hutan lindung (hutan lindung hanya tambang bawah tanah)"),
 I("I22","F4",2,"Penyelesaian hak atas tanah","Hak atas tanah",
   "Perusahaan bersama pemegang hak; Kementerian ATR/BPN",
   "UU 4/2009 jo UU 2/2025 (penyelesaian hak atas tanah); Permen ESDM 17/2025 Pasal 9 & 16 ayat (1) huruf d",
   "Wajib","Sebelum kegiatan di bidang tanah tersebut","Tidak",
   ["Perjanjian/berita acara pembebasan, ganti rugi, sewa, atau pinjam pakai","Peta bidang & daftar nominatif pemilik",
    "Bukti pembayaran kompensasi","Dokumen penyelesaian klaim masyarakat"],
   "Gerbang kegiatan fisik: pit, disposal, dan jalan hanya boleh dibuka di bidang tanah yang haknya sudah selesai.",
   "Kegiatan di tanah yang belum diselesaikan dilarang meskipun RKAB disetujui, dan memicu konflik sosial.",
   "S11"),
 I("I23","F4",3,"Persetujuan pemanfaatan ruang laut (KKPRL)","KKPRL",
   "Kementerian Kelautan dan Perikanan",
   "UU 1/2014 jo UU 6/2023; PP 21/2021; Permen ESDM 17/2025 Pasal 9 & 16 ayat (1) huruf d",
   "Kondisional","Sesuai masa persetujuan","Tidak",
   ["Persetujuan KKPRL untuk jetty, terminal, alur, atau kegiatan di pesisir/laut"],
   "Gerbang kegiatan fisik untuk fasilitas di laut atau pesisir.",
   "Membangun jetty atau beraktivitas di ruang laut tanpa KKPRL dilarang meskipun RKAB disetujui.",
   "S11", kondisi="Jika ada jetty, terminal, atau kegiatan di ruang laut"),

 I("I24","F5",1,"Bukti pembayaran PNBP (iuran tetap & royalti)","PNBP",
   "Ditjen Minerba / Kementerian Keuangan (e-PNBP)",
   "UU 9/2018 tentang PNBP; PP 19/2025; Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 3",
   "Wajib","Iuran tetap tahunan; royalti per penjualan","Ya",
   ["Bukti setor iuran tetap tahun berjalan","Bukti setor royalti/iuran produksi","Rekonsiliasi PNBP tanpa tunggakan"],
   "Tunggakan PNBP menjadi salah satu alasan RKAB tidak disetujui.",
   "RKAB tidak memenuhi syarat. Royalti atas produksi berlebih tetap wajib dibayar meski kegiatan dihentikan.",
   "S11,S10"),
 I("I25","F5",2,"Jaminan reklamasi (deposito berjangka)","Jaminan reklamasi",
   "Ditjen Minerba; bank pemerintah",
   "PP 78/2010; Kepmen ESDM 344.K/MB.01/MEM.B/2025; Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 6",
   "Wajib","Per periode rencana reklamasi","Ya",
   ["Bilyet deposito berjangka atas nama Dirjen Minerba/gubernur qq perusahaan (Rp atau USD)","Penetapan besaran jaminan",
    "Bukti penempatan untuk 1 tahun sebelum tahun permohonan RKAB","Pengalihan jaminan bentuk lama (bank garansi, rekening bersama, cadangan akuntansi) ke deposito"],
   "Syarat RKAB. Sejak Kepmen 344.K/2025, jaminan wajib berupa deposito berjangka, tidak lagi bank garansi.",
   "Tanpa bukti penempatan, RKAB tidak memenuhi syarat. Penempatan jaminan tidak menghapus kewajiban melaksanakan reklamasi.",
   "S15,S06", tenggat="Paling lambat 20 hari kerja setelah rencana reklamasi disetujui"),
 I("I26","F5",3,"Jaminan pascatambang","Jaminan pascatambang",
   "Ditjen Minerba; bank pemerintah",
   "PP 78/2010; Kepmen ESDM 344.K/MB.01/MEM.B/2025",
   "Wajib","Ditempatkan tiap tahun hingga 100%","Tidak",
   ["Bukti deposito berjangka jaminan pascatambang tahunan","Jadwal akumulasi hingga 100%"],
   "Harus mencapai 100% paling lambat 2 tahun sebelum IUP OP berakhir.",
   "Kekurangan jaminan saat izin berakhir atau dicabut diancam pidana Pasal 161B.",
   "S06"),
 I("I27","F5",4,"Laporan keuangan diaudit","Laporan keuangan audit",
   "Akuntan publik",
   "PP 96/2021 (persyaratan finansial IUP OP)",
   "Wajib","Tahunan","Tidak",
   ["Laporan keuangan tahun terakhir yang diaudit akuntan publik"],
   "Persyaratan finansial IUP OP dan dasar penyusunan aspek anggaran dalam RKAB.",
   "Persyaratan finansial tidak terpenuhi.",
   ""),

 I("I28","F6",1,"Persetujuan RKAB tahap OP (tahunan)","RKAB OP",
   "Menteri ESDM c.q. Dirjen Minerba (sistem e-RKAB/MinerbaOne)",
   "UU 4/2009 jo UU 3/2020 jo UU 2/2025; Permen ESDM 17/2025 jo Permen ESDM 6/2026; Kepmen ESDM 341.K/MB.01/MEM.B/2025",
   "Wajib","1 tahun kalender","Gerbang",
   ["Dokumen RKAB sesuai format Kepmen 341.K/2025","Pemenuhan 8 syarat Pasal 5 ayat (1) huruf b",
    "Perkiraan produksi sesuai kebutuhan industri/pasar batubara nasional","Surat persetujuan RKAB beserta lampiran"],
   "Gerbang produksi. IUP saja tidak cukup: tanpa RKAB yang disetujui, kegiatan fisik (konstruksi, penambangan, pengangkutan, penjualan) dilarang.",
   "Menambang atau menjual tanpa RKAB dapat langsung dicabut izinnya; produksi melebihi RKAB langsung dihentikan dan kuota tahun berikutnya dipotong.",
   "S09,S10,S11", tenggat="Diajukan 1 Oktober–15 November untuk tahun berikutnya"),
 I("GO","F6",9,"Mulai kegiatan fisik produksi","MULAI PRODUKSI",
   "—","Permen ESDM 17/2025 Pasal 9 & 16","Tujuan","—","—",
   ["Semua gerbang terpenuhi"],
   "Titik akhir: konstruksi, penambangan, pengangkutan, dan penjualan sah dilakukan.",
   "—",""),

 I("I29","F7",1,"IUJP kontraktor & pengesahan PJO","IUJP kontraktor",
   "Menteri ESDM (melalui OSS); PJO disahkan KTT",
   "PP 96/2021; Permen ESDM 17/2025 Pasal 18 & 19 ayat (8)",
   "Kondisional","Mengikuti IUJP kontraktor","Tidak",
   ["IUJP kontraktor sesuai bidang pekerjaan","Kontrak jasa pertambangan","Pengesahan PJO kontraktor","Laporan berkala IUJP triwulanan"],
   "Kontraktor penambangan, hauling, atau reklamasi wajib ber-IUJP, dan PJO-nya berada di bawah KTT.",
   "Memakai kontraktor tanpa IUJP melanggar kaidah teknik dan memicu sanksi bagi pemegang IUP maupun kontraktor.",
   "S11", kondisi="Jika memakai kontraktor jasa pertambangan"),
 I("I30","F7",2,"Laporan berkala & laporan khusus","Pelaporan berkala",
   "Ditjen Minerba (sistem pelaporan Minerba)",
   "Permen ESDM 17/2025 Pasal 18–23 jo Permen ESDM 6/2026",
   "Wajib","Triwulanan; laporan khusus sesaat/1×24 jam","Tidak langsung",
   ["Laporan berkala OP: pelaksanaan RKAB, air limbah, konservasi, kecelakaan & PAK, tenaga kerja, reklamasi, tanda batas, air tambang & geoteknik, peralatan, audit SMKP",
    "Tambahan Permen 6/2026: pelaksanaan pencampuran batubara, kepatuhan pajak & PNBP",
    "Laporan khusus: kecelakaan & kejadian berbahaya (sesaat), kasus lingkungan (1×24 jam), kajian teknis, audit eksternal SMKP"],
   "Laporan sampai triwulan II menjadi prasyarat permohonan perubahan RKAB. Tanggapan pemerintah atas laporan wajib ditindaklanjuti dalam 5 hari kerja.",
   "Tidak melapor memicu peringatan tertulis hingga pencabutan izin.",
   "S11,S18", tenggat="Paling lambat tanggal 15 bulan berikutnya setelah triwulan berakhir"),
 I("I31","F7",3,"Persetujuan pencampuran batubara","Pencampuran batubara",
   "Menteri ESDM",
   "Permen ESDM 6/2026 Pasal 34A–34B",
   "Kondisional","Mengikuti masa RKAB","Tidak",
   ["Persetujuan RKAB pemilik batubara utama & bahan campuran","Perjanjian jual beli","Hasil uji kualitas dari lembaga survei terdaftar",
    "Simulasi mutu sebelum & sesudah pencampuran (nilai kalor, belerang, kadar air, kadar abu)"],
   "Pencampuran hanya untuk memenuhi spesifikasi mutu tertentu dan wajib persetujuan tertulis Menteri terlebih dahulu.",
   "Pencampuran tanpa persetujuan melanggar ketentuan baru; rincian teknis menunggu Kepmen pelaksana.",
   "S17", kondisi="Jika melakukan blending batubara"),
 I("I32","F7",4,"Terminal khusus / TUKS & jetty","Tersus / TUKS",
   "Kementerian Perhubungan (KSOP)",
   "UU 17/2008 tentang Pelayaran beserta perubahannya; PP 31/2021",
   "Kondisional","Sesuai izin operasi","Tidak",
   ["Penetapan lokasi & izin pembangunan terminal","Izin operasi Tersus/TUKS","Persetujuan lingkungan fasilitas pelabuhan"],
   "Diperlukan bila memiliki pelabuhan sendiri; bila menyewa pelabuhan pihak lain, pastikan izin pelabuhan mitra masih berlaku.",
   "Memuat batubara di terminal tanpa izin operasi dapat dihentikan otoritas pelabuhan.",
   "", kondisi="Jika mengoperasikan jetty/terminal sendiri"),
 I("I33","F7",5,"Pemenuhan kebutuhan dalam negeri (DMO) & harga acuan","DMO & harga acuan",
   "Menteri ESDM",
   "UU 4/2009 jo UU 2/2025 (prioritas kebutuhan dalam negeri); Kepmen ESDM tentang pemenuhan kebutuhan batubara dalam negeri yang berlaku",
   "Wajib","Tahunan","Tidak",
   ["Kontrak penjualan domestik","Realisasi DMO dalam laporan berkala","Penggunaan harga acuan dalam transaksi"],
   "RKAB disusun dengan perkiraan produksi yang sesuai kebutuhan nasional; realisasi DMO dipantau setiap tahun.",
   "Tidak memenuhi DMO berisiko sanksi administratif dan kewajiban kompensasi sesuai Kepmen yang berlaku; periksa Kepmen terbaru.",
   ""),
 I("I34","F7",6,"Eksportir terdaftar & devisa hasil ekspor SDA","Ekspor & DHE SDA",
   "Kementerian Perdagangan; Bank Indonesia/Kementerian Keuangan",
   "PP 36/2023 jo PP 8/2025 tentang DHE SDA; ketentuan ekspor batubara Kemendag",
   "Kondisional","Sesuai penetapan","Tidak",
   ["Penetapan eksportir terdaftar batubara","Laporan surveyor","Penempatan DHE SDA pada rekening khusus"],
   "Diperlukan bila menjual ke luar negeri.",
   "Pelanggaran ketentuan DHE berisiko penangguhan pelayanan ekspor.",
   "", kondisi="Jika menjual batubara ke luar negeri"),
]

R = lambda d,k,j,ket: dict(dari=d, ke=k, jenis=j, keterangan=ket, id=f"{d}-{k}")
relasi = [
 R("I01","I02","prasyarat","Badan usaha dan NIB menjadi subjek pemegang WIUP."),
 R("I02","I03","prasyarat","IUP Eksplorasi diberikan atas WIUP yang sah."),
 R("I02","I15","prasyarat","Koordinat WIUP diuji kesesuaiannya dengan tata ruang."),
 R("I02","I11","turunan","Batas WIUP wajib dipasang patok di lapangan."),
 R("I03","I05","turunan","Kegiatan eksplorasi menghasilkan laporan sumber daya dan cadangan."),
 R("I03","I09","turunan","Rencana pascatambang disusun sejak tahap eksplorasi."),
 R("I05","I06","prasyarat","Studi kelayakan dihitung dari cadangan yang dilaporkan Competent Person."),
 R("I15","I16","prasyarat","Dokumen lingkungan hanya dinilai bila lokasi sesuai tata ruang."),
 R("I06","I16","mengikat","Kapasitas produksi dan lokasi tambang harus identik di studi kelayakan dan dokumen lingkungan."),
 R("I06","I08","prasyarat","Rencana reklamasi mengikuti rencana tambang dalam studi kelayakan."),
 R("I16","I08","mengikat","Bentuk dan lokasi reklamasi wajib termuat dalam dokumen lingkungan."),
 R("I06","I09","prasyarat","Rona akhir pascatambang mengikuti studi kelayakan."),
 R("I16","I09","prasyarat","Program pascatambang selaras dengan RKL-RPL."),
 R("I06","I04","prasyarat","Studi kelayakan yang disetujui adalah syarat teknis IUP OP."),
 R("I16","I04","prasyarat","Persetujuan lingkungan adalah syarat lingkungan IUP OP."),
 R("I09","I04","prasyarat","Rencana pascatambang adalah syarat IUP OP."),
 R("I27","I04","prasyarat","Laporan keuangan diaudit adalah syarat finansial IUP OP."),
 R("I04","I08","turunan","Rencana reklamasi OP diajukan paling lambat 45 hari kerja setelah IUP OP."),
 R("I08","I25","turunan","Besaran jaminan reklamasi ditetapkan dari rencana reklamasi yang disetujui."),
 R("I09","I26","turunan","Besaran jaminan pascatambang ditetapkan dari rencana pascatambang."),
 R("I03","I07","prasyarat","KTT disahkan untuk pemegang IUP sebelum kegiatan lapangan."),
 R("I07","I12","turunan","KTT memimpin penerapan SMKP."),
 R("I04","I21","prasyarat","PPKH untuk pertambangan diajukan oleh pemegang IUP."),
 R("I16","I21","prasyarat","PPKH mensyaratkan persetujuan lingkungan."),
 R("I04","I22","turunan","Hak atas tanah diselesaikan sebelum membuka bidang tanah."),
 R("I04","I24","turunan","IUP menimbulkan kewajiban iuran tetap dan royalti."),
 R("I16","I17","turunan","Pertek air limbah mengikuti dokumen lingkungan."),
 R("I16","I18","turunan","Pengelolaan limbah B3 mengikuti dokumen lingkungan."),
 R("I16","I19","prasyarat","Penggunaan air harus tercakup dalam dokumen lingkungan."),
 R("I15","I20","prasyarat","Jalur hauling harus sesuai tata ruang."),
 R("I21","I10","mengikat","Peta kawasan hutan di RKAB harus sama dengan peta PPKH."),
 R("I06","I10","mengikat","Peta rencana tambang tidak boleh keluar dari batas studi kelayakan."),
 R("I01","I28","prasyarat","Data administratif RKAB ditarik dari OSS."),
 R("I04","I28","prasyarat","RKAB OP hanya untuk pemegang IUP OP."),
 R("I05","I28","prasyarat","Syarat RKAB: laporan estimasi sumber daya & cadangan."),
 R("I24","I28","prasyarat","Syarat RKAB: bukti pembayaran PNBP."),
 R("I10","I28","prasyarat","Syarat RKAB: peta digital realisasi & rencana."),
 R("I07","I28","prasyarat","Syarat RKAB: memiliki KTT."),
 R("I25","I28","prasyarat","Syarat RKAB: bukti penempatan jaminan reklamasi."),
 R("I06","I28","mengikat","Produksi & lokasi RKAB tidak melebihi studi kelayakan."),
 R("I16","I28","mengikat","Produksi & lokasi RKAB tidak melebihi izin lingkungan."),
 R("I07","I13","prasyarat","Bahan peledak berada di bawah tanggung jawab KTT."),
 R("I28","I13","turunan","Penggunaan bahan peledak menjadi lampiran RKAB."),
 R("I28","I14","turunan","BBM dan fasilitas impor menjadi lampiran RKAB."),
 R("I07","I29","prasyarat","PJO kontraktor disahkan oleh KTT."),
 R("I15","I32","prasyarat","Lokasi terminal harus sesuai tata ruang."),
 R("I23","I32","prasyarat","Terminal di perairan memerlukan KKPRL."),
 R("I28","GO","gerbang","Tanpa RKAB disetujui, kegiatan fisik dilarang (Pasal 16 ayat (1) huruf a–c)."),
 R("I21","GO","gerbang","RKAB disetujui tetap tidak boleh dijalankan di kawasan hutan tanpa PPKH (Pasal 16 ayat (1) huruf d)."),
 R("I22","GO","gerbang","Kegiatan hanya di tanah yang haknya sudah diselesaikan (Pasal 9 & 16)."),
 R("I23","GO","gerbang","Kegiatan di ruang laut memerlukan persetujuan pemanfaatan ruang laut (Pasal 9 & 16)."),
 R("I17","GO","gerbang","Air limbah tambang baru boleh dibuang setelah pertek & SLO."),
 R("I29","GO","prasyarat","Kontraktor baru boleh bekerja setelah ber-IUJP."),
 R("GO","I30","turunan","Kegiatan produksi wajib dilaporkan setiap triwulan."),
 R("GO","I33","turunan","Produksi menimbulkan kewajiban DMO dan harga acuan."),
 R("I28","I31","prasyarat","Pencampuran hanya bagi pemegang RKAB yang disetujui."),
 R("GO","I34","turunan","Penjualan ekspor menimbulkan kewajiban DHE SDA."),
]

S = lambda id, pel, singkat, kat, dasar, ancaman, th, mil, tingkat, cat: dict(
    id=id, pelanggaran=pel, singkat=singkat, kategori=kat, dasar_hukum=dasar, ancaman=ancaman,
    penjara_maks_tahun=th, denda_maks_miliar=mil, tingkat=tingkat, catatan=cat)
sanksi = [
 S("S01","Penambangan tanpa IUP, IUPK, IPR, SIPB, atau izin lain (termasuk di luar WIUP)","Menambang tanpa izin","Pidana Minerba",
   "UU Minerba Pasal 158","Penjara paling lama 5 tahun dan denda paling banyak Rp100 miliar",5,100,"Kritis",
   "Pasal yang paling sering dikenakan pada tambang ilegal."),
 S("S02","Menyampaikan laporan atau keterangan palsu","Laporan palsu","Pidana Minerba",
   "UU Minerba Pasal 159; Permen ESDM 17/2025 Pasal 29 huruf a","Penjara paling lama 5 tahun dan denda paling banyak Rp100 miliar; dokumen RKAB tidak sah dapat langsung berujung pencabutan izin",5,100,"Kritis",
   "Pemegang izin bertanggung jawab secara hukum atas kebenaran data RKAB (Permen 17/2025 Pasal 14)."),
 S("S03","Memegang IUP Eksplorasi tetapi melakukan operasi produksi","Produksi dengan IUP Eksplorasi","Pidana Minerba",
   "UU Minerba Pasal 160 ayat (2)","Penjara paling lama 5 tahun dan denda paling banyak Rp100 miliar",5,100,"Kritis",""),
 S("S04","Menampung, mengolah, mengangkut, atau menjual batubara yang tidak berasal dari pemegang izin","Menampung/menjual batubara ilegal","Pidana Minerba",
   "UU Minerba Pasal 161","Penjara paling lama 5 tahun dan denda paling banyak Rp100 miliar",5,100,"Kritis",
   "Berlaku juga bagi pelabuhan, trader, dan pembeli."),
 S("S05","Memindahtangankan IUP tanpa persetujuan Menteri","Alih IUP tanpa persetujuan","Pidana Minerba",
   "UU Minerba Pasal 161A","Penjara paling lama 2 tahun dan denda paling banyak Rp5 miliar",2,5,"Tinggi",""),
 S("S06","Izin dicabut atau berakhir tanpa melaksanakan reklamasi/pascatambang atau menempatkan jaminannya","Lalai reklamasi & pascatambang","Pidana Minerba",
   "UU Minerba Pasal 161B","Penjara paling lama 5 tahun dan denda paling banyak Rp100 miliar, ditambah wajib membayar dana reklamasi/pascatambang",5,100,"Kritis",
   "Kewajiban tetap melekat setelah izin berakhir."),
 S("S07","Merintangi atau mengganggu kegiatan pemegang izin yang telah memenuhi syarat","Merintangi kegiatan berizin","Pidana Minerba",
   "UU Minerba Pasal 162","Kurungan paling lama 1 tahun atau denda paling banyak Rp100 juta",1,0.1,"Sedang",
   "Melindungi pemegang izin yang lahannya sudah diselesaikan."),
 S("S08","Tindak pidana pertambangan oleh korporasi","Pidana korporasi","Pidana Minerba",
   "UU Minerba Pasal 163","Denda diperberat sepertiga dari denda maksimum; pidana tambahan pencabutan izin dan/atau status badan hukum",None,None,"Kritis",
   "Pengurus dapat dipidana bersama korporasi."),
 S("S09","Menambang/menjual tanpa persetujuan RKAB, menyerahkan dokumen tidak sah, atau menyalahgunakan persetujuan RKAB","Tanpa RKAB / dokumen tidak sah","Administratif RKAB",
   "Permen ESDM 17/2025 Pasal 29","Pencabutan izin langsung, tanpa peringatan tertulis atau penghentian sementara",None,None,"Kritis",""),
 S("S10","Produksi melebihi rencana produksi dalam persetujuan RKAB","Produksi melebihi RKAB","Administratif RKAB",
   "Permen ESDM 17/2025 Pasal 17 & 30","Penghentian sementara selama tahun berjalan tanpa peringatan; kuota RKAB berikutnya dipotong setara kelebihan; royalti atas kelebihan tetap wajib",None,None,"Kritis",""),
 S("S11","Tidak menyampaikan RKAB/laporan, tidak berpedoman pada RKAB, atau kegiatan fisik tanpa PPKH/hak atas tanah/ruang laut","Pelanggaran RKAB & pelaporan","Administratif RKAB",
   "Permen ESDM 17/2025 Pasal 16 & 25–28","Peringatan tertulis → penghentian sementara sebagian/seluruh kegiatan → pencabutan izin",None,None,"Tinggi",
   "Jalur bertingkat; lihat tangga eskalasi."),
 S("S12","Menambang di kawasan hutan tanpa PPKH","Tambang di hutan tanpa PPKH","Kehutanan",
   "UU 18/2013 Pasal 89 jo UU 6/2023; UU 41/1999 Pasal 50 jo 78; PP 24/2021 jo PP 45/2025","Pidana hingga 15 tahun dan denda hingga Rp10 miliar (ancaman terberat); denda administratif penertiban kawasan hutan",15,10,"Kritis",
   "Satgas Penertiban Kawasan Hutan aktif menjatuhkan denda administratif sepanjang 2025–2026."),
 S("S13","Berusaha tanpa persetujuan lingkungan yang mengakibatkan korban atau kerusakan","Tanpa persetujuan lingkungan","Lingkungan",
   "UU 32/2009 Pasal 109 jo UU 6/2023; PP 22/2021","Penjara 1–3 tahun dan denda Rp1–3 miliar; administratif: teguran, paksaan pemerintah, denda, pembekuan, pencabutan",3,3,"Tinggi",""),
 S("S14","Membuang air limbah tanpa persetujuan teknis atau melampaui baku mutu; limbah B3 tidak sesuai","Air limbah & limbah B3","Lingkungan",
   "PP 22/2021; UU 32/2009 Pasal 100","Sanksi administratif bertahap; pidana penjara paling lama 3 tahun dan denda paling banyak Rp3 miliar bila sanksi administratif tidak dipatuhi atau berulang",3,3,"Tinggi",""),
 S("S15","Tidak menempatkan jaminan reklamasi atau keberhasilan reklamasi rendah","Jaminan & kinerja reklamasi","Reklamasi",
   "PP 78/2010; Kepmen ESDM 344.K/2025; Permen ESDM 17/2025 Pasal 5","RKAB tidak memenuhi syarat; sanksi administratif; pihak ketiga ditunjuk dengan biaya pemegang izin bila keberhasilan < 60% dua periode",None,None,"Tinggi",""),
 S("S16","Kegiatan tanpa KTT yang disahkan","Tanpa KTT","Administratif teknis",
   "Permen ESDM 26/2018; Permen ESDM 17/2025 Pasal 5","Sanksi administratif (peringatan hingga penghentian sementara); RKAB tidak dapat diajukan",None,None,"Tinggi",""),
 S("S17","Pencampuran batubara tanpa persetujuan Menteri","Blending tanpa persetujuan","Administratif RKAB",
   "Permen ESDM 6/2026 Pasal 34A–34B","Persetujuan wajib; ketentuan teknis dan sanksi rinci diatur Kepmen pelaksana",None,None,"Sedang",""),
 S("S18","Terlambat menyampaikan laporan khusus (kasus lingkungan > 1×24 jam, kecelakaan tidak segera)","Laporan khusus terlambat","Administratif RKAB",
   "Permen ESDM 17/2025 Pasal 22 & 25","Sanksi administratif bertingkat",None,None,"Sedang",""),
]

eskalasi = [
 dict(id="E1", urut=1, tahap="Peringatan tertulis", durasi_hari=30, kali=3, jalur="Bertingkat", dasar="Permen ESDM 17/2025 Pasal 26",
      keterangan="Paling banyak 3 kali, masing-masing 30 hari kalender."),
 dict(id="E2", urut=2, tahap="Penghentian sementara", durasi_hari=60, kali=1, jalur="Bertingkat", dasar="Permen ESDM 17/2025 Pasal 27",
      keterangan="Sebagian atau seluruh kegiatan, paling lama 60 hari kalender sejak peringatan berakhir."),
 dict(id="E3", urut=3, tahap="Pencabutan izin", durasi_hari=None, kali=1, jalur="Bertingkat", dasar="Permen ESDM 17/2025 Pasal 28",
      keterangan="Bila kewajiban tetap tidak dipenuhi sampai penghentian sementara berakhir."),
 dict(id="E4", urut=4, tahap="Pencabutan langsung", durasi_hari=None, kali=1, jalur="Pintas", dasar="Permen ESDM 17/2025 Pasal 29",
      keterangan="Dokumen RKAB tidak sah, menambang/menjual tanpa RKAB, atau menyalahgunakan persetujuan RKAB."),
 dict(id="E5", urut=5, tahap="Penghentian langsung + potong kuota", durasi_hari=None, kali=1, jalur="Pintas", dasar="Permen ESDM 17/2025 Pasal 30",
      keterangan="Produksi melebihi RKAB: berhenti selama tahun berjalan dan kuota berikutnya dipotong."),
]

K = lambda id, kat, keg, nilai, satuan, bulan, tanggal, dasar, urut=0: dict(
    id=id, kategori=kat, kegiatan=keg, nilai=nilai, satuan=satuan, bulan=bulan, tanggal=tanggal, dasar=dasar, urut=urut)
kalender = [
 K("K01","Siklus tahunan","Laporan berkala triwulan IV tahun sebelumnya",None,"",1,15,"Permen ESDM 17/2025 Pasal 21"),
 K("K02","Siklus tahunan","Laporan kinerja reklamasi tahunan (darat & laut)",None,"",1,31,"Kepmen ESDM 344.K/2025"),
 K("K03","Siklus tahunan","Laporan berkala triwulan I",None,"",4,15,"Permen ESDM 17/2025 Pasal 21"),
 K("K04","Siklus tahunan","Laporan berkala triwulan II",None,"",7,15,"Permen ESDM 17/2025 Pasal 21"),
 K("K05","Siklus tahunan","Batas permohonan perubahan RKAB (sekali setahun)",None,"",7,31,"Permen ESDM 17/2025 Pasal 11"),
 K("K06","Siklus tahunan","Batas perubahan rencana reklamasi",None,"",7,31,"Kepmen ESDM 344.K/2025"),
 K("K07","Siklus tahunan","Pengajuan RKAB tahun berikutnya dibuka",None,"",10,1,"Permen ESDM 17/2025 Pasal 4"),
 K("K08","Siklus tahunan","Laporan berkala triwulan III",None,"",10,15,"Permen ESDM 17/2025 Pasal 21"),
 K("K09","Siklus tahunan","Batas akhir pengajuan RKAB tahun berikutnya",None,"",11,15,"Permen ESDM 17/2025 Pasal 4"),
 K("T01","Tenggat sejak peristiwa","Mengajukan RKAB pertama sejak IUP terbit",30,"hari kalender",None,None,"Permen ESDM 17/2025 Pasal 4",1),
 K("T02","Tenggat sejak peristiwa","Mengajukan rencana reklamasi sejak IUP OP terbit",45,"hari kerja",None,None,"Kepmen ESDM 344.K/2025",2),
 K("T03","Tenggat sejak peristiwa","Menempatkan jaminan reklamasi sejak rencana disetujui",20,"hari kerja",None,None,"Kepmen ESDM 344.K/2025",3),
 K("T04","Tenggat sejak peristiwa","Memperbaiki dokumen reklamasi/pascatambang yang dikembalikan",20,"hari kerja",None,None,"Kepmen ESDM 344.K/2025",4),
 K("T05","Tenggat sejak peristiwa","Pemerintah menyetujui rencana reklamasi",45,"hari kerja",None,None,"Kepmen ESDM 344.K/2025",5),
 K("T06","Tenggat sejak peristiwa","Pemerintah menyetujui rencana pascatambang",75,"hari kerja",None,None,"Kepmen ESDM 344.K/2025",6),
 K("T07","Tenggat sejak peristiwa","Menindaklanjuti tanggapan atas laporan berkala",5,"hari kerja",None,None,"Permen ESDM 17/2025 Pasal 23",7),
 K("T08","Tenggat sejak peristiwa","Melaporkan kasus lingkungan",1,"× 24 jam",None,None,"Permen ESDM 17/2025 Pasal 22",8),
 K("T09","Tenggat sejak peristiwa","Jaminan pascatambang mencapai 100% sebelum IUP OP berakhir",2,"tahun",None,None,"Kepmen ESDM 344.K/2025",9),
 K("T10","Tenggat sejak peristiwa","Menyelesaikan pascatambang setelah IUP OP berakhir",5,"tahun",None,None,"Kepmen ESDM 344.K/2025",10),
 K("V1","Evaluasi RKAB","Evaluasi oleh pemerintah",5,"hari kerja",None,None,"Permen ESDM 17/2025 Pasal 6 ayat (2)",1),
 K("V2","Evaluasi RKAB","Perbaikan oleh perusahaan (per perbaikan, maks 3 kesempatan)",2,"hari kerja",None,None,"Permen ESDM 17/2025 Pasal 6 ayat (3)–(4)",2),
 K("V3","Evaluasi RKAB","Keputusan persetujuan atau penolakan",8,"hari kerja",None,None,"Permen ESDM 17/2025 Pasal 6 ayat (5)",3),
 K("V4","Evaluasi RKAB","Bila lengkap & lewat tenggat: persetujuan otomatis oleh sistem",None,"otomatis",None,None,"Permen ESDM 17/2025 Pasal 6 ayat (6)",4),
 K("V5","Evaluasi RKAB","Bila ditolak: boleh mengajukan kembali paling banyak 1 kali",1,"kali",None,None,"Permen ESDM 17/2025 Pasal 7",5),
]

syarat = [
 dict(no=1, syarat="Persyaratan administratif (ditarik otomatis dari OSS)", pasal="Pasal 5 ayat (1) huruf b angka 1 & ayat (2)", izin="I01,I04",
      cek="Data badan usaha, pengurus, dan IUP di OSS harus mutakhir dan sinkron."),
 dict(no=2, syarat="Laporan estimasi sumber daya & cadangan oleh Competent Person", pasal="Pasal 5 ayat (1) huruf b angka 2", izin="I05",
      cek="Cadangan mencukupi rencana produksi tahun yang diajukan."),
 dict(no=3, syarat="Bukti pembayaran PNBP sumber daya alam batubara", pasal="Pasal 5 ayat (1) huruf b angka 3", izin="I24",
      cek="Iuran tetap & royalti lunas, tanpa tunggakan."),
 dict(no=4, syarat="Peta digital: eksplorasi lanjutan, penambangan, bukaan lahan, kawasan hutan", pasal="Pasal 5 ayat (1) huruf b angka 4", izin="I10,I21",
      cek="Realisasi dan rencana berada dalam WIUP, studi kelayakan, dokumen lingkungan, dan areal PPKH."),
 dict(no=5, syarat="Memiliki Kepala Teknik Tambang", pasal="Pasal 5 ayat (1) huruf b angka 5", izin="I07",
      cek="KTT disahkan Kepala Inspektur Tambang dan masih menjabat."),
 dict(no=6, syarat="Bukti penempatan jaminan reklamasi OP untuk 1 tahun sebelum tahun permohonan", pasal="Pasal 5 ayat (1) huruf b angka 6", izin="I25,I08",
      cek="Deposito berjangka sesuai penetapan besaran jaminan."),
 dict(no=7, syarat="Tingkat produksi & lokasi tidak melebihi kapasitas maksimum di studi kelayakan & izin lingkungan", pasal="Pasal 5 ayat (1) huruf b angka 7", izin="I06,I16",
      cek="Tonase rencana ≤ kapasitas maksimum di kedua dokumen."),
 dict(no=8, syarat="Rencana lokasi penambangan sesuai studi kelayakan & izin lingkungan", pasal="Pasal 5 ayat (1) huruf b angka 8", izin="I06,I16",
      cek="Pit dan disposal tahun berjalan berada dalam batas yang disetujui."),
]

U_P17 = "https://jdih.esdm.go.id/dokumen/download?id=2025pmesdm17.pdf"
Rg = lambda id, jenis, nomor, tentang, status, peran, sorotan="", url="", urut=0: dict(
    id=id, jenis=jenis, nomor=nomor, tentang=tentang, status=status, peran=peran, sorotan=sorotan, url=url, urut=urut)
regulasi = [
 Rg("R01","UU","UU 4/2009 jo UU 3/2020 jo UU 2/2025","Pertambangan Mineral dan Batubara","Berlaku",
    "Dasar IUP, kewajiban RKAB, reklamasi, dan ketentuan pidana Pasal 158–164.", urut=1),
 Rg("R02","UU","UU 32/2009 jo UU 6/2023","Perlindungan dan Pengelolaan Lingkungan Hidup","Berlaku",
    "Persetujuan lingkungan, baku mutu, sanksi lingkungan.", urut=2),
 Rg("R03","UU","UU 41/1999 & UU 18/2013 jo UU 6/2023","Kehutanan; Pencegahan dan Pemberantasan Perusakan Hutan","Berlaku",
    "PPKH dan sanksi menambang di kawasan hutan.", urut=3),
 Rg("R04","PP","PP 96/2021 jo PP 25/2024 jo PP 39/2025","Pelaksanaan Kegiatan Usaha Pertambangan Minerba","Berlaku",
    "Syarat IUP OP; PP 39/2025 menambah syarat modal & kompetensi pengurus serta pencabutan IUP tumpang tindih.",
    sorotan="PP 39/2025: IUP terbitan sebelum UU 2/2025 yang tumpang tindih dicabut dan dikembalikan ke negara.",
    url="https://peraturan.bpk.go.id/Details/331105", urut=4),
 Rg("R05","PP","PP 78/2010","Reklamasi dan Pascatambang","Berlaku","Kewajiban reklamasi, pascatambang, dan jaminannya.", urut=5),
 Rg("R06","PP","PP 22/2021","Penyelenggaraan Perlindungan dan Pengelolaan Lingkungan Hidup","Berlaku","AMDAL, persetujuan teknis, SLO, limbah B3.", urut=6),
 Rg("R07","PP","PP 23/2021","Penyelenggaraan Kehutanan","Berlaku","Tata cara PPKH.", urut=7),
 Rg("R08","PP","PP 24/2021 jo PP 45/2025","Sanksi Administratif & PNBP Denda di Bidang Kehutanan","Berlaku","Denda administratif kegiatan di kawasan hutan tanpa izin.", urut=8),
 Rg("R09","PP","PP 28/2025","Penyelenggaraan Perizinan Berusaha Berbasis Risiko","Berlaku","NIB & perizinan melalui OSS; mencabut PP 5/2021.",
    url="https://peraturan.bpk.go.id/Details/319773", urut=9),
 Rg("R10","PP","PP 19/2025","Jenis dan Tarif PNBP Kementerian ESDM","Berlaku","Tarif iuran tetap dan royalti batubara.", urut=10),
 Rg("R11","PP","PP 21/2021","Penyelenggaraan Penataan Ruang","Berlaku","KKPR darat dan KKPRL.", urut=11),
 Rg("R12","PP","PP 36/2023 jo PP 8/2025","Devisa Hasil Ekspor dari Sumber Daya Alam","Berlaku","Kewajiban DHE SDA bagi eksportir batubara.", urut=12),
 Rg("R13","Perpres","Perpres 55/2022","Pendelegasian Perizinan Berusaha Minerba","Berlaku","Pembagian kewenangan pusat–daerah.", urut=13),
 Rg("R14","Permen","Permen ESDM 26/2018","Kaidah Pertambangan yang Baik & Pengawasan","Berlaku","KTT, SMKP, teknik pertambangan.", urut=14),
 Rg("R15","Permen","Permen ESDM 17/2025","Tata Cara Penyusunan, Penyampaian, dan Persetujuan RKAB serta Pelaporan","Berlaku",
    "Acuan utama RKAB dan pelaporan; diubah Permen ESDM 6/2026.",
    sorotan="RKAB kembali berlaku 1 tahun; diajukan 1 Oktober–15 November; perubahan sekali setahun paling lambat 31 Juli; produksi berlebih langsung dihentikan dan kuota berikutnya dipotong.",
    url=U_P17, urut=15),
 Rg("R16","Permen","Permen ESDM 6/2026","Perubahan atas Permen ESDM 17/2025","Berlaku",
    "Diundangkan 12 Juni 2026.",
    sorotan="Pencampuran batubara wajib persetujuan tertulis Menteri; laporan berkala kini memuat pencampuran, kepatuhan pajak, dan PNBP.",
    url="https://ima-api.org/kementerian-esdm-ubah-permen-soal-minerba-ini-poin-pentingnya/", urut=16),
 Rg("R17","Permen","Permen ESDM 7/2026","Standar Kegiatan Usaha Berbasis Risiko Sektor ESDM","Berlaku","Standar usaha pertambangan di OSS; mencabut Permen ESDM 5/2021.", urut=17),
 Rg("R18","Permen","Permen ESDM 10/2023 jo 15/2024","RKAB 3 tahunan (aturan lama)","Dicabut","Dicabut oleh Permen ESDM 17/2025.", urut=18),
 Rg("R19","Kepmen","Kepmen ESDM 341.K/MB.01/MEM.B/2025","Pedoman Teknis Penyusunan, Evaluasi, dan Persetujuan RKAB","Berlaku",
    "Format penyusunan, aspek evaluasi, dan format persetujuan RKAB; berlaku 14 Oktober 2025.",
    sorotan="Pedoman teknis RKAB yang berlaku sekarang; pelaksana Pasal 15 Permen 17/2025.",
    url="https://jdih.esdm.go.id/dokumen/download?id=2025kmesdm341k.pdf", urut=19),
 Rg("R20","Kepmen","Kepmen ESDM 373.K/MB.01/MEM.B/2023 jo 84.K/2024","Pedoman Penyusunan, Evaluasi, Persetujuan RKAB (lama)","Tidak lagi acuan",
    "Pedoman pelaksana Permen 10/2023 yang sudah dicabut; untuk RKAB kini gunakan Kepmen 341.K/2025.",
    sorotan="Dokumen yang Anda lampirkan (Kepmen 373.K/2023) adalah pedoman era RKAB 3 tahunan; acuan RKAB tahunan sekarang Kepmen 341.K/2025.",
    url="https://jdih.esdm.go.id/common/dokumen-external/Kepmen%20ESDM%20No%20373_K_MB01_MEM_B_2023ocr.pdf", urut=20),
 Rg("R21","Kepmen","Kepmen ESDM 344.K/MB.01/MEM.B/2025","Pedoman Teknis Reklamasi dan Pascatambang","Berlaku",
    "Berlaku 23 Oktober 2025: format dokumen, standar biaya per provinsi, PKAR, pihak ketiga.",
    sorotan="Kepmen 344 mengatur reklamasi & pascatambang (bukan format RKAB): jaminan wajib deposito berjangka dan menjadi syarat RKAB.",
    url="https://meridianhukum.com/peraturan/kepmen-esdm-no-344-tahun-2025", urut=21),
 Rg("R22","Kepmen","Kepmen ESDM 1827 K/30/MEM/2018","Pedoman Pelaksanaan Kaidah Teknik Pertambangan yang Baik","Berlaku","Pedoman KTT, SMKP, pengelolaan teknis & lingkungan.", urut=22),
 Rg("R23","SE","SE Dirjen Minerba 2.E/HK.03/DJB/2025","Pelaksanaan RKAB Tahun 2026 (transisi)","Transisi selesai",
    "RKAB 2026 skema 3 tahunan hanya dapat diacu hingga 31 Maret 2026.", urut=23),
]


# ---------- tambahan: item baru ----------
izin.append(I("I35","F7",7,"Persetujuan Menteri penggunaan kontraktor afiliasi","Kontraktor afiliasi",
   "Menteri ESDM (gubernur untuk IUP kewenangan daerah)",
   "Kepmen ESDM 365.K/MB.01/MEM.B/2026 (berlaku 18 September 2026)",
   "Kondisional","Sampai IUJP afiliasi berakhir","Tidak",
   ["Permohonan persetujuan penggunaan anak perusahaan/afiliasi","IUJP afiliasi sesuai bidang & subbidang","Struktur kepemilikan & pemilik manfaat","Alasan pengecualian (penugasan pemerintah, PSN, pasokan dalam negeri) bila ada"],
   "Sejak September 2026, pemegang IUP dilarang melibatkan anak perusahaan atau afiliasi sebagai kontraktor tanpa persetujuan Menteri. Pemegang IUP juga wajib memakai jasa pertambangan di sekitar wilayah IUP.",
   "Memakai kontraktor afiliasi tanpa persetujuan melanggar Kepmen 365.K/2026 dan berisiko sanksi administratif.",
   "S11", kondisi="Jika kontraktor adalah anak perusahaan atau afiliasi"))
izin.append(I("I36","F6",2,"Persetujuan RKAB tahap Eksplorasi","RKAB Eksplorasi",
   "Menteri ESDM c.q. Dirjen Minerba (e-RKAB)",
   "Permen ESDM 17/2025 Pasal 3–6; Kepmen ESDM 341.K/MB.01/MEM.B/2025",
   "Wajib","1 tahun kalender","Gerbang",
   ["Data administratif dari OSS","Bukti pembayaran PNBP","Peta digital realisasi & rencana eksplorasi","Bukti penempatan jaminan reklamasi tahap eksplorasi","Memiliki KTT"],
   "Gerbang kegiatan eksplorasi lapangan. Tanpa RKAB Eksplorasi, penyelidikan umum dan eksplorasi fisik dilarang (Pasal 16 ayat (2) huruf a).",
   "Eksplorasi lapangan tanpa RKAB dikenai sanksi administratif bertingkat hingga pencabutan.",
   "S09,S11", tenggat="Diajukan 1 Oktober–15 November untuk tahun berikutnya, atau 30 hari sejak IUP terbit"))
relasi += [
 R("I03","I36","prasyarat","RKAB Eksplorasi hanya untuk pemegang IUP Eksplorasi."),
 R("I07","I36","prasyarat","Syarat RKAB Eksplorasi: memiliki KTT."),
 R("I24","I36","prasyarat","Syarat RKAB Eksplorasi: bukti pembayaran PNBP."),
 R("I29","I35","prasyarat","Persetujuan afiliasi terbatas pada bidang IUJP afiliasi."),
 R("I35","GO","prasyarat","Kontraktor afiliasi baru boleh bekerja setelah disetujui Menteri."),
]

# ---------- tahap, kondisi, durasi ----------
T = lambda a,b: ",".join(f"T{i}" for i in range(a,b+1))
TAHAP_MAP = {
 "I01":T(1,7),"I02":T(1,7),"I03":"T2,T3","I36":"T2,T3","I05":T(3,6),"I06":T(3,7),"I07":T(2,7),
 "I08":T(4,7),"I09":T(3,7),"I10":T(4,6),"I11":T(2,7),"I12":T(2,7),"I13":"T4,T5","I14":T(4,6),
 "I15":T(3,6),"I16":T(3,7),"I17":T(4,7),"I18":T(4,7),"I19":T(4,6),"I20":T(4,6),"I21":T(2,7),
 "I22":T(2,6),"I23":T(4,6),"I24":T(2,7),"I25":T(4,7),"I26":T(4,7),"I27":"T3","I04":T(3,7),
 "I28":T(4,6),"I29":T(4,7),"I35":T(4,7),"I30":T(2,7),"I31":"T6","I32":T(4,6),"I33":"T5,T6","I34":"T6","GO":T(4,6),
}
KOND = {"I13":"peledakan","I14":"bbm","I19":"air","I20":"jalan","I21":"hutan","I23":"laut,jetty",
        "I29":"kontraktor,afiliasi","I35":"afiliasi","I31":"blending","I32":"jetty","I34":"ekspor"}
HK="hari kerja"
DUR = {
 "I01":(1,HK,"Regulasi","Pemerintah (OSS)","PP 28/2025: NIB terbit otomatis melalui OSS."),
 "I02":(90,HK,"Estimasi","Pemerintah","Lelang/penawaran WIUP; regulasi tidak menetapkan SLA total (Permen ESDM 7/2020)."),
 "I03":(10,HK,"Estimasi","Pemerintah","Permohonan ≤ 5 hari kerja setelah penetapan pemenang (Permen ESDM 7/2020 Pasal 39); SLA penerbitan tidak disebut."),
 "I36":(29,HK,"Regulasi","Pemerintah","Permen ESDM 17/2025 Pasal 6: evaluasi 5 HK + perbaikan 2 HK (maks 3×) + keputusan 8 HK; paling lama 29 HK."),
 "I05":(40,HK,"Estimasi","Perusahaan","Waktu penyusunan oleh Competent Person."),
 "I06":(30,HK,"Estimasi","Pemerintah","Regulasi yang ditelusuri tidak menyebut SLA persetujuan studi kelayakan."),
 "I07":(14,HK,"Estimasi","Pemerintah (KaIT)","SLA pengesahan KTT tidak ditemukan dalam regulasi yang ditelusuri."),
 "I08":(45,HK,"Regulasi","Pemerintah","Kepmen ESDM 344.K/2025: persetujuan ≤ 45 HK sejak permohonan lengkap; perbaikan 20 HK."),
 "I09":(75,HK,"Regulasi","Pemerintah","Kepmen ESDM 344.K/2025: persetujuan rencana pascatambang ≤ 75 HK."),
 "I10":(10,HK,"Estimasi","Perusahaan","Penyusunan peta oleh tim GIS/survei."),
 "I11":(20,HK,"Estimasi","Perusahaan","Pemasangan patok di lapangan."),
 "I12":(20,HK,"Estimasi","Perusahaan","Penyusunan & audit internal SMKP."),
 "I13":(30,HK,"Estimasi","Pemerintah (KaIT & Polri)","SLA tidak ditemukan dalam regulasi yang ditelusuri."),
 "I14":(10,HK,"Estimasi","Pemerintah","Perubahan lampiran RKAB dapat diajukan sewaktu-waktu."),
 "I15":(39,HK,"Regulasi","Pemerintah (ATR/BPN)","PP 28/2025: PKKPR darat dengan pertimbangan teknis/di luar RDTR hingga 39 HK (5 HK bila tanpa rekomendasi teknis); lewat SLA berlaku fiktif positif."),
 "I16":(93,HK,"Regulasi","Pemerintah (KLH/BPLH/Pemda)","PP 28/2025: SKKL dari AMDAL maks 93 HK (administrasi 3, uji kelayakan 50, perbaikan 30, evaluasi 10, penerbitan SK 10)."),
 "I17":(30,HK,"Estimasi","Pemerintah (KLH/BPLH/Pemda)","Persetujuan teknis & SLO; SLA tidak dikonfirmasi dari teks resmi."),
 "I18":(10,HK,"Estimasi","Pemerintah (OSS)","Rincian teknis TPS LB3 melalui OSS."),
 "I19":(30,HK,"Estimasi","Pemerintah (Kementerian PU)","SLA tidak ditemukan dalam regulasi yang ditelusuri."),
 "I20":(30,HK,"Estimasi","Pemerintah (Kemenhub/Dishub)","SLA tidak ditemukan dalam regulasi yang ditelusuri."),
 "I21":(85,HK,"Regulasi","Pemerintah (Kemenhut)","PP 28/2025: verifikasi ≤ 18 HK + penerbitan persetujuan 47 HK + penetapan areal kerja 20 HK; tata batas maks 1 tahun sebagai komitmen."),
 "I22":(60,HK,"Estimasi","Perusahaan","Negosiasi & pembayaran kompensasi; sangat bergantung kondisi sosial."),
 "I23":(46,HK,"Regulasi","Pemerintah (KKP)","PP 28/2025: KKPR laut 31–46 HK."),
 "I24":(1,HK,"Estimasi","Perusahaan","Pembayaran melalui e-PNBP."),
 "I25":(20,HK,"Regulasi","Perusahaan","Kepmen ESDM 344.K/2025: penempatan ≤ 20 HK sejak rencana reklamasi disetujui."),
 "I26":(20,HK,"Estimasi","Perusahaan","Mengikuti pola penempatan jaminan reklamasi."),
 "I27":(20,HK,"Estimasi","Perusahaan (akuntan publik)","Waktu audit."),
 "I04":(30,HK,"Estimasi","Pemerintah (OSS)","Permohonan paling lambat 1 bulan sebelum IUP Eksplorasi berakhir (Permen ESDM 7/2020 Pasal 44); SLA penerbitan tidak disebut."),
 "I28":(29,HK,"Regulasi","Pemerintah","Permen ESDM 17/2025 Pasal 6: evaluasi 5 HK + perbaikan 2 HK (maks 3×) + keputusan 8 HK; paling lama 29 HK. Diajukan 1 Okt–15 Nov, atau ≤ 30 hari sejak IUP terbit."),
 "I29":(14,HK,"Estimasi","Pemerintah (OSS)","SLA IUJP tidak dikonfirmasi."),
 "I35":(14,HK,"Regulasi","Pemerintah","Kepmen ESDM 365.K/2026: keputusan ≤ 14 HK sejak permohonan lengkap."),
 "I31":(14,HK,"Estimasi","Pemerintah","Tata cara rinci menunggu Kepmen pelaksana Permen 6/2026."),
 "I32":(60,HK,"Estimasi","Pemerintah (Kemenhub)","SLA tidak ditemukan dalam regulasi yang ditelusuri."),
 "I34":(10,HK,"Estimasi","Pemerintah (Kemendag)","SLA tidak dikonfirmasi."),
}
for r in izin:
    r["tahap"] = TAHAP_MAP[r["id"]]
    r["kondisi_key"] = KOND.get(r["id"], "")
    d = DUR.get(r["id"])
    r["durasi"] = d[0] if d else None
    r["durasi_satuan"] = d[1] if d else ("berulang" if r["id"] in ("I30","I33") else "")
    r["durasi_jenis"] = d[2] if d else ("Berulang" if r["id"] in ("I30","I33") else "")
    r["durasi_pihak"] = d[3] if d else ""
    r["durasi_dasar"] = d[4] if d else ("Kewajiban berulang selama kegiatan berlangsung." if r["id"] in ("I30","I33") else "")
    assert r["sifat"] != "Kondisional" or r["kondisi_key"], r["id"]

tahap = [
 dict(id="T1",urut=1,nama="Pendirian & perolehan wilayah",deskripsi="Badan usaha berdiri dan memperoleh WIUP batubara.",siap="WIUP & badan usaha sah"),
 dict(id="T2",urut=2,nama="Eksplorasi",deskripsi="Penyelidikan umum dan eksplorasi lapangan dengan IUP Eksplorasi.",siap="boleh eksplorasi lapangan"),
 dict(id="T3",urut=3,nama="Peningkatan ke operasi produksi",deskripsi="Menyusun studi kelayakan & AMDAL lalu memperoleh IUP Operasi Produksi.",siap="IUP OP terbit"),
 dict(id="T4",urut=4,nama="Konstruksi sarana",deskripsi="Membangun jalan tambang, stockpile, kantor, jetty. Ini sudah kegiatan fisik yang mensyaratkan RKAB.",siap="boleh mulai konstruksi"),
 dict(id="T5",urut=5,nama="Penambangan / produksi",deskripsi="Pengupasan overburden dan penggalian batubara.",siap="boleh mulai menambang"),
 dict(id="T6",urut=6,nama="Pengangkutan & penjualan",deskripsi="Hauling, pengapalan, penjualan domestik dan ekspor.",siap="boleh mengangkut & menjual"),
 dict(id="T7",urut=7,nama="Penutupan tambang",deskripsi="Reklamasi akhir dan pascatambang menjelang atau sesudah IUP OP berakhir.",siap="siap menutup tambang"),
]
kondisi = []
def G(grup, ug, pertanyaan, opsi):
    for k,(oid,label,flags,dasar,dipicu,catatan) in enumerate(opsi):
        kondisi.append(dict(id=f"{grup}:{oid}", grup=grup, urut_grup=ug, pertanyaan=pertanyaan, urut=k+1, label=label,
                            flags=flags, dasar_hukum=dasar, izin_dipicu=dipicu, catatan=catatan))
G("kawasan",1,"Status kawasan WIUP",[
 ("apl","Bukan kawasan hutan (APL)","","","",
  "PPKH tidak diperlukan. Luas per kategori kawasan tetap dicantumkan di Matrik 1 RKAB."),
 ("hp","Sebagian/seluruhnya hutan produksi","hutan","UU 41/1999 Pasal 38 jo UU 6/2023; PP 23/2021; Permen ESDM 17/2025 Pasal 16 ayat (1) huruf d","PPKH",
  "Tambang terbuka dapat dilakukan setelah PPKH terbit dan areal kerja ditetapkan."),
 ("hl","Sebagian/seluruhnya hutan lindung","hutan,hl","UU 41/1999 Pasal 38 ayat (4) jo UU 6/2023; PP 23/2021","PPKH",
  "Di hutan lindung hanya boleh pola tambang bawah tanah; tambang terbuka dilarang."),
 ("hk","Bersinggungan dengan hutan konservasi","konservasi","UU 41/1999 Pasal 38 ayat (1) jo UU 6/2023","—",
  "Penggunaan kawasan hutan untuk tambang hanya di hutan produksi dan hutan lindung; area konservasi harus dikeluarkan dari rencana tambang."),
])
G("pesisir",2,"Fasilitas di pesisir/laut",[
 ("tidak","Tidak ada","","","",""),
 ("sewa","Menyewa pelabuhan/jetty pihak lain","","UU Minerba Pasal 161","—",
  "Tidak perlu Tersus sendiri, tetapi pastikan izin operasi pelabuhan mitra berlaku dan kontrak sewa jelas."),
 ("laut","Ada kegiatan/bangunan di perairan tanpa terminal","laut","UU 1/2014 jo UU 6/2023; PP 21/2021; Permen ESDM 17/2025 Pasal 9","KKPRL",""),
 ("jetty","Membangun & mengoperasikan jetty/terminal sendiri","laut,jetty","UU 17/2008 tentang Pelayaran beserta perubahannya; PP 31/2021; PP 21/2021","KKPRL, Tersus/TUKS",""),
])
G("bongkar",3,"Metode pembongkaran",[
 ("gali","Gali langsung/ripping tanpa peledakan","","","",""),
 ("ledak","Memakai peledakan","peledakan","Permen ESDM 26/2018; UU Darurat 12/1951 (pengawasan Polri); Permen ESDM 17/2025 Pasal 12 ayat (3)","Persetujuan bahan peledak; Matrik 8 RKAB",""),
])
G("pelaksana",4,"Pelaksana penambangan",[
 ("swakelola","Swakelola oleh pemegang IUP","","","",""),
 ("kontraktor","Kontraktor jasa pertambangan independen","kontraktor","PP 96/2021; Kepmen ESDM 365.K/MB.01/MEM.B/2026","IUJP kontraktor; surat pernyataan jasa pertambangan (Matrik 10E)",
  "Kepmen 365.K/2026 mewajibkan penggunaan jasa pertambangan di sekitar wilayah IUP."),
 ("afiliasi","Kontraktor anak perusahaan/afiliasi","kontraktor,afiliasi","Kepmen ESDM 365.K/MB.01/MEM.B/2026","IUJP kontraktor; persetujuan Menteri penggunaan afiliasi",""),
])
G("air",5,"Sumber air operasional",[
 ("tidak","Hanya air hujan/air tambang","","","",
  "Air tambang yang dibuang tetap memerlukan persetujuan teknis & SLO."),
 ("ambil","Mengambil air permukaan atau air tanah","air","UU 17/2019 tentang Sumber Daya Air","Persetujuan penggunaan sumber daya air",""),
])
G("hauling",6,"Jalur hauling",[
 ("khusus","Jalan pertambangan sendiri","","UU Minerba (kewajiban jalan pertambangan)","",""),
 ("umum","Memakai atau menyilang jalan umum","jalan","UU 22/2009 tentang LLAJ","Andalalin & persetujuan penggunaan/persilangan jalan",""),
])
G("penunjang",7,"Tangki BBM / impor barang",[
 ("tidak","Tidak ada","","","",""),
 ("ya","Ada tangki penimbunan BBM dan/atau impor barang modal","bbm","Permen ESDM 17/2025 Pasal 12 ayat (3) huruf c–d","Lampiran persetujuan RKAB",""),
])
G("blending",8,"Pencampuran batubara",[
 ("tidak","Tidak melakukan","","","",""),
 ("ya","Melakukan pencampuran","blending","Permen ESDM 6/2026 Pasal 34A–34B","Persetujuan pencampuran batubara",""),
])
G("pasar",9,"Tujuan penjualan",[
 ("domestik","Domestik saja","","","",
  "Rencana pemasaran & pemenuhan DMO tetap wajib di Matrik 7 RKAB."),
 ("ekspor","Domestik dan ekspor","ekspor","PP 36/2023 jo PP 8/2025 (DHE SDA); ketentuan ekspor Kemendag","Eksportir terdaftar & DHE SDA",""),
])

DR = lambda id,urut,matrik,dok,isi,izin,aspek,kond="": dict(id=id,urut=urut,matrik=matrik,dokumen=dok,isi=isi,izin=izin,aspek=aspek,kondisi_key=kond)
dokumen_rkab = [
 DR("D01",1,"Matrik 1 · Legalitas","Identitas & legalitas izin","Identitas perusahaan, NPWP, nomor SK IUP, kode WIUP, golongan, dan jangka waktu izin; data harus sama dengan OSS dan MODI/MinerbaOne.","I01,I02,I04","A1"),
 DR("D02",2,"Matrik 1 · Legalitas","Pengesahan Kepala Teknik Tambang","Nomor dan tanggal surat pengesahan KTT (atau KTT Sementara/PjS KTT) yang masih berlaku.","I07","A6"),
 DR("D03",3,"Matrik 1 · Legalitas","Persetujuan dokumen lingkungan","Nomor persetujuan lingkungan beserta kapasitas produksi tertinggi yang tercantum.","I16","A3"),
 DR("D04",4,"Matrik 1 · Legalitas","Persetujuan studi kelayakan","Nomor persetujuan studi kelayakan beserta kapasitas produksi tertinggi tambang.","I06","A2"),
 DR("D05",5,"Matrik 1 · Legalitas","Luas wilayah per kategori kawasan hutan","Luas WIUP pada hutan konservasi, hutan lindung, hutan produksi, dan bukan kawasan hutan.","I02","A2"),
 DR("D06",6,"Matrik 1 · Legalitas","PPKH operasi produksi & eksplorasi lanjutan","Nomor PPKH dan status pelaksanaan di kawasan hutan; bila masih diurus, nomor surat korespondensi dengan Kementerian Kehutanan.","I21","A2","hutan"),
 DR("D07",7,"Matrik 2 · Eksplorasi","Rencana kegiatan & biaya eksplorasi lanjutan","Pengembangan sumber daya (di luar area tambang) dan verifikasi cadangan (di dalam area tambang): pengeboran, sumur/parit uji, analisis conto, geoteknik, geofisika, hidrologi & hidrogeologi.","I05","A2"),
 DR("D08",8,"Matrik 3 · Sumber daya & cadangan","Neraca sumber daya & cadangan per seam","Sumber daya tereka/tertunjuk/terukur dan cadangan terkira/terbukti per seam, dengan kualitas (CV, FC, TM, IM, TS, abu, VM, HGI, RD, CSN).","I05","A2"),
 DR("D09",9,"Matrik 3 · Sumber daya & cadangan","Sisa cadangan & nama Competent Person","Sisa cadangan = cadangan − realisasi produksi kumulatif; nama Competent Person dan laporan estimasinya.","I05","A2"),
 DR("D10",10,"Matrik 4 · Penimbunan OB","Rencana penimbunan overburden tahun N","Lokasi in-pit/out-pit dan volume (LCM) yang tercantum dalam studi kelayakan dan/atau dokumen lingkungan.","I06,I16","A4"),
 DR("D11",11,"Matrik 4 · Penimbunan OB","Peta overlay penimbunan OB","Overlay batas penimbunan final, WIUP, kawasan hutan, dan PPKH; skala 1:10.000, berlegenda, format PDF.","I10","A4"),
 DR("D12",12,"Matrik 5 · Penambangan","Rencana & realisasi produksi per blok/pit","Produksi batubara (ton), overburden (BCM), dan stripping ratio: rencana & realisasi N-1 serta rencana N.","I06,I30","A3"),
 DR("D13",13,"Matrik 5 · Penambangan","Peta digital penambangan & bukaan lahan","Peta realisasi & rencana eksplorasi lanjutan, penambangan, dan bukaan lahan (Permen 17/2025 Pasal 5).","I10","A3"),
 DR("D14",14,"Matrik 7 · Pemasaran","Rencana & realisasi pemasaran","Volume penjualan domestik dan ekspor; perkiraan produksi sesuai kebutuhan pasar nasional.","I33","A3"),
 DR("D15",15,"Matrik 7 · Pemasaran","Rencana pemenuhan DMO","Rencana DMO per jenis industri tujuan (kelistrikan umum, semen, pupuk, smelter, dll.).","I33","A3"),
 DR("D16",16,"Matrik 8 · Bahan peledak","Rencana penggunaan bahan peledak","Parameter peledakan OB & batubara per semester; bahan ramuan, bahan peledak, aksesoris, dan detonator.","I13","A6","peledakan"),
 DR("D17",17,"Matrik 9 · Keuangan","Laporan laba rugi","Penjualan, harga jual, royalti/DHPB, HPP, biaya operasi, pajak, dan laba bersih; net profit margin positif.","I27,I24","A8"),
 DR("D18",18,"Matrik 10 · Pernyataan","Komitmen KTT: K3, keselamatan operasi & SMKP","Termasuk komitmen bahan peledak dan penimbunan BBM cair bila relevan.","I07,I12","A6"),
 DR("D19",19,"Matrik 10 · Pernyataan","Komitmen penyelesaian piutang PNBP","Tidak ada piutang macet, atau sudah ada persetujuan angsuran.","I24","A9"),
 DR("D20",20,"Matrik 10 · Pernyataan","Pernyataan tidak menjaminkan IUP & komoditas","Pendanaan pinjaman tidak boleh menjaminkan IUP/IUPK atau batubaranya.","I04","A8"),
 DR("D21",21,"Matrik 10 · Pernyataan","Pernyataan penggunaan jasa pertambangan","Daftar kontraktor beserta IUJP-nya; afiliasi wajib persetujuan Menteri.","I29,I35","A1","kontraktor"),
 DR("D22",22,"Matrik 10 · Pernyataan","Pernyataan pelaksanaan kegiatan di kawasan hutan","Komitmen hanya berkegiatan di areal PPKH.","I21","A2","hutan"),
 DR("D23",23,"Matrik 10 · Pernyataan","Pernyataan PPM sesuai RIPPM","Rencana biaya PPM per bidang untuk ring 1, 2, dan 3.","","A1"),
 DR("D24",24,"Persyaratan Pasal 5","Bukti penempatan jaminan reklamasi tahun N-1","Deposito berjangka sesuai rencana reklamasi yang disetujui.","I25,I08","A7"),
 DR("D25",25,"Persyaratan Pasal 5","Bukti pembayaran PNBP SDA","Iuran tetap & royalti lunas.","I24","A9"),
 DR("D26",26,"Lampiran persetujuan","Penimbunan BBM cair & fasilitas impor","Lampiran persetujuan RKAB untuk tangki BBM dan impor/re-ekspor barang.","I14","A6","bbm"),
]
aspek_rkab = [
 dict(id="A1",urut=1,aspek="Administrasi",cek="Izin terdaftar di basis data Ditjen Minerba (MODI/MinerbaOne); data OSS sinkron."),
 dict(id="A2",urut=2,aspek="Eksplorasi, sumber daya & cadangan",cek="Studi kelayakan disetujui dengan estimasi Competent Person; sisa cadangan cukup; PPKH eksplorasi lanjutan & peta kawasan hutan."),
 dict(id="A3",urut=3,aspek="Produksi penambangan",cek="Rencana produksi tidak melebihi batas tertinggi di studi kelayakan, dokumen lingkungan, dan ketersediaan cadangan."),
 dict(id="A4",urut=4,aspek="Penimbunan OB",cek="Lokasi penimbunan tercantum dalam studi kelayakan dan/atau dokumen lingkungan."),
 dict(id="A6",urut=5,aspek="Keselamatan pertambangan",cek="KTT, KTT Sementara, atau PjS KTT sudah disahkan dan masih berlaku."),
 dict(id="A7",urut=6,aspek="Lingkungan",cek="Bukti penempatan jaminan reklamasi tahun N-1 sesuai rencana reklamasi yang disetujui."),
 dict(id="A8",urut=7,aspek="Keuangan",cek="Net profit margin positif (dengan pengecualian tertentu); IUP & komoditas tidak dijaminkan."),
 dict(id="A9",urut=8,aspek="Kewajiban PNBP",cek="Tidak ada piutang PNBP macet, atau sudah ada persetujuan angsuran."),
]
regulasi.append(Rg("R24","Kepmen","Kepmen ESDM 365.K/MB.01/MEM.B/2026","Penggunaan Anak Perusahaan/Afiliasi dalam Jasa Pertambangan","Berlaku",
    "Berlaku 18 September 2026: kontraktor afiliasi wajib persetujuan Menteri (≤ 14 HK); wajib memakai jasa pertambangan lokal.",
    sorotan="Kontraktor anak perusahaan/afiliasi kini wajib persetujuan Menteri, diputus paling lama 14 hari kerja; pemegang IUP wajib memakai jasa pertambangan di sekitar wilayah IUP.",
    url="https://indikatorbisnis.com/detail/858051/esdm-wajibkan-restu-menteri-bagi-kontraktor-afiliasi-iup-berlaku-18-september-2026", urut=24))
for r in regulasi:
    if r["id"]=="R09":
        r["peran"]="NIB & perizinan melalui OSS; menetapkan SLA dan fiktif positif (SKKL ≤ 93 HK, PKKPR ≤ 39 HK, PPKH ≤ 85 HK); mencabut PP 5/2021."


# ================= Permen ESDM 17/2025: integrasi penuh =================
P17 = "Permen ESDM 17/2025"
byid = {r["id"]: r for r in izin}

# --- laporan berkala OP (Pasal 18, 19(2), 21, 23) ---
r = byid["I30"]
r.update(nama="Laporan berkala triwulanan tahap Operasi Produksi", singkat="Laporan berkala OP", tahap="T4,T5,T6,T7",
  dasar_hukum=f"{P17} Pasal 18, 19 ayat (2), 21 & 23 jo Permen ESDM 6/2026",
  dokumen=" | ".join([
    "a. Pelaksanaan RKAB", "b. Kualitas air limbah pertambangan", "c. Konservasi", "d. Statistik kecelakaan tambang & kejadian berbahaya",
    "e. Statistik penyakit tenaga kerja", "f. Rencana & realisasi tenaga kerja serta biaya pelatihan", "g. Pelaksanaan reklamasi",
    "h. Pemeliharaan & perawatan tanda batas", "i. Pengelolaan air tambang & pemantauan geoteknik", "j. Rencana & realisasi peralatan pertambangan",
    "k. Audit internal sistem manajemen keselamatan (SMKP)", "Tambahan Permen 6/2026: pelaksanaan pencampuran batubara serta kepatuhan pajak & PNBP"]),
  fungsi="Disampaikan setiap triwulan melalui sistem pelaporan Minerba, paling lambat tanggal 15 bulan berikutnya. Laporan sampai triwulan II menjadi prasyarat perubahan RKAB (Pasal 11). Tanggapan pemerintah wajib ditindaklanjuti dalam 5 hari kerja (Pasal 23).",
  konsekuensi="Tidak menyusun atau terlambat menyampaikan laporan berkala melanggar Pasal 18, 19 dan 21, dikenai sanksi bertingkat Pasal 25–28.",
  tenggat="Tanggal 15 Januari, April, Juli, Oktober (triwulan sebelumnya)")
r["durasi"]=None; r["durasi_satuan"]="berulang"; r["durasi_jenis"]="Berulang"; r["durasi_pihak"]=""; r["durasi_dasar"]="Kewajiban triwulanan (Pasal 21)."

def addI(**kw):
    base = dict(status_awal="Belum dicek", kondisi="", kondisi_key="", tenggat="", sanksi_ids="", durasi=None,
                durasi_satuan="berulang", durasi_jenis="Berulang", durasi_pihak="", durasi_dasar="")
    base.update(kw); base["fase_nama"] = FASE[base["fase"]]
    if isinstance(base["dokumen"], list): base["dokumen"] = " | ".join(base["dokumen"])
    izin.append(base); byid[base["id"]] = base

addI(id="I41", fase="F7", urut=0, nama="Laporan berkala triwulanan tahap Eksplorasi", singkat="Laporan berkala Eksplorasi",
  instansi="Ditjen Minerba (sistem pelaporan Minerba)", dasar_hukum=f"{P17} Pasal 18, 19 ayat (1), 21 & 23", sifat="Wajib",
  masa_berlaku="Triwulanan selama IUP Eksplorasi", syarat_rkab="Tidak langsung", tahap="T2,T3",
  dokumen=["a. Pelaksanaan RKAB Eksplorasi", "b. Kualitas air limbah pertambangan", "c. Statistik kecelakaan tambang & kejadian berbahaya",
           "d. Statistik penyakit tenaga kerja", "e. Rencana & realisasi tenaga kerja serta biaya pelatihan", "f. Pelaksanaan reklamasi",
           "g. Audit internal sistem manajemen keselamatan"],
  fungsi="Pemegang IUP Eksplorasi juga wajib melapor setiap triwulan, paling lambat tanggal 15 bulan berikutnya.",
  konsekuensi="Pelanggaran Pasal 18, 19 dan 21 dikenai sanksi bertingkat Pasal 25–28.", sanksi_ids="S11",
  tenggat="Tanggal 15 Januari, April, Juli, Oktober", durasi_dasar="Kewajiban triwulanan (Pasal 21).")
addI(id="I37", fase="F2", urut=11, nama="Laporan akhir tahap Eksplorasi", singkat="Laporan akhir Eksplorasi",
  instansi="Ditjen Minerba (sistem pelaporan Minerba)", dasar_hukum=f"{P17} Pasal 18 & 19 ayat (3)", sifat="Wajib",
  masa_berlaku="Sekali, di akhir tahap Eksplorasi", syarat_rkab="Tidak", tahap="T3",
  dokumen=["a. Laporan lengkap Eksplorasi", "b. Laporan Studi Kelayakan"],
  fungsi="Menutup tahap Eksplorasi dan menjadi bahan peningkatan ke IUP Operasi Produksi.",
  konsekuensi="Tidak menyampaikan laporan akhir melanggar Pasal 18–19 (sanksi Pasal 25) dan menghambat peningkatan tahap.", sanksi_ids="S11",
  durasi=5, durasi_satuan="hari kerja", durasi_jenis="Estimasi", durasi_pihak="Perusahaan",
  durasi_dasar="Penyampaian melalui sistem pelaporan setelah laporan eksplorasi & studi kelayakan selesai; tidak ada SLA di Permen 17/2025.")
addI(id="I38", fase="F7", urut=8, nama="Laporan akhir tahap Operasi Produksi", singkat="Laporan akhir OP",
  instansi="Ditjen Minerba (sistem pelaporan Minerba)", dasar_hukum=f"{P17} Pasal 18 & 19 ayat (4)", sifat="Wajib",
  masa_berlaku="Sekali, di akhir tahap Operasi Produksi", syarat_rkab="Tidak", tahap="T7",
  dokumen=["a. Laporan pelaksanaan pemasangan tanda batas", "b. Laporan akhir kegiatan Operasi Produksi"],
  fungsi="Wajib disampaikan saat kegiatan Operasi Produksi berakhir, bersama penuntasan reklamasi dan pascatambang.",
  konsekuensi="Pelanggaran Pasal 18–19 dikenai sanksi Pasal 25.", sanksi_ids="S11,S06",
  durasi=20, durasi_satuan="hari kerja", durasi_jenis="Estimasi", durasi_pihak="Perusahaan",
  durasi_dasar="Waktu penyusunan laporan akhir; tidak ada SLA di Permen 17/2025.")
addI(id="I39", fase="F7", urut=9, nama="Laporan khusus (kecelakaan, kejadian berbahaya, PAK, kasus lingkungan, kajian teknis, audit eksternal)", singkat="Laporan khusus",
  instansi="Ditjen Minerba (sistem pelaporan Minerba)", dasar_hukum=f"{P17} Pasal 20 & 22", sifat="Wajib",
  masa_berlaku="Setiap kali kejadian/kondisi terjadi", syarat_rkab="Tidak", tahap="T2,T3,T4,T5,T6,T7",
  dokumen=["a. Pemberitahuan awal kecelakaan — sesaat setelah kejadian", "b. Pemberitahuan awal kejadian berbahaya — sesaat setelah kejadian",
           "c. Pemberitahuan awal kejadian akibat penyakit tenaga kerja — sesaat", "d. Laporan penyakit akibat kerja — sesaat setelah diagnosis",
           "e. Laporan kasus lingkungan — paling lambat 1 × 24 jam", "f. Laporan kajian teknis pertambangan — sebelum perubahan teknis dilaksanakan",
           "g. Laporan audit eksternal SMKP — sesuai jadwal audit"],
  fungsi="Kewajiban yang dipicu kejadian. Siapkan prosedur internal & penanggung jawab agar bisa dilaporkan seketika.",
  konsekuensi="Keterlambatan laporan khusus melanggar Pasal 20 & 22, dikenai sanksi Pasal 25.", sanksi_ids="S18",
  tenggat="Sesaat setelah kejadian; kasus lingkungan ≤ 1 × 24 jam", durasi_dasar="Dipicu kejadian (Pasal 22).")
addI(id="I40", fase="F6", urut=3, nama="Perubahan / penyesuaian RKAB tahun berjalan", singkat="Perubahan RKAB",
  instansi="Menteri ESDM c.q. Dirjen Minerba (sistem RKAB)", dasar_hukum=f"{P17} Pasal 10, 11, 12 & 13", sifat="Kondisional",
  kondisi="Jika merencanakan perubahan RKAB, IUP OP diperpanjang pada tahun berjalan, atau produksi nol", kondisi_key="perubahan",
  masa_berlaku="Tahun berjalan", syarat_rkab="Gerbang", tahap="T4,T5,T6",
  dokumen=["Laporan berkala sampai triwulan II sudah disampaikan (perubahan reguler)", "Dokumen perubahan RKAB dengan persyaratan Pasal 5 (berlaku mutatis mutandis)",
           "Alasan perubahan: reguler 1× setahun, atau keadaan Pasal 12 ayat (1)", "Untuk produksi nol: persetujuan perubahan studi kelayakan dan/atau perizinan K/L/Pemda yang sudah selesai",
           "Untuk perpanjangan IUP OP: penyesuaian RKAB tahun berjalan"],
  fungsi="Perubahan reguler hanya 1 kali setahun, setelah laporan triwulan II dan paling lambat 31 Juli. Perubahan di luar jadwal hanya untuk keadaan Pasal 12. Evaluasi mengikuti tata waktu Pasal 13 (5 HK evaluasi, 2 HK perbaikan, maks 3×, 8 HK keputusan).",
  konsekuensi="Berkegiatan tidak sesuai RKAB yang disetujui melanggar Pasal 9 ayat (3) (sanksi Pasal 25); produksi melebihi RKAB dikenai Pasal 30.", sanksi_ids="S11,S10",
  tenggat="Paling lambat 31 Juli (perubahan reguler)", durasi_dasar="Dipicu kebutuhan perubahan (Pasal 11–13).")

relasi += [
 R("I03","I41","turunan","IUP Eksplorasi wajib laporan berkala triwulanan (Pasal 19 ayat (1))."),
 R("I05","I37","prasyarat","Laporan akhir Eksplorasi memuat laporan lengkap eksplorasi."),
 R("I06","I37","prasyarat","Laporan akhir Eksplorasi memuat laporan Studi Kelayakan (Pasal 19 ayat (3))."),
 R("I37","I04","prasyarat","Laporan akhir Eksplorasi menutup tahap eksplorasi sebelum IUP OP."),
 R("I11","I38","prasyarat","Laporan akhir OP memuat pelaksanaan pemasangan tanda batas (Pasal 19 ayat (4))."),
 R("I30","I40","prasyarat","Perubahan reguler diajukan setelah laporan berkala sampai triwulan II (Pasal 11 ayat (2))."),
 R("I28","I40","prasyarat","Perubahan hanya atas RKAB yang sudah disetujui."),
 R("GO","I39","turunan","Kegiatan menimbulkan kewajiban laporan khusus bila terjadi kejadian (Pasal 20)."),
]
for rr in relasi:
    rr["id"] = f'{rr["dari"]}-{rr["ke"]}'

for iid, ids in {"I28":"S09,S10,S11","I36":"S09,S11","I06":"S11"}.items():
    byid[iid]["sanksi_ids"] = ids
byid["I06"]["dokumen"] += " | Perubahan studi kelayakan wajib diajukan bila: area cadangan berubah/bertambah, karakteristik komoditas berubah, rona akhir berubah, cadangan habis diproduksi, metode penambangan berubah, kapasitas maksimal naik, atau skema komersial batubara berubah (Pasal 34)"
byid["I28"]["dokumen"] = " | ".join(["Dokumen RKAB sesuai format Kepmen 341.K/2025", "Pemenuhan 8 syarat Pasal 5 ayat (1) huruf b",
   "Perkiraan produksi sesuai kebutuhan industri & pasar batubara nasional (Pasal 5 ayat (4))", "Surat persetujuan RKAB beserta lampiran",
   "Disampaikan melalui sistem informasi RKAB (Pasal 2 & 4)"])
byid["I28"]["dasar_hukum"] = f"UU 4/2009 jo UU 3/2020 jo UU 2/2025; {P17} Pasal 2–9, 14, 16–17 jo Permen ESDM 6/2026; Kepmen ESDM 341.K/MB.01/MEM.B/2025"
byid["I28"]["tenggat"] = "1 Okt–15 Nov untuk tahun berikutnya; ≤ 30 hari sejak IUP/perpanjangan terbit; bila izin terbit setelah 15 Nov, sebelum akhir tahun (Pasal 4)"
byid["I36"]["tenggat"] = byid["I28"]["tenggat"]
byid["I36"]["dasar_hukum"] = f"{P17} Pasal 2–8, 14 & 16; Kepmen ESDM 341.K/MB.01/MEM.B/2025"
# RKAB durations: skenario handled in UI, default = maksimum
for iid in ("I28","I36"):
    byid[iid]["durasi_dasar"] = "Pasal 6: evaluasi ≤ 5 HK, perbaikan ≤ 2 HK per kesempatan (maks 3×), keputusan ≤ 8 HK; persetujuan otomatis bila lengkap dan lewat tenggat. Ditolak: boleh diajukan kembali 1 kali (Pasal 7). Durasi mengikuti skenario evaluasi yang Anda pilih."
for sid, d in {"S11": f"{P17} Pasal 25–28 jo Pasal 2(1), 4(1)–(2), 9(3), 16(1), 18(1), 19, 20, 21, 22, 23(2)",
               "S18": f"{P17} Pasal 20, 22 & 25", "S09": f"{P17} Pasal 14 & 29", "S10": f"{P17} Pasal 17 & 30"}.items():
    for x in sanksi:
        if x["id"] == sid: x["dasar_hukum"] = d

# --- kondisi: perubahan RKAB ---
G("perubahan",10,"Perubahan RKAB tahun berjalan",[
 ("tidak","Tidak direncanakan","","","",""),
 ("reguler","Perubahan reguler (1× setahun)","perubahan",f"{P17} Pasal 11 & 13","Perubahan RKAB",
  "Diajukan setelah laporan berkala triwulan II, paling lambat 31 Juli."),
 ("khusus","Karena keadaan tertentu (kebijakan produksi nasional, kebutuhan dalam negeri, keadaan menghalangi, daya dukung lingkungan, kahar)","perubahan",f"{P17} Pasal 12 ayat (1)","Perubahan RKAB",
  "Dapat diajukan di luar jadwal reguler."),
 ("perpanjangan","IUP OP diperpanjang pada tahun berjalan","perubahan",f"{P17} Pasal 10","Penyesuaian RKAB",
  "Kegiatan tetap berjalan dengan RKAB tahun berjalan selama penyesuaian diproses."),
 ("nol","Produksi nol, menunggu perubahan studi kelayakan/perizinan","perubahan",f"{P17} Pasal 12 ayat (2) & 34","Perubahan RKAB sewaktu-waktu",
  "Boleh diajukan sewaktu-waktu setelah perubahan studi kelayakan disetujui dan/atau perizinan K/L/Pemda selesai."),
])

# --- syarat RKAB: Eksplorasi + Pasal 5(4) ---
for k, x in enumerate(syarat):
    x["id"] = f"OP{x['no']}"; x["jenis"] = "OP"
syarat.append(dict(no=9, id="OP9", jenis="OP", syarat="Perkiraan jumlah produksi sesuai kebutuhan industri & pasar batubara nasional", pasal="Pasal 5 ayat (4)", izin="I28,I33",
                   cek="Rencana produksi selaras dengan kebutuhan nasional & DMO."))
for no,(t,ps,iz,c) in enumerate([
  ("Persyaratan administratif (ditarik dari OSS)","Pasal 5 ayat (1) huruf a angka 1 & ayat (2)","I01,I03","Data badan usaha & IUP Eksplorasi di OSS mutakhir."),
  ("Bukti pembayaran PNBP sumber daya alam batubara","Pasal 5 ayat (1) huruf a angka 2","I24","Iuran tetap tahap eksplorasi lunas."),
  ("Peta digital realisasi & rencana kegiatan Eksplorasi","Pasal 5 ayat (1) huruf a angka 3","I10,I02","Titik bor, parit/sumur uji, dan area kerja berada di dalam WIUP."),
  ("Bukti penempatan jaminan reklamasi tahap Eksplorasi","Pasal 5 ayat (1) huruf a angka 4","I03","Jaminan reklamasi eksplorasi sudah ditempatkan."),
  ("Memiliki Kepala Teknik Tambang","Pasal 5 ayat (1) huruf a angka 5","I07","KTT disahkan dan masih menjabat."),
], start=1):
    syarat.append(dict(no=no, id=f"EX{no}", jenis="EKS", syarat=t, pasal=ps, izin=iz, cek=c))

# --- dokumen RKAB: jenis + Eksplorasi + Pasal 5(4) ---
for d in dokumen_rkab: d["jenis"] = "OP"
for d in dokumen_rkab:
    if d["id"] == "D01": d["isi"] += " Data administratif ditarik melalui pertukaran data dengan OSS (Permen 17/2025 Pasal 5 ayat (2))."
dokumen_rkab.append(DR("D27",27,"Persyaratan Pasal 5","Perkiraan produksi sesuai kebutuhan nasional","Perkiraan jumlah produksi batubara sesuai kebutuhan industri dan pasar nasional (Permen 17/2025 Pasal 5 ayat (4)).","I33","A3"))
dokumen_rkab[-1]["jenis"]="OP"
for k,(dok,isi,iz,asp) in enumerate([
  ("Data administratif dari OSS","Identitas badan usaha, pengurus, dan IUP Eksplorasi yang ditarik melalui pertukaran data OSS (Pasal 5 ayat (2)).","I01,I03","A1"),
  ("Rencana kegiatan & biaya Eksplorasi","Rencana penyelidikan umum, pemetaan, pengeboran, sumur/parit uji, analisis conto, dan biayanya untuk 1 tahun (format Kepmen 341.K/2025).","I03","A2"),
  ("Peta digital realisasi & rencana Eksplorasi","Peta realisasi tahun berjalan dan rencana tahun berikutnya di dalam WIUP (Pasal 5 ayat (1) huruf a angka 3).","I10,I02","A2"),
  ("Bukti pembayaran PNBP","Bukti setor iuran tetap tahap Eksplorasi tanpa tunggakan (Pasal 5 ayat (1) huruf a angka 2).","I24","A9"),
  ("Bukti penempatan jaminan reklamasi Eksplorasi","Bukti penempatan jaminan reklamasi tahap Eksplorasi (Pasal 5 ayat (1) huruf a angka 4).","I03","A7"),
  ("Pengesahan Kepala Teknik Tambang","Surat pengesahan KTT yang masih berlaku (Pasal 5 ayat (1) huruf a angka 5).","I07","A6"),
  ("PPKH untuk kegiatan eksplorasi di kawasan hutan","Persetujuan penggunaan kawasan hutan bila titik eksplorasi berada di kawasan hutan.","I21","A2"),
], start=1):
    dd = DR(f"E{k:02d}",100+k,"RKAB Eksplorasi",dok,isi,iz,asp,"hutan" if k==7 else ""); dd["jenis"]="EKS"; dokumen_rkab.append(dd)

# --- kalender: Permen 17 lengkap ---
for x in kalender:
    if x["id"]=="K05": x["kegiatan"]="Batas permohonan perubahan RKAB reguler (1× setahun)"; x["dasar"]=f"{P17} Pasal 11"
    if x["id"]=="T01": x["kegiatan"]="Mengajukan RKAB sejak IUP/perpanjangan terbit pada tahun berjalan"
    if x["id"]=="T07": x["kegiatan"]="Menindaklanjuti tanggapan pemerintah atas laporan berkala"
    if x["id"]=="T08": x["kategori"]="Laporan khusus"; x["kegiatan"]="Laporan kasus lingkungan"; x["dasar"]=f"{P17} Pasal 22 ayat (4)"; x["urut"]=5
    if x["id"] in ("V1","V2","V3","V4"): x["dasar"]=x["dasar"]+" jo Pasal 13 (perubahan RKAB)"
def KJ(id, keg, b1,t1,b2,t2,dasar,urut):
    k = K(id,"Jendela",keg,None,"",b1,t1,dasar,urut); k["bulan_akhir"]=b2; k["tanggal_akhir"]=t2; return k
kalender += [
 KJ("J1","Jendela perubahan RKAB reguler (setelah laporan TW II)",7,15,7,31,f"{P17} Pasal 11",1),
 KJ("J2","Jendela pengajuan RKAB tahun berikutnya",10,1,11,15,f"{P17} Pasal 4 ayat (1) huruf b",2),
 KJ("J3","Batas RKAB bila izin terbit setelah 15 November",11,16,12,31,f"{P17} Pasal 4 ayat (2)",3),
 K("T11","Tenggat sejak peristiwa","Mengajukan RKAB bila IUP/perpanjangan terbit setelah 15 November",None,"sebelum akhir tahun",None,None,f"{P17} Pasal 4 ayat (2)",11),
 K("T12","Tenggat sejak peristiwa","Mengajukan penyesuaian RKAB setelah IUP OP diperpanjang pada tahun berjalan",None,"tahun berjalan",None,None,f"{P17} Pasal 10",12),
 K("T13","Tenggat sejak peristiwa","Mengajukan kembali RKAB yang ditolak",1,"kali",None,None,f"{P17} Pasal 7",13),
 K("T14","Tenggat sejak peristiwa","Boleh menyampaikan RKAB di luar sistem bila gangguan sistem/jaringan tidak pulih",7,"hari kalender",None,None,f"{P17} Pasal 32",14),
 K("T15","Tenggat sejak peristiwa","Mengajukan perubahan studi kelayakan bila terjadi perubahan Pasal 34 (sebelum RKAB berikutnya)",None,"sebelum RKAB",None,None,f"{P17} Pasal 34",15),
 K("L1","Laporan khusus","Pemberitahuan awal kecelakaan tambang",None,"sesaat",None,None,f"{P17} Pasal 22 ayat (1)",1),
 K("L2","Laporan khusus","Pemberitahuan awal kejadian berbahaya",None,"sesaat",None,None,f"{P17} Pasal 22 ayat (1)",2),
 K("L3","Laporan khusus","Pemberitahuan awal kejadian akibat penyakit tenaga kerja",None,"sesaat",None,None,f"{P17} Pasal 22 ayat (2)",3),
 K("L4","Laporan khusus","Laporan penyakit akibat kerja (setelah diagnosis)",None,"sesaat",None,None,f"{P17} Pasal 22 ayat (3)",4),
 K("L6","Laporan khusus","Laporan kajian teknis pertambangan",None,"sebelum perubahan",None,None,f"{P17} Pasal 22 ayat (5)",6),
 K("L7","Laporan khusus","Laporan audit eksternal SMKP",None,"sesuai jadwal audit",None,None,f"{P17} Pasal 22 ayat (6)",7),
 K("S1","Tenggat sanksi","Masa setiap peringatan tertulis (maks 3 kali)",30,"hari kalender",None,None,f"{P17} Pasal 26",1),
 K("S2","Tenggat sanksi","Penghentian sementara sejak peringatan berakhir",60,"hari kalender",None,None,f"{P17} Pasal 27",2),
 K("S3","Tenggat sanksi","Produksi melebihi RKAB: penghentian sementara",None,"tahun berjalan",None,None,f"{P17} Pasal 30",3),
]
for x in kalender:
    x.setdefault("bulan_akhir", None); x.setdefault("tanggal_akhir", None)

# --- skenario evaluasi RKAB (Pasal 6, 7, 13) ---
skenario_rkab = [
 dict(id="lancar", urut=1, label="Lancar: disetujui pada evaluasi pertama", hk=13,
      tahap_rinci="Evaluasi 5 HK → keputusan 8 HK", catatan="Interpretasi Pasal 6 ayat (2) & (5)."),
 dict(id="satu", urut=2, label="Satu kali perbaikan", hk=20,
      tahap_rinci="Evaluasi 5 → perbaikan 2 → evaluasi 5 → keputusan 8 HK", catatan="Pasal 6 ayat (2)–(5)."),
 dict(id="maks", urut=3, label="Maksimum: tiga kali perbaikan", hk=29,
      tahap_rinci="3 × (evaluasi 5 + perbaikan 2) → keputusan 8 HK", catatan="Pasal 6 ayat (4)–(5); batas atas tata waktu."),
 dict(id="tolak", urut=4, label="Ditolak lalu diajukan kembali (1 kali)", hk=58,
      tahap_rinci="Proses maksimum 29 HK × 2", catatan="Pasal 7: pengajuan kembali paling banyak 1 kali."),
]

# --- matriks Permen 17/2025 ---
M = lambda id,pasal,ket,jenis,aspek,tahap,izin_="",kal="",sank="",tab="": dict(id=id,pasal=pasal,ketentuan=ket,jenis=jenis,aspek=aspek,tahap=tahap,izin=izin_,kalender=kal,sanksi=sank,tab=tab)
ALL="T2,T3,T4,T5,T6,T7"; OP="T4,T5,T6,T7"; EX="T2,T3"
permen17 = [
 M("P02","Pasal 2","Wajib menyampaikan RKAB kepada Menteri/Gubernur melalui sistem informasi RKAB, baik tahap Eksplorasi maupun Operasi Produksi.","Kewajiban","Kelengkapan",ALL,"I28,I36","","S11","rkab"),
 M("P03","Pasal 3","RKAB memuat rencana 1 tahun dan menjadi pedoman pelaksanaan kegiatan usaha.","Ketentuan","Kelengkapan",ALL,"I28,I36","","","rkab"),
 M("P05A","Pasal 5 ayat (1) huruf a","Lima syarat RKAB Eksplorasi: administratif, bukti PNBP, peta digital eksplorasi, jaminan reklamasi eksplorasi, KTT.","Kewajiban","Kelengkapan",EX,"I36,I01,I24,I07,I10","","","rkab"),
 M("P05B","Pasal 5 ayat (1) huruf b","Delapan syarat RKAB Operasi Produksi: administratif, laporan CP, PNBP, peta digital, KTT, jaminan reklamasi, produksi & lokasi ≤ studi kelayakan dan izin lingkungan.","Kewajiban","Kelengkapan",OP,"I28,I01,I05,I24,I10,I07,I25,I06,I16","","","rkab"),
 M("P05C","Pasal 5 ayat (2)","Data administratif ditarik dari pertukaran data OSS, sehingga data OSS wajib mutakhir.","Kewajiban","Kelengkapan",ALL,"I01","","","checklist"),
 M("P05D","Pasal 5 ayat (4)","Pemegang IUP OP batubara menyampaikan perkiraan produksi sesuai kebutuhan industri dan pasar nasional.","Kewajiban","Kelengkapan","T4,T5,T6","I28,I33","","","rkab"),
 M("P14","Pasal 14","Pemegang izin bertanggung jawab hukum atas kebenaran data RKAB dan atas penyalahgunaan dokumen persetujuan RKAB.","Kewajiban","Kelengkapan",ALL,"I28,I36,I05","","S09,S02","rkab"),
 M("P15","Pasal 15","Pedoman penyusunan, evaluasi, dan persetujuan RKAB ditetapkan dengan Kepmen (kini Kepmen 341.K/2025).","Ketentuan","Kelengkapan",ALL,"I28,I36","","","rkab"),
 M("P04A","Pasal 4 ayat (1) huruf a","RKAB disampaikan paling lambat 30 hari kalender sejak IUP/perpanjangan terbit pada tahun berjalan.","Tenggat","Timeline","T2,T3,T4,T5","I28,I36","T01","S11","timeline"),
 M("P04B","Pasal 4 ayat (1) huruf b","RKAB tahun berikutnya disampaikan 1 Oktober–15 November.","Tenggat","Timeline",ALL,"I28,I36","J2,K07,K09","S11","timeline"),
 M("P04C","Pasal 4 ayat (2)","Bila izin terbit setelah 15 November, RKAB disampaikan sebelum akhir tahun berjalan.","Tenggat","Timeline",ALL,"I28,I36","J3,T11","S11","timeline"),
 M("P06","Pasal 6","Evaluasi ≤ 5 HK, perbaikan ≤ 2 HK per kesempatan (maks 3×), keputusan ≤ 8 HK; persetujuan otomatis bila lengkap dan lewat tenggat.","Prosedur","Timeline",ALL,"I28,I36","V1,V2,V3,V4","","timeline"),
 M("P07","Pasal 7","RKAB yang ditolak dapat diajukan kembali paling banyak 1 kali.","Hak","Timeline",ALL,"I28,I36","T13,V5","","timeline"),
 M("P08","Pasal 8","Menteri/Gubernur menetapkan pejabat pelaksana evaluasi RKAB.","Ketentuan","Timeline",ALL,"I28,I36","","",""),
 M("P10","Pasal 10","IUP OP yang diperpanjang pada tahun berjalan wajib mengajukan penyesuaian RKAB; kegiatan tetap berjalan selama proses.","Kewajiban","Timeline",OP,"I40","T12","","timeline"),
 M("P11","Pasal 11","Perubahan RKAB reguler 1 kali setahun, setelah laporan berkala triwulan II, paling lambat 31 Juli.","Tenggat","Kalender",OP,"I40,I30","J1,K05","","kalender"),
 M("P12A","Pasal 12 ayat (1)","Perubahan di luar jadwal hanya karena kebijakan produksi nasional, produksi/kebutuhan nasional tidak terpenuhi, keadaan menghalangi, daya dukung lingkungan, atau kahar.","Hak","Timeline",OP,"I40","","","timeline"),
 M("P12B","Pasal 12 ayat (2)","Pemegang IUP OP berproduksi nol dapat mengubah RKAB sewaktu-waktu setelah perubahan studi kelayakan disetujui dan/atau perizinan K/L/Pemda selesai.","Hak","Timeline",OP,"I40,I06","","","timeline"),
 M("P12C","Pasal 12 ayat (3)","Lampiran persetujuan (bahan peledak, peledakan tidur, BBM, fasilitas impor) dapat diubah sewaktu-waktu tanpa mengubah RKAB.","Hak","Checklist izin",OP,"I13,I14","","","checklist"),
 M("P13","Pasal 13","Evaluasi perubahan RKAB mengikuti tata waktu yang sama (5/2/3×/8 HK, persetujuan otomatis).","Prosedur","Timeline",OP,"I40","V1,V2,V3,V4","","timeline"),
 M("P09A","Pasal 9 ayat (1) & 16 ayat (1) huruf d","RKAB yang disetujui tetap wajib PPKH, penyelesaian hak atas tanah, dan/atau persetujuan ruang laut sebelum kegiatan fisik.","Larangan","Checklist izin","T4,T5,T6","I21,I22,I23","","S11,S12","checklist"),
 M("P09B","Pasal 9 ayat (2)–(3)","Kegiatan hanya di wilayah yang disetujui RKAB dan wajib sesuai RKAB yang disetujui.","Kewajiban","Checklist izin",OP,"I28,I10","","S11","checklist"),
 M("P16A","Pasal 16 ayat (1) huruf a–c","Dilarang berkegiatan bila RKAB tidak disampaikan, belum disetujui, atau ditolak.","Larangan","Checklist izin",ALL,"I28,I36","","S09,S11","checklist"),
 M("P16B","Pasal 16 ayat (2)","Kegiatan terlarang: eksplorasi (penyelidikan umum, eksplorasi); OP (konstruksi, penambangan, pengangkutan & penjualan, eksplorasi lanjutan). Pemeliharaan & pengelolaan lingkungan tetap boleh.","Larangan","Checklist izin",ALL,"I28,I36","","S09,S11","checklist"),
 M("P17","Pasal 17","Dilarang memproduksi batubara melebihi rencana produksi dalam persetujuan RKAB.","Larangan","Checklist izin","T5,T6","I28","S3","S10","checklist"),
 M("P34","Pasal 34","Wajib mengajukan perubahan studi kelayakan bila area cadangan, karakteristik komoditas, rona akhir, metode penambangan, kapasitas maksimal, atau skema komersial batubara berubah, atau cadangan habis.","Kewajiban","Checklist izin",OP,"I06","T15","","checklist"),
 M("P18","Pasal 18","Wajib menyusun laporan berkala, laporan akhir, dan laporan khusus melalui sistem pelaporan Minerba (termasuk pemegang IUJP).","Kewajiban","Kalender",ALL,"I30,I41,I37,I38,I39,I29","","S11","kalender"),
 M("P19A","Pasal 19 ayat (1)","Isi laporan berkala Eksplorasi: 7 butir (RKAB, air limbah, kecelakaan, PAK, tenaga kerja, reklamasi, audit SMKP).","Kewajiban","Kalender",EX,"I41","","S11","kalender"),
 M("P19B","Pasal 19 ayat (2)","Isi laporan berkala OP: 11 butir umum (ditambah butir l–m untuk IUPK kelanjutan) serta tambahan Permen 6/2026.","Kewajiban","Kalender",OP,"I30","","S11","kalender"),
 M("P19C","Pasal 19 ayat (3)","Laporan akhir Eksplorasi: laporan lengkap Eksplorasi dan laporan Studi Kelayakan.","Kewajiban","Checklist izin","T3","I37","","S11","checklist"),
 M("P19D","Pasal 19 ayat (4)","Laporan akhir OP: pelaksanaan pemasangan tanda batas dan laporan akhir kegiatan OP.","Kewajiban","Checklist izin","T7","I38,I11","","S11","checklist"),
 M("P19E","Pasal 19 ayat (8)","Pemegang IUJP wajib laporan berkala triwulanan pelaksanaan jasa pertambangan.","Kewajiban","Kalender",OP,"I29","","S11","kalender"),
 M("P20","Pasal 20","Tujuh jenis laporan khusus: awal kecelakaan, awal kejadian berbahaya, awal kejadian penyakit, penyakit akibat kerja, kasus lingkungan, kajian teknis, audit eksternal SMKP.","Kewajiban","Kalender",ALL,"I39","L1,L2,L3,L4,T08,L6,L7","S18","kalender"),
 M("P21","Pasal 21","Laporan berkala paling lambat tanggal 15 bulan berikutnya setelah setiap triwulan.","Tenggat","Kalender",ALL,"I30,I41","K01,K03,K04,K08","S11","kalender"),
 M("P22","Pasal 22","Tenggat laporan khusus: sesaat setelah kejadian; kasus lingkungan ≤ 1 × 24 jam; kajian teknis sebelum perubahan; audit eksternal sesuai jadwal.","Tenggat","Kalender",ALL,"I39","L1,L2,L3,L4,T08,L6,L7","S18","kalender"),
 M("P23","Pasal 23","Tanggapan pemerintah atas laporan berkala wajib ditindaklanjuti paling lama 5 hari kerja.","Tenggat","Kalender",ALL,"I30,I41","T07","S11","kalender"),
 M("P25","Pasal 25–28","Sanksi bertingkat: peringatan tertulis 3 × 30 hari → penghentian sementara ≤ 60 hari → pencabutan, atas pelanggaran Pasal 2, 4, 9(3), 16, 17, 18–23.","Sanksi","Sanksi",ALL,"","S1,S2","S11","ringkasan"),
 M("P29","Pasal 29","Pencabutan langsung bila dokumen RKAB tidak sah, menambang/menjual tanpa RKAB, atau menyalahgunakan persetujuan RKAB.","Sanksi","Sanksi",ALL,"I28,I36","","S09","ringkasan"),
 M("P30","Pasal 30","Produksi melebihi RKAB: penghentian selama tahun berjalan, rencana produksi berikutnya dipotong sebesar kelebihan, royalti tetap wajib.","Sanksi","Sanksi","T5,T6","I28","S3","S10","ringkasan"),
 M("P31","Pasal 31","Ketentuan Pasal 2–30 berlaku mutatis mutandis bagi KK dan PKP2B.","Ketentuan","Lainnya",ALL,"","","",""),
 M("P32","Pasal 32","RKAB dapat disampaikan di luar sistem bila gangguan sistem/jaringan tidak pulih dalam 7 hari kalender, keadaan menghalangi, atau kahar.","Hak","Kalender",ALL,"I28,I36","T14","","kalender"),
 M("P33","Pasal 33","Kesalahan administratif atau evaluasi dalam persetujuan RKAB dapat diperbaiki Menteri/Gubernur.","Ketentuan","Lainnya",ALL,"I28,I36","","",""),
 M("P35","Pasal 35","Peralihan: RKAB 2026/2027 lama wajib disesuaikan; RKAB 2026 lama hanya berlaku sampai 31 Maret 2026 (sudah lewat).","Peralihan","Lainnya",OP,"I28","","","regulasi"),
]
# ================= Pelabuhan: Tersus untuk kepentingan umum (Permenhub PM 52/2021) =================
PM52 = "Permenhub PM 52/2021"
G("pelabuhan",2.5,"Status pelabuhan muat",[
 ("tidak","Tidak memiliki pelabuhan; muat di pelabuhan umum","","","",
  "Tidak ada persetujuan Tersus yang perlu diurus. Pastikan kontrak dengan badan usaha pelabuhan jelas."),
 ("sendiri","Tersus untuk kepentingan sendiri","jetty",f"{PM52} Pasal 4 & 9 ayat (1)","Tersus/TUKS",
  "Tersus hanya untuk usaha pokok perusahaan. Melayani pihak lain wajib persetujuan Dirjen Perhubungan Laut lebih dulu."),
 ("terum","Tersus untuk kepentingan umum (juga melayani pihak lain)","jetty,terum",f"{PM52} Pasal 9–12","Tersus/TUKS; persetujuan Tersus untuk kepentingan umum",
  "Persetujuan bersifat sementara: paling lama 2 tahun, dapat diperpanjang paling banyak 2 kali."),
 ("pengguna","Memakai Tersus milik pihak lain","tersus_pengguna",f"{PM52} Pasal 9–12","Persetujuan Tersus untuk kepentingan umum (dimiliki pengelola Tersus)",
  "Pengelola Tersus yang mengurus persetujuan; perusahaan menyiapkan dokumen calon pengguna dan harus tercantum dalam keputusan Dirjen."),
])
sanksi.append(dict(id="S19", pelanggaran="Tersus dipakai melayani kepentingan umum/pihak lain tanpa persetujuan", singkat="Tersus untuk umum tanpa izin",
  kategori="Administratif pelabuhan", dasar_hukum=f"{PM52} Pasal 14 ayat (2)–(5)",
  ancaman="Peringatan tertulis 3 kali (masing-masing 30 hari kerja), pembekuan izin 30 hari kerja, lalu pencabutan izin pengoperasian Tersus",
  penjara_maks_tahun=None, denda_maks_miliar=None, tingkat="Tinggi", catatan="Pengguna kehilangan akses pelabuhan muat bila izin Tersus dibekukan atau dicabut."))
addI(id="I42", fase="F7", urut=5, nama="Persetujuan penggunaan Tersus untuk sementara melayani kepentingan umum", singkat="Tersus kepentingan umum",
  instansi="Dirjen Perhubungan Laut (diajukan KSOP/UPP)", dasar_hukum=f"{PM52} Pasal 9–12; PP 31/2021", sifat="Kondisional",
  kondisi="Jika Tersus perusahaan melayani pihak lain, atau perusahaan memakai Tersus milik pihak lain",
  masa_berlaku="Paling lama 2 tahun; perpanjangan paling banyak 2 kali", syarat_rkab="Tidak langsung", tahap="T4,T5,T6",
  kondisi_key="terum,tersus_pengguna",
  dokumen=["Proposal 10 butir (Pasal 11 ayat 2 huruf a)", "Berita acara verifikasi lapangan Tim Teknis Terpadu", "Prosedur tetap pengoperasian",
           "Rekomendasi keselamatan pelayaran KSOP/UPP", "Legalitas dan rencana volume calon pengguna"],
  fungsi="Satu-satunya dasar agar Tersus boleh dipakai pihak lain. Daftar dokumen lengkap ada di menu Pelabuhan.",
  konsekuensi="Tersus yang melayani pihak lain tanpa persetujuan dapat diperingatkan, dibekukan, lalu dicabut izinnya; pengguna kehilangan pelabuhan muat.",
  sanksi_ids="S19", durasi=10, durasi_satuan="hari kerja", durasi_jenis="Regulasi", durasi_pihak="Pemerintah (Ditjen Hubla)",
  durasi_dasar=f"{PM52} Pasal 11 ayat (3): paling lama 10 hari kerja sejak berkas lengkap; belum termasuk peninjauan KSOP dan verifikasi Tim Teknis Terpadu.")
TAHAP_MAP["I42"]="T4,T5,T6"
relasi.append(dict(dari="I32", ke="I42", jenis="prasyarat", keterangan="Izin pengoperasian Tersus harus aktif sebelum Tersus boleh melayani kepentingan umum (Pasal 9 ayat 1).", id="I32-I42"))
relasi.append(dict(dari="I42", ke="GO", jenis="prasyarat", keterangan="Pemuatan untuk/di Tersus pihak lain baru boleh setelah persetujuan Dirjen terbit.", id="I42-GO"))
regulasi.append(dict(id="R25", jenis="Permenhub", nomor="Permenhub PM 52/2021", tentang="Terminal Khusus dan Terminal untuk Kepentingan Sendiri", status="Berlaku",
  peran="Tersus untuk sementara melayani kepentingan umum (Pasal 9–12), sanksi (Pasal 14), Tersus yang tidak dioperasikan (Pasal 27–28).",
  sorotan="Tersus hanya boleh dipakai pihak lain dengan persetujuan sementara Dirjen Perhubungan Laut: berlaku paling lama 2 tahun, diperpanjang paling banyak 2 kali.",
  url="https://peraturan.go.id/files/bn694-2021.pdf", urut=25))
regulasi.append(dict(id="R26", jenis="PP", nomor="PP 31/2021", tentang="Penyelenggaraan Bidang Pelayaran", status="Berlaku",
  peran="Dasar pengaturan Tersus/TUKS (Pasal 83) yang dijabarkan dalam Permenhub PM 52/2021.", sorotan="", url="", urut=26))

def DP(grup, gnama, rows):
    for dok, pic, dasar, catatan, kond in rows:
        n = len(dokumen_pelabuhan) + 1
        dokumen_pelabuhan.append(dict(id=f"P{n:02d}", grup=grup, grup_nama=gnama, urut=n, dokumen=dok, pic=pic, dasar=dasar,
                                      catatan=catatan, kondisional="Ya" if kond else ""))
dokumen_pelabuhan = []
PG, PU, PK = "Pengelola Tersus", "Calon pengguna", "KSOP/UPP"
DP("A","Legalitas pengelola",[
 ("Izin pengoperasian Tersus yang masih berlaku", PG, f"{PM52} Pasal 9 ayat (1)", "Harus aktif selama persetujuan berjalan", 0),
 ("Izin usaha pokok pengelola (mis. IUP OP)", PG, f"{PM52} Pasal 4", "Tersus melekat pada usaha pokok; bila usaha pokok berhenti, berlaku Pasal 27", 0),
 ("Persetujuan lingkungan Tersus", PG, "PP 22/2021", "", 0),
 ("PPKH untuk area Tersus dan jalan akses", PG, "PP 23/2021", "Bila berada di kawasan hutan", 1),
 ("NIB", PG, "Persyaratan dasar OSS", "", 0),
 ("Akta pendirian dan akta perubahan terakhir", PG, "Persyaratan administratif", "", 0),
 ("NPWP dan KTP direksi", PG, "Persyaratan administratif", "", 0),
])
DP("B","Proposal",[
 ("Alasan penggunaan Tersus untuk kepentingan umum", f"{PG}, {PK}", "Pasal 11 ayat (2) huruf a angka 1; Pasal 9 ayat (3)", "Tunjukkan pelabuhan terdekat tidak mampu melayani atau tidak ada moda lain yang memadai", 0),
 ("Kajian kelayakan teknis dermaga dan fasilitas, dengan dokumentasi", PG, "Pasal 11 ayat (2) huruf a angka 2", "Dapat berupa studi kelayakan Tersus", 0),
 ("Peta fasilitas darat, fasilitas perairan, peta laut, dan citra satelit", PG, "Pasal 11 ayat (2) huruf a angka 2", "", 0),
 ("Kajian kelayakan ekonomi (efisiensi penggunaan)", PG, "Pasal 11 ayat (2) huruf a angka 3", "", 0),
 ("Kajian kelayakan lingkungan", PG, "Pasal 11 ayat (2) huruf a angka 4", "Pastikan tambahan volume masih dalam kapasitas persetujuan lingkungan", 0),
 ("Daftar calon pengguna dan komoditas sejenis", PG, "Pasal 11 ayat (2) huruf a angka 5", "Hanya pengguna yang tercantum boleh memakai Tersus", 0),
 ("Nota kesepahaman pengelola–calon pengguna", f"{PG}, {PU}", "Pasal 11 ayat (2) huruf a angka 6", "", 0),
 ("Izin usaha pokok dan legalitas tiap calon pengguna", PU, "Pasal 11 ayat (2) huruf a angka 7", "IUP OP, akta, NIB, NPWP", 0),
 ("Rencana kunjungan kapal dan volume", PU, "Pasal 11 ayat (2) huruf a angka 8", "Selaraskan dengan rencana penjualan di RKAB pengguna", 0),
 ("Peta jarak ke pelabuhan umum terdekat dan peta administrasi lokasi", PG, "Pasal 11 ayat (2) huruf a angka 9", "", 0),
 ("Peta Tersus di sekitar dan Tersus lain yang sudah berizin kepentingan umum", PG, "Pasal 11 ayat (2) huruf a angka 9", "", 0),
 ("Analisis jangka waktu penggunaan", f"{PG}, {PU}", "Pasal 11 ayat (2) huruf a angka 10", "Dasar masa berlaku dan rencana perpanjangan", 0),
])
DP("C","Permohonan & verifikasi",[
 ("Surat permohonan pengelola ke KSOP/UPP, termasuk permintaan peninjauan lapangan", PG, "Pasal 11 ayat (1)", "", 0),
 ("Surat calon pengguna ke KSOP/UPP tentang kebutuhan fasilitas", PU, "Pasal 9 ayat (3)", "", 0),
 ("Prosedur tetap (SOP) pengoperasian", PG, "Pasal 11 ayat (2) huruf c", "", 0),
 ("Berita acara peninjauan lapangan", PK, "Pasal 9 ayat (4)", "", 0),
 ("Rekomendasi keselamatan pelayaran", PK, "Pasal 9 ayat (4)", "", 0),
 ("Surat permohonan KSOP/UPP kepada Dirjen Perhubungan Laut", PK, "Pasal 11 ayat (1)", "Pemohon resmi adalah penyelenggara pelabuhan terdekat", 0),
 ("Undangan dan berita acara verifikasi Tim Teknis Terpadu", f"{PG}, {PK}", "Pasal 11 ayat (2) huruf b", "Tim Teknis Terpadu: Setjen dan Ditjen Perhubungan Laut", 0),
])
DP("D","Setelah terbit",[
 ("Perjanjian dengan penyelenggara pelabuhan: tarif serta hak dan kewajiban", f"{PG}, {PK}", "Pasal 12 ayat (2)–(3)", "Tarif mengikuti PNBP pelabuhan terdekat; memuat pemanduan, dermaga, alat", 0),
 ("Papan informasi legalitas Tersus", PG, "SK Dirjen Hubla A.963/AL.308/DJPL", "", 0),
 ("Penetapan kawasan pabean", PG, "Kemenkeu (kepabeanan)", "Bila batubara diekspor langsung dari Tersus", 1),
 ("Permohonan perpanjangan sebelum masa berlaku habis", f"{PG}, {PK}", "Pasal 11 ayat (8)", "Paling banyak 2 kali", 1),
])
for _k in kondisi:
    if _k["id"]=="pesisir:sewa": _k["catatan"]+=" Bila pelabuhannya Tersus milik pihak lain, jawab juga pertanyaan Status pelabuhan muat."
pelabuhan_info = []
for k,(t,d,ref) in enumerate([
 ("Penyiapan berkas","Pengelola menyusun proposal; calon pengguna melengkapi legalitas dan rencana volume","Pasal 11 ayat (2)"),
 ("Permohonan ke KSOP/UPP","Peninjauan lapangan, berita acara, rekomendasi keselamatan pelayaran","Pasal 9 ayat (4)"),
 ("KSOP/UPP mengajukan ke Dirjen","Pemohon resmi: penyelenggara pelabuhan terdekat","Pasal 11 ayat (1)"),
 ("Verifikasi Tim Teknis Terpadu","Peninjauan bersama, berita acara terpadu","Pasal 11 ayat (2) huruf b"),
 ("Evaluasi dan keputusan Dirjen","Paling lama 10 hari kerja sejak lengkap; kekurangan dilengkapi paling lama 30 hari kerja atau permohonan batal","Pasal 11 ayat (3)–(6)"),
 ("Perjanjian tarif dan operasi","Berlaku paling lama 2 tahun, perpanjangan paling banyak 2 kali","Pasal 11 ayat (8); Pasal 12")]):
    pelabuhan_info.append(dict(id=f"A{k+1}", jenis="alur", urut=k+1, judul=t, isi=d, ref=f"{PM52} {ref}", tingkat=""))
for k,(lvl,t,d,ref) in enumerate([
 ("Tinggi","Izin Tersus bergantung pada usaha pokok pengelola","Bila kegiatan usaha pokok pengelola berhenti, Tersus dapat dianggap tidak lagi dioperasikan. Pastikan izin pengoperasian Tersus dan izin usaha pokok aktif.","Pasal 27–28"),
 ("Tinggi","Dipakai sebelum persetujuan terbit","Tersus yang melayani pihak lain tanpa persetujuan: peringatan tertulis 3 kali (masing-masing 30 hari kerja), pembekuan 30 hari kerja, lalu pencabutan izin Tersus.","Pasal 14"),
 ("Sedang","Sifatnya sementara","Paling lama 2 tahun ditambah 2 kali perpanjangan. Untuk pemakaian jangka panjang, rencanakan jalur pelabuhan umum/konsesi sejak awal.","Pasal 11 ayat (8); Pasal 12 ayat (1)"),
 ("Sedang","Kebijakan penerbitan bisa diperketat","Ditjen Perhubungan Laut pernah menghentikan sementara penerbitan dan perpanjangan izin ini (2022). Persetujuan sejenis terbit lagi 2024–2026; konfirmasikan kebijakan terbaru ke KSOP/UPP.","Direktif A.402/AL.308/DJPL (2022)"),
 ("Sedang","Keberatan pihak setempat","Penetapan sejenis di daerah lain diprotes koperasi TKBM dan asosiasi bongkar muat. Libatkan TKBM setempat sejak awal.","Pengalaman kasus 2025–2026"),
 ("Cek","Hanya pengguna yang tercantum","Keputusan Dirjen menyebut pengguna yang diizinkan. Pengguna baru memerlukan penyesuaian persetujuan.","Pasal 11 ayat (2) huruf a angka 5")]):
    pelabuhan_info.append(dict(id=f"K{k+1}", jenis="risiko", urut=k+1, judul=t, isi=d, ref=ref, tingkat=lvl))

# --- Kalender v4: tema roadmap & rantai tenggat, termasuk Tersus kepentingan umum ---
for _r in izin:
    if _r["id"]=="I42":
        _r.update(durasi=100, durasi_jenis="Estimasi", durasi_pihak="Perusahaan, KSOP/UPP & Ditjen Hubla",
                  durasi_dasar="Perkiraan ± 5 bulan: penyiapan berkas ± 30 HK, peninjauan & rekomendasi KSOP/UPP ± 20 HK, verifikasi Tim Teknis Terpadu ± 25 HK, evaluasi Dirjen ≤ 10 HK (PM 52/2021 Pasal 11 ayat 3), cadangan bila berkas dikembalikan ≤ 30 HK (Pasal 11 ayat 4–6) dipakai sebagian. Hanya evaluasi Dirjen dan batas melengkapi berkas yang tertulis di regulasi.")
_n = max(x["urut"] for x in kalender)
for _id,_keg,_nil,_sat,_das in [
  ("T16","Menandatangani perjanjian tarif serta hak & kewajiban dengan penyelenggara pelabuhan setelah persetujuan Tersus terbit",None,"segera",f"{PM52} Pasal 12 ayat (2)–(3)"),
  ("T17","Mulai menyiapkan perpanjangan persetujuan Tersus untuk kepentingan umum (proses ± 5 bulan)",19,"bulan sejak terbit",f"{PM52} Pasal 11 ayat (8); estimasi lama proses"),
  ("T18","Masa berlaku persetujuan Tersus untuk kepentingan umum berakhir (perpanjangan paling banyak 2 kali)",24,"bulan sejak terbit",f"{PM52} Pasal 11 ayat (8)")]:
    _n += 1
    kalender.append(dict(id=_id, kategori="Tenggat sejak peristiwa", kegiatan=_keg, nilai=_nil, satuan=_sat, bulan=None, tanggal=None,
                         dasar=_das, urut=_n, bulan_akhir=None, tanggal_akhir=None))
TEMA = {"K01":"Laporan berkala","K03":"Laporan berkala","K04":"Laporan berkala","K08":"Laporan berkala",
        "K05":"RKAB","K07":"RKAB","K09":"RKAB","J1":"RKAB","J2":"RKAB","J3":"RKAB","K02":"Reklamasi","K06":"Reklamasi"}
RANTAI = {"T01":("Setelah IUP OP atau perpanjangannya terbit",1),"T11":("Setelah IUP OP atau perpanjangannya terbit",2),
          "T12":("Setelah IUP OP atau perpanjangannya terbit",3),"T02":("Setelah IUP OP atau perpanjangannya terbit",4),
          "T05":("Setelah IUP OP atau perpanjangannya terbit",5),"T06":("Setelah IUP OP atau perpanjangannya terbit",6),
          "T03":("Setelah IUP OP atau perpanjangannya terbit",7),
          "T04":("Bila dokumen dikembalikan, ditolak, atau ada perubahan",1),"T13":("Bila dokumen dikembalikan, ditolak, atau ada perubahan",2),
          "T07":("Bila dokumen dikembalikan, ditolak, atau ada perubahan",3),"T14":("Bila dokumen dikembalikan, ditolak, atau ada perubahan",4),
          "T15":("Bila dokumen dikembalikan, ditolak, atau ada perubahan",5),
          "T09":("Menjelang dan setelah IUP OP berakhir",1),"T10":("Menjelang dan setelah IUP OP berakhir",2),
          "T16":("Setelah persetujuan Tersus untuk kepentingan umum terbit",1),"T17":("Setelah persetujuan Tersus untuk kepentingan umum terbit",2),
          "T18":("Setelah persetujuan Tersus untuk kepentingan umum terbit",3)}
# --- Kepmen ESDM 442.K/MB.01/MEM.B/2026 (26 Nov 2026) menggantikan 344.K/2025 ---
K442 = "Kepmen ESDM 442.K/MB.01/MEM.B/2026"
HKAL = "hari kalender"
def _upd(lst, rid, **kw):
    for _x in lst:
        if _x["id"] == rid:
            _x.update(kw); return _x
    raise KeyError(rid)
_upd(izin, "I08",
     instansi="Dirjen Minerba (pelimpahan Diktum KEDUA Kepmen 442.K/2026)",
     dasar_hukum=f"PP 78/2010; Permen ESDM 26/2018; {K442} Lampiran I huruf C angka 1–3",
     dokumen=" | ".join(["Dokumen rencana reklamasi 5 tahunan sesuai Format 5 Kepmen 442.K/2026",
        "Surat pernyataan kebenaran dokumen (Format 2)","Rencana bukaan lahan & program reklamasi per tahun (Format 6)",
        "Shapefile rencana bukaan & reklamasi per tahun; realisasi bukaan paling lambat 4 bulan sebelum permohonan",
        "Kriteria keberhasilan (Format 7); kajian untuk reklamasi bentuk lain dan void","Fasilitas pembibitan (nursery) bagi pemegang AMDAL"]),
     fungsi="Persetujuan sekaligus menetapkan besaran jaminan reklamasi OP dan jaminan pascatambang (Lampiran I C.2.b angka 9). Jaminan dihitung dari luas bukaan lahan × standar biaya reklamasi (SBR) provinsi; simulasinya ada di menu Reklamasi.",
     konsekuensi="Bila 1 tahun setelah IUP berakhir tidak ada laporan dan pelaksanaan pascatambang, atau sampai akhir masa pascatambang keberhasilan belum 100%, Dirjen menunjuk pihak ketiga lewat lelang dengan memakai jaminan yang ditempatkan (Lampiran IV).",
     tenggat="Diajukan ≤ 30 hari kalender setelah IUP OP terbit (+30); periode berikutnya ≤ 30 hari kalender sebelum periode berjalan berakhir; perubahan paling lambat 30 September",
     durasi=30, durasi_satuan=HKAL, durasi_jenis="Regulasi", durasi_pihak="Pemerintah",
     durasi_dasar="Kepmen ESDM 442.K/2026 Lampiran I C.2.b angka 3–4: persetujuan ≤ 30 hari kalender setelah permohonan lengkap dan benar, dapat ditambah paling lama 30 hari kalender; perbaikan oleh perusahaan ≤ 30 hari kalender.")
_upd(izin, "I09",
     dasar_hukum=f"PP 78/2010; {K442} Lampiran I huruf C angka 4–6",
     masa_berlaku="Hingga pascatambang selesai: 5 tahun setelah IUP berakhir (+1× paling lama 3 tahun)",
     tenggat="Diajukan ≤ 30 hari kalender setelah IUP OP terbit (+30); perubahan ≤ 45 hari kalender setelah perpanjangan IUP OP",
     durasi=60, durasi_satuan=HKAL, durasi_jenis="Regulasi", durasi_pihak="Pemerintah",
     durasi_dasar="Kepmen ESDM 442.K/2026 Lampiran I C.5 huruf c–d: persetujuan 60 hari kalender, dapat ditambah paling lama 30 hari kalender; perubahan setelah perpanjangan disetujui ≤ 90 hari kalender.")
_upd(izin, "I25",
     nama="Jaminan reklamasi (Rekening Giro bank Himbara)",
     instansi="Ditjen Minerba; bank BUMN anggota Himbara",
     dasar_hukum=f"PP 78/2010; {K442} Diktum KELIMA, Lampiran I C.7 & Lampiran II (SBR); Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b angka 6",
     dokumen=" | ".join(["Bukti Rekening Giro di bank BUMN anggota Himbara atas nama Dirjen Minerba/gubernur q.q. perusahaan, bunga dikapitalisasi (Rp atau USD; mata uang tidak dapat diubah)",
        "Penetapan besaran jaminan dalam persetujuan rencana reklamasi","Bukti penempatan untuk 1 tahun sebelum tahun permohonan RKAB",
        "Pemindahan jaminan lama (deposito atau bank non-Himbara) ke Rekening Giro Himbara",
        "Penyesuaian nilai ke SBR bila ada bukaan belum dijaminkan atau nilai per ha di bawah SBR"]),
     fungsi="Syarat RKAB. Sejak Kepmen 442.K/2026 (26 November 2026), seluruh jaminan wajib berupa Rekening Giro di bank BUMN anggota Himbara. Besaran = luas bukaan lahan × SBR provinsi (Lampiran II Matriks 1); simulasinya ada di menu Reklamasi.",
     konsekuensi="Tanpa bukti penempatan, RKAB tidak memenuhi syarat. Pencairan hanya setelah keberhasilan 100% dinilai pihak ketiga independen. Penurunan kualitas > 10% pada area yang jaminannya sudah dicairkan wajib dijaminkan kembali.",
     tenggat="≤ 30 hari kalender setelah rencana reklamasi disetujui; tahun berikutnya sekaligus atau paling lambat 31 Maret",
     durasi=30, durasi_satuan=HKAL, durasi_jenis="Regulasi", durasi_pihak="Perusahaan",
     durasi_dasar="Kepmen ESDM 442.K/2026 Lampiran I C.7.b angka 7–8: penempatan ≤ 30 hari kalender sejak rencana disetujui; tahun berikutnya paling lambat 31 Maret.")
_upd(izin, "I26",
     instansi="Ditjen Minerba; bank BUMN anggota Himbara",
     dasar_hukum=f"PP 78/2010; {K442} Diktum KELIMA & Lampiran I C.7.c",
     dokumen=" | ".join(["Bukti Rekening Giro jaminan pascatambang di bank BUMN anggota Himbara","Jadwal penempatan tahunan dengan besaran sama hingga 100%"]),
     fungsi="Ditempatkan sekaligus atau tiap tahun dengan besaran sama, dan sudah 100% pada tahun terakhir masa berlaku IUP OP.",
     tenggat="≤ 30 hari kalender setelah rencana pascatambang disetujui; tahun berikutnya paling lambat 31 Maret",
     durasi=30, durasi_satuan=HKAL, durasi_jenis="Regulasi", durasi_pihak="Perusahaan",
     durasi_dasar="Kepmen ESDM 442.K/2026 Lampiran I C.7.c angka 3–5.")
for _r in relasi:
    if _r["id"] == "I04-I08": _r["keterangan"] = "Rencana reklamasi OP diajukan paling lambat 30 hari kalender setelah IUP OP terbit."
_upd(sanksi, "S15", pelanggaran="Tidak menempatkan jaminan reklamasi atau keberhasilan reklamasi belum 100%",
     dasar_hukum=f"PP 78/2010; {K442} Lampiran I C.8–C.9 & Lampiran IV; Permen ESDM 17/2025 Pasal 5",
     ancaman="RKAB tidak memenuhi syarat; sanksi administratif; pihak ketiga ditunjuk lewat lelang dengan memakai jaminan bila reklamasi/pascatambang tidak selesai 100%")
for _s in syarat:
    if _s.get("no") == 6 and _s.get("jenis","OP") == "OP": _s["cek"] = "Rekening Giro di bank BUMN anggota Himbara sesuai penetapan besaran jaminan (Kepmen 442.K/2026)."
_upd(dokumen_rkab, "D24", isi="Rekening Giro di bank BUMN anggota Himbara sesuai rencana reklamasi yang disetujui (Kepmen 442.K/2026).")
_upd(kalender, "K02", kegiatan="Laporan pelaksanaan reklamasi tahunan (darat & laut), dengan shapefile dan citra drone ≤ 30 hari", dasar=f"{K442} Lampiran I C.10.a")
_upd(kalender, "K06", bulan=9, tanggal=30, dasar=f"{K442} Lampiran I C.3.b angka 2")
for _id, _keg, _nil, _sat in [("T02","Mengajukan rencana reklamasi sejak IUP OP terbit (dapat ditambah 30 hari kalender)",30,HKAL),
        ("T03","Menempatkan jaminan reklamasi sejak rencana disetujui",30,HKAL),
        ("T04","Memperbaiki rencana reklamasi/pascatambang yang dikembalikan (perubahan rencana reklamasi OP: 20 hari kalender)",30,HKAL),
        ("T05","Pemerintah menyetujui rencana reklamasi (dapat ditambah 30 hari kalender)",30,HKAL),
        ("T06","Pemerintah menyetujui rencana pascatambang (dapat ditambah 30 hari kalender)",60,HKAL),
        ("T09","Jaminan pascatambang mencapai 100% pada tahun terakhir masa berlaku IUP OP",None,"tahun terakhir IUP OP"),
        ("T10","Menyelesaikan pascatambang setelah IUP OP berakhir (dapat diperpanjang 1× paling lama 3 tahun)",5,"tahun")]:
    _upd(kalender, _id, kegiatan=_keg, nilai=_nil, satuan=_sat, dasar=f"{K442} Lampiran I")
_n = max(x["urut"] for x in kalender)
for _id,_kat,_keg,_nil,_sat,_b,_t,_das in [
  ("K10","Siklus tahunan","Penempatan jaminan reklamasi & pascatambang tahun berjalan",None,"",3,31,f"{K442} Lampiran I C.7.b angka 8 & C.7.c angka 4"),
  ("T19","Tenggat sejak peristiwa","Mengajukan rencana pascatambang sejak IUP OP terbit (dapat ditambah 30 hari kalender)",30,HKAL,None,None,f"{K442} Lampiran I C.5 huruf a–b"),
  ("T20","Tenggat sejak peristiwa","Mengajukan rencana reklamasi periode berikutnya, sebelum periode berjalan berakhir",30,HKAL,None,None,f"{K442} Lampiran I C.2.b angka 10–11"),
  ("T21","Tenggat sejak peristiwa","Evaluasi keseimbangan bukaan lahan dan jaminan reklamasi (paling cepat 6 bulan) sebelum IUP berakhir",3,"bulan (paling lambat)",None,None,f"{K442} Lampiran I C.8.d angka 1–2"),
  ("T22","Tenggat sejak peristiwa","Mengajukan perubahan rencana pascatambang setelah perpanjangan IUP OP",45,HKAL,None,None,f"{K442} Lampiran I C.6 huruf b")]:
    _n += 1
    kalender.append(dict(id=_id, kategori=_kat, kegiatan=_keg, nilai=_nil, satuan=_sat, bulan=_b, tanggal=_t,
                         dasar=_das, urut=_n, bulan_akhir=None, tanggal_akhir=None))
TEMA["K10"] = "Reklamasi"
RANTAI.update({"T19":("Setelah IUP OP atau perpanjangannya terbit",4.5),"T22":("Setelah IUP OP atau perpanjangannya terbit",6.5),
               "T20":("Setelah IUP OP atau perpanjangannya terbit",8),"T21":("Menjelang dan setelah IUP OP berakhir",1),
               "T09":("Menjelang dan setelah IUP OP berakhir",2),"T10":("Menjelang dan setelah IUP OP berakhir",3)})
_upd(regulasi, "R21", status="Dicabut", peran="Dicabut oleh Kepmen ESDM 442.K/2026 (Diktum KEDELAPAN) sejak 26 November 2026.", sorotan="")
_r22 = _upd(regulasi, "R22", peran="Pedoman KTT, SMKP, pengelolaan teknis & lingkungan. Lampiran VI (reklamasi) dicabut oleh Kepmen ESDM 442.K/2026.")
regulasi.append(Rg("R27","Kepmen",K442,"Pedoman Teknis Pelaksanaan Reklamasi dan Pascatambang","Berlaku",
    "Berlaku 26 November 2026, menggantikan Kepmen 344.K/2025: format dokumen, standar biaya reklamasi (SBR) per provinsi 2025–2035, PKAR, pihak ketiga pelaksana dan penilai.",
    sorotan="Jaminan reklamasi & pascatambang wajib Rekening Giro di bank BUMN anggota Himbara; tenggat dihitung dalam hari kalender; batas perubahan rencana reklamasi 30 September; pencairan hanya bila keberhasilan 100%.",
    url="", urut=21))
_r21 = _upd(regulasi, "R21", urut=21.5)

# --- SBR: Lampiran II Matriks 1 (revegetasi, per provinsi) & Matriks 2 (laut), Rp juta/ha ---
_SBRG = {
  "a":[147.1,155.9,165.3,175.2,185.7,196.9,207.0,217.7,228.9,240.6,253.0],
  "b":[159.9,169.5,179.7,190.4,201.9,214.0,225.0,236.6,248.8,261.6,275.1],
  "c":[117.8,124.9,132.4,140.3,148.7,157.6,165.8,174.3,183.3,192.7,202.6],
  "d":[185.5,196.6,208.4,220.9,234.2,248.2,261.0,274.5,288.6,303.5,319.1],
  "e":[124.7,132.2,140.1,148.5,157.4,166.9,175.5,184.5,194.0,204.0,214.5],
  "f":[127.9,135.6,143.7,152.3,161.5,171.2,180.0,189.2,199.0,209.2,220.0],
  "g":[179.1,189.8,201.2,213.3,226.1,239.7,252.0,265.0,278.6,293.0,308.1],
  "h":[172.7,183.1,194.0,205.7,218.0,231.1,243.0,255.5,268.7,282.5,297.1],
  "i":[153.5,162.7,172.5,182.8,193.8,205.4,216.0,227.1,238.8,251.1,264.0],
  "j":[199.3,211.3,223.9,237.4,251.6,266.7,280.4,294.9,310.1,326.0,342.8],
  "k":[187.6,198.9,210.8,223.4,236.8,251.1,264.0,277.6,291.9,306.9,322.7],
  "l":[175.9,186.5,197.6,209.5,222.1,235.4,247.5,260.3,273.7,287.8,302.6],
  "m":[228.6,242.3,256.9,272.3,288.6,305.9,321.7,338.2,355.7,374.0,393.2]}
_PROV = [("Aceh","a"),("Sumatera Utara","a"),("Riau","b"),("Kepulauan Riau","c"),("Sumatera Barat","a"),("Jambi","b"),("Bengkulu","b"),
  ("Sumatera Selatan","d"),("Kepulauan Bangka Belitung","e"),("Lampung","f"),("Banten","b"),("Jawa Barat","b"),("Jawa Tengah","b"),
  ("D.I. Yogyakarta","b"),("Jawa Timur","b"),("Nusa Tenggara Barat","d"),("Nusa Tenggara Timur","d"),("Kalimantan Utara","g"),
  ("Kalimantan Selatan","h"),("Kalimantan Tengah","h"),("Kalimantan Timur","i"),("Kalimantan Barat","a"),("Sulawesi Barat","j"),
  ("Sulawesi Selatan","j"),("Sulawesi Tengah","k"),("Sulawesi Tenggara","j"),("Sulawesi Utara","l"),("Gorontalo","l"),
  ("Maluku Utara","l"),("Maluku","l"),("Papua","m"),("Papua Barat","m"),("Papua Barat Daya","m"),("Papua Pegunungan","m"),
  ("Papua Selatan","m"),("Papua Tengah","m")]
sbr = []
for _k,(_p,_g) in enumerate(_PROV):
    _row = dict(id=f"P{_k+1:02d}", urut=_k+1, wilayah="darat", provinsi=_p, sumber=f"{K442} Lampiran II Matriks 1")
    for _i,_v in enumerate(_SBRG[_g]): _row[f"y{2025+_i}"] = _v
    sbr.append(_row)
_laut = dict(id="L01", urut=99, wilayah="laut", provinsi="Nasional (wilayah laut)", sumber=f"{K442} Lampiran II Matriks 2", y2025=None)
for _y,_v in zip(range(2026,2036),[53.40,57.03,60.91,65.05,69.47,73.05,76.81,80.77,84.92,89.30]): _laut[f"y{_y}"] = _v
sbr.append(_laut)
assert len(sbr) == 37 and sbr[17]["provinsi"] == "Kalimantan Utara" and sbr[17]["y2031"] == 252.0

reklamasi_info = []
for _k,(_j,_lok,_t,_d,_ref) in enumerate([
  ("baru","Simulasi","Penyesuaian jaminan lama ke SBR","Jaminan yang sudah disetujui disesuaikan bila ada bukaan belum dijaminkan atau nilai per ha di bawah SBR; boleh ditempatkan sekaligus atau bertahap tiap tahun selama 5 tahun (atau sisa masa izin) dengan besaran sama.","Diktum KEENAM huruf c–e"),
  ("baru","Checklist I25","Pemindahan jaminan ke Rekening Giro Himbara","Jaminan di bank Himbara dalam bentuk selain giro diubah atas perintah Dirjen/gubernur; jaminan di bank non-Himbara ditempatkan ulang dulu, lalu yang lama dicairkan. Bunga selama pemindahan menjadi milik pemegang izin.","Diktum KEENAM huruf f–h"),
  ("baru","Kalender T20","Rencana reklamasi periode berikutnya","Diajukan ≤ 30 hari kalender sebelum periode berjalan berakhir, tambahan paling lama 30 hari kalender.","Lampiran I C.2.b angka 10–11"),
  ("baru","Kalender T19","Mengajukan rencana pascatambang","≤ 30 hari kalender sejak IUP OP terbit, tambahan paling lama 30 hari kalender.","Lampiran I C.5 huruf a–b"),
  ("baru","Kalender T22","Perubahan rencana pascatambang setelah perpanjangan","≤ 45 hari kalender sejak perpanjangan IUP OP diberikan; persetujuan ≤ 90 hari kalender.","Lampiran I C.6 huruf b–c"),
  ("baru","Kalender T21","Evaluasi keseimbangan bukaan dan jaminan","Paling cepat 6 bulan dan paling lambat 3 bulan sebelum IUP/IUPK berakhir; dilaporkan ke Dirjen beserta permohonan penyesuaian jaminan.","Lampiran I C.8.d angka 1–2"),
  ("baru","Checklist I25","Penurunan kualitas lebih dari 10%","Area yang jaminannya sudah dicairkan lalu kualitas reklamasinya turun > 10% wajib dijaminkan kembali.","Lampiran I C.8.d angka 4–5"),
  ("baru","Checklist I08","Pembukaan kembali area reklamasi (PKAR)","Syarat: reklamasi kumulatif ≥ 50% dari bukaan, seluruh jaminan sudah ditempatkan, dan reklamasi/rehabilitasi lahan pengganti 3× luas PKAR di luar WIUP.","Lampiran III C.1–2"),
  ("asumsi","","Hanya revegetasi dan laut","Matriks 1 berlaku untuk reklamasi bentuk revegetasi. Reklamasi bentuk lain (RBL) dan void dihitung dari kajian dalam dokumen rencana reklamasi.","Lampiran I C.1.b angka 8; Lampiran II"),
  ("asumsi","","Nilai uang masa depan sudah di dalam SBR","Angka Matriks sudah memperhitungkan suku bunga obligasi Pemerintah dan suku bunga giro, jadi tidak perlu dieskalasi lagi.","Lampiran II C.1 huruf b–c"),
  ("asumsi","","Simulasi, bukan penetapan","Besaran resmi ditetapkan Dirjen/gubernur bersama persetujuan rencana reklamasi. Kekurangan biaya tetap tanggung jawab pemegang izin.","Lampiran I C.7.b angka 13"),
  ("asumsi","","Kelebihan bukaan dijamin tahun itu","Realisasi bukaan di atas rencana wajib dijaminkan pada tahun itu, atau tahun berikutnya bila periode perubahan sudah lewat.","Lampiran I C.8.b angka 1–2 huruf d"),
]):
    reklamasi_info.append(dict(id=f"R{_k+1:02d}", urut=_k+1, jenis=_j, lokasi=_lok, judul=_t, isi=_d, ref=f"{K442} {_ref}"))

for _r in reklamasi_info: _r["lama"] = ""
for _k,(_t,_old,_new,_lok,_ref) in enumerate([
  ("Bentuk jaminan reklamasi & pascatambang","Deposito berjangka","Rekening Giro di bank BUMN anggota Himbara, atas nama Dirjen/gubernur q.q. pemegang izin, bunga dikapitalisasi ke pokok","Checklist I25, I26 · Dokumen RKAB D24 · Syarat RKAB no. 6","Diktum KELIMA; Lampiran I C.7.a"),
  ("Penempatan jaminan reklamasi","≤ 20 hari kerja sejak rencana disetujui","≤ 30 hari kalender sejak rencana disetujui; tahun berikutnya sekaligus satu periode atau paling lambat 31 Maret","Checklist I25 · Kalender T03, K10","Lampiran I C.7.b angka 7–8"),
  ("Penempatan jaminan pascatambang","≤ 20 hari kerja (estimasi); 100% dua tahun sebelum IUP OP berakhir","≤ 30 hari kalender sejak rencana pascatambang disetujui; paling lambat 31 Maret tiap tahun dengan besaran sama; 100% pada tahun terakhir IUP OP","Checklist I26 · Kalender T09","Lampiran I C.7.c angka 3–5"),
  ("Mengajukan rencana reklamasi OP","≤ 45 hari kerja sejak IUP OP terbit","≤ 30 hari kalender sejak IUP OP terbit, tambahan paling lama 30 hari kalender","Kalender T02 · Keterkaitan I04 → I08","Lampiran I C.2.b angka 1–2"),
  ("Pemerintah menyetujui rencana reklamasi","≤ 45 hari kerja","≤ 30 hari kalender setelah lengkap dan benar, tambahan paling lama 30 hari kalender","Kalender T05 · Timeline I08","Lampiran I C.2.b angka 3–4"),
  ("Memperbaiki dokumen yang dikembalikan","≤ 20 hari kerja","Rencana reklamasi dan pascatambang: 30 hari kalender; perubahan rencana reklamasi OP: 20 hari kalender","Kalender T04","Lampiran I C.2.b angka 8; C.3.b angka 7; C.5 huruf f"),
  ("Pemerintah menyetujui rencana pascatambang","≤ 75 hari kerja","60 hari kalender, tambahan paling lama 30 hari kalender","Kalender T06 · Timeline I09","Lampiran I C.5 huruf c–d"),
  ("Batas perubahan rencana reklamasi","31 Juli","30 September tahun berjalan","Kalender K06 · Roadmap tahunan","Lampiran I C.3.a angka 2; C.3.b angka 2"),
  ("Laporan pelaksanaan reklamasi","31 Januari","Tetap 31 Januari, elektronik; wajib shapefile bukaan dan reklamasi serta citra drone ≤ 30 hari sebelum laporan","Kalender K02","Lampiran I C.10.a angka 1"),
  ("Batas penyelesaian pascatambang","5 tahun setelah IUP OP berakhir","5 tahun, dapat diperpanjang 1 kali paling lama 3 tahun; lewat batas diteruskan ke Ditjen Penegakan Hukum ESDM","Kalender T10 · Checklist I09","Lampiran I C.8.c angka 2–4"),
  ("Penunjukan pihak ketiga pelaksana","Bila keberhasilan < 60% dua periode berturut-turut","Lewat lelang, bila 1 tahun setelah IUP berakhir tidak ada laporan dan pelaksanaan pascatambang, atau sampai akhir masa pascatambang keberhasilan belum 100%","Checklist I08 · Sanksi S15","Lampiran IV C.1"),
  ("Pencairan jaminan","Tidak dirinci","Hanya setelah nilai keberhasilan 100%, dinilai pihak ketiga independen ber-IUJP","Checklist I25 · Sanksi S15","Lampiran I C.9; Lampiran V"),
  ("Dasar pelimpahan kewenangan","Pelimpahan Kepmen 344.K/2025","Diktum KEDUA Kepmen 442: Dirjen Minerba","Checklist I08 · Regulasi","Diktum KEDUA"),
]):
    reklamasi_info.append(dict(id=f"C{_k+1:02d}", urut=_k+1, jenis="ubah", lokasi=_lok, judul=_t, lama=_old, isi=_new, ref=_ref))


# ---- Saran pengendalian per sanksi (saran dashboard, bukan ketentuan regulasi) ----
SARAN = {
 "S01": ("Tidak ada kegiatan fisik sebelum IUP OP dan RKAB OP terbit; kunci akses lokasi dan kontrak alat.", "No physical activity before the IUP OP and RKAB OP are issued; lock site access and equipment contracts."),
 "S02": ("Verifikasi data laporan dan RKAB oleh dua orang (pembuat dan pemeriksa) sebelum diunggah; simpan jejak sumber data.", "Two-person check (preparer and reviewer) of report and RKAB data before upload; keep a trail of data sources."),
 "S03": ("Pastikan pengangkutan dan penjualan hanya setelah IUP OP; sampel eksplorasi dicatat dan dibatasi volumenya.", "Haul and sell only after the IUP OP; record exploration samples and cap their volume."),
 "S04": ("Uji tuntas asal batubara pemasok (IUP, RKAB, dokumen angkut) sebelum menampung atau membeli.", "Due diligence on suppliers' coal origin (IUP, RKAB, transport documents) before stockpiling or buying."),
 "S05": ("Setiap perubahan pemegang saham, direksi, atau kerja sama operasi dikaji legal dan dimintakan persetujuan lebih dulu.", "Legal review and prior approval for any change of shareholders, directors or operating partnerships."),
 "S06": ("Anggarkan jaminan reklamasi dan pascatambang sebelum IUP OP terbit; pantau realisasi reklamasi per tahun.", "Budget reclamation and closure bonds before the IUP OP is issued; track reclamation progress each year."),
 "S07": ("Koordinasi dengan pemegang hak dan aparat setempat sebelum kegiatan; catat setiap gangguan secara tertulis.", "Coordinate with right holders and local authorities before work; record any interference in writing."),
 "S08": ("Tetapkan pemilik risiko kepatuhan di tingkat direksi dan laporan kepatuhan berkala ke direksi.", "Assign a compliance risk owner at board level and give the board periodic compliance reports."),
 "S09": ("Kunci tanggal pengajuan RKAB pada jendela yang berlaku; jangan memulai kegiatan sebelum RKAB disetujui.", "Lock the RKAB submission date within the applicable window; do not start work before RKAB approval."),
 "S10": ("Pantau produksi bulanan terhadap kuota RKAB; ajukan perubahan RKAB sebelum batas 31 Juli bila perlu.", "Track monthly production against the RKAB quota; submit an RKAB change before the 31 July deadline if needed."),
 "S11": ("Kalender pelaporan dengan PIC per laporan; tindak lanjuti tanggapan pemerintah dalam 5 hari kerja.", "Reporting calendar with an owner per report; follow up government responses within 5 working days."),
 "S12": ("Overlay batas WIUP dengan peta kawasan hutan terbaru; tidak membuka lahan di kawasan hutan sebelum PPKH terbit.", "Overlay WIUP boundaries with the latest forest map; no clearing in forest areas before the PPKH is issued."),
 "S13": ("Prioritaskan KKPR; susun dokumen lingkungan paralel dan pastikan kapasitas serta lokasi sama dengan studi kelayakan.", "Prioritise the KKPR; prepare environmental documents in parallel and keep capacity and location identical to the feasibility study."),
 "S14": ("Jangan membuang air tambang sebelum pertek dan SLO; siapkan TPS limbah B3 dan pencatatan manifest.", "Do not discharge mine water before the technical approval and SLO; set up hazardous waste storage and manifest records."),
 "S15": ("Tempatkan jaminan di Rekening Giro bank Himbara tepat waktu (≤ 30 hari kalender; tahun berikutnya ≤ 31 Maret).", "Place bonds in a Himbara bank current account on time (≤ 30 calendar days; following years by 31 March)."),
 "S16": ("Ajukan pengesahan KTT sejak awal dan siapkan pengganti (KTT Sementara/PjS) agar tidak ada kekosongan.", "Seek KTT endorsement early and prepare a deputy (interim KTT) so there is never a gap."),
 "S17": ("Tidak melakukan pencampuran tanpa persetujuan tertulis Menteri; catat kualitas dan volume per batch.", "No blending without the Minister's written approval; record quality and volume per batch."),
 "S18": ("Prosedur pelaporan darurat dengan kontak dan format siap pakai; latihan berkala.", "Emergency reporting procedure with ready contacts and templates; regular drills."),
 "S19": ("Pihak lain hanya memakai Tersus setelah persetujuan kepentingan umum terbit; pantau masa berlaku dan perpanjangan.", "Others use the Tersus only after public-interest approval; track validity and renewals."),
}
for _s in sanksi:
    _s["saran"], _s["saran_en"] = SARAN[_s["id"]]

# ---- Perpanjangan IUP OP (PP 96/2021 Pasal 59) ----
P59 = "PP 96/2021 Pasal 59"
perpanjangan_info = []
def _pi(**kw): perpanjangan_info.append(kw)
# ketentuan dasar (angka dipakai oleh dashboard)
_pi(id="W1", jenis="ketentuan", nama="Jendela pengajuan dibuka", nilai=5, satuan="tahun sebelum berakhir", dasar=f"{P59} ayat (1)", catatan="Permohonan perpanjangan OP batubara diajukan paling cepat 5 tahun sebelum jangka waktu OP berakhir.")
_pi(id="W2", jenis="ketentuan", nama="Batas akhir pengajuan", nilai=1, satuan="tahun sebelum berakhir", dasar=f"{P59} ayat (1)", catatan="Paling lambat 1 tahun sebelum jangka waktu OP berakhir.")
_pi(id="W3", jenis="ketentuan", nama="Persetujuan Menteri", nilai=None, satuan="", dasar=f"{P59} ayat (5)", catatan="Berdasarkan evaluasi permohonan dan kinerja Operasi Produksi; diberikan paling lambat sebelum OP berakhir. Menteri dapat menolak dengan alasan.")
_pi(id="W4", jenis="ketentuan", nama="Jangka waktu IUP OP batubara", nilai=20, satuan="tahun + 2 × 10 tahun", dasar="UU 3/2020 Pasal 47", catatan="Diberikan 20 tahun dan dijamin diperpanjang 2 kali masing-masing 10 tahun setelah memenuhi persyaratan.")
# dokumen permohonan (durasi = estimasi penyiapan, hari kalender; bisa diubah)
for i,(grup,nama,dasar,_iz,dur,setelah,ver) in enumerate([
  ("Administrasi (OSS)","Permohonan terintegrasi melalui OSS RBA","Checklist Ditjen Minerba","",0,"",False),
  ("Administrasi (OSS)","Salinan SK IUP OP, susunan pengurus & pemegang saham","Checklist Ditjen Minerba","I01",14,"",False),
  ("Dokumen Pasal 59 ayat (4)","Peta dan batas koordinat wilayah",f"{P59} ayat (4)","I02",21,"",False),
  ("Dokumen Pasal 59 ayat (4)","Bukti pelunasan iuran tetap & iuran produksi / pajak daerah 3 tahun terakhir",f"{P59} ayat (4)","I24",60,"",False),
  ("Dokumen Pasal 59 ayat (4)","Laporan akhir kegiatan Operasi Produksi",f"{P59} ayat (4)","I38",90,"",False),
  ("Dokumen Pasal 59 ayat (4)","Laporan pelaksanaan pengelolaan lingkungan",f"{P59} ayat (4)","I16",90,"",False),
  ("Dokumen Pasal 59 ayat (4)","Rencana kerja selama masa perpanjangan",f"{P59} ayat (4)","I06",45,"P6",False),
  ("Dokumen Pasal 59 ayat (4)","Neraca sumber daya & cadangan",f"{P59} ayat (4) — perlu verifikasi","I05",120,"",True),
  ("Dokumen Pasal 59 ayat (4)","Surat keterangan fiskal",f"{P59} ayat (4)","",60,"",False),
  ("Pendukung yang biasa diminta evaluator","Bukti penempatan jaminan reklamasi & pascatambang terkini","Kepmen ESDM 442.K/2026","I25",30,"",False)]):
    pid = ["A1","A2","P1","P2","P3","P4","P5","P6","P7","S1"][i]
    _pi(id=pid, jenis="dokumen", grup=grup, nama=nama, dasar=dasar, izin=_iz, durasi=dur, setelah=setelah, verifikasi=ver, urut=i+1)
# indikator kinerja (sumber: izin = status Checklist; manual = diisi di tab ini; khusus = dihitung)
for i,(kid,nama,desk,sumber,ref) in enumerate([
  ("K1","PNBP 3 tahun terakhir lunas","Iuran tetap & royalti; syarat dokumen P2","izin","I24"),
  ("K2","Laporan berkala tepat waktu","Laporan triwulanan dan tahunan 3 tahun terakhir","manual",""),
  ("K3","Persetujuan lingkungan sesuai kapasitas","Kapasitas di AMDAL tidak lebih kecil dari rencana masa perpanjangan","amdal","I16"),
  ("K4","Jaminan reklamasi ditempatkan","Sesuai rencana reklamasi berjalan","izin","I25"),
  ("K5","Jaminan pascatambang menuju 100%","Wajib 100% pada tahun terakhir masa IUP OP","izin","I26"),
  ("K6","RKAB tahun berjalan disetujui","Tanpa produksi melebihi RKAB","izin","I28"),
  ("K7","Kepatuhan Permen 17/2025","Skor dari ketentuan yang sudah dinilai","p17",""),
  ("K8","Tidak ada sanksi administratif aktif","Peringatan tertulis atau penghentian sementara yang belum ditutup","manual","")]):
    _pi(id=kid, jenis="kinerja", nama=nama, deskripsi=desk, sumber=sumber, izin=ref, urut=i+1)
# kewajiban setelah SK perpanjangan (hari kalender sejak SK)
for i,(kid,nama,hari,satuan,dasar) in enumerate([
  ("R1","Ajukan penyesuaian RKAB tahun berjalan",30,"hari kalender","Permen ESDM 17/2025 Pasal 4 ayat (1) · kondisi \"IUP OP diperpanjang pada tahun berjalan\""),
  ("R2","Ajukan perubahan rencana pascatambang",45,"hari kalender","Kepmen ESDM 442.K/2026 Lampiran I C.6 huruf b"),
  ("R3","Perbarui data OSS, MODI/MinerbaOne & peta digital",None,"segera","Data administratif RKAB ditarik dari OSS (Permen ESDM 17/2025)"),
  ("R4","Sesuaikan periode rencana reklamasi dengan masa IUP baru",None,"sebelum periode berjalan berakhir","Kepmen ESDM 442.K/2026")]):
    _pi(id=kid, jenis="setelah", nama=nama, nilai=hari, satuan=satuan, dasar=dasar, urut=i+1)
for _r in kalender:
    _r["tema"] = TEMA.get(_r["id"], "")
    _c = RANTAI.get(_r["id"])
    _r["rantai"] = _c[0] if _c else ""
    _r["rantai_urut"] = _c[1] if _c else None
    _r["kondisi_key"] = "terum,tersus_pengguna" if _r["id"] in ("T16","T17","T18") else ""

izin_ids = {x["id"] for x in izin}
kal_ids = {x["id"] for x in kalender}
sank_ids = {x["id"] for x in sanksi}
for row in permen17:
    for f, pool in (("izin", izin_ids), ("kalender", kal_ids), ("sanksi", sank_ids)):
        for v in filter(None, row[f].split(",")):
            assert v in pool, (row["id"], f, v)
TAHAP_MAP["I41"]="T2,T3"
for x in izin:
    x.setdefault("kondisi_key", "")

for name, data in [("izin",izin),("relasi",relasi),("sanksi",sanksi),("eskalasi",eskalasi),
                   ("kalender",kalender),("syarat_rkab",syarat),("regulasi",regulasi),("tahap",tahap),("kondisi",kondisi),("dokumen_rkab",dokumen_rkab),("aspek_rkab",aspek_rkab),("permen17",permen17),("skenario_rkab",skenario_rkab),("dokumen_pelabuhan",dokumen_pelabuhan),("pelabuhan_info",pelabuhan_info),("sbr",sbr),("reklamasi_info",reklamasi_info),("perpanjangan_info",perpanjangan_info)]:
    with open(os.path.join(OUT, f"{name}.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(name, len(data))

# sanity: relasi ids exist
ids = {r["id"] for r in izin}
bad = [r for r in relasi if r["dari"] not in ids or r["ke"] not in ids]
print("bad edges", bad)
sids = {s["id"] for s in sanksi}
for r in izin:
    for s in filter(None, r["sanksi_ids"].split(",")):
        assert s in sids, (r["id"], s)
for s in syarat:
    for i in s["izin"].split(","):
        assert i in ids, i
print("ok")
