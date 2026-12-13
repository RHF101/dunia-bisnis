/* Dompetku online: akun, teman, chat global, perusahaan bareng, saham, TF, admin. Butuh js/firebase-config.js */
(()=>{
const $=id=>document.getElementById(id),rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!window.firebase||!window.FIREBASE_CONFIG){console.error('Firebase SDK/config tidak termuat');return}
firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.database(),R=p=>db.ref(p),TS=firebase.database.ServerValue.TIMESTAMP;
const INITIAL=25000000,D={users:{},status:{},companies:{},listings:{},auctions:{},friends:{},reqs:{},invites:{},notifs:{},chat:[],news:{},cases:{},txlog:{}};
let me=null,prof=null,mode='login',tab='friends',last=null,applying=false,offs=[];
const op=window.persist,name=u=>D.users[u]?.name||u?.slice(0,6),r2=x=>Math.round(x*100)/100,now=()=>Date.now();
const isAdmin=()=>D.isAdmin===true,frozen=()=>D.status[me?.uid]?.frozen;
const toastE=e=>toast(e?.message||String(e));
async function notify(u,t,b){try{await R('notifications/'+u).push({title:t,body:b,read:false,ts:TS})}catch(e){}}
async function log(kind,o){try{await R('txlog').push({kind,uid:me.uid,...o,ts:TS})}catch(e){}}
async function audit(a,o){try{await R('auditLogs').push({admin:me.uid,action:a,...o,ts:TS})}catch(e){}}
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const modal=h=>{close();const o=document.createElement('div');o.className='sg-ov';o.id='sg-ov';o.innerHTML='<div class="sg-modal">'+h+'<div class="sg-row"><button class="sg-btn ghost" onclick="SG.close()">Tutup</button></div></div>';document.body.appendChild(o)};
function close(){$('sg-ov')?.remove()}

/* ---------- Auth ---------- */
const emailOf=n=>n.toLowerCase()+'@dompetku.app',okName=n=>/^[A-Za-z0-9_]{3,20}$/.test(n);
function setMode(m){mode=m;$('au-t-login').classList.toggle('on',m==='login');$('au-t-reg').classList.toggle('on',m==='reg');$('au-title').textContent=m==='login'?'Masuk ke akun':'Buat akun baru';$('au-go').textContent=m==='login'?'Masuk':'Daftar';$('au-msg').textContent=''}
const showPw=()=>{const i=$('au-pass');i.type=i.type==='password'?'text':'password'};
const show=(id,on)=>$(id)?.classList.toggle('hidden',!on);
async function submit(){const n=$('au-name').value.trim(),p=$('au-pass').value,m=$('au-msg');m.textContent='';
 if(!okName(n))return m.textContent='Nama 3-20 karakter: huruf, angka, _';if(p.length<6)return m.textContent='Sandi minimal 6 karakter';
 try{if(mode==='login')await auth.signInWithEmailAndPassword(emailOf(n),p);else{
  if((await R('usernames/'+n.toLowerCase()).once('value')).exists())return m.textContent='Nama sudah dipakai';
  const c=await auth.createUserWithEmailAndPassword(emailOf(n),p);await c.user.updateProfile({displayName:n})}
 }catch(e){m.textContent=({'auth/invalid-credential':'Nama/sandi salah','auth/email-already-in-use':'Nama sudah dipakai','auth/operation-not-allowed':'Aktifkan Email/Password di Firebase Console'})[e.code]||e.message}}
async function createProfile(uid,n,extra){let pid;
 for(let i=0;i<20;i++){pid=String(100000+Math.floor(Math.random()*900000));const t=await R('userIndex/'+pid).transaction(v=>v===null?uid:undefined);if(t.committed)break;pid=null}
 if(!pid)throw Error('Gagal membuat ID, coba lagi');
 await R('usernames/'+n.toLowerCase()).set(uid);await R('users/'+uid).set({name:n,pid,joined:TS,onboarded:true,...extra});await R('wallets/'+uid).set({balance:INITIAL})}
async function googleLogin(){const m=$('au-msg');m.textContent='';const pr=new firebase.auth.GoogleAuthProvider();
 try{await auth.signInWithPopup(pr)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code))return auth.signInWithRedirect(pr);
  m.textContent=({'auth/unauthorized-domain':'Domain belum diizinkan di Firebase (Authentication > Settings > Authorized domains)','auth/operation-not-allowed':'Aktifkan provider Google di Firebase Console','auth/popup-closed-by-user':'Login dibatalkan'})[e.code]||e.message}}
/* ---------- Onboarding: halaman data pengguna setelah login pertama ---------- */
const OB={step:1,goal:'pengusaha',color:'#126b52',user:null,name:'',full:''};
function openOnboarding(u){OB.user=u;OB.step=1;const pw=u.providerData.some(x=>x.providerId==='password');
 const base=(u.displayName||(u.email||'').split('@')[0]||'').replace(/[^A-Za-z0-9_]/g,'').slice(0,20);
 $('ob-user').value=base;$('ob-user').readOnly=pw&&okName(base);$('ob-full').value=pw?'':(u.displayName||'').slice(0,40);$('ob-msg').textContent='';obDraw();show('ob-gate',true)}
