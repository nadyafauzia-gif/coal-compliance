# Kamus Bahasa Indonesia -> English untuk tampilan dashboard.
# Kunci memakai '#' untuk angka dan '§' untuk nama bulan; urutan placeholder sama di kedua sisi.
# Teks pasal, dasar hukum, uraian regulasi, dan nama dokumen legal sengaja TIDAK diterjemahkan.
EN = {}
def T(pairs):
    for k, v in pairs:
        EN[k] = v

# ---------- navigasi, judul, umum ----------
T([
("Ringkasan","Summary"),("Profil kegiatan","Activity profile"),("Checklist izin","Permit checklist"),("Timeline","Timeline"),
("Keterkaitan","Dependencies"),("Dokumen RKAB","RKAB documents"),("Pelabuhan","Port"),("Reklamasi","Reclamation"),("Kalender","Calendar"),
("Permen 17","Permen 17"),("Regulasi","Regulations"),("Peta regulasi","Regulation map"),("Menu dashboard","Dashboard menu"),
("Kesimpulan untuk profil kegiatan Anda","Conclusions for your activity profile"),("Tahap","Stage"),("Ubah profil","Edit profile"),
("Tema tampilan","Display theme"),("Tema terang","Light theme"),("Tema gelap","Dark theme"),("Cari izin","Search permits"),("Cari","Search"),
("Tenggat & kalender","Deadlines & calendar"),("Tenggat dan kalender","Deadlines and calendar"),("Bagian halaman","Page sections"),
("Bahasa tampilan","Display language"),("Bahasa Indonesia","Bahasa Indonesia"),("English","English"),
("Data & laporan","Data & reports"),("Tutup panel data & laporan","Close the data & reports panel"),
("Simpan isian ke Excel, muat kembali dari Excel, atau buat laporan manajemen dalam Word.","Save your entries to Excel, load them back from Excel, or create a management report in Word."),
("Nama file","File name"),("Ekstensi .xlsx atau .docx ditambahkan otomatis.","The .xlsx or .docx extension is added automatically."),
("Ekspor ke Excel","Export to Excel"),("Impor dari Excel","Import from Excel"),("Laporan Word","Word report"),
("Status izin, centang dokumen, PIC & target, penilaian Permen 17, pelabuhan, dan isian simulasi jaminan.","Permit statuses, document ticks, owners & targets, Permen 17 assessment, port and bond simulation entries."),
("Muat file hasil ekspor; Anda melihat perbandingannya dulu sebelum diterapkan.","Load an exported file; you see a comparison before anything changes."),
("Laporan manajemen untuk direksi, dengan lampiran teknis.","A management report for leadership, with technical appendices."),
("Bahasa laporan","Report language"),("Isi laporan","Report contents"),("Laporan + lampiran","Report + appendices"),("Laporan manajemen saja","Management report only"),
("Nama proyek di sampul","Project name on the cover"),("mis. Tambang Batubara Blok A","e.g. Coal Mine Block A"),
("Saat menyimpan atau membuka, browser menampilkan jendela untuk memilih folder dan nama file.","When saving or opening, your browser shows a window to choose the folder and file name."),
("Di tampilan Claude, file disimpan ke folder unduhan browser setelah Anda konfirmasi. Agar bisa memilih folder, aktifkan \"Tanyakan lokasi penyimpanan\" di pengaturan unduhan browser, atau pakai versi GitHub di Chrome/Edge.","In the Claude view, files go to your browser's downloads folder after you confirm. To choose a folder, turn on \"Ask where to save\" in your browser's download settings, or use the GitHub version in Chrome/Edge."),
("Browser ini menyimpan ke folder unduhan. Untuk memilih folder, pakai Chrome atau Edge, atau aktifkan \"Tanyakan lokasi penyimpanan\" di pengaturan unduhan browser.","This browser saves to the downloads folder. To choose a folder, use Chrome or Edge, or turn on \"Ask where to save\" in your browser's download settings."),
("Terapkan ke dashboard","Apply to dashboard"),("Ekspor cadangan dulu","Export a backup first"),("Batal","Cancel"),
("Bagian","Section"),("Di dashboard sekarang","In the dashboard now"),("Di file","In the file"),("Perubahan","Change"),("Sama","Same"),("Berubah","Changed"),
("Profil kegiatan (tahap & tanggal mulai)","Activity profile (stage & start date)"),("PIC & target","Owners & targets"),("Simulasi jaminan reklamasi","Reclamation bond simulation"),
("Dokumen izin bertanda ada","Permit documents marked available"),("Dokumen RKAB siap","RKAB documents ready"),("Penilaian Permen 17","Permen 17 assessment"),
("Status dokumen pelabuhan","Port document status"),("Laporan berkala","Periodic reports"),
("Bagian yang ada di file akan menggantikan isian dashboard. Ekspor isian sekarang lebih dulu bila ingin menyimpan cadangan.","Sections found in the file replace your dashboard entries. Export your current entries first if you want a backup."),
("Dibatalkan.","Cancelled."),("Impor dibatalkan; isian dashboard tidak berubah.","Import cancelled; your dashboard entries are unchanged."),
("Ikhtisar","Overview"),("Yang harus dilengkapi","To complete"),("Risiko & gerbang","Risks & gates"),("Permen 17/2025","Permen 17/2025"),("Sorotan regulasi","Regulatory highlights"),
("lengkap","complete"),("Estimasi siap","Estimated ready"),("risiko pidana terbuka","open criminal risks"),
("Pilih tahap kegiatan dan jawab beberapa pertanyaan singkat. Dashboard menunjukkan izin yang harus dilengkapi, risikonya bila belum ada, dan kapan Anda dapat mulai.","Pick your activity stage and answer a few short questions. The dashboard shows which permits you need, the risk if they are missing, and when you can start."),
("Tahap kegiatan","Activity stage"),("Tahap # dari #","Stage # of #"),("# izin","# permits"),("Target akhir","End goal"),("Jenis RKAB","RKAB type"),
("RKAB Operasi Produksi","Production Operation RKAB"),("RKAB Eksplorasi","Exploration RKAB"),("Izin wajib","Mandatory permits"),("Karakteristik kegiatan","Activity characteristics"),
("# pertanyaan untuk tahap ini","# questions for this stage"),
("Tiap jawaban menentukan izin kondisional menurut regulasi yang berlaku. Hanya pertanyaan yang relevan untuk tahap terpilih yang ditampilkan.","Each answer determines conditional permits under the applicable regulations. Only questions relevant to the selected stage are shown."),
("Lokasi & lahan","Location & land"),("Operasi","Operations"),("Pelabuhan & perairan","Port & waters"),("Penjualan","Sales"),("RKAB","RKAB"),
("Tidak memicu izin tambahan.","Does not trigger additional permits."),("Dasar:","Basis:"),
("Mulai pengajuan","Submission start"),("Hari ini","Today"),("Senin depan","Next Monday"),("Awal bulan depan","Start of next month"),("# Januari","# January"),
("Dasar perhitungan timeline. Hari kerja Senin–Jumat; jendela RKAB tahunan # Okt–# Nov.","Basis for the timeline. Working days Monday–Friday; annual RKAB window # Oct–# Nov."),
("Perkiraan boleh mulai menambang","Estimated date mining may start"),("± # bulan sejak # § # · jalur kritis","± # months from # § # · critical path"),
("wajib","mandatory"),("kondisional","conditional"),("total","total"),("Izin kondisional yang dipicu","Conditional permits triggered"),
("Belum ada. Hanya izin wajib tahap ini.","None. Only this stage's mandatory permits."),("# catatan jadwal RKAB perlu perhatian.","# RKAB schedule note needs attention."),
("Lihat timeline","View timeline"),("Lihat ringkasan","View summary"),
("Tanggal dihitung dari jalur kritis, jendela RKAB, dan status izin yang sudah Anda tandai.","Dates are computed from the critical path, the RKAB window and the permit statuses you have marked."),
("Estimasi boleh mulai menambang","Estimated: may start mining"),("Estimasi boleh eksplorasi lapangan","Estimated: may start field exploration"),("Estimasi IUP OP terbit","Estimated: IUP OP issued"),
("Estimasi boleh mulai konstruksi","Estimated: may start construction"),("Estimasi boleh mengangkut & menjual","Estimated: may haul & sell"),("Estimasi siap menutup tambang","Estimated: ready for mine closure"),("Estimasi WIUP & badan usaha sah","Estimated: WIUP & company valid"),
("± # bulan sejak mulai pengajuan # § # · # dari # izin lengkap","± # months from submission start # § # · # of # permits complete"),
("Izin & dokumen dibutuhkan","Permits & documents required"),("# wajib · # kondisional","# mandatory · # conditional"),("Belum ada / berjalan","Missing / in progress"),
("# diajukan · # belum dicek","# submitted · # not yet verified"),("tab Dokumen RKAB","RKAB documents tab"),("Risiko pidana terbuka","Open criminal risks"),("jenis pelanggaran bila izin belum ada","types of offence if permits are missing"),
("Sudah lengkap","Already complete"),("menurut status Anda","according to your statuses"),("Siap dimulai","Ready to start"),("Semua # izin untuk tahap ini bertanda lengkap.","All # permits for this stage are marked complete."),
("Untuk tahap","For the stage"),(", perusahaan perlu",", the company needs"),("izin & dokumen:","permits & documents:"),("wajib untuk semua pemegang izin dan","mandatory for all permit holders and"),
("karena karakteristik kegiatan.","because of activity characteristics."),("Bila pengajuan dimulai","If submissions start on"),(", perusahaan diperkirakan",", the company is expected to be"),("pada","on"),
("Langkah berikutnya","Next steps"),("Izin yang sudah bisa diurus sekarang karena prasyaratnya terpenuhi, diurutkan dari yang paling menentukan jadwal.","Permits you can start now because their prerequisites are met, ordered by schedule impact."),
("Jalur kritis","Critical path"),("Lihat detail","View details"),("Syarat RKAB","RKAB requirement"),("Jika tidak ada:","If missing:"),
("Per lapis perizinan. Teks merah di bawah izin adalah konsekuensinya bila belum dimiliki. Ubah status langsung dari daftar ini.","By licensing layer. Red text under a permit is the consequence if it is missing. Change statuses directly from this list."),
("Risiko hukum bila belum lengkap","Legal risk if incomplete"),("Gabungan sanksi dari semua izin yang belum bertanda Lengkap, diurutkan dari yang paling berat.","Combined sanctions of all permits not yet marked Complete, most severe first."),
("Sanksi administratif berjalan:","Administrative sanctions in sequence:"),("Peringatan tertulis # × # hari","Written warning # × # days"),("Penghentian sementara ≤ # hari","Temporary suspension ≤ # days"),
("Gerbang sebelum alat bergerak","Gates before equipment moves"),
("Untuk tahap konstruksi, penambangan, dan penjualan: semua harus terpenuhi bersamaan (Permen ESDM 17/2025 Pasal 9 & 16).","For construction, mining and sales: all must be met at the same time (Permen ESDM 17/2025 Articles 9 & 16)."),
("Kepatuhan Permen ESDM 17/2025","Permen ESDM 17/2025 compliance"),
("Penilaian mandiri atas ketentuan RKAB dan pelaporan yang berlaku untuk tahap Anda, per aspek. Klik aspek untuk membuka matriksnya.","Self-assessment of RKAB and reporting provisions for your stage, by aspect. Click an aspect to open its matrix."),
("#/# ketentuan dinilai","#/# provisions assessed"),("# ketentuan · # dinilai","# provisions · # assessed"),("Perlu dinilai atau ditindaklanjuti","To assess or follow up"),
("Belum dinilai","Not assessed"),("Patuh","Compliant"),("Sebagian","Partial"),("Belum patuh","Not compliant"),("Buka matriks Permen 17 →","Open the Permen 17 matrix →"),
("Yang berubah dan perlu Anda tahu","What changed and what you need to know"),("Sorotan regulasi 2025–2026 yang memengaruhi kelengkapan izin.","2025–2026 regulatory highlights affecting permit completeness."),
])
# ---------- status ----------
T([("Belum dicek","Not yet verified"),("Belum ada","Not available"),("Disiapkan","In preparation"),("Diajukan","Submitted"),("Lengkap","Complete"),
("Kedaluwarsa","Expired"),("Tidak berlaku","Not applicable"),("Belum","Not yet"),("Ada","Available"),("Proses","In progress"),
("# diajukan","# submitted"),("# disiapkan","# in preparation"),("# belum ada","# not available"),("# belum dicek","# not yet verified"),
("lengkap untuk tahap penambangan / produksi","complete for the mining / production stage"),
("# izin belum dicek. Tandai statusnya untuk melihat kesiapan tahap ini.","# permits not yet verified. Mark their status to see this stage's readiness."),
("Status Anda","Your status"),("Penanggung jawab & target","Owner & target"),("PIC","Owner (PIC)"),("Target selesai","Target completion"),("mis. Tim Perizinan","e.g. Licensing team"),
("Jadwal model: selesai # § #.","Model schedule: finishes # § #."),("Target # hari lebih lambat dari jadwal model (# § #).","Target is # days later than the model schedule (# § #)."),("Target sesuai jadwal model (# § #).","Target is in line with the model schedule (# § #)."),
])
# ---------- checklist ----------
T([("Checklist kelengkapan izin","Permit completeness checklist"),
("Klik status untuk menandai (Belum dicek → Belum ada → Disiapkan → Diajukan → Lengkap → Kedaluwarsa → Tidak berlaku). Status dipakai juga oleh Ringkasan dan Timeline, dan hanya berlaku di halaman ini selama terbuka.","Click a status to mark it (Not yet verified → Not available → In preparation → Submitted → Complete → Expired → Not applicable). Statuses also feed the Summary and Timeline, and last only while this page is open."),
("Klik status untuk menandai (Belum dicek → Belum ada → Disiapkan → Diajukan → Lengkap → Kedaluwarsa → Tidak berlaku). Status dipakai juga oleh Ringkasan dan Timeline, dan tersimpan di browser ini.","Click a status to mark it (Not yet verified → Not available → In preparation → Submitted → Complete → Expired → Not applicable). Statuses also feed the Summary and Timeline, and are saved in this browser."),
("Semua lapis","All layers"),("Wajib & kondisional","Mandatory & conditional"),("Hanya wajib","Mandatory only"),("Hanya kondisional","Conditional only"),
("Semua kaitan RKAB","All RKAB links"),("Terkait dokumen RKAB","Linked to RKAB documents"),("Sesuai tahap & profil","Matching stage & profile"),("Semua tahap","All stages"),
("Izin / dokumen","Permit / document"),("Penerbit","Issuer"),("Sifat","Type"),("Masa berlaku","Validity"),("Status","Status"),
("Gerbang kegiatan fisik","Physical activity gate"),("Dibutuhkan di tahap ini","Required at this stage"),("Di luar tahap/profil terpilih","Outside the selected stage/profile"),
("Dasar hukum","Legal basis"),("Lama pengurusan","Processing time"),("Kenapa penting","Why it matters"),("Ketentuan Permen ESDM 17/2025 (#)","Permen ESDM 17/2025 provisions (#)"),
("Dokumen yang harus dimiliki","Documents to hold"),("#/# ada","#/# available"),("Butuh lebih dulu","Needs first"),("Membuka jalan untuk","Unlocks"),
("Gerbang langsung menuju mulai produksi.","Direct gate to starting production."),("Jika tidak terpenuhi","If not met"),("Lihat di peta keterkaitan →","View on the dependency map →"),
("Daftar dokumen pelabuhan →","Port document list →"),("Buka kelengkapan dokumen RKAB →","Open RKAB document completeness →"),("Dipakai dalam dokumen RKAB (#)","Used in RKAB documents (#)"),
("Wajib","Mandatory"),("Kondisional","Conditional"),("Tujuan","Goal"),("Lapis","Layer"),("Kaitan RKAB","RKAB link"),("Cakupan","Scope"),("Cari izin, instansi, atau dasar hukum…","Search permits, agencies or legal bases…"),
("hari kerja","working days"),("hari kalender","calendar days"),("Regulasi","Regulation"),("Estimasi","Estimate"),("Pemerintah","Government"),("Perusahaan","Company"),
("Tenggat","Deadline"),("Berlaku:","Applies:"),("kewajiban berulang","recurring obligation"),("Kemajuan kelengkapan","Completeness progress"),
])
# ---------- timeline ----------
T([("Timeline compliance","Compliance timeline"),("Timeline compliance — §","Compliance timeline — §"),
("Dihitung dari tanggal mulai pengajuan. Tiap izin dimulai setelah prasyaratnya selesai; lama pengurusan mengikuti SLA dalam regulasi. Batang bergaris adalah estimasi yang bisa Anda ubah.","Computed from the submission start date. Each permit starts once its prerequisites are done; processing times follow regulatory SLAs. Striped bars are estimates you can change."),
("Tampilkan semua izin","Show all permits"),("Hanya yang belum lengkap","Only incomplete"),("Tampilkan","Show"),("Skenario evaluasi RKAB","RKAB evaluation scenario"),
("Evaluasi RKAB: Lancar: disetujui pada evaluasi pertama (# HK)","RKAB evaluation: Smooth: approved at first evaluation (# WD)"),("Evaluasi RKAB: Satu kali perbaikan (# HK)","RKAB evaluation: One revision (# WD)"),
("Evaluasi RKAB: Maksimum: tiga kali perbaikan (# HK)","RKAB evaluation: Maximum: three revisions (# WD)"),("Evaluasi RKAB: Ditolak lalu diajukan kembali (# kali) (# HK)","RKAB evaluation: Rejected then resubmitted (# time) (# WD)"),
("Lancar: disetujui pada evaluasi pertama","Smooth: approved at first evaluation"),("Satu kali perbaikan","One revision"),("Maksimum: tiga kali perbaikan","Maximum: three revisions"),("Ditolak lalu diajukan kembali (# kali)","Rejected then resubmitted (# time)"),
("Kembalikan durasi bawaan","Restore default durations"),("Durasi sesuai regulasi","Regulatory duration"),("Estimasi (bisa diubah)","Estimate (editable)"),("Menunggu jendela RKAB","Waiting for the RKAB window"),
("Jendela pengajuan RKAB (# Okt–# Nov)","RKAB submission window (# Oct–# Nov)"),("Evaluasi / perbaikan / keputusan RKAB","RKAB evaluation / revision / decision"),("Batas pengajuan RKAB (Pasal #)","RKAB submission deadline (Article #)"),
("Kewajiban Permen 17/2025 setelah siap","Permen 17/2025 obligations once ready"),("Jadwal","Schedule"),("Kewajiban setelah siap","Obligations once ready"),
("(± # bulan, # hari kerja).","(± # months, # working days)."),("Jalur kritis:","Critical path:"),(". Mempercepat izin di jalur ini mempercepat seluruh tahap.",". Speeding up permits on this path speeds up the whole stage."),
("Perhatian","Attention"),("kritis","critical"),("Siap: boleh mulai menambang","Ready: may start mining"),("Evaluasi # HK","Evaluation # WD"),("Perbaikan # HK","Revision # WD"),("Keputusan # HK","Decision # WD"),
("Batas pengajuan RKAB # § # (Pasal # ayat (#) huruf a)","RKAB submission deadline # § # (Article # para. (#) letter a)"),
("RKAB OP baru siap diajukan # § #, melewati batas # hari sejak IUP OP terbit (# § #). Ajukan rencana reklamasi bersamaan dengan permohonan IUP OP agar RKAB OP tidak terlambat.","RKAB OP is only ready for submission on # § #, past the #-day limit after the IUP OP is issued (# § #). Submit the reclamation plan together with the IUP OP application so the RKAB OP is not late."),
("Evaluasi RKAB OP memakai skenario \"Maksimum: tiga kali perbaikan\" (# hari kerja). Ubah skenario di atas untuk melihat dampaknya.","RKAB OP evaluation uses the \"Maximum: three revisions\" scenario (# working days). Change the scenario above to see its effect."),
("# § # – # § #","# § # – # § #"),("§ #","§ #"),("§","§"),("# §","# §"),("# § #","# § #"),("– s.d. # § #","– to # § #"),
("Laporan berkala OP triwulan # #","OP periodic report Q# #"),("Pasal # · paling lambat tanggal # bulan berikutnya","Article # · by the #th of the following month"),
("Batas perubahan RKAB reguler # (setelah laporan triwulan II)","Regular RKAB change deadline # (after the quarter II report)"),("Pasal #–# · evaluasi mengikuti tata waktu Pasal #","Articles #–# · evaluation follows the Article # timetable"),
("Pengajuan RKAB OP tahun #","RKAB OP submission for #"),("Pasal # ayat (#) huruf b · # Okt–# Nov","Article # para. (#) letter b · # Oct–# Nov"),
("Dihitung dari tanggal estimasi siap: laporan berkala triwulanan (Pasal #), pengajuan RKAB tahun berikutnya (Pasal #), dan perubahan RKAB (Pasal #–#).","Computed from the estimated ready date: quarterly periodic reports (Article #), next year's RKAB submission (Article #), and RKAB changes (Articles #–#)."),
("Kewajiban yang dipicu kejadian & berulang","Event-triggered & recurring obligations"),("Durasi","Duration"),
])
# ---------- peta keterkaitan ----------
T([("Peta keterkaitan izin","Permit dependency map"),("Peta keterkaitan","Dependency map"),("Hubungan antar izin","Relations between permits"),
("Alur dari atas ke bawah; izin di luar tahap dan profil Anda dibuat pudar. Klik sebuah izin: yang ia butuhkan (hulu) dan yang ikut terhambat bila ia belum ada (hilir) ditandai.","Flows top to bottom; permits outside your stage and profile are faded. Click a permit to highlight what it needs (upstream) and what is blocked if it is missing (downstream)."),
("Simulasi dampak","Impact simulation"),("Pilih satu izin di peta untuk melihat rantai dampaknya.","Pick a permit on the map to see its chain of impact."),
("Pasangan yang saling mengikat","Mutually binding pairs"),("Dokumen ini harus identik isinya. Mengubah salah satu tanpa yang lain adalah penyebab umum RKAB dikembalikan.","These documents must match. Changing one without the other is a common reason an RKAB is returned."),
("⇄ mengikat","⇄ binding"),("Saling mengikat","Mutually binding"),("Prasyarat (harus ada dulu)","Prerequisite (must exist first)"),("Saling mengikat (isi harus konsisten)","Mutually binding (content must match)"),
("Kewajiban turunan","Derived obligation"),("Diagram keterkaitan izin pertambangan batubara","Coal mining permit dependency diagram"),
])
# ---------- RKAB ----------
T([("Kelengkapan dokumen RKAB tahap Operasi Produksi","Production Operation RKAB document completeness"),("Kelengkapan dokumen RKAB tahap Eksplorasi","Exploration RKAB document completeness"),
("dokumen siap","documents ready"),("# dokumen bersumber dari izin yang belum lengkap","# documents rely on permits that are not complete"),("# tidak berlaku untuk profil Anda","# not applicable to your profile"),
("Kesiapan per aspek evaluasi","Readiness by evaluation aspect"),("Dokumen per matrik","Documents by matrix"),("Semua aspek evaluasi","All evaluation aspects"),("Semua dokumen","All documents"),("Belum siap saja","Not ready only"),
("Disusun dari RIPPM perusahaan","Prepared from the company's RIPPM"),("Syarat RKAB tahap Operasi Produksi","Production Operation RKAB requirements"),("Syarat RKAB tahap Eksplorasi","Exploration RKAB requirements"),
("Yang dicek:","What is checked:"),("Tata waktu evaluasi RKAB","RKAB evaluation timetable"),("HK","WD"),("Tahapan","Steps"),
("Permen ESDM 17/2025 Pasal 6, 7 dan 13: berlaku untuk pengajuan maupun perubahan RKAB. Pilih skenario untuk dipakai di Timeline.","Permen ESDM 17/2025 Articles 6, 7 and 13: applies to both RKAB submissions and changes. Pick the scenario the Timeline uses."),
("RKAB disetujui ≠ boleh menambang","RKAB approved ≠ allowed to mine"),("Kesiapan dokumen RKAB","RKAB document readiness"),("Aspek evaluasi","Evaluation aspect"),("Aspek","Aspect"),
("Kepmen ESDM 341.K/2025 & Permen ESDM 17/2025","Kepmen ESDM 341.K/2025 & Permen ESDM 17/2025"),("Kelengkapan dokumen","Document completeness"),("Tata waktu evaluasi","Evaluation timetable"),("Setelah disetujui","After approval"),
("Siap","Ready"),("Belum siap","Not ready"),("Menunggu izin sumber","Waiting on source permit"),
])
# ---------- pelabuhan ----------
T([("Status pelabuhan muat perusahaan","Company loading port status"),("Tanpa izin tambahan","No extra permit"),("Memicu: Tersus/TUKS","Triggers: Tersus/TUKS"),
("Memicu: Tersus/TUKS; persetujuan Tersus untuk kepentingan umum","Triggers: Tersus/TUKS; approval for public-interest Tersus"),("Memicu: Persetujuan Tersus untuk kepentingan umum (dimiliki pengelola Tersus)","Triggers: public-interest Tersus approval (held by the Tersus operator)"),
("Tidak ada yang perlu diurus di sini","Nothing to arrange here"),("Perusahaan memuat batubara di pelabuhan umum, sehingga tidak ada persetujuan Tersus yang perlu diurus.","The company loads coal at a public port, so no Tersus approval is needed."),
("Kebutuhan dokumen","Required documents"),("Klik status untuk mengubahnya (Belum → Proses → Ada → Tidak berlaku).","Click a status to change it (Not yet → In progress → Available → Not applicable)."),
("Alur persetujuan","Approval flow"),("Risiko dan hal yang perlu dicek","Risks and points to check"),("Regulasi yang dirujuk","Referenced regulations"),("Kelompok dokumen","Document group"),
("Tersus untuk kepentingan umum","Tersus serving the public interest"),
])
# ---------- reklamasi ----------
T([("Data rencana","Plan data"),("Isi sesuai dokumen rencana reklamasi 5 tahunan yang akan diajukan. Angka awal adalah contoh.","Fill in from the 5-year reclamation plan to be submitted. Starting values are examples."),
("Wilayah reklamasi","Reclamation area"),("Darat · revegetasi","Land · revegetation"),("Laut","Sea"),("Provinsi","Province"),("Tahun pertama periode (N+1)","First year of period (N+1)"),
("Luas rencana bukaan lahan per tahun (ha)","Planned land disturbance per year (ha)"),("Luas rencana area kerja per tahun (ha)","Planned work area per year (ha)"),
("Dasar hitung adalah luas bukaan lahan, bukan luas yang direklamasi (Lampiran I C.7.b angka 5).","The basis is the disturbed area, not the reclaimed area (Annex I C.7.b no. 5)."),
("Nilai SBR yang dipakai","SBR value used"),("SBR tahun terakhir periode (#)","Last-year SBR of the period (#)"),("Lampiran II C.1 huruf b. Lebih konservatif.","Annex II C.1 letter b. More conservative."),
("SBR tahun masing-masing bukaan","SBR of each disturbance year"),("Keterangan Matriks: nilai pada saat pelaksanaan reklamasi.","Matrix note: value at the time reclamation is carried out."),
("Penyesuaian jaminan lama (masa transisi)","Adjusting existing bonds (transition)"),
("Untuk jaminan yang disetujui sebelum Kepmen 442, Diktum KEENAM huruf c–d. SBR penyesuaian mengikuti pilihan di atas (asumsi).","For bonds approved before Kepmen 442, Sixth Dictum letters c–d. The adjustment SBR follows the choice above (assumption)."),
("Luas sudah dijaminkan (ha)","Area already bonded (ha)"),("Nilai jaminan ditempatkan (Rp juta)","Bond already placed (IDR million)"),("Bukaan disetujui belum dijaminkan (ha)","Approved disturbance not yet bonded (ha)"),
("Sisa masa berlaku izin (tahun)","Remaining permit validity (years)"),("Kosongkan","Clear"),("Isi contoh","Fill example"),("Jaminan reklamasi periode #–#","Reclamation bond for #–#"),
("Rp # miliar","IDR # bn"),("Rp # juta","IDR # m"),("Matriks # · §","Matrix # · §"),("Matriks # · wilayah laut","Matrix # · sea area"),("· SBR # untuk semua tahun","· SBR # for all years"),("· SBR per tahun bukaan","· SBR per disturbance year"),
("Rata-rata per hektare","Average per hectare"),("#,# ha bukaan dijaminkan","#,# ha disturbance bonded"),("# ha bukaan dijaminkan","# ha disturbance bonded"),("#,# ha area kerja dijaminkan","#,# ha work area bonded"),
("Bila memakai metode lain","With the other method"),("Pilihan ini #,#% lebih tinggi","This choice is #,#% higher"),("Pilihan ini #,#% lebih rendah","This choice is #,#% lower"),
("Jaminan per tahun (Rp juta)","Bond per year (IDR million)"),("Tahun","Year"),("Bukaan (ha)","Disturbance (ha)"),("Area kerja (ha)","Work area (ha)"),("SBR (Rp juta/ha)","SBR (IDR m/ha)"),("Jaminan (Rp juta)","Bond (IDR million)"),("Total","Total"),
("Jadwal penempatan","Placement schedule"),("Rekening Giro di bank BUMN anggota Himbara, atas nama Dirjen/gubernur q.q. pemegang izin.","Current account at a state-owned Himbara bank, in the name of the Director General/governor on behalf of the permit holder."),
("Hari #","Day #"),("Rencana reklamasi disetujui, besaran jaminan ditetapkan","Reclamation plan approved, bond amount set"),("≤ # hari kalender","≤ # calendar days"),("Tempatkan jaminan tahun #","Place the # bond"),
("≤ # Maret tiap tahun","≤ # March each year"),("Jaminan #–#, atau sekaligus satu periode","Bonds #–#, or the whole period at once"),("Kekurangan jaminan lama: Rp # miliar","Shortfall on existing bond: IDR # bn"),("Kekurangan jaminan lama: tidak ada","Shortfall on existing bond: none"),
("Kebutuhan Rp # miliar (# ha × SBR #) dikurangi nilai yang sudah ditempatkan. Diktum KEENAM huruf c–d.","Requirement IDR # bn (# ha × SBR #) minus the amount already placed. Sixth Dictum letters c–d."),
("Sekaligus, atau #× Rp # miliar per tahun","At once, or #× IDR # bn per year"),("Sudah sesuai SBR","Already in line with SBR"),("Asumsi & batasan simulasi","Simulation assumptions & limits"),
("Jaminan per tahun: # Rp # juta, # Rp # juta, # Rp # juta, # Rp # juta, # Rp # juta","Bond per year: # IDR # m, # IDR # m, # IDR # m, # IDR # m, # IDR # m"),("Rincian jaminan per tahun","Bond breakdown per year"),
("Jaminan & standar biaya reklamasi · Kepmen ESDM #.K/#","Bonds & reclamation cost standard · Kepmen ESDM #.K/#"),
])
# ---------- kalender ----------
T([("Roadmap kepatuhan tahunan","Annual compliance roadmap"),("Roadmap sejak suatu peristiwa","Roadmap from an event"),("Roadmap tahunan","Annual roadmap"),("Roadmap sejak peristiwa","Event roadmap"),
("Satu baris per tema. Pita adalah jendela waktu pengajuan, titik adalah tenggat (Permen ESDM 17/2025, Kepmen 442.K/2026, Permenhub PM 52/2021). Garis merah menandai hari ini.","One row per theme. Bands are submission windows, dots are deadlines (Permen ESDM 17/2025, Kepmen 442.K/2026, Permenhub PM 52/2021). The red line marks today."),
("Tenggat yang mulai berjalan saat izin terbit, dokumen disetujui, atau kejadian terjadi, disusun berurutan.","Deadlines that start when a permit is issued, a document is approved or an event occurs, in sequence."),
("Sebelum akhir tahun","Before year end"),("Sebelum RKAB","Before RKAB"),("Tahun terakhir IUP OP","Final IUP OP year"),("Tenggat & laporan","Deadlines & reports"),("Laporan triwulanan","Quarterly reports"),("Laporan khusus & sanksi","Special reports & sanctions"),
("Roadmap #","Roadmap #"),("Tenggat terdekat:","Next deadline:"),("§ (# hari lagi)","§ (in # days)"),("Pengajuan RKAB","RKAB submission"),("Terbit ># Nov","Issued after # Nov"),("Perubahan RKAB","RKAB change"),
("Tahun sebelumnya","Previous year"),("Tahun berikutnya","Next year"),("Hari ini, # § #","Today, # § #"),("Laporan berkala","Periodic reports"),
("Isi laporan berkala triwulanan — tahap Operasi Produksi","Quarterly periodic report contents — Production Operation"),("Isi laporan berkala triwulanan — tahap Eksplorasi","Quarterly periodic report contents — Exploration"),
("Laporan triwulan # #","Q# # report"),("jatuh tempo # § # · #/# butir siap.","due # § # · #/# items ready."),
("Sesaat","Immediately"),("Sebelum perubahan","Before the change"),("Sesuai jadwal audit","Per audit schedule"),("Jangka waktu sanksi administratif","Administrative sanction periods"),
("Bila","If"),("Setelah","After"),("Mulai","Start"),("Selesai","Finish"),("Bulan","Month"),
])
# ---------- Permen 17 ----------
T([("Matriks kepatuhan Permen ESDM 17/2025","Permen ESDM 17/2025 compliance matrix"),("Matriks kepatuhan RKAB & pelaporan","RKAB & reporting compliance matrix"),
("Skor kepatuhan (penilaian mandiri)","Compliance score (self-assessment)"),("# ketentuan berlaku untuk tahap penambangan / produksi · # sudah dinilai","# provisions apply to the mining / production stage · # assessed"),
("Patuh = #, Sebagian = #,#, Belum patuh/Belum dinilai = #. Ketentuan \"Tidak berlaku\" dikeluarkan dari perhitungan.","Compliant = #, Partial = #.#, Not compliant/Not assessed = #. \"Not applicable\" provisions are excluded."),
("Semua aspek","All aspects"),("Semua jenis ketentuan","All provision types"),("Semua penilaian","All assessments"),("Berlaku untuk tahap terpilih","Applies to the selected stage"),("Semua ketentuan","All provisions"),
("Kelengkapan (#)","Completeness (#)"),("Timeline (#)","Timeline (#)"),("Checklist izin (#)","Permit checklist (#)"),("Kalender (#)","Calendar (#)"),("Sanksi (#)","Sanctions (#)"),("Lainnya (#)","Other (#)"),
("Lihat di Dokumen RKAB →","View in RKAB documents →"),("Lihat di Checklist izin →","View in Permit checklist →"),("Lihat di Timeline →","View in Timeline →"),("Lihat di Kalender →","View in Calendar →"),
("Lihat di Ringkasan →","View in Summary →"),("Lihat di Regulasi →","View in Regulations →"),("Bila dilanggar:","If breached:"),("Jenis ketentuan","Provision type"),("Penilaian","Assessment"),
("Kelengkapan","Completeness"),("Sanksi","Sanctions"),("Lainnya","Other"),("Hak","Right"),("Ketentuan","Provision"),("Kewajiban","Obligation"),("Larangan","Prohibition"),("Peralihan","Transitional"),("Prosedur","Procedure"),
("Skor dari yang dinilai","Score of those assessed"),("Cakupan penilaian","Assessment coverage"),
])
# ---------- regulasi ----------
T([("Pembaruan regulasi · # November #","Regulatory update · # November #"),("isi dashboard berubah","dashboard items changed"),("ketentuan baru ditambahkan","new provisions added"),
("Yang diganti di dashboard","What changed in the dashboard"),("Topik","Topic"),("Sebelumnya (344)","Previously (344)"),("Kepmen 442","Kepmen 442"),("Bagian dashboard","Dashboard section"),("Dasar","Basis"),
("Ketentuan baru yang ditambahkan","New provisions added"),("Status per # Desember #. Klik nomor untuk membuka sumber bila tersedia.","Status as of # December #. Click a number to open the source when available."),
("Jenis","Type"),("Nomor","Number"),("Tentang","Subject"),("Peran dalam compliance","Role in compliance"),("Status regulasi yang dirujuk","Status of referenced regulations"),("Berlaku","In force"),("Dicabut","Revoked"),("Diubah","Amended"),
("Perubahan isi dashboard karena Kepmen 442","Dashboard changes due to Kepmen 442"),
("Bahan edukasi dan alat bantu kontrol internal, bukan nasihat hukum.","Educational material and an internal control aid, not legal advice."),
])
# ---------- profil ringkas / misc ----------
T([("Tanggal mulai pengajuan","Submission start date"),("Ringkasan profil","Profile summary"),("# wajib, # kondisional","# mandatory, # conditional"),
("§ — # izin & dokumen","§ — # permits & documents"),("Tahap, karakteristik, dan tanggal mulai","Stage, characteristics and start date"),("Izin & dokumen sesuai tahap","Permits & documents for the stage"),
("Jadwal pengurusan dari tanggal mulai","Processing schedule from the start date"),("Status # untuk dashboard.","Status # for the dashboard."),
("Hapus data tersimpan","Delete saved data"),("Status tersimpan di browser ini.","Statuses are saved in this browser."),
])
# ---------- prefix rules handled in code: Status X, Durasi X, Penilaian X, Tenggat: X, Bila dilanggar: X ----------

