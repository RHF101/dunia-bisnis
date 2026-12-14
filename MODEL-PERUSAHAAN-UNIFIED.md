# Model perusahaan tunggal Dompetku

## Prinsip utama

`companies/{companyId}` Firebase menjadi sumber utama. Menu Sosial, Bisnis, Investasi, saham, stok, dan sidang tidak boleh mempunyai salinan perusahaan sendiri.

PT bukan sistem ekonomi terpisah. PT adalah perusahaan dengan `type: "pt"`. Bisnis lama menjadi perusahaan dengan `type: "business"`, atau menjadi cabang di bawah PT dengan `parentCompanyId`. Perbedaannya hanya aturan pendirian dan tipe usaha, bukan cara menghitung uang.

## Struktur canonical

```text
companies/{companyId}
  type: pt | business
  name
  symbol
  founderUid
  headquartersId
  status: active | paused | frozen
  registrationFee
  capital
  cash
  totalShares
  createdAt
  metrics/
    revenue
    operatingCost
    netIncome
    demand
    inventoryValue
    reputation
    lastCycleAt
  branches/{branchId}
    name
    type
    status
    buildingId
    cash
    revenueRule
    operatingCostRule
    inventory/{itemId}
      quantity
      reserved
      minimum
  shareholders/{uid}
    shares
    reserved
    updatedAt
  shareLedger/{ledgerId}
    transferId
    from
    to
    shares
    createdAt
    status
  ledger/{ledgerId}
    type: capital | revenue | expense | inventory | dividend
    branchId
    amount
    createdAt
    status
```

`shareholders/{uid}/shares` adalah sumber utama. Persentase tidak disimpan sebagai sumber kebenaran dan dihitung dengan:

```text
persentase = saham pemilik / totalShares × 100
```

Node lama `owners` dan `state.companies` hanya dipakai satu kali saat migrasi. Setelah migrasi berhasil, menu tidak boleh membaca node lama sebagai sumber utama.

## Cara PT dan bisnis menghasilkan uang

PT dan bisnis biasa memakai siklus yang sama:

```text
pendapatan cabang
- biaya bahan/stok
- biaya operasional
- biaya sewa/gaji
- pajak simulasi
= laba bersih
```

Pada setiap siklus:

1. Sistem memeriksa cabang aktif dan stok minimum.
2. Jika stok cukup, cabang menghasilkan penjualan sesuai kapasitas, permintaan, harga, dan reputasi.
3. Stok dikurangi dari `inventory/{itemId}` dengan transaksi Firebase.
4. Pendapatan masuk ke `companies/{companyId}/cash` melalui ledger.
5. Biaya dicatat sebagai ledger pengeluaran.
6. Laba bersih menambah kas perusahaan.
7. `metrics` diperbarui.
8. Harga saham dan berita kinerja diperbarui dari hasil siklus.

Jika stok tidak cukup, cabang tetap tercatat tetapi pendapatan turun atau menjadi nol sesuai aturan cabang. Dengan begitu stok tiap cabang tetap terpisah dan pendapatan tidak tercampur.

## Cara saham muncul

Setiap perusahaan otomatis mempunyai saham simulasi saat dibuat. Contoh:

```text
PT Nusantara
Total saham: 100.000 lembar
Pendiri: 100.000 lembar
Persentase pendiri: 100%
```

Jika pendiri mengirim 25.000 lembar dan penerima menerima:

```text
Pendiri: 75.000 lembar = 75%
Penerima: 25.000 lembar = 25%
```

Menu Sosial menampilkan pemegang saham. Menu Investasi menampilkan jumlah lembar, persentase, harga per lembar, nilai kepemilikan, dan perubahan harga. Menu Sidang mengambil histori kepemilikan dan ledger dari perusahaan yang sama.

## Mengapa harga saham naik atau turun

Harga indikatif dihitung dari nilai perusahaan dan jumlah saham:

```text
harga dasar = valuasi perusahaan / total saham
```

Valuasi memakai metrik yang terlihat oleh pengguna, misalnya:

```text
valuasi =
  kas bersih
  + nilai persediaan
  + nilai aset produktif
  + estimasi laba beberapa siklus
  + bonus reputasi dan pertumbuhan
```

Harga dapat naik karena:

- laba bersih positif;
- pendapatan cabang meningkat;
- stok tersedia dan penjualan lancar;
- reputasi perusahaan meningkat;
- aset atau cabang produktif bertambah;
- berita positif;
- permintaan beli lebih besar daripada penawaran jual.

Harga dapat turun karena:

- biaya melebihi pendapatan;
- stok kosong atau cabang berhenti;
- kas perusahaan menurun;
- utang atau kerugian simulasi bertambah;
- reputasi turun;
- berita negatif atau kasus sidang;
- penawaran jual lebih besar daripada permintaan beli.

Perubahan harga akan menampilkan alasan singkat, contohnya `Naik 4,2% · laba cabang meningkat`, `Turun 3,1% · stok kosong`, atau `Stabil · kinerja belum berubah`. Harga ini tetap simulasi internal, bukan harga bursa nyata.

## Urutan migrasi aman

1. Bekukan pembuatan perusahaan baru sebentar saat migrasi.
2. Salin PT Firebase ke bentuk canonical dan buat `shareholders` dari `owners`.
3. Ubah setiap bisnis lama menjadi perusahaan/cabang canonical dengan `legacyId`.
4. Gabungkan gedung kantor pusat berdasarkan ID aset, tanpa menggandakan aset.
5. Gabungkan modal dan kas dengan audit konflik; jangan menjumlahkan nilai yang sama dua kali.
6. Pindahkan stok per cabang ke `inventory` canonical.
7. Buat ledger migrasi untuk setiap saldo, saham, gedung, stok, dan kas.
8. Uji dua akun dan dua perangkat.
9. Setelah cocok, ubah seluruh menu agar membaca canonical model.
10. Pertahankan node lama dalam mode baca sementara sebagai rollback, lalu hapus hanya setelah backup.

Migrasi harus dilakukan bertahap. Menghapus `state.companies` sekaligus berisiko membuat bisnis, modal, gedung, atau stok lama hilang.