function obDraw(){document.querySelectorAll('#ob-gate .ob-step').forEach(e=>e.classList.toggle('on',Number(e.dataset.s)===OB.step));
 $('ob-dots').innerHTML=[1,2,3].map(i=>`<i class="${i<=OB.step?'on':''}"></i>`).join('');$('ob-back').style.visibility=OB.step>1?'visible':'hidden';$('ob-next').textContent=OB.step<3?'Lanjut':'Mulai sekarang';
 document.querySelectorAll('#ob-gate .ob-opt').forEach(b=>b.classList.toggle('on',b.dataset.g===OB.goal));document.querySelectorAll('#ob-gate .ob-sw button').forEach(b=>b.classList.toggle('on',b.dataset.c===OB.color));
 if(OB.step===3){const G={pengusaha:'Pengusaha',investor:'Investor',karyawan:'Karyawan'};$('ob-sum').innerHTML=`Nama pengguna: <b>${esc(OB.name)}</b><br>Nama lengkap: <b>${esc(OB.full||'-')}</b><br>Tujuan awal: <b>${G[OB.goal]}</b><br>Saldo awal: <b>${rp(INITIAL)}</b> (tidak bisa diisi langsung)`}}
async function obNext(){const m=$('ob-msg');m.textContent='';
 if(OB.step===1){const n=$('ob-user').value.trim();if(!okName(n))return m.textContent='Nama 3-20 karakter: huruf, angka, _';
  if((await R('usernames/'+n.toLowerCase()).once('value')).exists())return m.textContent='Nama pengguna sudah dipakai';OB.name=n;OB.full=$('ob-full').value.trim().slice(0,40)}
 if(OB.step<3){OB.step++;return obDraw()}
 if(!$('ob-agree').checked)return m.textContent='Centang persetujuan dulu';
 $('ob-next').disabled=true;try{await createProfile(OB.user.uid,OB.name,{fullName:OB.full,goal:OB.goal,color:OB.color,agreedAt:now()});const p=(await R('users/'+OB.user.uid).once('value')).val();show('ob-gate',false);start(OB.user,p)}catch(e){m.textContent=e.message}$('ob-next').disabled=false}
const obBack=()=>{if(OB.step>1){OB.step--;obDraw()}};
const obGoal=g=>{OB.goal=g;obDraw()},obColor=c=>{OB.color=c;obDraw()};
window.loginDemo=submit;

window.logoutDemo=()=>{if(confirm('Keluar dari akun?'))auth.signOut()};
window.initAuth=()=>{document.querySelector('.app')?.classList.add('auth-locked')};

function listen(p,fn,q){const r=q?q(R(p)):R(p);r.on('value',s=>{fn(s.val()||{});if(tab)render()},e=>console.warn(p,e.code));offs.push(()=>r.off())}
auth.onAuthStateChanged(async u=>{offs.forEach(f=>f());offs=[];me=u;
 if(!u){show('auth-gate',true);show('ob-gate',false);document.querySelector('.app')?.classList.add('auth-locked');last=null;return}
 const p=(await R('users/'+u.uid).once('value')).val();
 if(!p){show('auth-gate',false);openOnboarding(u);return}
 show('ob-gate',false);start(u,p)});
async function start(u,p){me=u;prof=p;state.profile={...(state.profile||{}),name:p.name,pid:p.pid};
 D.isAdmin=(await R('admins/'+u.uid).once('value')).val()===true;
 const wr=R('wallets/'+u.uid+'/balance');wr.on('value',s=>{const v=Number(s.val()||0);applying=true;state.balance=v;last=v;try{op()}catch(e){}applying=false;try{renderAll()}catch(e){}});offs.push(()=>wr.off());
 listen('users',v=>D.users=v);listen('userStatus',v=>{D.status=v;gate()});listen('companies',v=>D.companies=v);listen('shareListings',v=>D.listings=v);listen('shareAuctions',v=>D.auctions=v);
 listen('friends/'+u.uid,v=>D.friends=v);listen('friendReq/'+u.uid,v=>D.reqs=v);listen('invites/'+u.uid,v=>D.invites=v);listen('notifications/'+u.uid,v=>D.notifs=v);
 listen('chat/global',v=>D.chat=Object.entries(v).map(([k,m])=>({k,...m})).sort((a,b)=>a.ts-b.ts),r=>r.limitToLast(60));
 listen('news',v=>D.news=v);listen('courtCases',v=>D.cases=v);
 if(D.isAdmin)listen('txlog',v=>D.txlog=v,r=>r.limitToLast(150));
 const ib=R('inbox/'+u.uid);ib.on('child_added',async s=>{const m=s.val();if(!m||!Number.isFinite(m.amount)||m.amount<=0)return;
  const t=await R('wallets/'+u.uid+'/balance').transaction(b=>(b||0)+m.amount);if(t.committed){await s.ref.remove();toast(`Dana masuk ${rp(m.amount)} dari ${m.fromName||'pengguna'}`)}});offs.push(()=>ib.off());
 show('auth-gate',false);document.querySelector('.app')?.classList.remove('auth-locked');
 try{renderProfile()}catch(e){};if(p.color&&$('side-avatar'))$('side-avatar').style.background=p.color,$('side-avatar').style.color='#fff';
 toast('Halo, '+p.name+' (ID '+p.pid+')')}
