/* Toko, stok, berita (diatur owner, sama untuk semua), bayar QR antar akun, dan daftar perusahaan pemain */
(()=>{
const F=()=>window.DKFirebase,admin=()=>!!window.D?.isAdmin,esc=s=>escapeHTML(String(s??''));
let uid='',offs=[],cat=null,stock={},news=null,biz={},sent={},paying=false;
const bare=p=>{const{stock:_,...x}=p;return JSON.stringify(x)},put=(path,v)=>F().R(path).set(v).catch(e=>toast('Gagal menyimpan: '+(e.code||e.message)));
function applyShop(){if(!cat)return;state.products=Object.entries(cat).map(([id,j])=>({...JSON.parse(j),stock:Number(stock[id]||0)}));renderAll()}
/* owner: kirim hanya yang berubah dibanding data server */
function publish(){if(!admin()||!uid||cat===null)return;const ids=new Set();
 for(const p of state.products){const id=String(p.id);ids.add(id);
  if(cat[id]!==bare(p)){cat[id]=bare(p);put('shop/catalog/'+id,cat[id])}
  if(stock[id]!==p.stock){stock[id]=p.stock;put('shop/stock/'+id,p.stock)}}
 for(const id of Object.keys(cat))if(!ids.has(id)){delete cat[id];put('shop/catalog/'+id,null);put('shop/stock/'+id,null)}
 const n=JSON.stringify(state.news||[]);if(news!==null&&n!==news){news=n;put('shop/news',n)}}
const base=window.persist;
window.persist=function(){const r=base.apply(this,arguments);publish();
 const mine=JSON.stringify((state.companies||[]).map(c=>({name:c.name,symbol:c.symbol})));
 if(uid&&mine!==sent.biz){sent.biz=mine;put('bizPublic/'+uid,mine)}
 for(const q of state.qrisHistory||[])if(uid&&q.status==='Menunggu'&&!sent[q.ref]){sent[q.ref]=1;const ref=F().R('qr/'+q.ref);
  ref.once('value').then(s=>{if(!s.exists())return ref.set({owner:uid,amount:q.amount,note:String(q.note).slice(0,100),status:'open'})}).catch(()=>{delete sent[q.ref]});
  ref.on('value',s=>{if(s.val()?.status==='paid'&&q.status==='Menunggu'){const x=state.qrisHistory.find(y=>y.ref===q.ref);if(x&&x.status==='Menunggu'){x.status='Lunas';x.paidAt=new Date().toISOString();window.persist();renderQRDetail()}}})}
 return r};
/* stok dipotong di server dulu, semua barang sekaligus; rules menolak kalau stok sudah berubah */
const pay=window.checkout;
window.checkout=async function(){if(paying)return;if(!state.cart.length||cartTotal()>state.balance)return pay();paying=true;
 try{const up={};for(const c of state.cart){const have=Number(stock[c.id]||0);if(!cat?.[c.id]||have<c.qty)return toast('Stok toko tidak mencukupi.');up[c.id]=have-c.qty}
  await F().R('shop/stock').update(up);Object.assign(stock,up);for(const c of state.cart){const p=state.products.find(x=>x.id===c.id);if(p)p.stock=up[c.id]+c.qty}pay()
 }catch(e){toast('Stok baru saja berubah. Coba bayar lagi.')}finally{paying=false}};
const news0=window.publishNews;
window.publishNews=function(){const a=document.getElementById('admin-news-asset')?.value;news0.apply(this,arguments);
 const p=Number(state.marketPrices[a]);if(admin()&&a&&p>0)put('market/live/prices/'+a.replace(/\./g,'~'),p)};
window.simulateQRPay=()=>toast('Kirim kode Ref ke pembayar. Dia membayar lewat menu QRIS > Bayar kode.');
async function payCode(){const code=(prompt('Masukkan kode Ref QR (contoh D123456789)')||'').trim().toUpperCase();if(!code)return;
 if(!/^D\d{9}$/.test(code))return toast('Kode tidak valid.');
 const q=(await F().R('qr/'+code).once('value')).val();
 if(!q||q.status!=='open')return toast('QR tidak ditemukan atau sudah dibayar.');if(q.owner===uid)return toast('Tidak bisa membayar QR sendiri.');
 const bal=(await F().R('wallets/'+uid+'/balance').once('value')).val();if(!(bal>=q.amount))return toast('Saldo tidak cukup.');
 if(!confirm(`Bayar Rp ${q.amount.toLocaleString('id-ID')} ke ${window.D?.users?.[q.owner]?.name||'pengguna'}?`))return;
 const name=F().profile?.name||'Pengguna';
 try{await F().db.ref().update({[`qr/${code}/status`]:'paid',[`wallets/${uid}/balance`]:bal-q.amount,[`inbox/${q.owner}/${code}`]:{from:uid,fromName:name,amount:q.amount,note:'QR '+code,ts:F().TS}});
  txAdd('Bayar QR '+code,q.amount,'out','QRIS');window.persist();toast('Pembayaran terkirim.')}catch(e){toast('Pembayaran ditolak server, coba lagi.')}}
function drawBiz(){const host=document.querySelector('[data-biz-module=company]');if(!host)return;let el=document.getElementById('biz-public');
 if(!el){host.insertAdjacentHTML('beforeend','<div id="biz-public"></div>');el=document.getElementById('biz-public')}
 el.innerHTML='<h2>Perusahaan pemain lain</h2>'+(Object.entries(biz).filter(([u])=>u!==uid).flatMap(([u,j])=>JSON.parse(j).map(c=>`<div class="doc-row"><div><b>${esc(c.name)}</b><small>${esc(c.symbol)} · ${esc(window.D?.users?.[u]?.name||'pemain')}</small></div></div>`)).join('')||'<p class="subtle">Belum ada.</p>')}
function wire(){const on=(path,fn)=>{const r=F().R(path),cb=s=>fn(s.val());r.on('value',cb,e=>console.warn(path,e.code));offs.push(()=>r.off('value',cb))};
 on('shop',v=>{v=v||{};if(!v.catalog&&admin()){cat={};stock={};news='';return publish()}
  cat=v.catalog||{};stock=v.stock||{};news=v.news??'';if(v.news)state.news=JSON.parse(v.news);applyShop();renderNews()});
 on('bizPublic',v=>{biz=v||{};drawBiz()})}
document.querySelector('#page-qris .hub-grid')?.insertAdjacentHTML('beforeend','<button class="hub-tile" type="button" id="qr-pay"><b>Bayar kode</b><span>Bayar QR milik pemain lain dengan kode Ref.</span></button>');
document.getElementById('qr-pay')?.addEventListener('click',()=>uid&&payCode());
setInterval(()=>{const u=F()?.me?.uid||'';if(u===uid)return;offs.forEach(f=>f());offs=[];cat=null;news=null;sent={};uid=u;if(u)setTimeout(()=>uid===u&&wire(),1500)},1000);
})();
