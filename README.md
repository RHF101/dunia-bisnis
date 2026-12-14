# Dompetku Online
Struktur: index.html, css/ (app, social, auth, ui, economy), js/ (core = logika lama, ui = tata letak, social, features, economy, admin = dimuat hanya untuk admin, firebase-config), database.rules.json.

## Fitur ekonomi perusahaan
Menu **Ekonomi** menambahkan valuasi indikatif saham perusahaan berdasarkan kas, jumlah saham, dan maksimal 20 catatan perkembangan bisnis. Pemilik dapat menawarkan atau melelang saham melalui menu Sosial & PT yang sudah ada. Update bisnis dikenai biaya bertahap dan dicatat ke dokumen perusahaan.

Toko bot menggunakan restok admin 100 bot. Bot baru mulai dengan risiko korupsi 0%, lalu naik 5% tiap 7 hari kerja sampai maksimum 50%. Setiap kejadian dicatat sebagai laporan; admin harus mengesahkan atau menolak laporan dari panel Ekonomi sebelum dana dipindahkan. Kepercayaan pengguna dimulai 50%, rating antar pengguna dibatasi ±2% dan satu pasangan pengguna hanya dapat memberi rating sekali.

## Pasang
1. Firebase Console > Authentication > aktifkan Email/Password dan Google; tambahkan domain hosting di Authorized domains.
2. Realtime Database > Rules > tempel database.rules.json > Publish.
3. Daftar akunmu di aplikasi. Salin UID-mu (Authentication > Users). Di Realtime Database > Data, buat node `owner` di root dengan nilai string = UID itu. Hanya akun ini yang mendapat admin panel; rules melarang aplikasi menulis `owner`. Node lama `admins` tidak dipakai lagi dan boleh dihapus.
   Opsional: node `support` (string UID) menampilkan tombol "Chat pribadi" di form request saldo. UID tersebut jadi terlihat oleh pengguna login.
4. Upload semua folder ke hosting. Jangan buka via file://.

## Soal "rahasia"
Kode di browser tidak bisa benar-benar disembunyikan. Yang dilakukan: menu/halaman admin disembunyikan, js/admin.js tidak dimuat kecuali akunmu sama dengan node owner, fungsi admin lama di core ditolak untuk non-admin, dan tindakan admin di database dikunci rules ke node owner. Untuk ekonomi yang benar-benar anti-curang dan menjalankan bot harian otomatis, gunakan Cloud Functions/Cloud Scheduler; modul ini tetap merupakan simulasi browser dengan validasi Firebase Rules dan keputusan admin untuk kasus korupsi.

## Batas keamanan yang masih ada
Tanpa Cloud Functions, rules tidak bisa memverifikasi pembayaran: pengguna bisa mengubah saldo wallet sendiri, mengirim inbox tanpa terdebit, dan mengubah owners/kas perusahaan lewat console browser.

## Model online versi ini
- Tidak ada `localStorage`/`sessionStorage` untuk data aplikasi; state dimuat dan disimpan ke Firebase Realtime Database.
- Akun dapat dipakai di banyak HP/browser secara bersamaan.
- PT di menu Sosial & Perusahaan membutuhkan gedung sendiri, membayar biaya pendaftaran, dapat mengatur modal, dan menerima 100% saham awal.
- Transfer uang, saham perusahaan, dan coin perusahaan menggunakan Firebase; stok bahan/mobil tercatat pada cabang terpisah di data akun.
- Ini tetap simulator virtual, bukan layanan bank, bursa, atau aset kripto nyata.

## Pembaruan versi free-first

Versi ini menggunakan node `userState/{uid}/{modul}` selain kompatibilitas baca dari `userData/{uid}` lama. Pemisahan modul mengurangi risiko perubahan dari dua perangkat menimpa seluruh state akun. Tidak ada `localStorage` atau `sessionStorage` untuk data aplikasi.

Baca [FIREBASE-GRATIS.md](FIREBASE-GRATIS.md) sebelum deploy. Bukti sidang tetap menggunakan teks/JSON/link kecil agar dapat berjalan pada Firebase Spark. Cloud Storage Firebase bukan bagian wajib versi gratis karena dokumentasi resmi Firebase menyatakan Storage memerlukan paket Blaze.

Transfer coin dibuat sebagai `coinTransferRequests/{requestId}` berstatus `pending`. Admin memeriksa portfolio pengirim dari Firebase sebelum menyetujui. Jalur lama `coinTransfers` tidak dapat ditulis pengguna biasa. Approval memakai `requestId` dan receipt agar instruksi yang sama tidak diproses dua kali oleh perangkat.