function gate(){$('sg-fz')?.remove();const f=frozen();if(!me||!f)return;const d=document.createElement('div');d.id='sg-fz';d.className='sg-freeze';d.innerHTML=`<div><h2>Akun dibekukan sementara</h2><p>Alasan admin: ${esc(f.reason||'-')}</p><p class="sg-muted">Hubungi admin / tunggu sidang. Transaksi ditutup selama pembekuan.</p><button class="sg-btn" onclick="logoutDemo()">Keluar</button></div>`;document.body.appendChild(d)}
/* saldo: perubahan lokal game dikirim sebagai selisih (aman dari balapan dengan TF masuk) */
window.persist=function(){const r=op.apply(this,arguments);if(me&&last!==null&&!applying){const d=Math.round(state.balance-last);if(d){last=state.balance;R('wallets/'+me.uid+'/balance').transaction(b=>Math.max(0,(b||0)+d))}}return r};
const nav0=window.navigate;window.navigate=function(p){const r=nav0.apply(this,arguments);if(p==='social'){$('crumb').textContent='Sosial & Perusahaan';render()}return r};
document.querySelector('.nav')?.addEventListener('click',e=>{const b=e.target.closest('[data-page=social]');if(b)window.navigate('social')});

/* ---------- Uang ---------- */
async function debit(amt){if(frozen())throw Error('Akun dibekukan');if(!Number.isSafeInteger(amt)||amt<1)throw Error('Nominal harus bilangan bulat > 0');
 const t=await R('wallets/'+me.uid+'/balance').transaction(b=>(b!==null&&b>=amt)?b-amt:undefined);if(!t.committed)throw Error('Saldo tidak cukup')}
const refund=amt=>R('wallets/'+me.uid+'/balance').transaction(b=>(b||0)+amt);
const pay=(u,amt,note)=>R('inbox/'+u).push({from:me.uid,fromName:prof.name,amount:amt,note:note||'',ts:TS});
async function lookup(q){q=(q||'').trim();if(!q)return null;const uid=/^\d{6}$/.test(q)?(await R('userIndex/'+q).once('value')).val():(await R('usernames/'+q.toLowerCase()).once('value')).val();if(!uid)return null;const u=(await R('users/'+uid).once('value')).val();return u?{uid,...u}:null}
async function tfUser(){const f=await lookup($('tf-to').value);if(!f)return toast('Pengguna tidak ditemukan');if(f.uid===me.uid)return toast('Tidak bisa TF ke diri sendiri');const a=Number($('tf-amt').value);
 try{await debit(a);await pay(f.uid,a,$('tf-note').value);await log('tf',{to:f.uid,amount:a});await notify(f.uid,'Dana masuk',`${prof.name} mengirim ${rp(a)}`);toast(`Terkirim ${rp(a)} ke ${f.name}`)}catch(e){toastE(e)}}
async function tfCompany(){const c=$('tf-co').value,a=Number($('tf-camt').value);if(!D.companies[c])return toast('Pilih perusahaan');if(D.companies[c].frozen)return toast('Perusahaan dibekukan');
 try{await debit(a);await R('companies/'+c+'/balance').transaction(b=>(b||0)+a);await log('tf-co',{to:c,amount:a});toast('Setoran terkirim')}catch(e){toastE(e)}}
const topOwner=c=>{const o=Object.entries(c.owners||{}).sort((a,b)=>b[1]-a[1]);return o[0]?.[0]}
async function coPay(cid){const c=D.companies[cid];if(topOwner(c)!==me.uid)return toast('Hanya pemegang saham terbesar yang boleh mentransfer dari perusahaan');if(c.frozen)return toast('Perusahaan dibekukan');
 const q=prompt('Tujuan: ID pengguna / nama akun, atau awali dengan # lalu nama perusahaan'),a=Number(prompt('Nominal (Rp)'));if(!q)return;
 try{if(!Number.isSafeInteger(a)||a<1)throw Error('Nominal tidak valid');
  let dest;if(q[0]==='#'){dest=Object.entries(D.companies).find(([,x])=>x.name.toLowerCase()===q.slice(1).toLowerCase());if(!dest)throw Error('Perusahaan tujuan tidak ada')}else{const f=await lookup(q);if(!f)throw Error('Pengguna tidak ditemukan');dest=f.uid}
  const t=await R('companies/'+cid+'/balance').transaction(b=>(b>=a)?b-a:undefined);if(!t.committed)throw Error('Saldo perusahaan kurang');
  if(Array.isArray(dest))await R('companies/'+dest[0]+'/balance').transaction(b=>(b||0)+a);else{await pay(dest,a,'Dari '+c.name);await notify(dest,'Dana masuk',`${c.name} mengirim ${rp(a)}`)}
  await log('co-pay',{company:cid,amount:a});toast('Transfer perusahaan berhasil')}catch(e){toastE(e)}}

