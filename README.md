# Dompetku Online
Struktur: index.html, css/ (app, social, auth, ui), js/ (core = logika lama, ui = tata letak, social, admin = dimuat hanya untuk admin, firebase-config), database.rules.json.

## Pasang
1. Firebase Console > Authentication > aktifkan Email/Password dan Google; tambahkan domain hosting di Authorized domains.
2. Realtime Database > Rules > tempel database.rules.json > Publish.
3. Daftar akunmu di aplikasi. Lalu di Realtime Database > Data, tambah node: admins > <UID akunmu> = true (UID: Authentication > Users). Hanya cara ini yang bisa menjadikan akun admin; rules melarang menulis ke admins dari aplikasi.
4. Upload semua folder ke hosting. Jangan buka via file://.

## Soal "rahasia"
Kode di browser tidak bisa benar-benar disembunyikan. Yang dilakukan: menu/halaman admin disembunyikan, js/admin.js tidak dimuat kecuali akunmu ada di admins/, fungsi admin lama di core ditolak untuk non-admin, dan SEMUA tindakan admin di database dikunci rules ke admins/<uid>. Anti-curang penuh (saldo/saham) butuh Cloud Functions (paket Blaze).
