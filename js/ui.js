/* Tata letak halaman Bisnis (8 tile -> layar penuh ala aplikasi) dan hub QRIS */
(()=>{
const $=id=>document.getElementById(id);
const MODS=[
['start','Mulai bisnis','Buka usaha dan cabang','<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5h6v5"/>'],
['company','Perusahaan','Daftarkan grup usaha','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2m4 0h2M8 11h2m4 0h2M10 21v-5h4v5"/>'],
['food','Toko bahan','Beli stok untuk cabang','<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 9H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>'],
['dealer','Stok cabang','Pantau persediaan','<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>'],
['property','Properti','Beli dan sewa aset','<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>'],
['finance','Cek dan kartu','Surat cek dan kartu','<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'],
['history','Histori bisnis','Catatan pemasukan','<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>'],
['siklus','Siklus','Otomatis dan manual','<path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/>']];
const T=Object.fromEntries(MODS.map(m=>[m[0],m[1]]));T.siklus='Siklus bisnis';
let cur=null,pushed=false;
const page=()=>$('page-business');
function build(){const p=page();if(!p||$('biz-tiles'))return;
 const auto=p.querySelector('.business-auto-bar');if(auto){auto.classList.add('biz-module');auto.dataset.bizModule='siklus'}
 const t=document.createElement('div');t.id='biz-tiles';t.className='biz-tiles';
 t.innerHTML=MODS.map(([k,a,b,d])=>`<button class="biz-tile" data-k="${k}"><span class="biz-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span><b>${a}</b><span>${b}</span></button>`).join('');
 t.addEventListener('click',e=>{const b=e.target.closest('.biz-tile');if(b)open(b.dataset.k,b)});
 p.querySelector('.page-heading')?.after(t);const w=p.querySelector('.business-warning');if(w)p.appendChild(w);
 const bar=document.createElement('div');bar.id='bm-bar';bar.innerHTML='<button id="bm-back">← Kembali</button><b id="bm-title"></b>';document.body.appendChild(bar);$('bm-back').onclick=back}
function open(key,tile){const el=document.querySelector(`#page-business [data-biz-module="${key}"]`);if(!el)return;closeEl();
 const r=(tile||el).getBoundingClientRect();el.style.transformOrigin=`${r.left+r.width/2}px ${r.top+r.height/2}px`;
 el.classList.add('bm-open');cur=el;$('bm-title').textContent=T[key]||'';$('bm-bar').classList.add('show');document.body.classList.add('bm-lock');
 if(!pushed){history.pushState({bm:1},'');pushed=true}}
function closeEl(){if(cur){cur.classList.remove('bm-open');cur.style.transformOrigin='';cur=null}$('bm-bar')?.classList.remove('show');document.body.classList.remove('bm-lock')}
function back(){if(pushed){pushed=false;history.back()}else closeEl()}
window.addEventListener('popstate',()=>{pushed=false;closeEl()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)back()});
window.showBusinessModule=(k)=>{(k==='home'||k==='all'||!k)?back():open(k)};
const nav0=window.navigate;window.navigate=function(p){if(cur&&p!=='business')back();const r=nav0.apply(this,arguments);
 if(p==='qris-list'){$('crumb').textContent='Riwayat QR';try{renderQRHistory()}catch(e){}}return r};
build();
})();

/* Navigasi utama, menu "Lainnya" di ponsel, tombol admin milik owner, dan layar penuh */
(()=>{
const nav=document.querySelector('.nav');if(!nav)return;
const ADMIN='<button data-page="admin"><svg viewBox="0 0 24 24"><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/></svg>Admin panel</button>';
const more=document.createElement('button');more.id='nav-more';more.type='button';
more.innerHTML='<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>Lainnya';
nav.appendChild(more);
const shade=document.createElement('div');shade.id='nav-shade';document.body.appendChild(shade);
const sheet=on=>document.body.classList.toggle('nav-open',on);
shade.onclick=()=>sheet(false);
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b===more)return sheet(!document.body.classList.contains('nav-open'));
 if(b.dataset.page){sheet(false);window.navigate(b.dataset.page);window.scrollTo(0,0)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')sheet(false)});
window.DKLayout={adminNav(on){const b=nav.querySelector('[data-page=admin]');
 if(on&&!b)nav.insertAdjacentHTML('beforeend',ADMIN);
 if(!on){b?.remove();if(document.getElementById('page-admin')?.classList.contains('active'))window.navigate('dashboard')}}};
document.addEventListener('fullscreenchange',()=>document.querySelector('.app')?.classList.toggle('is-fullscreen',!!document.fullscreenElement));
})();

/* Gambar QR demo (pola dari referensi, bukan QR yang bisa dipindai) */
function drawDemoQR(canvasId,seed){
 const c=document.getElementById(canvasId);if(!c)return;const x=c.getContext('2d'),N=c.width;
 let h=2166136261;for(const ch of String(seed??''))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
 const bit=()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h&1};
 x.fillStyle='#fff';x.fillRect(0,0,N,N);x.fillStyle='#17211e';
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(bit())x.fillRect(i,j,1,1);
 for(const [px,py] of [[0,0],[N-7,0],[0,N-7]]){
  x.fillStyle='#fff';x.fillRect(px-1,py-1,9,9);x.fillStyle='#17211e';x.fillRect(px,py,7,7);
  x.fillStyle='#fff';x.fillRect(px+1,py+1,5,5);x.fillStyle='#17211e';x.fillRect(px+2,py+2,3,3)}
}