/* ---------- Teman & chat ---------- */
async function search(){const f=await lookup($('s-q').value);$('s-res').innerHTML=f?profCard(f.uid,f):'<p class="sg-muted">Tidak ditemukan.</p>'}
const profCard=(u,x)=>`<div class="sg-card"><b>${esc(x.name)}</b> <span class="sg-muted">ID ${esc(x.pid)}</span>${u!==me.uid&&!D.friends[u]?`<div class="sg-row"><button class="sg-btn" onclick="SG.addFriend('${u}')">Tambah teman</button></div>`:''}${D.friends[u]?'<div class="sg-muted">Sudah berteman</div>':''}</div>`;
async function addFriend(u){try{await R('friendReq/'+u+'/'+me.uid).set({name:prof.name,pid:prof.pid,ts:TS});await notify(u,'Permintaan pertemanan',prof.name+' ingin berteman');toast('Permintaan terkirim')}catch(e){toastE(e)}}
async function acceptFriend(u){await R('friends/'+me.uid+'/'+u).set(true);await R('friends/'+u+'/'+me.uid).set(true);await R('friendReq/'+me.uid+'/'+u).remove();await notify(u,'Pertemanan',prof.name+' menerima')}
const rejectFriend=u=>R('friendReq/'+me.uid+'/'+u).remove();
async function sendChat(){const t=$('ch-in').value.trim().slice(0,300);if(!t||frozen())return;$('ch-in').value='';await R('chat/global').push({uid:me.uid,name:prof.name,pid:prof.pid,text:t,ts:TS})}
const showUser=u=>{const x=D.users[u];if(x)modal(profCard(u,x))};

/* ---------- Perusahaan bareng & saham ---------- */
const mine=()=>Object.entries(D.companies).filter(([,c])=>c.owners?.[me.uid]>0);
async function createCompany(){const n=$('co-name').value.trim(),cap=Number($('co-cap').value)||0;if(n.length<3)return toast('Nama perusahaan min. 3 huruf');
 if(Object.values(D.companies).some(c=>c.name.toLowerCase()===n.toLowerCase()))return toast('Nama perusahaan sudah ada');
 try{if(cap>0)await debit(cap);const k=R('companies').push().key;await R('companies/'+k).set({name:n,founder:me.uid,owners:{[me.uid]:100},balance:cap,created:TS});await log('co-new',{company:k,amount:cap});toast('Perusahaan didirikan, saham awal 100% milikmu')}catch(e){toastE(e)}}
async function invitePartner(cid){const q=prompt('ID / nama akun yang diajak'),pct=r2(Number(prompt('Persen saham yang diberikan (dari bagianmu), hasil diskusi')));
 const c=D.companies[cid];if(!q||!(pct>0)||pct>(c.owners[me.uid]||0))return toast('Persen tidak valid atau melebihi sahammu');const f=await lookup(q);if(!f||f.uid===me.uid)return toast('Pengguna tidak ditemukan');
 await R('invites/'+f.uid).push({type:'company',cid,cname:c.name,from:me.uid,fromName:prof.name,pct,status:'pending',ts:TS});await notify(f.uid,'Ajakan bisnis',`${prof.name} mengajak bergabung di ${c.name} (${pct}%)`);toast('Ajakan terkirim')}
async function moveShares(cid,from,to,pct){const t=await R('companies/'+cid+'/owners').transaction(o=>{o=o||{};if(r2(o[from]||0)<pct)return;o[from]=r2(o[from]-pct);if(o[from]<=0)delete o[from];o[to]=r2((o[to]||0)+pct);return o});if(!t.committed)throw Error('Saham penjual tidak cukup');}
async function acceptInvite(k){const i=D.invites[k];if(!i||i.status!=='pending')return;try{await moveShares(i.cid,i.from,me.uid,i.pct);await R('invites/'+me.uid+'/'+k+'/status').set('accepted');await notify(i.from,'Ajakan diterima',`${prof.name} bergabung di ${i.cname}`);await log('co-join',{company:i.cid,pct:i.pct});toast('Kamu kini pemilik '+i.pct+'% '+i.cname)}catch(e){toastE(e)}}
const declineInvite=k=>R('invites/'+me.uid+'/'+k+'/status').set('declined');
async function letter(cid){const c=D.companies[cid];const rows=Object.entries(c.owners||{}).map(([u,p])=>`<li>${esc(name(u))} (ID ${esc(D.users[u]?.pid||'-')}) — ${p}%</li>`).join('');
 const body=JSON.stringify({cid,name:c.name,owners:c.owners});const h=await sha(body);
 modal(`<div class="sg-letter"><h2>SURAT KEPEMILIKAN PERUSAHAAN</h2><p style="text-align:center">No. Registrasi: <b>${esc(cid)}</b></p><p>Perusahaan <b>${esc(c.name)}</b> didirikan oleh ${esc(name(c.founder))}. Pemilik dan pembagian saham saat ini:</p><ol>${rows}</ol><p class="sg-muted">Hash SHA-256 komposisi saham: ${h}</p><p class="sg-muted">Dokumen simulasi permainan, bukan dokumen hukum resmi.</p></div>`)}
