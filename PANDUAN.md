# Dunia Bisnis — panduan pasang

## Isi zip
- index.html (semua logika di dalamnya) dan css/style.css: aplikasi
- database.rules.json: aturan keamanan Realtime Database
- legacy/dompetku-lama.html: game Dompetku lama (belum digabung)

## Firebase Console (project mnmnb-e01e6)
1. Authentication > Sign-in method > aktifkan **Email/Password** dan **Google**. Di Settings > Authorized domains tambahkan `rhf101.github.io`.
2. Realtime Database > tab **Rules** > tempel isi database.rules.json > **Publish**.
3. Jalankan aplikasi lewat server lokal, bukan klik file langsung: di Termux `cd dunia && python3 -m http.server 8080`, buka `http://localhost:8080`.
4. Daftar akun kamu sendiri di aplikasi dulu.
5. Jadikan akun itu admin: Realtime Database > Data > buat `admins/<UID akun>` = `true`. UID ada di Authentication > Users. Tab Admin akan muncul setelah keluar dan masuk lagi.

## Cara main
- Daftar: saldo awal Rp25.000.000, tidak ada isi saldo bebas.
- Cari akun lewat ID 6 digit atau nama persis, tambah teman, transfer.
- Chat global: ketuk nama pengirim untuk melihat nama + ID dan tambah teman.
- Perusahaan: pendiri otomatis 100%. Undang orang lewat ID dengan jabatan dan persen saham; setelah dia terima, tekan **Sahkan** agar saham pindah. Akta menampilkan semua pemilik dan persennya.
- Saham dijual di Pasar saham dengan harga total dan persen yang kamu tentukan. Uang pembeli ditahan sampai penjual menerima, jika ditolak uang dikembalikan.
- Transfer ke orang atau ke kas perusahaan lewat menu Teman/Perusahaan.
- Admin: bekukan akun atau aset dengan alasan, atur saldo, lihat semua transaksi, buka sidang dan putuskan, terbitkan berita yang memengaruhi valuasi perusahaan pilihan.

## Login
- Email + sandi, nama login + sandi, atau tombol Google. Apa pun cara masuknya, akun baru wajib membuat username unik dulu.
- Pasar aset: pasang aset di pasar, pembeli kirim tawaran dengan uang ditahan, penjual menerima atau menolak.
- Lelang: tawaran tertinggi menahan uang, penawar sebelumnya otomatis dikembalikan. Penjual menekan Selesaikan setelah waktu habis agar aset pindah ke pemenang.
- Gaji: pemilik minimal 50% membayar anggota perusahaan dari kas lewat tombol Gaji. Undangan dengan saham 0% menjadikan orang itu pekerja.

## Batasan jujur
- Belum ada Cloud Functions. Saldo disimpan di database dan diubah dari aplikasi; aturan mencegah orang mengubah data orang lain, tapi pemain yang paham teknis masih bisa mengubah saldonya sendiri. Untuk game bersama teman ini cukup; untuk keamanan penuh perlu Cloud Functions (paket Blaze).
- Belum ada: lelang saham, penggajian bertingkat (direktur membagi ke bawahan), kontrak otomatis, laporan pengadilan dari pemain, surat cek, QRIS, dan fitur lain dari game lama. Semuanya masih di legacy/dompetku-lama.html.
- Belum diuji di Firebase asli; aturan dan alur perlu kamu coba dengan dua akun.
