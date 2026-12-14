# Dompetku dengan Firebase gratis

## Target versi gratis

Versi ini memakai Firebase Authentication dan Realtime Database. Data aplikasi tidak disimpan di `localStorage` atau `sessionStorage`. State akun disimpan per modul di `userState/{uid}/{modul}`, sehingga perubahan portofolio, stok, transaksi, bisnis, dan profil tidak lagi menimpa satu JSON besar secara langsung.

Fitur yang tetap berjalan tanpa Cloud Functions:

- Login email/password dan Google.
- Sinkronisasi antar-HP/browser.
- PT, modal, gedung, cabang, stok, saham, coin, dan sidang.
- Ruang sidang privat, peserta, chat, bukti, histori, dan surat.
- Transfer coin melalui request yang harus divalidasi dan disetujui admin.
- Rules yang membatasi pembacaan data privat.

## Alur transfer coin yang baru

Transfer coin tidak lagi langsung mengurangi portofolio pengirim dan tidak lagi dapat dibuat langsung di `coinTransfers`. Pengguna hanya membuat `coinTransferRequests/{requestId}` dengan status `pending`. Admin memeriksa identitas, aset, dan jumlah kepemilikan pengirim secara manual dari data Firebase, lalu memilih **Setujui** atau **Tolak**.

Jika disetujui, Rules hanya mengizinkan admin membuat dua instruksi approval dengan `requestId` yang sama: satu untuk debit pengirim dan satu untuk kredit penerima. Setiap perangkat menyimpan receipt berdasarkan `requestId`, sehingga approval yang sama tidak diproses dua kali pada perangkat tersebut. Jika pemeriksaan admin menemukan kepemilikan tidak cukup, request harus ditolak.

Ini adalah penguatan gratis yang signifikan, tetapi tetap bukan ledger server-side anti-cheat mutlak: portofolio simulator masih berada pada state akun dan perangkat memproses instruksi approval. Ledger server-side yang menghitung saldo tanpa mempercayai client membutuhkan backend tepercaya atau Cloud Functions.

## Cara memasang

1. Aktifkan Authentication dengan Email/Password dan Google.
2. Aktifkan Realtime Database.
3. Tempel isi `database.rules.json` ke Realtime Database > Rules, kemudian Publish.
4. Pastikan domain hosting ada di Authentication > Settings > Authorized domains.
5. Buat akun pertama, lalu masukkan UID akun tersebut ke node `owner` di root database.
6. Upload seluruh folder proyek melalui HTTP/hosting, bukan `file://`.

## Cara update dari versi lama

Aplikasi membaca `userData/{uid}` lama sekali jika `userState/{uid}` belum ada, lalu memindahkannya ke state per-modul. Jangan menghapus `userData` sampai semua akun berhasil login dan data sudah terlihat normal.

## Batasan jujur paket gratis

Firebase Rules dapat membatasi siapa yang boleh membaca dan menulis, tetapi Rules tidak dapat menjadi pengganti kode server untuk menghitung transaksi kompleks. Karena itu aplikasi ini adalah simulator ekonomi online, bukan bank, broker, bursa, atau wallet kripto nyata.

Tanpa kode server, jangan menganggap saldo, saham, coin, atau histori sebagai anti-cheat mutlak. Pengguna masih dapat mencoba memanggil endpoint yang diizinkan oleh aplikasi. Untuk penggunaan permainan, kurangi risiko dengan rules ketat, transaksi Realtime Database, audit log, batas nominal, dan pemeriksaan admin.

Cloud Functions, hosting server, dan penyimpanan file besar dapat memiliki persyaratan billing atau kuota berbeda. Jangan mengaktifkan layanan berbayar sebelum melihat halaman Billing proyek. Untuk tetap gratis, gunakan teks/JSON berukuran kecil sebagai bukti sidang dan jangan menyimpan file besar.

## Batas gratis yang perlu dipantau

Pantau Authentication users, Realtime Database storage/download, jumlah koneksi realtime, dan ukuran bukti sidang. Hapus chat/bukti lama sesuai kebijakan aplikasi agar database tidak tumbuh tanpa batas.

## Rencana penguatan gratis bertahap

1. Gunakan `userState` per-modul seperti versi ini.
2. Simpan histori sebagai child node, bukan satu array tak terbatas.
3. Gunakan transaction Firebase untuk stok dan saldo yang memang sudah didukung aplikasi.
4. Tambahkan ID transaksi unik dan audit log untuk operasi penting.
5. Uji rules dengan minimal dua akun biasa, satu korban, satu tersangka, dan satu admin.
6. Pisahkan data publik, data akun, data perusahaan, dan data sidang.
7. Aktifkan layanan server-side hanya jika jumlah pemain dan kebutuhan anti-cheat sudah membenarkan biaya.