async function listShares(cid){const pct=r2(Number(prompt('Jual berapa % saham?'))),price=Number(prompt('Harga total (Rp)'));const own=D.companies[cid].owners[me.uid]||0;
 const used=Object.values(D.listings).filter(l=>l.cid===cid&&l.seller===me.uid&&l.status==='open').reduce((a,l)=>a+l.pct,0);
 if(!(pct>0)||pct+used>own||!Number.isSafeInteger(price)||price<1)return toast('Persen/harga tidak valid (sudah termasuk saham yang sedang dijual)');
 await R('shareListings').push({cid,seller:me.uid,pct,price,status:'open',ts:TS});toast('Saham dijual')}
async function buyListing(id){const l=D.listings[id];if(!l||l.seller===me.uid)return;if(D.companies[l.cid]?.frozen)return toast('Perusahaan dibekukan');
 const c=await R('shareListings/'+id+'/status').transaction(s=>s==='open'?'sold':undefined);if(!c.committed)return toast('Sudah terjual');
 const reopen=()=>R('shareListings/'+id+'/status').set('open');
 try{await debit(l.price)}catch(e){await reopen();return toastE(e)}
 try{await moveShares(l.cid,l.seller,me.uid,l.pct)}catch(e){await refund(l.price);await R('shareListings/'+id+'/status').set('void');return toastE(e)}
 await R('shareListings/'+id+'/buyer').set(me.uid);await pay(l.seller,l.price,'Jual saham');await notify(l.seller,'Saham terjual',`${l.pct}% ${D.companies[l.cid].name} terjual ${rp(l.price)}`);await log('share-buy',{company:l.cid,pct:l.pct,amount:l.price,to:l.seller});toast('Saham dibeli')}
const cancelListing=id=>R('shareListings/'+id+'/status').transaction(s=>s==='open'?'cancelled':undefined);
async function newAuction(cid){const pct=r2(Number(prompt('Lelang berapa % saham?'))),start=Number(prompt('Harga awal (Rp)')),inc=Number(prompt('Kenaikan minimum (Rp)')),mins=Number(prompt('Durasi (menit)'));const own=D.companies[cid].owners[me.uid]||0;
 if(!(pct>0)||pct>own||!(start>0)||!(inc>0)||!(mins>0))return toast('Isian lelang tidak valid');await R('shareAuctions').push({cid,seller:me.uid,pct,start,inc,endsAt:now()+mins*60000,status:'open',ts:TS});toast('Lelang dibuka')}
async function bid(id){const a=D.auctions[id];if(!a)return;const min=a.top?a.top.amt+a.inc:a.start,amt=Number(prompt('Tawaranmu (min '+rp(min)+')'));if(!(amt>=min))return toast('Kurang dari minimum');
 const t=await R('shareAuctions/'+id).transaction(x=>{if(!x||x.status!=='open'||now()>=x.endsAt||x.seller===me.uid)return;const m=x.top?x.top.amt+x.inc:x.start;if(amt<m)return;x.top={uid:me.uid,name:prof.name,amt};return x});toast(t.committed?'Tawaran tercatat':'Tawaran ditolak (lelang berubah/selesai)')}
async function settle(id){const a=D.auctions[id];if(!a||now()<a.endsAt)return toast('Belum berakhir');const t=await R('shareAuctions/'+id+'/status').transaction(s=>s==='open'?'settling':undefined);if(!t.committed)return;
 if(!a.top)return R('shareAuctions/'+id+'/status').set('done');
 if(a.top.uid!==me.uid&&a.seller!==me.uid){await R('shareAuctions/'+id+'/status').set('open');return toast('Hanya pemenang atau penjual yang menyelesaikan')}
 try{if(a.top.uid===me.uid)await debit(a.top.amt);else throw Error('Pemenang harus menyelesaikan dari akunnya (butuh saldo cukup)')}catch(e){await R('shareAuctions/'+id+'/status').set('open');return toastE(e)}
 try{await moveShares(a.cid,a.seller,me.uid,a.pct)}catch(e){await refund(a.top.amt);await R('shareAuctions/'+id+'/status').set('failed');return toastE(e)}
 await pay(a.seller,a.top.amt,'Lelang saham');await R('shareAuctions/'+id+'/status').set('done');await notify(a.seller,'Lelang selesai',`${a.pct}% ${D.companies[a.cid].name} laku ${rp(a.top.amt)}`);await log('auction',{company:a.cid,amount:a.top.amt,to:a.seller});toast('Kamu memenangkan lelang')}

