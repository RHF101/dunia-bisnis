# Dompetku Online
Struktur: index.html, css/ (app, social, auth, ui, economy), js/ (core = logika lama, ui = tata letak, social, features, economy, admin = dimuat hanya untuk admin, firebase-config), database.rules.json.

## Fitur ekonomi perusahaan
Menu **Ekonomi** menambahkan valuasi indikatif saham perusahaan berdasarkan kas, jumlah saham, dan maksimal 20 catatan perkembangan bisnis. Pemilik dapat menawarkan atau melelang saham melalui menu Sosial & PT yang sudah ada. Update bisnis dikenai biaya bertahap dan dicatat ke dokumen perusahaan.

Toko bot menggunakan restok admin 100 bot. Bot baru mulai dengan risiko korupsi 0%, lalu naik 5% tiap 7 hari kerja sampai maksimum 50%. Setiap kejadian dicatat sebagai laporan; admin harus mengesahkan atau menolak laporan dari panel Ekonomi sebelum dana dipindahkan. Kepercayaan pengguna dimulai 50%, rating antar pengguna dibatasi ±2% dan satu pasangan pengguna hanya dapat memberi rating sekali.

## Pasang
1. Firebase Console > Authentication > aktifkan Email/Password dan Google; tambahkan domain hosting di Authorized domains.
2. Realtime Database > Rules > tempel database.rules.json > Publish.
3. Daftar akunmu di aplikasi. Lalu di Realtime Database > Data, tambah node: admins > <UID akunmu> = true (UID: Authentication > Users). Hanya cara ini yang bisa menjadikan akun admin; rules melarang menulis ke admins dari aplikasi.
4. Upload semua folder ke hosting. Jangan buka via file://.

## Soal "rahasia"
Kode di browser tidak bisa benar-benar disembunyikan. Yang dilakukan: menu/halaman admin disembunyikan, js/admin.js tidak dimuat kecuali akunmu ada di admins/, fungsi admin lama di core ditolak untuk non-admin, dan tindakan admin di database dikunci rules ke admins/<uid>. Untuk ekonomi yang benar-benar anti-curang dan menjalankan bot harian otomatis, gunakan Cloud Functions/Cloud Scheduler; modul ini tetap merupakan simulasi browser dengan validasi Firebase Rules dan keputusan admin untuk kasus korupsi.
