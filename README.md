# Dompetku Online (update dari wallet-simulator lama)
Struktur: index.html, css/app.css (CSS lama), css/social.css, js/core.js (SELURUH logika lama, tidak diubah), js/social.js (baru), js/firebase-config.js, database.rules.json.

## Pasang (Firebase Console, proyek mnmnb-e01e6)
1. Authentication > Sign-in method > aktifkan Email/Password.
2. Realtime Database > Rules > tempel isi database.rules.json > Publish.
3. Daftar akunmu di aplikasi. Lalu di Realtime Database tambah manual: admins/<UID akunmu> = true (UID ada di Authentication > Users). Tidak ada admin dari JavaScript/nama.
4. Hosting: upload SEMUA folder ke hosting statis (Vercel/Firebase Hosting). Jangan buka lewat file://.

## Batas yang harus diketahui
Tanpa Cloud Functions (butuh paket Blaze), saldo/saham dijaga oleh transaksi klien + rules dasar. Pemain yang mengedit JavaScript-nya masih bisa curang. Untuk anti-curang sungguhan, pindahkan debit/transfer/saham/lelang ke Cloud Functions.