/* ---------- Admin ---------- */
async function adminFreeze(u){const reason=prompt('Alasan pembekuan sementara (tampil ke pengguna)');if(!reason)return;await R('userStatus/'+u+'/frozen').set({reason,by:me.uid,ts:now()});await audit('freeze',{target:u,reason});await notify(u,'Akun dibekukan',reason)}
async function adminUnfreeze(u){await R('userStatus/'+u+'/frozen').remove();await audit('unfreeze',{target:u});await notify(u,'Pembekuan dicabut','Akunmu aktif kembali')}
async function adminSetBal(u){const v=Number(prompt('Saldo baru (Rp)'));if(!Number.isSafeInteger(v)||v<0)return;await R('wallets/'+u+'/balance').set(v);await audit('set-balance',{target:u,value:v})}
async function adminFreezeCo(c){const f=D.companies[c].frozen;if(f){await R('companies/'+c+'/frozen').remove();await audit('unfreeze-co',{company:c});return}const reason=prompt('Alasan membekukan perusahaan');if(!reason)return;await R('companies/'+c+'/frozen').set({reason,ts:now()});await audit('freeze-co',{company:c,reason})}
async function caseNew(){const t=$('ca-t').value.trim(),d=$('ca-d').value.trim(),q=$('ca-p').value.trim();if(!t)return toast('Judul perkara kosong');const f=q?await lookup(q):null;
 await R('courtCases').push({title:t,detail:d,defendant:f?.uid||null,status:'Sidang berlangsung',ts:TS});await audit('case-new',{title:t});if(f)await notify(f.uid,'Panggilan sidang',t);toast('Sidang digelar')}
async function caseDecide(k){const dec=prompt('Keputusan & alasan hakim');if(!dec)return;await R('courtCases/'+k).update({status:'Selesai',decision:dec,decidedAt:now()});await audit('case-decide',{case:k,decision:dec});const c=D.cases[k];if(c.defendant)await notify(c.defendant,'Keputusan sidang',dec)}
async function newsPost(){const t=$('nw-t').value.trim(),b=$('nw-b').value.trim(),c=$('nw-c').value,e=Number($('nw-e').value)||0;if(!t)return;
 await R('news').push({title:t,body:b,company:c||null,effectPct:c?e:0,ts:TS});if(c&&e)await R('companies/'+c+'/balance').transaction(v=>Math.max(0,Math.round((v||0)*(1+e/100))));await audit('news',{title:t,company:c,effect:e});toast('Berita terbit')}

/* ---------- Render ---------- */
const TABS=[['friends','Teman'],['chat','Chat global'],['tf','TF'],['co','Perusahaan'],['market','Saham'],['news','Berita'],['notif','Notifikasi'],['court','Sidang']];
function render(){const body=$('sg-body');if(!body||!me||!$('page-social')?.classList.contains('active'))return;
 const tabs=TABS.concat(isAdmin()?[['admin','Admin']]:[]);$('sg-tabs').innerHTML=tabs.map(([k,l])=>`<button class="${k===tab?'on':''}" onclick="SG.tab('${k}')">${l}${k==='notif'?' ('+Object.values(D.notifs).filter(n=>!n.read).length+')':''}</button>`).join('');
 $('sg-sum').textContent=`${prof.name} · ID ${prof.pid} · ${rp(state.balance)}`;
 const active=document.activeElement?.id;if(['ch-in','s-q'].includes(active)&&!(tab==='chat'&&false))return partial();
 body.innerHTML=(V[tab]||(()=>''))();}