# ---------- data: tahap & fase ----------
T([("Pendirian & perolehan wilayah","Incorporation & area acquisition"),("Eksplorasi","Exploration"),("Peningkatan ke operasi produksi","Upgrade to production operation"),
("Konstruksi sarana","Facility construction"),("Penambangan / produksi","Mining / production"),("Pengangkutan & penjualan","Hauling & sales"),("Penutupan tambang","Mine closure"),
("penambangan / produksi","mining / production"),("eksplorasi","exploration"),("konstruksi sarana","facility construction"),("pengangkutan & penjualan","hauling & sales"),("penutupan tambang","mine closure"),
("pendirian & perolehan wilayah","incorporation & area acquisition"),("peningkatan ke operasi produksi","upgrade to production operation"),
("boleh mulai menambang","allowed to start mining"),("boleh eksplorasi lapangan","allowed to start field exploration"),("IUP OP terbit","IUP OP issued"),("boleh mulai konstruksi","allowed to start construction"),
("boleh mengangkut & menjual","allowed to haul & sell"),("siap menutup tambang","ready for mine closure"),("WIUP & badan usaha sah","WIUP & company valid"),
("Korporasi & wilayah","Corporate & area"),("Teknis & geologi","Technical & geology"),("Tata ruang & lingkungan","Spatial & environment"),("Lahan, hutan & laut","Land, forest & sea"),
("Finansial & jaminan","Financial & bonds"),("Gerbang RKAB","RKAB gate"),("Operasional & penjualan","Operations & sales"),
])
# ---------- data: izin nama & singkat ----------
T([("Badan usaha & NIB (OSS)","Business entity & NIB (OSS)"),("NIB / OSS","NIB / OSS"),("WIUP & koordinat terdaftar","WIUP & registered coordinates"),("WIUP","WIUP"),
("IUP Eksplorasi (riwayat tahap)","Exploration IUP (stage history)"),("IUP Eksplorasi","Exploration IUP"),("IUP Operasi Produksi","Production Operation IUP (IUP OP)"),("IUP OP","IUP OP"),
("Laporan estimasi sumber daya & cadangan (Competent Person)","Resource & reserve estimate report (Competent Person)"),("Laporan SD & cadangan (CP)","Resource & reserve report (CP)"),
("Persetujuan studi kelayakan","Feasibility study approval"),("Studi kelayakan","Feasibility study"),("Pengesahan Kepala Teknik Tambang (KTT)","Mine Technical Head (KTT) endorsement"),("KTT","KTT (Mine Technical Head)"),
("Persetujuan rencana reklamasi tahap OP","Reclamation plan approval (OP stage)"),("Rencana reklamasi","Reclamation plan"),("Persetujuan rencana pascatambang","Mine closure plan approval"),("Rencana pascatambang","Mine closure plan"),
("Peta digital kegiatan (realisasi & rencana)","Digital activity map (actual & plan)"),("Peta digital RKAB","RKAB digital map"),("Pemasangan & pemeliharaan tanda batas WIUP","WIUP boundary marker installation & upkeep"),("Tanda batas WIUP","WIUP boundary markers"),
("Sistem Manajemen Keselamatan Pertambangan (SMKP)","Mining Safety Management System (SMKP)"),("SMKP","SMKP"),("Persetujuan gudang & penggunaan bahan peledak","Explosives magazine & use approval"),("Bahan peledak","Explosives"),
("Lampiran RKAB: BBM & fasilitas impor","RKAB annex: fuel & import facilities"),("Lampiran BBM & impor","Fuel & import annex"),
("Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR) darat","Land spatial use conformity (KKPR)"),("KKPR","KKPR (spatial use)"),("Persetujuan lingkungan (AMDAL – SKKL)","Environmental approval (AMDAL – SKKL)"),("Persetujuan lingkungan","Environmental approval"),
("Persetujuan teknis & SLO pembuangan air limbah","Wastewater discharge technical approval & SLO"),("Pertek & SLO air limbah","Wastewater approval & SLO"),("Rincian teknis penyimpanan Limbah B3","Hazardous waste (B3) storage technical details"),("TPS Limbah B3","Hazardous waste (B3) storage"),
("Persetujuan penggunaan sumber daya air","Water resource use approval"),("Izin sumber daya air","Water resource permit"),("Andalalin & penggunaan/persilangan jalan umum","Traffic impact (Andalalin) & public road use/crossing"),("Andalalin","Andalalin (traffic impact)"),
("Persetujuan Penggunaan Kawasan Hutan (PPKH)","Forest area use approval (PPKH)"),("PPKH","PPKH (forest use)"),("Penyelesaian hak atas tanah","Land rights settlement"),("Hak atas tanah","Land rights"),
("Persetujuan pemanfaatan ruang laut (KKPRL)","Marine spatial use approval (KKPRL)"),("KKPRL","KKPRL (marine spatial use)"),("Bukti pembayaran PNBP (iuran tetap & royalti)","Proof of PNBP payment (dead rent & royalty)"),("PNBP","PNBP (state revenue)"),
("Jaminan reklamasi (Rekening Giro bank Himbara)","Reclamation bond (Himbara bank current account)"),("Jaminan reklamasi","Reclamation bond"),("Jaminan pascatambang","Mine closure bond"),
("Laporan keuangan diaudit","Audited financial statements"),("Laporan keuangan audit","Audited financials"),("Persetujuan RKAB tahap OP (tahunan)","RKAB approval, OP stage (annual)"),("RKAB OP","RKAB OP"),
("Mulai kegiatan fisik produksi","Start physical production"),("MULAI PRODUKSI","START PRODUCTION"),("IUJP kontraktor & pengesahan PJO","Contractor IUJP & PJO endorsement"),("IUJP kontraktor","Contractor IUJP"),
("Laporan berkala triwulanan tahap Operasi Produksi","Quarterly periodic report, Production Operation"),("Laporan berkala OP","OP periodic report"),("Persetujuan pencampuran batubara","Coal blending approval"),("Pencampuran batubara","Coal blending"),
("Terminal khusus / TUKS & jetty","Special terminal / TUKS & jetty"),("Tersus / TUKS","Tersus / TUKS"),("Pemenuhan kebutuhan dalam negeri (DMO) & harga acuan","Domestic market obligation (DMO) & benchmark price"),("DMO & harga acuan","DMO & benchmark price"),
("Eksportir terdaftar & devisa hasil ekspor SDA","Registered exporter & natural-resource export proceeds"),("Ekspor & DHE SDA","Export & DHE SDA"),("Persetujuan Menteri penggunaan kontraktor afiliasi","Minister's approval for an affiliated contractor"),("Kontraktor afiliasi","Affiliated contractor"),
("Persetujuan RKAB tahap Eksplorasi","RKAB approval, Exploration stage"),("Laporan berkala triwulanan tahap Eksplorasi","Quarterly periodic report, Exploration"),("Laporan berkala Eksplorasi","Exploration periodic report"),
("Laporan akhir tahap Eksplorasi","Final exploration report"),("Laporan akhir Eksplorasi","Final exploration report"),("Laporan akhir tahap Operasi Produksi","Final production operation report"),("Laporan akhir OP","Final OP report"),
("Laporan khusus (kecelakaan, kejadian berbahaya, PAK, kasus lingkungan, kajian teknis, audit eksternal)","Special reports (accidents, dangerous events, occupational disease, environmental cases, technical studies, external audits)"),("Laporan khusus","Special reports"),
("Perubahan / penyesuaian RKAB tahun berjalan","Current-year RKAB change / adjustment"),
("Persetujuan penggunaan Tersus untuk sementara melayani kepentingan umum","Approval for a Tersus to temporarily serve the public interest"),("Tersus kepentingan umum","Public-interest Tersus"),
])
# ---------- data: kondisi ----------
T([("Status kawasan WIUP","WIUP area status"),("Bukan kawasan hutan (APL)","Not forest area (APL)"),("Bukan kawasan hutan","Not forest area"),("Sebagian/seluruhnya hutan produksi","Partly/fully production forest"),
("Sebagian/seluruhnya hutan lindung","Partly/fully protection forest"),("Bersinggungan dengan hutan konservasi","Adjoins conservation forest"),("Fasilitas di pesisir/laut","Coastal/marine facilities"),("Tidak ada","None"),
("Menyewa pelabuhan/jetty pihak lain","Renting another party's port/jetty"),("Ada kegiatan/bangunan di perairan tanpa terminal","Activities/structures in water without a terminal"),("Membangun & mengoperasikan jetty/terminal sendiri","Building & operating own jetty/terminal"),
("Metode pembongkaran","Excavation method"),("Gali langsung/ripping tanpa peledakan","Direct digging/ripping without blasting"),("Memakai peledakan","Uses blasting"),("Pelaksana penambangan","Mining operator"),
("Swakelola oleh pemegang IUP","Self-operated by the IUP holder"),("Kontraktor jasa pertambangan independen","Independent mining services contractor"),("Kontraktor anak perusahaan/afiliasi","Subsidiary/affiliated contractor"),
("Sumber air operasional","Operational water source"),("Hanya air hujan/air tambang","Rainwater/mine water only"),("Mengambil air permukaan atau air tanah","Draws surface or groundwater"),("Jalur hauling","Hauling route"),
("Jalan pertambangan sendiri","Own mining road"),("Memakai atau menyilang jalan umum","Uses or crosses a public road"),("Tangki BBM / impor barang","Fuel tanks / imported goods"),
("Ada tangki penimbunan BBM dan/atau impor barang modal","Has fuel storage tanks and/or imports capital goods"),("Pencampuran batubara","Coal blending"),("Tidak melakukan","No"),("Melakukan pencampuran","Blends coal"),
("Tujuan penjualan","Sales destination"),("Domestik saja","Domestic only"),("Domestik dan ekspor","Domestic and export"),("Perubahan RKAB tahun berjalan","Current-year RKAB change"),("Tidak direncanakan","Not planned"),
("Perubahan reguler (1× setahun)","Regular change (1× a year)"),("Perubahan reguler","Regular change"),
("Karena keadaan tertentu (kebijakan produksi nasional, kebutuhan dalam negeri, keadaan menghalangi, daya dukung lingkungan, kahar)","Due to specific circumstances (national production policy, domestic needs, obstructing conditions, environmental capacity, force majeure)"),("Karena keadaan tertentu","Due to specific circumstances"),
("IUP OP diperpanjang pada tahun berjalan","IUP OP extended in the current year"),("Produksi nol, menunggu perubahan studi kelayakan/perizinan","Zero production, awaiting feasibility study/permit changes"),("Produksi nol","Zero production"),
("Status pelabuhan muat","Loading port status"),("Tidak memiliki pelabuhan; muat di pelabuhan umum","No own port; loads at a public port"),("Tersus untuk kepentingan sendiri","Tersus for own use"),
("Tersus untuk kepentingan umum (juga melayani pihak lain)","Tersus serving the public interest (also serves others)"),("Memakai Tersus milik pihak lain","Uses another party's Tersus"),
])
# ---------- data: sanksi ----------
T([("Menambang tanpa izin","Mining without a permit"),("Laporan palsu","False reporting"),("Produksi dengan IUP Eksplorasi","Producing under an Exploration IUP"),("Menampung/menjual batubara ilegal","Holding/selling illegal coal"),
("Alih IUP tanpa persetujuan","Transferring an IUP without approval"),("Lalai reklamasi & pascatambang","Failing reclamation & mine closure"),("Merintangi kegiatan berizin","Obstructing permitted activities"),("Pidana korporasi","Corporate criminal liability"),
("Tanpa RKAB / dokumen tidak sah","No RKAB / invalid documents"),("Produksi melebihi RKAB","Producing above the RKAB"),("Pelanggaran RKAB & pelaporan","RKAB & reporting violations"),("Tambang di hutan tanpa PPKH","Mining in forest without PPKH"),
("Tanpa persetujuan lingkungan","No environmental approval"),("Air limbah & limbah B3","Wastewater & hazardous (B3) waste"),("Jaminan & kinerja reklamasi","Reclamation bond & performance"),("Tanpa KTT","No KTT"),
("Blending tanpa persetujuan","Blending without approval"),("Laporan khusus terlambat","Late special reports"),("Tersus untuk umum tanpa izin","Public-use Tersus without approval"),
("Pidana Minerba","Mining criminal"),("Administratif RKAB","RKAB administrative"),("Kehutanan","Forestry"),("Lingkungan","Environment"),("Administratif teknis","Technical administrative"),("Administratif pelabuhan","Port administrative"),
("Kritis","Critical"),("Tinggi","High"),("Sedang","Medium"),("Rendah","Low"),
("pidana penjara ≤ # th & denda ≤ Rp# miliar","imprisonment ≤ # yrs & fine ≤ IDR # bn"),("pidana penjara ≤ # th & denda ≤ Rp# juta","imprisonment ≤ # yrs & fine ≤ IDR # m"),
("Pencabutan izin langsung, tanpa peringatan tertulis atau penghentian sementara","Immediate permit revocation, without a written warning or suspension"),("RKAB tidak memenuhi syarat","RKAB does not meet requirements"),
("Sanksi administratif (peringatan hingga penghentian sementara)","Administrative sanctions (warning up to suspension)"),("Penghentian sementara selama tahun berjalan tanpa peringatan","Suspension for the current year without warning"),
("Peringatan tertulis → penghentian sementara sebagian/seluruh kegiatan → pencabutan izin","Written warning → partial/full suspension → permit revocation"),("Sanksi administratif bertingkat","Tiered administrative sanctions"),
])
# ---------- data: kalender ----------
T([("Laporan berkala triwulan IV tahun sebelumnya","Periodic report, quarter IV of the previous year"),("Laporan pelaksanaan reklamasi tahunan (darat & laut), dengan shapefile dan citra drone ≤ 30 hari","Annual reclamation report (land & sea), with shapefiles and drone imagery ≤ 30 days old"),
("Laporan berkala triwulan I","Periodic report, quarter I"),("Laporan berkala triwulan II","Periodic report, quarter II"),("Laporan berkala triwulan III","Periodic report, quarter III"),("Batas permohonan perubahan RKAB reguler (1× setahun)","Deadline for regular RKAB change request (1× a year)"),
("Batas perubahan rencana reklamasi","Reclamation plan change deadline"),("Pengajuan RKAB tahun berikutnya dibuka","Next year's RKAB submissions open"),("Batas akhir pengajuan RKAB tahun berikutnya","Final deadline for next year's RKAB"),
("Penempatan jaminan reklamasi & pascatambang tahun berjalan","Current-year reclamation & closure bond placement"),("Jendela perubahan RKAB reguler (setelah laporan TW II)","Regular RKAB change window (after the quarter II report)"),
("Jendela pengajuan RKAB tahun berikutnya","Next year's RKAB submission window"),("Batas RKAB bila izin terbit setelah 15 November","RKAB deadline if the permit is issued after 15 November"),
("Mengajukan RKAB sejak IUP/perpanjangan terbit pada tahun berjalan","Submit RKAB after the IUP/extension is issued in the current year"),("Mengajukan rencana reklamasi sejak IUP OP terbit (dapat ditambah 30 hari kalender)","Submit the reclamation plan after the IUP OP is issued (extendable by 30 calendar days)"),
("Menempatkan jaminan reklamasi sejak rencana disetujui","Place the reclamation bond after the plan is approved"),("Memperbaiki rencana reklamasi/pascatambang yang dikembalikan (perubahan rencana reklamasi OP: 20 hari kalender)","Revise a returned reclamation/closure plan (OP reclamation plan change: 20 calendar days)"),
("Pemerintah menyetujui rencana reklamasi (dapat ditambah 30 hari kalender)","Government approves the reclamation plan (extendable by 30 calendar days)"),("Pemerintah menyetujui rencana pascatambang (dapat ditambah 30 hari kalender)","Government approves the closure plan (extendable by 30 calendar days)"),
("Menindaklanjuti tanggapan pemerintah atas laporan berkala","Follow up the government's response to a periodic report"),("Laporan kasus lingkungan","Environmental incident report"),
("Jaminan pascatambang mencapai 100% pada tahun terakhir masa berlaku IUP OP","Closure bond reaches 100% in the final year of the IUP OP"),("Menyelesaikan pascatambang setelah IUP OP berakhir (dapat diperpanjang 1× paling lama 3 tahun)","Complete mine closure after the IUP OP ends (extendable 1× by up to 3 years)"),
("Evaluasi oleh pemerintah","Government evaluation"),("Perbaikan oleh perusahaan (per perbaikan, maks 3 kesempatan)","Company revision (per revision, max 3 chances)"),("Keputusan persetujuan atau penolakan","Approval or rejection decision"),
("Bila lengkap & lewat tenggat: persetujuan otomatis oleh sistem","If complete & past the deadline: automatic system approval"),("Bila ditolak: boleh mengajukan kembali paling banyak 1 kali","If rejected: may resubmit at most 1 time"),
("Mengajukan RKAB bila IUP/perpanjangan terbit setelah 15 November","Submit RKAB if the IUP/extension is issued after 15 November"),("Mengajukan penyesuaian RKAB setelah IUP OP diperpanjang pada tahun berjalan","Submit an RKAB adjustment after the IUP OP is extended in the current year"),
("Mengajukan kembali RKAB yang ditolak","Resubmit a rejected RKAB"),("Boleh menyampaikan RKAB di luar sistem bila gangguan sistem/jaringan tidak pulih","May submit RKAB outside the system if a system/network outage is not resolved"),
("Mengajukan perubahan studi kelayakan bila terjadi perubahan Pasal 34 (sebelum RKAB berikutnya)","Submit a feasibility study change on Article 34 changes (before the next RKAB)"),
("Pemberitahuan awal kecelakaan tambang","Initial notice of a mine accident"),("Pemberitahuan awal kejadian berbahaya","Initial notice of a dangerous event"),("Pemberitahuan awal kejadian akibat penyakit tenaga kerja","Initial notice of an occupational disease event"),
("Laporan penyakit akibat kerja (setelah diagnosis)","Occupational disease report (after diagnosis)"),("Laporan kajian teknis pertambangan","Mining technical study report"),("Laporan audit eksternal SMKP","SMKP external audit report"),
("Masa setiap peringatan tertulis (maks 3 kali)","Period of each written warning (max 3 times)"),("Penghentian sementara sejak peringatan berakhir","Suspension after the warning period ends"),("Produksi melebihi RKAB: penghentian sementara","Producing above RKAB: suspension"),
("Menandatangani perjanjian tarif serta hak & kewajiban dengan penyelenggara pelabuhan setelah persetujuan Tersus terbit","Sign the tariff and rights & obligations agreement with the port authority after Tersus approval"),
("Mulai menyiapkan perpanjangan persetujuan Tersus untuk kepentingan umum (proses ± 5 bulan)","Start preparing the public-interest Tersus approval extension (± 5 months)"),
("Masa berlaku persetujuan Tersus untuk kepentingan umum berakhir (perpanjangan paling banyak 2 kali)","Public-interest Tersus approval expires (at most 2 extensions)"),
("Mengajukan rencana pascatambang sejak IUP OP terbit (dapat ditambah 30 hari kalender)","Submit the closure plan after the IUP OP is issued (extendable by 30 calendar days)"),
("Mengajukan rencana reklamasi periode berikutnya, sebelum periode berjalan berakhir","Submit the next period's reclamation plan before the current period ends"),
("Evaluasi keseimbangan bukaan lahan dan jaminan reklamasi (paling cepat 6 bulan) sebelum IUP berakhir","Balance review of land disturbance vs. reclamation bond (from 6 months) before the IUP ends"),
("Mengajukan perubahan rencana pascatambang setelah perpanjangan IUP OP","Submit a closure plan change after the IUP OP extension"),
("Setelah IUP OP atau perpanjangannya terbit","After the IUP OP or its extension is issued"),("Bila dokumen dikembalikan, ditolak, atau ada perubahan","If a document is returned, rejected or changed"),
("Menjelang dan setelah IUP OP berakhir","Around and after the IUP OP expiry"),("Setelah persetujuan Tersus untuk kepentingan umum terbit","After the public-interest Tersus approval is issued"),
("Siklus tahunan","Annual cycle"),("Tenggat sejak peristiwa","Event-based deadline"),("Evaluasi RKAB","RKAB evaluation"),("Jendela","Window"),("Tenggat sanksi","Sanction deadline"),
("tahun terakhir IUP OP","final IUP OP year"),("tahun","years"),("otomatis","automatic"),("kali","times"),("sebelum akhir tahun","before year end"),("tahun berjalan","current year"),("sebelum RKAB","before RKAB"),
("sesaat","immediately"),("sebelum perubahan","before the change"),("sesuai jadwal audit","per audit schedule"),("segera","immediately"),("bulan sejak terbit","months after issue"),("bulan (paling lambat)","months (at the latest)"),
("× # jam","× # hours"),("# jam","# hours"),
])
# ---------- data: dokumen RKAB, aspek ----------
T([("Matrik # · Legalitas","Matrix # · Legality"),("Matrik # · Pernyataan","Matrix # · Statements"),("Matrik # · Eksplorasi","Matrix # · Exploration"),("Matrik # · Sumber daya & cadangan","Matrix # · Resources & reserves"),
("Matrik # · Penimbunan OB","Matrix # · OB dumping"),("Matrik # · Penambangan","Matrix # · Mining"),("Matrik # · Pemasaran","Matrix # · Marketing"),("Matrik # · Bahan peledak","Matrix # · Explosives"),("Matrik # · Keuangan","Matrix # · Finance"),
("Matrik #","Matrix #"),("Persyaratan Pasal #","Article # requirements"),("Lampiran persetujuan","Approval annex"),
("Identitas & legalitas izin","Permit identity & legality"),("Pengesahan Kepala Teknik Tambang","Mine Technical Head endorsement"),("Persetujuan dokumen lingkungan","Environmental document approval"),
("Luas wilayah per kategori kawasan hutan","Area by forest category"),("PPKH operasi produksi & eksplorasi lanjutan","PPKH for production & further exploration"),("Rencana kegiatan & biaya eksplorasi lanjutan","Further exploration plan & budget"),
("Neraca sumber daya & cadangan per seam","Resource & reserve balance by seam"),("Sisa cadangan & nama Competent Person","Remaining reserves & Competent Person name"),("Rencana penimbunan overburden tahun N","Year-N overburden dumping plan"),
("Peta overlay penimbunan OB","OB dumping overlay map"),("Rencana & realisasi produksi per blok/pit","Production plan & actual by block/pit"),("Peta digital penambangan & bukaan lahan","Digital mining & land disturbance map"),
("Rencana & realisasi pemasaran","Marketing plan & actual"),("Rencana pemenuhan DMO","DMO fulfilment plan"),("Rencana penggunaan bahan peledak","Explosives use plan"),("Laporan laba rugi","Income statement"),
("Komitmen KTT: K3, keselamatan operasi & SMKP","KTT commitment: OHS (K3), operational safety & SMKP"),("Komitmen penyelesaian piutang PNBP","Commitment to settle PNBP arrears"),("Pernyataan tidak menjaminkan IUP & komoditas","Statement not to pledge the IUP & commodity"),
("Pernyataan penggunaan jasa pertambangan","Statement on mining services use"),("Pernyataan pelaksanaan kegiatan di kawasan hutan","Statement on activities in forest areas"),("Pernyataan PPM sesuai RIPPM","Statement that community development follows RIPPM"),
("Bukti penempatan jaminan reklamasi tahun N-1","Proof of year N-1 reclamation bond placement"),("Bukti pembayaran PNBP SDA","Proof of natural-resource PNBP payment"),("Penimbunan BBM cair & fasilitas impor","Liquid fuel storage & import facilities"),
("Perkiraan produksi sesuai kebutuhan nasional","Production forecast in line with national needs"),("Data administratif dari OSS","Administrative data from OSS"),("Rencana kegiatan & biaya Eksplorasi","Exploration plan & budget"),
("Peta digital realisasi & rencana Eksplorasi","Digital map of exploration actual & plan"),("Bukti pembayaran PNBP","Proof of PNBP payment"),("Bukti penempatan jaminan reklamasi Eksplorasi","Proof of exploration reclamation bond placement"),("PPKH untuk kegiatan eksplorasi di kawasan hutan","PPKH for exploration in forest areas"),
("Administrasi","Administration"),("Eksplorasi, sumber daya & cadangan","Exploration, resources & reserves"),("Keselamatan pertambangan","Mining safety"),("Keuangan","Finance"),("Kewajiban PNBP","PNBP obligations"),("Penimbunan OB","OB dumping"),("Produksi penambangan","Mining production"),
("Legalitas pengelola","Operator legality"),("Permohonan & verifikasi","Application & verification"),("Proposal","Proposal"),("Setelah terbit","After issue"),
("Laporan berkala","Periodic reports"),
])
T([("# tahun kalender","# calendar year"),("Batubara: # tahun, dapat diperpanjang # × # tahun","Coal: # years, extendable # × # years"),("Batubara: hingga # tahun","Coal: up to # years"),
("Ditempatkan tiap tahun hingga #%","Placed each year up to #%"),("Hingga pascatambang selesai: # tahun setelah IUP berakhir (+#× paling lama # tahun)","Until mine closure is complete: # years after the IUP ends (+#× up to # years)"),
("Iuran tetap tahunan; royalti per penjualan","Annual dead rent; royalty per sale"),("Mengikuti IUJP kontraktor","Follows the contractor's IUJP"),("Mengikuti IUP","Follows the IUP"),("Mengikuti RKAB; dapat diubah sewaktu-waktu","Follows the RKAB; can be changed at any time"),
("Mengikuti izin/RKAB berjalan","Follows the current permit/RKAB"),("Mengikuti kegiatan","Follows the activity"),("Mengikuti masa PPKH/IUP","Follows the PPKH/IUP term"),("Mengikuti masa RKAB","Follows the RKAB term"),
("Paling lama # tahun; perpanjangan paling banyak # kali","Up to # years; at most # extensions"),("Per periode # tahun","Per #-year period"),("Per periode rencana reklamasi","Per reclamation plan period"),("Sampai IUJP afiliasi berakhir","Until the affiliate IUJP ends"),
("Sebelum kegiatan di bidang tanah tersebut","Before activities on that land"),("Sekali, di akhir tahap Eksplorasi","Once, at the end of Exploration"),("Sekali, di akhir tahap Operasi Produksi","Once, at the end of Production Operation"),
("Selama ada pembuangan air limbah","While wastewater is discharged"),("Selama menghasilkan limbah B3","While hazardous (B3) waste is produced"),("Sesuai izin operasi","Per the operating permit"),("Sesuai masa persetujuan","Per the approval term"),("Sesuai penetapan","As determined"),("Sesuai persetujuan","Per the approval"),
("Setiap kali kejadian/kondisi terjadi","Each time the event/condition occurs"),("Tahunan","Annual"),("Triwulanan selama IUP Eksplorasi","Quarterly during the Exploration IUP"),
("Belum boleh mulai menambang.","Not yet allowed to start mining."),("Masih kurang:","Still missing:"),("Belum boleh eksplorasi lapangan.","Not yet allowed to start field exploration."),("Siap:","Ready:"),
("Status izin","Permit statuses"),("Durasi yang diubah","Edited durations"),("Owner & target","Owner & target"),
])
T([("Tanpa RKAB disetujui, kegiatan fisik dilarang (Pasal # ayat (#) huruf a–c).","Without an approved RKAB, physical activity is prohibited (Article # para. (#) letters a–c)."),
("RKAB disetujui tetap tidak boleh dijalankan di kawasan hutan tanpa PPKH (Pasal # ayat (#) huruf d).","An approved RKAB still may not be carried out in forest areas without a PPKH (Article # para. (#) letter d)."),
("Kegiatan hanya di tanah yang haknya sudah diselesaikan (Pasal # & #).","Activities only on land whose rights have been settled (Articles # & #)."),
("Kegiatan di ruang laut memerlukan persetujuan pemanfaatan ruang laut (Pasal # & #).","Activities in marine space require a marine spatial use approval (Articles # & #)."),
("Air limbah tambang baru boleh dibuang setelah pertek & SLO.","Mine wastewater may only be discharged after the technical approval & SLO."),
])
T([("Dihitung dari tanggal mulai pengajuan. Tiap izin dimulai setelah prasyaratnya selesai; lama pengurusan mengikuti SLA dalam regulasi. Batang bergaris adalah estimasi karena regulasi tidak menyebut SLA, dan angkanya bisa Anda ubah. Hari kerja dihitung Senin–Jumat, belum memperhitungkan libur nasional.","Computed from the submission start date. Each permit starts once its prerequisites are done; processing times follow regulatory SLAs. Striped bars are estimates because the regulations give no SLA, and you can change them. Working days are Monday–Friday, excluding public holidays."),
("tidak menambah waktu","adds no time"),("sudah ada","already held"),("# dari # sudah lengkap / tidak berlaku","# of # complete / not applicable"),
("RKAB OP baru siap diajukan # § #, melewati batas # hari sejak IUP OP terbit (# § #). Ajukan rencana reklamasi bersamaan dengan permohonan IUP agar persetujuan dan jaminannya tidak menunda RKAB (Pasal # ayat (#) huruf a).","RKAB OP is only ready for submission on # § #, past the #-day limit after the IUP OP is issued (# § #). Submit the reclamation plan together with the IUP application so its approval and bond do not delay the RKAB (Article # para. (#) letter a)."),
("Kewajiban yang dipicu kejadian. Siapkan prosedur internal & penanggung jawab agar bisa dilaporkan seketika.","Event-triggered obligations. Prepare internal procedures & owners so they can be reported immediately."),
("# § –# § untuk tahun berikutnya; ≤ # hari sejak IUP/perpanjangan terbit; bila izin terbit setelah # §, sebelum akhir tahun (Pasal #)","# §–# § for the following year; ≤ # days after the IUP/extension is issued; if issued after # §, before year end (Article #)"),
])
T([("Impor, ekspor & laporan","Import, export & reports"),
("± # hari kerja","± # working days"),("± # hari kalender","± # calendar days"),("estimasi","estimate"),("regulasi","regulation"),
("# hari kalender","# calendar days"),("# hari kerja","# working days"),("≤ # hari kerja","≤ # working days"),("≤ # hari kalender","≤ # calendar days"),
("Tidak","No"),("Ya","Yes"),("Tidak langsung","Not directly"),("Tidak lagi acuan","No longer a reference"),("Transisi selesai","Transition complete"),("Pencabutan izin","Permit revocation"),
("Tidak dirinci","Not specified"),("Hanya revegetasi dan laut","Revegetation and sea only"),("Nilai uang masa depan sudah di dalam SBR","Future value of money is already in the SBR"),
("Pengupasan overburden dan penggalian batubara.","Overburden stripping and coal excavation."),
("PPKH tidak diperlukan. Luas per kategori kawasan tetap dicantumkan di Matrik # RKAB.","PPKH is not required. Area per forest category is still listed in RKAB Matrix #."),
("Tidak ada persetujuan Tersus yang perlu diurus. Pastikan kontrak dengan badan usaha pelabuhan jelas.","No Tersus approval needed. Make sure the contract with the port operator is clear."),
("Air tambang yang dibuang tetap memerlukan persetujuan teknis & SLO.","Discharged mine water still needs a technical approval & SLO."),
("Setiap pengajuan RKAB","Every RKAB submission"),("Dimutakhirkan untuk setiap pengajuan RKAB","Updated for every RKAB submission"),("Selama badan usaha berdiri; data wajib dimutakhirkan","As long as the company exists; data must be kept up to date"),
("Melekat pada orang; diganti bila KTT berhenti","Tied to the person; replaced if the KTT leaves"),("Dipelihara selama IUP berlaku","Maintained while the IUP is valid"),("Berkelanjutan; audit internal setiap laporan berkala","Ongoing; internal audit with every periodic report"),
("Triwulanan; laporan khusus sesaat/#×# jam","Quarterly; special reports immediately/#×# hours"),("Sepanjang umur tambang; wajib diubah bila kondisi Pasal # terjadi","Life of mine; must be amended if Article # conditions occur"),
("Selama kegiatan; wajib adendum bila kapasitas atau lokasi berubah","During operations; addendum required if capacity or location changes"),
("Disusun perusahaan; dievaluasi Ditjen Minerba","Prepared by the company; evaluated by Ditjen Minerba"),("Perusahaan; dilaporkan ke Ditjen Minerba","Company; reported to Ditjen Minerba"),
("Disusun Competent Person; dievaluasi Ditjen Minerba","Prepared by a Competent Person; evaluated by Ditjen Minerba"),
("Tanggal # §, §, §, § (triwulan sebelumnya)","The #th of §, §, §, § (previous quarter)"),
("Penempatan jaminan reklamasi","Reclamation bond placement"),("Penempatan jaminan pascatambang","Closure bond placement"),("Memperbaiki dokumen yang dikembalikan","Revising returned documents"),
("Laporan pelaksanaan reklamasi","Reclamation implementation report"),("Pencairan jaminan","Bond release"),("Penyesuaian jaminan lama ke SBR","Adjusting existing bonds to the SBR"),
("Pemindahan jaminan ke Rekening Giro Himbara","Moving bonds to a Himbara current account"),("Evaluasi keseimbangan bukaan dan jaminan","Disturbance vs. bond balance review"),("Bentuk jaminan reklamasi & pascatambang","Form of reclamation & closure bonds"),
("Dokumen RKAB sesuai format Kepmen #.K/#","RKAB documents in the Kepmen #.K/# format"),("Disampaikan melalui sistem informasi RKAB (Pasal # & #)","Submitted through the RKAB information system (Articles # & #)"),
("Persyaratan administratif (ditarik otomatis dari OSS)","Administrative requirements (pulled automatically from OSS)"),("Laporan estimasi sumber daya & cadangan oleh Competent Person","Resource & reserve estimate report by a Competent Person"),
("Syarat RKAB no. #","RKAB requirement no. #"),
])


import re, json, sys
MID = "Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember|Jan|Feb|Mar|Apr|Jun|Jul|Agu|Ags|Sep|Okt|Nov|Des"
MEN = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
def norm(s, months):
    s = re.sub(r"\s+", " ", s).strip()
    return re.sub(r"(\d+(?:[.,]\d+)*)|\b(?:%s)\b" % months, lambda m: "#" if m.group(1) else "§", s)

def build():
    out, bad = {}, []
    for k, v in EN.items():
        nk, nv = norm(k, MID), norm(v, MEN)
        if nk.count("#") != nv.count("#") or nk.count("§") != nv.count("§"):
            out["=" + re.sub(r"\s+", " ", k).strip()] = v  # dicocokkan persis
            bad.append((k, v))
            continue
        if nk == nv and "§" not in nk:
            continue
        out[nk] = nv
    return out, bad

if __name__ == "__main__":
    out, bad = build()
    for b in bad: print("MISMATCH", b, file=sys.stderr)
    rows = [{"k": k, "v": v} for k, v in sorted(out.items())]
    json.dump(rows, open(sys.argv[1], "w"), ensure_ascii=False)
    print(len(rows), "entries")
