/* Tutup jalan curang yang bisa dilakukan lewat tombol aplikasi. Console browser tetap butuh server untuk dicegah. */
(()=>{
const deny=m=>()=>toast(m);
window.resetDemo=deny('Reset akun dinonaktifkan agar peringkat adil.');
const restore=window.importBackup;
window.importBackup=function(i){if(window.D?.isAdmin)return restore.apply(this,arguments);i.value='';toast('Pulihkan backup hanya untuk pemilik. Data kamu sudah tersimpan di akun.')};
const cycle=window.advanceBusinessMonth;
window.advanceBusinessMonth=function(silent){if(silent!==true)return toast('Siklus berjalan otomatis, tidak bisa dipercepat.');return cycle.apply(this,arguments)};
})();