function partial(){if(tab==='chat'&&$('ch-list')){$('ch-list').innerHTML=chatHtml();$('ch-list').scrollTop=1e9}}
const chatHtml=()=>D.chat.map(m=>`<div class="sg-msg"><a onclick="SG.showUser('${m.uid}')">${esc(m.name)}</a> <span class="sg-muted">#${esc(m.pid)}</span><br>${esc(m.text)}</div>`).join('')||'<p class="sg-muted">Belum ada pesan.</p>';
const coName=o=>Object.entries(o||{}).map(([u,p])=>`${esc(name(u))} ${p}%`).join(' · ');
const V={
friends:()=>`<div class="sg-card"><h3>Cari pengguna (ID 6 digit atau nama akun)</h3><div class="sg-row"><input id="s-q" placeholder="mis. 123456 atau budi"><button class="sg-btn" onclick="SG.search()">Cari</button></div><div id="s-res"></div></div>
<div class="sg-card"><h3>Permintaan masuk</h3>${Object.entries(D.reqs).map(([u,r])=>`<div class="sg-row"><b>${esc(r.name)}</b> <span class="sg-muted">#${esc(r.pid)}</span><button class="sg-btn" onclick="SG.acceptFriend('${u}')">Terima</button><button class="sg-btn red" onclick="SG.rejectFriend('${u}')">Tolak</button></div>`).join('')||'<p class="sg-muted">Tidak ada.</p>'}</div>
<div class="sg-card"><h3>Ajakan bisnis</h3>${Object.entries(D.invites).filter(([,i])=>i.status==='pending').map(([k,i])=>`<div class="sg-row">${esc(i.fromName)} mengajak ke <b>${esc(i.cname)}</b> (${i.pct}% saham)<button class="sg-btn" onclick="SG.acceptInvite('${k}')">Terima</button><button class="sg-btn red" onclick="SG.declineInvite('${k}')">Tolak</button></div>`).join('')||'<p class="sg-muted">Tidak ada.</p>'}</div>
<div class="sg-card"><h3>Teman (${Object.keys(D.friends).length})</h3>${Object.keys(D.friends).map(u=>`<div class="sg-row"><b>${esc(name(u))}</b> <span class="sg-muted">#${esc(D.users[u]?.pid||'')}</span></div>`).join('')}</div>`,
chat:()=>`<div class="sg-card"><h3>Chat global</h3><div class="sg-chat" id="ch-list">${chatHtml()}</div><div class="sg-row"><input id="ch-in" maxlength="300" placeholder="Tulis pesan…" onkeydown="if(event.key==='Enter')SG.send()"><button class="sg-btn" onclick="SG.send()">Kirim</button></div><p class="sg-muted">Klik nama pengirim untuk melihat profil (nama & ID) dan menambah teman.</p></div>`,
tf:()=>`<div class="sg-card"><h3>Transfer ke pengguna</h3><div class="sg-row"><input id="tf-to" placeholder="ID / nama akun"><input id="tf-amt" type="number" placeholder="Nominal"></div><div class="sg-row"><input id="tf-note" placeholder="Catatan"><button class="sg-btn" onclick="SG.tfUser()">Kirim</button></div></div>
<div class="sg-card"><h3>Setor ke perusahaan</h3><div class="sg-row"><select id="tf-co">${Object.entries(D.companies).map(([k,c])=>`<option value="${k}">${esc(c.name)}</option>`).join('')}</select><input id="tf-camt" type="number" placeholder="Nominal"><button class="sg-btn" onclick="SG.tfCompany()">Setor</button></div></div>`,
co:()=>`<div class="sg-card"><h3>Dirikan perusahaan (saham awal 100% milikmu)</h3><div class="sg-row"><input id="co-name" placeholder="Nama perusahaan"><input id="co-cap" type="number" placeholder="Modal awal (Rp, opsional)"><button class="sg-btn" onclick="SG.createCompany()">Dirikan</button></div></div>`+
 mine().map(([k,c])=>`<div class="sg-card"><h3>${esc(c.name)} ${c.frozen?'<span class="sg-muted">(DIBEKUKAN: '+esc(c.frozen.reason)+')</span>':''}</h3><div class="sg-muted">Pemilik: ${coName(c.owners)}</div><div>Kas: <b>${rp(c.balance)}</b></div><div class="sg-row"><button class="sg-btn ghost" onclick="SG.letter('${k}')">Surat</button><button class="sg-btn ghost" onclick="SG.invitePartner('${k}')">Ajak bisnis bareng</button><button class="sg-btn ghost" onclick="SG.coPay('${k}')">TF dari perusahaan</button><button class="sg-btn ghost" onclick="SG.listShares('${k}')">Jual saham</button><button class="sg-btn ghost" onclick="SG.newAuction('${k}')">Lelang saham</button></div></div>`).join(''),
market:()=>`<div class="sg-card"><h3>Saham dijual</h3>${Object.entries(D.listings).filter(([,l])=>l.status==='open').map(([k,l])=>`<div class="sg-row"><b>${l.pct}%</b> ${esc(D.companies[l.cid]?.name)} dari ${esc(name(l.seller))} — ${rp(l.price)}${l.seller===me.uid?`<button class="sg-btn red" onclick="SG.cancelListing('${k}')">Batal</button>`:`<button class="sg-btn" onclick="SG.buyListing('${k}')">Beli</button>`}</div>`).join('')||'<p class="sg-muted">Kosong.</p>'}</div>
<div class="sg-card"><h3>Lelang saham</h3>${Object.entries(D.auctions).filter(([,a])=>a.status==='open').map(([k,a])=>{const end=a.endsAt<=now();return`<div class="sg-row"><b>${a.pct}%</b> ${esc(D.companies[a.cid]?.name)} · tertinggi ${a.top?rp(a.top.amt)+' ('+esc(a.top.name)+')':'belum ada (awal '+rp(a.start)+')'} · ${end?'berakhir':'sampai '+new Date(a.endsAt).toLocaleTimeString('id-ID')}${end?`<button class="sg-btn" onclick="SG.settle('${k}')">Selesaikan</button>`:a.seller!==me.uid?`<button class="sg-btn" onclick="SG.bid('${k}')">Tawar</button>`:''}</div>`}).join('')||'<p class="sg-muted">Kosong.</p>'}</div>`,
news:()=>Object.values(D.news).sort((a,b)=>b.ts-a.ts).map(n=>`<div class="sg-card"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="sg-muted">${n.company?'Berdampak pada '+esc(D.companies[n.company]?.name||'perusahaan')+' ('+n.effectPct+'%)':'Umum'}</span></div>`).join('')||'<p class="sg-muted">Belum ada berita.</p>',
notif:()=>{Object.entries(D.notifs).forEach(([k,n])=>{if(!n.read)R('notifications/'+me.uid+'/'+k+'/read').set(true)});return Object.values(D.notifs).sort((a,b)=>b.ts-a.ts).map(n=>`<div class="sg-card"><b>${esc(n.title)}</b><br>${esc(n.body)}</div>`).join('')||'<p class="sg-muted">Kosong.</p>'},
court:()=>Object.entries(D.cases).map(([k,c])=>`<div class="sg-card"><b>${esc(c.title)}</b> <span class="sg-muted">${esc(c.status)}</span><p>${esc(c.detail)}</p>${c.decision?'<p><b>Keputusan:</b> '+esc(c.decision)+'</p>':''}${isAdmin()&&!c.decision?`<button class="sg-btn" onclick="SG.caseDecide('${k}')">Putuskan</button>`:''}</div>`).join('')||'<p class="sg-muted">Tidak ada sidang.</p>',
admin:()=>`<div class="sg-card"><h3>Pengguna (${Object.keys(D.users).length})</h3>${Object.entries(D.users).map(([u,x])=>`<div class="sg-row"><b>${esc(x.name)}</b> #${esc(x.pid)} ${D.status[u]?.frozen?'<span class="sg-muted">BEKU: '+esc(D.status[u].frozen.reason)+'</span>':''}<button class="sg-btn ghost" onclick="SG.adminSetBal('${u}')">Atur saldo</button>${D.status[u]?.frozen?`<button class="sg-btn" onclick="SG.adminUnfreeze('${u}')">Cabut beku</button>`:`<button class="sg-btn red" onclick="SG.adminFreeze('${u}')">Bekukan</button>`}</div>`).join('')}</div>
<div class="sg-card"><h3>Perusahaan</h3>${Object.entries(D.companies).map(([k,c])=>`<div class="sg-row"><b>${esc(c.name)}</b> ${rp(c.balance)} · ${coName(c.owners)}<button class="sg-btn ${c.frozen?'':'red'}" onclick="SG.adminFreezeCo('${k}')">${c.frozen?'Cabut beku':'Bekukan'}</button></div>`).join('')}</div>
<div class="sg-card"><h3>Gelar sidang</h3><div class="sg-row"><input id="ca-t" placeholder="Judul perkara"><input id="ca-p" placeholder="Terlapor (ID/nama)"></div><textarea id="ca-d" placeholder="Uraian perkara"></textarea><button class="sg-btn" onclick="SG.caseNew()">Gelar sidang</button></div>
<div class="sg-card"><h3>Terbitkan berita</h3><div class="sg-row"><input id="nw-t" placeholder="Judul"><select id="nw-c"><option value="">Berita umum</option>${Object.entries(D.companies).map(([k,c])=>`<option value="${k}">Dampak: ${esc(c.name)}</option>`).join('')}</select><input id="nw-e" type="number" placeholder="Efek kas % (mis. -20)"></div><textarea id="nw-b" placeholder="Isi berita"></textarea><button class="sg-btn" onclick="SG.newsPost()">Terbitkan</button></div>
<div class="sg-card"><h3>Semua transaksi (150 terakhir)</h3>${Object.values(D.txlog).sort((a,b)=>b.ts-a.ts).map(t=>`<div class="sg-muted">${new Date(t.ts).toLocaleString('id-ID')} · ${esc(t.kind)} · ${esc(name(t.uid))}${t.amount?' · '+rp(t.amount):''}</div>`).join('')}</div>`};
window.SG={google:googleLogin,submit,setMode,showPw,obNext,obBack,obGoal,obColor,close,tab:k=>{tab=k;render()},search,addFriend,acceptFriend,rejectFriend,send:sendChat,showUser,tfUser,tfCompany,coPay,createCompany,invitePartner,acceptInvite,declineInvite,letter,listShares,buyListing,cancelListing,newAuction,bid,settle,adminFreeze,adminUnfreeze,adminSetBal,adminFreezeCo,caseNew,caseDecide,newsPost};
setInterval(()=>{if(me&&tab==='market'&&$('page-social')?.classList.contains('active'))render()},15000);
})();
