# Stok cabang Firebase

Versi ini mulai memindahkan stok gudang dan stok cabang keluar dari JSON `userState`.

## Jalur data

```text
userInventory/{uid}/warehouse/food/{itemId}
userInventory/{uid}/warehouse/cars/{itemId}
companies/{companyId}/branches/{branchId}/inventory/{itemId}
```

Pembelian bahan/mobil menggunakan Firebase Realtime Database `transaction()` untuk mengurangi stok gudang dan menambah stok cabang. Pemakaian pada siklus bisnis juga menggunakan transaction agar stok tidak minus ketika dua HP bekerja bersamaan.

Jika penambahan cabang gagal, stok gudang dikembalikan. Jika saldo wallet gagal didebit, proses dibatalkan sebelum stok dipindahkan. Semua nilai inventory Rules batasi agar tidak negatif.

## Migrasi

Saat item pertama kali dipindahkan, nilai lama dari `state.foodWarehouse` atau `state.vehicleWarehouse` hanya dipakai untuk mengisi node Firebase jika node tersebut belum ada. Setelah node Firebase ada, nilainya menjadi sumber online dan listener menyegarkan tampilan semua HP.

Cabang lama memakai `companyId` bila tersedia. Jika belum ada, digunakan namespace legacy sementara sampai migrasi model perusahaan selesai. Jangan menghapus state lama sebelum semua cabang berhasil diuji.

## Batas tahap ini

Pembelian dan pemakaian stok sudah diarahkan ke transaksi Firebase. Admin stock editor dan seluruh alur bisnis lama masih perlu dipindahkan penuh ke canonical company model agar tidak ada jalur lama yang dapat menulis JSON stok secara langsung. Karena itu backup dan pengujian dua HP tetap wajib sebelum data legacy dihapus.
