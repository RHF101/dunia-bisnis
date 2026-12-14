/* Dompetku online: akun, teman, chat global, perusahaan bareng, saham, TF, admin. Butuh js/firebase-config.js */
(()=>{
const $=id=>document.getElementById(id),rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!window.firebase||!window.FIREBASE_CONFIG){console.error('Firebase SDK/config tidak termuat');return}
firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.database(),R=p=>db.ref(p),TS=firebase.database.ServerValue.TIMESTAMP;window.DKFirebase={auth,db,R,TS,get me(){return me},get profile(){return prof}};
const INITIAL=25000000,D={users:{},status:{},companies:{},listings:{},auctions:{},friends:{},reqs:{},invites:{},notifs:{},chat:[],news:{},cases:{},liveCourts:{},courtActivity:{},courtRead:{},txlog:{},coinRequests:{},helpRequests:{}};window.D=D;
let me=null,prof=null,mode='login',tab='friends',last=null,applying=false,offs=[],courtOff=null,courtAutoShown={};
const op=window.persist,name=u=>D.users[u]?.name||u?.slice(0,6),r2=x=>Math.round(x*100)/100,now=()=>Date.now();
window.openAccountDetails=()=>{const u=me,p=prof||{},n=p.name||u?.displayName||'Akun';const tax=Number(state.taxTotal||0),bal=Number(state.balance||0);modal(`<div class="sg-card" style="margin:0"><h2 style="margin:0 0 4px">Detail akun</h2><p class="sg-muted">Akun aktif dan ringkasan ekonomi.</p><div class="account-detail-row"><span>Nama akun</span><b>${esc(n)}</b></div><div class="account-detail-row"><span>ID pengguna</span><b>${esc(p.pid||'-')}</b></div><div class="account-detail-row"><span>Email login</span><b>${esc(u?.email||'-')}</b></div><div class="account-detail-row"><span>Saldo wallet</span><b>${rp(bal)}</b></div><div class="account-detail-row"><span>Pajak terkumpul</span><b>${rp(tax)}</b></div><div class="tax-note">Pajak kecil: 0,1% per transaksi dengan batas Rp100.000. Nilainya hanya dicatat untuk gotong royong dan tidak mengurangi saldo.<br><button class="sg-btn ghost" style="margin-top:8px" onclick="showTaxLedger()">Buka rincian pajak</button></div><div class="account-nav-grid"><button onclick="SG.go('dashboard')">Beranda</button><button onclick="SG.go('invest')">Investasi</button><button onclick="SG.go('business')">Bisnis</button><button onclick="SG.go('history')">Riwayat</button></div><div class="sg-row" style="margin-top:14px"><button class="sg-btn" onclick="SG.switchAccount()">Keluar / ganti akun</button></div></div>`)};window.renderProfile=window.renderProfile||function(){};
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
function setMode(m){mode=m;$('au-t-login').classList.toggle('on',m==='login');$('au-t-reg').classList.toggle('on',m==='reg');$('au-title').textContent=m==='login'?'Masuk ke akun':'Buat akun baru';$('au-go').textContent=m==='login'?'Masuk':'Daftar';$('au-name-wrap').hidden=m==='login';$('au-email-label').textContent=m==='login'?'Email (atau nama akun lama)':'Email';$('au-pass').autocomplete=m==='login'?'current-password':'new-password';$('au-msg').textContent=''}
const showPw=()=>{const i=$('au-pass');i.type=i.type==='password'?'text':'password'};
const show=(id,on)=>$(id)?.classList.toggle('hidden',!on);
let regName='';
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
async function submit(){const id=$('au-email').value.trim(),n=$('au-name').value.trim(),p=$('au-pass').value,m=$('au-msg');m.textContent='';
 if(mode==='login'){if(!isEmail(id)&&!okName(id))return m.textContent='Isi email, atau nama akun lama'}
 else{if(!isEmail(id))return m.textContent='Format email tidak valid';if(!okName(n))return m.textContent='Nama 3-20 karakter: huruf, angka, _'}
 if(p.length<6)return m.textContent='Sandi minimal 6 karakter';
 try{if(mode==='login')await auth.signInWithEmailAndPassword(isEmail(id)?id:emailOf(id),p);else{
  regName=n;const c=await auth.createUserWithEmailAndPassword(id,p);await c.user.updateProfile({displayName:n})}
 }catch(e){m.textContent=({'auth/invalid-credential':'Email/sandi salah','auth/invalid-email':'Format email tidak valid','auth/email-already-in-use':'Email sudah terdaftar, silakan Masuk','auth/weak-password':'Sandi terlalu lemah','auth/operation-not-allowed':'Aktifkan Email/Password di Firebase Console'})[e.code]||e.message}}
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
 const base=(regName||u.displayName||(u.email||'').split('@')[0]||'').replace(/[^A-Za-z0-9_]/g,'').slice(0,20);
 $('ob-user').value=base;$('ob-user').readOnly=false;$('ob-full').value=pw?'':(u.displayName||'').slice(0,40);$('ob-msg').textContent='';obDraw();show('ob-gate',true)}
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
 if(!u){document.body.classList.remove('is-admin');D.isAdmin=false;window.DKLayout?.adminNav(false);if(window.__sgAdmin)return location.reload();show('auth-gate',true);show('ob-gate',false);document.querySelector('.app')?.classList.add('auth-locked');last=null;return}
 const p=(await R('users/'+u.uid).once('value')).val();
 if(!p){show('auth-gate',false);openOnboarding(u);return}
 show('ob-gate',false);start(u,p)});
async function start(u,p){me=u;prof=p;state.profile={...(state.profile||{}),name:p.name,pid:p.pid};
 D.isAdmin=false;try{D.isAdmin=(await R('owner').once('value')).val()===u.uid}catch(e){}if(!D.isAdmin){try{D.isAdmin=(await R('admins/'+u.uid).once('value')).val()===true}catch(e){}}document.body.classList.toggle('is-admin',D.isAdmin);window.DKLayout?.adminNav(D.isAdmin);
 if(D.isAdmin&&!window.__sgAdmin){window.__sgAdmin=1;const sc=document.createElement('script');sc.src='js/admin.js';document.body.appendChild(sc)}
 const wr=R('wallets/'+u.uid+'/balance');wr.on('value',s=>{const v=Number(s.val()||0);applying=true;state.balance=v;last=v;try{op()}catch(e){}applying=false;try{renderAll()}catch(e){}});offs.push(()=>wr.off());
 listen('users',v=>D.users=v);listen('userStatus',v=>{D.status=v;gate()});listen('companies',v=>D.companies=v);listen('shareListings',v=>D.listings=v);listen('shareAuctions',v=>D.auctions=v);
 listen('friends/'+u.uid,v=>D.friends=v);listen('friendReq/'+u.uid,v=>D.reqs=v);listen('invites/'+u.uid,v=>D.invites=v);listen('notifications/'+u.uid,v=>D.notifs=v);
 listen('chat/global',v=>D.chat=Object.entries(v).map(([k,m])=>({k,...m})).sort((a,b)=>a.ts-b.ts),r=>r.limitToLast(60));
 listen('news',v=>D.news=v);listen('liveCourts',v=>D.liveCourts=v);if(D.isAdmin)listen('courtCases',v=>D.cases=v);else listenCourtRooms();
  if(D.isAdmin){listen('coinTransferRequests',v=>D.coinRequests=v);listen('helpRequests',v=>D.helpRequests=v);}
  listenCoinApprovals();
 if(D.isAdmin)listen('txlog',v=>D.txlog=v,r=>r.limitToLast(150));
 const ib=R('inbox/'+u.uid);ib.on('child_added',async s=>{const m=s.val();if(!m||!Number.isFinite(m.amount)||m.amount<=0)return;
  const t=await R('wallets/'+u.uid+'/balance').transaction(b=>(b||0)+m.amount);if(t.committed){await s.ref.remove();toast(`Dana masuk ${rp(m.amount)} dari ${m.fromName||'pengguna'}`)}});offs.push(()=>ib.off());
 listenCoinTransfers();show('auth-gate',false);document.querySelector('.app')?.classList.remove('auth-locked');
 try{renderProfile()}catch(e){};if(p.color&&$('side-avatar'))$('side-avatar').style.background=p.color,$('side-avatar').style.color='#fff';
 toast('Halo, '+p.name+' (ID '+p.pid+')')}
function courtParticipants(c){return Object.keys(c?.participants||{}).filter(Boolean)}
function courtRole(c){return c?.roles?.[me?.uid]||'peserta'}
function courtLabel(u){return esc(D.users[u]?.name||u?.slice(0,8)||'-')}
async function courtNotify(id,title,body,except){const c=D.cases[id]||(await R('courtCases/'+id).once('value')).val();for(const u of Object.keys(c?.participants||{}))if(u!==except)await notify(u,title,body)}
function courtUnread(id){const a=D.courtActivity[id]||{},r=D.courtRead[id]||{};return Number(a.lastMessageAt||0)>Number(r.messagesAt||0)||Number(a.lastEvidenceAt||0)>Number(r.evidenceAt||0)||Number(a.decisionAt||0)>Number(r.decisionAt||0)}
function courtUnreadBreakdown(){let messages=0,evidence=0,decisions=0;Object.keys(D.cases).forEach(id=>{const a=D.courtActivity[id]||{},r=D.courtRead[id]||{};if(Number(a.lastMessageAt||0)>Number(r.messagesAt||0))messages++;if(Number(a.lastEvidenceAt||0)>Number(r.evidenceAt||0))evidence++;if(Number(a.decisionAt||0)>Number(r.decisionAt||0))decisions++});return{messages,evidence,decisions}}
async function checkCourtDeadline(c,id){if(!c?.evidenceDeadline||c.roomClosed)return;const left=Number(c.evidenceDeadline)-Date.now();if(left<=0||left>86400000)return;const t=await R('courtDeadlineNotices/'+me.uid+'/'+id).transaction(v=>v===null?{notifiedAt:Date.now()}:undefined);if(t.committed)await notify(me.uid,'Batas bukti sidang hampir habis',`${c.caseNumber||'Perkara'} · ${c.title||''} berakhir dalam kurang dari 24 jam.`)}
async function markCourtRead(id){const a=D.courtActivity[id]||{};await R('courtReadState/'+me.uid+'/'+id).set({messagesAt:Number(a.lastMessageAt||Date.now()),evidenceAt:Number(a.lastEvidenceAt||Date.now()),decisionAt:Number(a.decisionAt||Date.now())});D.courtRead[id]={messagesAt:Number(a.lastMessageAt||Date.now()),evidenceAt:Number(a.lastEvidenceAt||Date.now()),decisionAt:Number(a.decisionAt||Date.now())}}
function courtEvidenceSnapshot(type){
 if(type==='company')return {companies:D.companies||{},ownedCompanies:state.companies||[],at:new Date().toISOString()};
 if(type==='transactions')return {transactions:(state.tx||[]).slice(0,100),at:new Date().toISOString()};
 return {documents:{assets:state.ownedAssets||[],companies:state.companies||[],contracts:state.assetContracts||[]},at:new Date().toISOString()};
}
async function listenCourtRooms(){
 courtOff?.();if(!me)return;
 const ref=R('courtParticipants/'+me.uid),live=R('liveCourts'),activity=R('courtActivity'),read=R('courtReadState/'+me.uid),cb=async snap=>{const ids=Object.keys(snap.val()||{});const rows=await Promise.all(ids.map(async id=>[id,(await R('courtCases/'+id).once('value')).val()]));D.cases=Object.fromEntries(rows.filter(([,v])=>v));rows.forEach(([id,c])=>checkCourtDeadline(c,id));render();const active=rows.find(([,c])=>c&&c.status!=='Selesai'&&c.status!=='Ditutup');if(active&&!courtAutoShown[active[0]]){courtAutoShown[active[0]]=true;setTimeout(()=>openCourtRoom(active[0]),250)}};ref.on('value',cb);live.on('value',s=>{D.liveCourts=s.val()||{};render()});activity.on('value',s=>{D.courtActivity=s.val()||{};render()});read.on('value',s=>{D.courtRead=s.val()||{};render()});courtOff=()=>{ref.off('value',cb);live.off();activity.off();read.off()};offs.push(()=>courtOff?.());
}
function courtEvidenceCard(x){return `<div class="sg-card"><div class="admin-section-head"><div><b>${esc(x.title||x.type||'Bukti')}</b><small>${courtLabel(x.authorUid)} · ${new Date(x.createdAt||Date.now()).toLocaleString('id-ID')}</small></div><span class="trust-pill">${esc(x.status||'submitted')}</span></div><p>${esc(x.description||'')}</p><small class="sg-muted">No. ${esc(x.evidenceId||'-')} · Hash ${esc(x.hash||'-')} · ${esc(x.visibility||'public')}</small></div>`}
async function readEvidence(id){const list=[];for(const path of ['courtEvidencePublic/'+id,'courtEvidencePrivate/'+id]){try{const snap=await R(path).once('value');Object.entries(snap.val()||{}).forEach(([k,x])=>{if(x)list.push({...x,evidenceId:x.evidenceId||k})})}catch(e){}}return list}
async function courtClaim(id){const description=prompt('Jelaskan kerugian korban (minimal 10 karakter)')||'',amount=Number(prompt('Nilai kerugian (Rp)','0'));if(description.trim().length<10||!Number.isFinite(amount)||amount<0)return toast('Data kerugian tidak valid.');await R('courtClaims/'+id).push({caseId:id,claimantUid:me.uid,description:description.trim().slice(0,3000),amount,createdAt:Date.now()});toast('Pengajuan kerugian tercatat.');openCourtRoom(id)}
async function courtDefense(id){const text=prompt('Tuliskan pembelaan tersangka/terlapor')||'';if(text.trim().length<1)return;await R('courtDefenses/'+id).push({caseId:id,authorUid:me.uid,text:text.trim().slice(0,3000),createdAt:Date.now()});toast('Pembelaan tercatat.');openCourtRoom(id)}
async function courtExamination(id){const subject=prompt('UID/ID subjek pemeriksaan')||'',note=prompt('Catatan pemeriksaan/interogasi')||'';if(!subject||note.trim().length<1)return;await R('courtExaminations/'+id).push({caseId:id,authorUid:me.uid,subjectUid:subject,note:note.trim().slice(0,3000),createdAt:Date.now()});toast('Catatan pemeriksaan tersimpan.');openCourtRoom(id)}
async function courtAppeal(id){const reason=prompt('Alasan banding (minimal 10 karakter)')||'';if(reason.trim().length<10)return toast('Alasan banding terlalu singkat.');await R('courtAppeals/'+id).push({caseId:id,appellantUid:me.uid,reason:reason.trim().slice(0,3000),status:'submitted',createdAt:Date.now()});toast('Permohonan banding diajukan.');openCourtRoom(id)}
async function openCourtRoom(id){
 const c=D.cases[id]||D.liveCourts?.[id]||(await R('courtCases/'+id).once('value')).val();
 if(!c||(!c.participants?.[me.uid]&&!D.liveCourts?.[id]))return;
 const participant=!!c.participants?.[me.uid], role=c.roles?.[me.uid]||'peserta', evid=participant?await readEvidence(id):[];if(participant)markCourtRead(id);
 const [msgs,claims,defenses,exams,history,appeals]=await Promise.all([
  R('courtMessages/'+id).once('value'),R('courtClaims/'+id).once('value'),R('courtDefenses/'+id).once('value'),
  R('courtExaminations/'+id).once('value'),R('courtCaseHistory/'+id).once('value'),R('courtAppeals/'+id).once('value')
 ]);
 const people=courtParticipants(c).map(u=>`<span class="doc-tag">${courtLabel(u)} · ${esc(c.roles?.[u]||'peserta')}</span>`).join(' ');
 const ev=evid.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(courtEvidenceCard).join('')||'<p class="sg-muted">Belum ada bukti yang dapat kamu lihat.</p>';
 const chat=Object.values(msgs.val()||{}).sort((a,b)=>(a.ts||0)-(b.ts||0)).map(x=>`<div class="private-msg"><b>${courtLabel(x.author)}</b><span>${esc(x.text)}</span></div>`).join('')||'<p class="sg-muted">Belum ada pesan.</p>';
 const claimsHtml=Object.values(claims.val()||{}).map(x=>`<div class="private-msg"><b>Klaim ${rp(x.amount)}</b><span>${esc(x.description)}</span></div>`).join('')||'<p class="sg-muted">Belum ada klaim kerugian.</p>';
 const defHtml=Object.values(defenses.val()||{}).map(x=>`<div class="private-msg"><b>Pembelaan · ${courtLabel(x.authorUid)}</b><span>${esc(x.text)}</span></div>`).join('')||'<p class="sg-muted">Belum ada pembelaan.</p>';
 const examHtml=Object.values(exams.val()||{}).map(x=>`<div class="private-msg"><b>Pemeriksaan · ${courtLabel(x.subjectUid)}</b><span>${esc(x.note)}</span></div>`).join('')||'<p class="sg-muted">Belum ada catatan pemeriksaan.</p>';
 const histHtml=Object.values(history.val()||{}).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(x=>`<div class="private-msg"><b>${esc(x.toStatus)}</b><span>${esc(x.action)} · ${new Date(x.createdAt||Date.now()).toLocaleString('id-ID')}</span></div>`).join('')||'<p class="sg-muted">Belum ada histori.</p>';
 const appealHtml=Object.entries(appeals.val()||{}).map(([k,x])=>`<div class="private-msg"><b>Banding · ${esc(x.status)}</b><span>${courtLabel(x.appellantUid)}: ${esc(x.reason)}</span>${isAdmin()?`<button class="sg-btn" onclick="SG.decideAppeal('${id}','${k}','accepted')">Terima</button><button class="sg-btn red" onclick="SG.decideAppeal('${id}','${k}','rejected')">Tolak</button>`:''}</div>`).join('')||'<p class="sg-muted">Belum ada banding.</p>';
 const live=c.live===true||D.liveCourts?.[id], closed=c.roomClosed===true;
 modal(`<div class="modal-head"><h2>${live?'Sidang live':closed?'Arsip perkara':'Ruang sidang privat'}</h2><button class="close" onclick="SG.close()">×</button></div><p><b>${esc(c.caseNumber||'-')}</b> · ${esc(c.title||'Perkara')} · <span class="trust-pill">${esc(c.status||'dipanggil')}</span></p><p class="sg-muted">Mulai: ${c.startedAt?new Date(c.startedAt).toLocaleString('id-ID'):'-'} · Batas bukti: ${c.evidenceDeadline?new Date(c.evidenceDeadline).toLocaleString('id-ID'):'-'}<br>Peserta: ${people}</p>
 ${live&&!participant?'<div class="sg-card"><h3>Siaran chat publik</h3><div id="live-court-chat" class="private-chat-list"></div></div>':''}
 ${participant?`<div class="sg-card"><h3>Komunikasi perkara ${closed?'(ditutup)':''}</h3><div class="private-chat-list" style="max-height:150px">${chat}</div>${!closed?`<div class="sg-row"><input id="court-msg-${id}" maxlength="500" placeholder="Tulis keterangan atau pertanyaan…"><button class="sg-btn" onclick="SG.courtMessage('${id}')">Kirim</button></div>`:''}</div>
 <div class="sg-card"><h3>Bukti terseleksi</h3><p class="sg-muted">Bukti publik terlihat oleh peserta. Bukti privat hanya hakim/moderator berwenang dan bukti rahasia tidak dibuka ke peserta lain.</p>${!closed?`<div class="sg-row"><button class="sg-btn ghost" onclick="SG.courtEvidence('${id}','company')">Histori perusahaan</button><button class="sg-btn ghost" onclick="SG.courtEvidence('${id}','transactions')">Histori pengeluaran</button><button class="sg-btn ghost" onclick="SG.courtEvidence('${id}','documents')">Surat / dokumen</button></div>`:''}<div style="margin-top:10px">${ev}</div></div>
 <div class="sg-card"><h3>Kerugian & pembelaan</h3>${claimsHtml}${defHtml}<div class="sg-row">${role==='korban'?`<button class="sg-btn" onclick="SG.courtClaim('${id}')">Ajukan kerugian</button>`:''}${['tersangka','terlapor'].includes(role)?`<button class="sg-btn" onclick="SG.courtDefense('${id}')">Ajukan pembelaan</button>`:''}</div></div>
 <div class="sg-card"><h3>Pemeriksaan / interogasi</h3>${examHtml}${(role==='hakim'||c.moderators?.[me.uid])&&!closed?`<button class="sg-btn" onclick="SG.courtExamination('${id}')">Tambah catatan pemeriksaan</button>`:''}</div>
 <div class="sg-card"><h3>Riwayat perubahan perkara</h3>${histHtml}</div>
 <div class="sg-card"><h3>Banding</h3>${appealHtml}${closed?`<button class="sg-btn" onclick="SG.courtAppeal('${id}')">Ajukan banding</button>`:''}</div>`:''}
 ${c.decision?`<div class="sg-card"><h3>Putusan</h3><p>${esc(c.decision)}</p></div>`:''}`);
 if(live){const lr=R('liveCourtMessages/'+id),draw=s=>{const z=document.getElementById('live-court-chat');if(z)z.innerHTML=Object.values(s.val()||{}).map(x=>`<div class="private-msg"><b>${courtLabel(x.authorUid)}</b><span>${esc(x.text)}</span></div>`).join('')||'<p class="sg-muted">Belum ada chat live.</p>'};lr.on('value',draw);window.__liveCourtOff=()=>lr.off('value',draw)}
}
async function courtMessage(id){const i=$('court-msg-'+id),text=i?.value.trim();if(!text||D.cases[id]?.roomClosed)return;const at=Date.now();await R('courtMessages/'+id).push({author:me.uid,text,ts:TS});await R('courtActivity/'+id).update({caseId:id,lastMessageAt:at});if(D.cases[id]?.live===true)await R('liveCourtMessages/'+id).push({caseId:id,authorUid:me.uid,text,createdAt:at});await courtNotify(id,'Pesan baru di sidang',`${D.cases[id]?.caseNumber||'Perkara'} memiliki pesan baru.`,me.uid);i.value='';openCourtRoom(id)}
async function courtEvidence(id,type){const extra=prompt('Judul bukti dan penjelasan, format: Judul | Penjelasan')||'';const [title,...rest]=extra.split('|');const description=rest.join('|').trim()||'Snapshot terbatas yang dipilih pengirim.';const visibility=prompt('Visibilitas: public (peserta), judge (hakim), author (pengirim saja)','public')||'public';if(!['public','judge','author'].includes(visibility))return toast('Visibilitas tidak valid.');const target=visibility==='public'?'courtEvidencePublic':'courtEvidencePrivate',ref=R(target+'/'+id).push(),evidenceId=ref.key,createdAt=Date.now(),payload={evidenceId,caseId:id,authorUid:me.uid,type,title:(title||type).trim().slice(0,100),description:description.slice(0,1000),fileUrl:'',createdAt,status:'submitted',visibility,content:courtEvidenceSnapshot(type)};payload.hash=await sha(JSON.stringify(payload));await ref.set(payload);await R('courtActivity/'+id).update({caseId:id,lastEvidenceAt:createdAt});await courtNotify(id,'Bukti baru di sidang',`${D.cases[id]?.caseNumber||'Perkara'} menerima bukti baru.`,me.uid);toast('Bukti bernomor dan bertanda hash diserahkan.');openCourtRoom(id)}
function courtCard(id,c){return `<div class="sg-card"><h3>${esc(c.caseNumber||'Nomor perkara belum tersedia')} · ${esc(c.title||'Perkara')}</h3><p>${esc(c.detail||'')}</p><p class="sg-muted">Mulai: ${c.startedAt?new Date(c.startedAt).toLocaleString('id-ID'):'-'} · Batas bukti: ${c.evidenceDeadline?new Date(c.evidenceDeadline).toLocaleString('id-ID'):'-'}<br>Peranmu: ${esc(c.roles?.[me.uid]||'peserta')} · Status: ${esc(c.status||'dipanggil')}</p><button class="sg-btn" onclick="SG.openCourtRoom('${id}')">${c.roomClosed?'Lihat arsip perkara':'Buka ruang sidang'}</button></div>`}
function gate(){$('sg-fz')?.remove();const f=frozen();if(!me||!f)return;const d=document.createElement('div');d.id='sg-fz';d.className='sg-freeze';d.innerHTML=`<div><h2>Akun dibekukan sementara</h2><p>Alasan admin: ${esc(f.reason||'-')}</p><p class="sg-muted">Hubungi admin / tunggu sidang. Transaksi ditutup selama pembekuan.</p><button class="sg-btn" onclick="logoutDemo()">Keluar</button></div>`;document.body.appendChild(d)}
/* saldo: perubahan lokal game dikirim sebagai selisih (aman dari balapan dengan TF masuk) */
window.persist=function(){const r=op.apply(this,arguments);if(me&&last!==null&&!applying){const d=Math.round(state.balance-last);if(d){last=state.balance;R('wallets/'+me.uid+'/balance').transaction(b=>Math.max(0,(b||0)+d))}}return r};
const nav0=window.navigate;window.navigate=function(p){if(p==='admin'&&!D.isAdmin){toast('Halaman tidak tersedia.');return}const r=nav0.apply(this,arguments);if(p==='social'){$('crumb').textContent='Sosial & Perusahaan';render()}return r};

/* ---------- Uang ---------- */
async function debit(amt){if(frozen())throw Error('Akun dibekukan');if(!Number.isSafeInteger(amt)||amt<1)throw Error('Nominal harus bilangan bulat > 0');
 const t=await R('wallets/'+me.uid+'/balance').transaction(b=>(b!==null&&b>=amt)?b-amt:undefined);if(!t.committed)throw Error('Saldo tidak cukup')}
const refund=amt=>R('wallets/'+me.uid+'/balance').transaction(b=>(b||0)+amt);
const pay=(u,amt,note)=>R('inbox/'+u).push({from:me.uid,fromName:prof.name,amount:amt,note:note||'',ts:TS});
async function lookup(q){q=(q||'').trim();if(!q)return null;const uid=/^\d{6}$/.test(q)?(await R('userIndex/'+q).once('value')).val():(await R('usernames/'+q.toLowerCase()).once('value')).val();if(!uid)return null;const u=(await R('users/'+uid).once('value')).val();return u?{uid,...u}:null}
async function tfUser(){const f=await lookup($('tf-to').value);if(!f)return toast('Pengguna tidak ditemukan');if(f.uid===me.uid)return toast('Tidak bisa TF ke diri sendiri');const a=Number($('tf-amt').value);
 try{await debit(a);await pay(f.uid,a,$('tf-note').value);await log('tf',{to:f.uid,amount:a});await notify(f.uid,'Dana masuk',`${prof.name} mengirim ${rp(a)}`);toast(`Terkirim ${rp(a)} ke ${f.name}`)}catch(e){toastE(e)}}
async function transferShares(){
 const cid=prompt('ID perusahaan tujuan saham'),to=await lookup(prompt('ID / nama penerima')),pct=r2(Number(prompt('Persen saham yang dikirim')));
 const c=D.companies[cid];if(!c||!to||to.uid===me.uid||!(pct>0)||pct>Number(c.owners?.[me.uid]||0))return toast('Data transfer saham tidak valid.');
 try{await moveShares(cid,me.uid,to.uid,pct);await notify(to.uid,'Transfer saham masuk',`${prof.name} mengirim ${pct}% saham ${c.name}`);await log('share-transfer',{company:cid,to:to.uid,pct});toast('Transfer saham berhasil dan terlihat di Firebase.')}catch(e){toastE(e)}
}
async function transferCoin(){
 const assetId=prompt('ID aset coin (coin:...)'),to=await lookup(prompt('ID / nama penerima')),qty=Number(prompt('Jumlah coin yang dikirim'));
 const pos=state.portfolio[assetId];if(!to||to.uid===me.uid||!pos||!Number.isFinite(qty)||qty<=0||qty>Number(pos.quantity||0))return toast('Data transfer coin tidak valid.');
 const ref=R('coinTransferRequests').push();
 try{await ref.set({from:me.uid,fromName:prof.name,to:to.uid,toName:to.name,assetId,quantity:qty,status:'pending',createdAt:TS});await notify(to.uid,'Permintaan transfer coin',`${prof.name} mengajukan transfer ${qty} coin; menunggu validasi admin.`);toast('Request transfer coin dibuat. Coin belum berpindah sampai admin menyetujui.')}catch(e){toastE(e)}
}
function listenCoinTransfers(){const ref=R('coinTransfers/'+me.uid);ref.on('child_added',async snap=>{const x=snap.val();if(!x?.assetId||!Number(x.quantity))return;const old=state.portfolio[x.assetId]||{quantity:0,avgCost:0};state.portfolio[x.assetId]={quantity:Number(old.quantity||0)+Number(x.quantity),avgCost:Number(old.avgCost||0)};persist();await snap.ref.remove();toast(`Coin masuk: ${x.quantity}`)});offs.push(()=>ref.off())}
function listenCoinApprovals(){const ref=R('coinTransferApprovals/'+me.uid);const cb=async snap=>{const x=snap.val();if(!x?.requestId||x.status!=='approved')return;const receipt=await R('coinTransferReceipts/'+me.uid+'/'+x.requestId).once('value');if(receipt.exists())return;if(x.role==='sender'){const pos=state.portfolio[x.assetId];if(!pos||Number(pos.quantity||0)<Number(x.quantity)){toast('Transfer disetujui, tetapi kepemilikan lokal tidak mencukupi. Hubungi admin.');return}pos.quantity-=Number(x.quantity);if(pos.quantity<1e-10)delete state.portfolio[x.assetId];persist()}else if(x.role==='recipient'){const old=state.portfolio[x.assetId]||{quantity:0,avgCost:0};state.portfolio[x.assetId]={quantity:Number(old.quantity||0)+Number(x.quantity),avgCost:Number(old.avgCost||0)};persist()}await R('coinTransferReceipts/'+me.uid+'/'+x.requestId).set({at:TS,role:x.role});toast(x.role==='sender'?'Debit coin disahkan admin.':`Coin masuk: ${x.quantity}`)};ref.on('child_added',cb);offs.push(()=>ref.off('child_added',cb))}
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
const profCard=(u,x)=>`<div class="sg-card"><b>${esc(x.name)}</b> <span class="sg-muted">ID ${esc(x.pid)}</span>${u!==me.uid?`<div class="sg-row"><button class="sg-btn" onclick="SG.privateChat('${u}')">Chat pribadi</button>${!D.friends[u]?`<button class="sg-btn" onclick="SG.addFriend('${u}')">Tambah teman</button>`:''}<button class="sg-btn red" onclick="SG.reportUser('${u}')">Laporkan</button></div>`:''}${D.friends[u]?' <div class="sg-muted">Sudah berteman</div>':''}</div>`;
async function addFriend(u){try{await R('friendReq/'+u+'/'+me.uid).set({name:prof.name,pid:prof.pid,ts:TS});await notify(u,'Permintaan pertemanan',prof.name+' ingin berteman');toast('Permintaan terkirim')}catch(e){toastE(e)}}
async function reportUser(u){const reason=prompt('Alasan laporan untuk admin (minimal 10 karakter)');if(!reason||reason.trim().length<10)return toast('Jelaskan laporan minimal 10 karakter.');const ref=R('helpRequests').push();try{await ref.set({type:'account-report',reporter:me.uid,reporterName:prof.name,target:u,targetName:name(u),reason:reason.trim().slice(0,1000),status:'open',createdAt:TS});toast('Laporan dikirim ke admin. Admin dapat membuka sidang privat dari laporan ini.')}catch(e){toastE(e)}}
async function acceptFriend(u){await R('friends/'+me.uid+'/'+u).set(true);await R('friends/'+u+'/'+me.uid).set(true);await R('friendReq/'+me.uid+'/'+u).remove();await notify(u,'Pertemanan',prof.name+' menerima')}
const rejectFriend=u=>R('friendReq/'+me.uid+'/'+u).remove();
async function sendChat(){const t=$('ch-in').value.trim().slice(0,300);if(!t||frozen())return;$('ch-in').value='';await R('chat/global').push({uid:me.uid,name:prof.name,pid:prof.pid,text:t,ts:TS})}
const showUser=u=>{const x=D.users[u];if(x)modal(profCard(u,x))};

/* ---------- Perusahaan bareng & saham ---------- */
const mine=()=>Object.entries(D.companies).filter(([,c])=>c.owners?.[me.uid]>0);
async function createCompany(){
 const n=$('co-name').value.trim(),cap=Number($('co-cap').value)||0,hq=$('co-hq')?.value;
 const asset=(state.ownedAssets||[]).find(a=>a.id===hq&&a.category==='Gedung'&&!a.locked&&!a.usedBy);
 if(n.length<3)return toast('Nama perusahaan min. 3 huruf');
 if(!asset)return toast('PT wajib memiliki satu gedung sendiri yang belum dipakai.');
 if(Object.values(D.companies).some(c=>c.name.toLowerCase()===n.toLowerCase()))return toast('Nama perusahaan sudah ada');
 const fee=120000000,total=fee+Math.max(0,cap);if(state.balance<total)return toast(`Saldo kurang. Biaya PT Rp120 juta + modal ${rp(cap)}.`);
 try{await debit(total);const k=R('companies').push().key;await R('companies/'+k).set({name:n,founder:me.uid,headquartersId:asset.id,registrationFee:fee,owners:{[me.uid]:100},sharesIssued:100000,balance:cap,created:TS});asset.locked=true;asset.usedBy='company:'+k;txAdd?.('Pendirian PT '+n,total,'out','Registrasi PT');persist?.();await log('co-new',{company:k,amount:cap,fee,headquartersId:asset.id});toast('PT didirikan. Gedung terkunci dan saham awal 100% menjadi milikmu.')}catch(e){await R('wallets/'+me.uid+'/balance').transaction(v=>(v||0)+total);toastE(e)}}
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

/* ---------- Render ---------- */
const TABS=[['friends','Teman'],['chat','Chat global'],['tf','TF'],['co','Perusahaan'],['market','Saham'],['news','Berita'],['notif','Notifikasi'],['live','Sidang live'],['court','Sidang']];
function render(){const body=$('sg-body');if(!body||!me||!$('page-social')?.classList.contains('active'))return;
 const activeCourts=Object.entries(D.cases).filter(([,c])=>c&&c.status!=='selesai'&&c.status!=='Selesai'&&!c.roomClosed).length,unreadCourts=Object.keys(D.cases).filter(courtUnread).length,ub=courtUnreadBreakdown();const tabs=TABS.concat(isAdmin()?[['admin','Admin'],['topupRequests','Permintaan saldo']]:[]);$('sg-tabs').innerHTML=tabs.map(([k,l])=>`<button class="${k===tab?'on':''}" onclick="SG.tab('${k}')">${k==='court'?'Sidang Saya':l}${k==='notif'?' ('+Object.values(D.notifs).filter(n=>!n.read).length+')':''}${k==='court'?' · aktif '+activeCourts+(unreadCourts?' · pesan '+ub.messages+' · bukti '+ub.evidence+' · putusan '+ub.decisions:''):''}</button>`).join('');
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
tf:()=>`<div class="sg-card"><h3>Transfer ke pengguna</h3><div class="sg-row"><input id="tf-to" placeholder="ID / nama akun"><input id="tf-amt" type="number" placeholder="Nominal"></div><div class="sg-row"><input id="tf-note" placeholder="Catatan"><button class="sg-btn" onclick="SG.tfUser()">Kirim</button></div><div class="sg-row"><button class="sg-btn ghost" onclick="SG.transferShares()">Kirim saham perusahaan</button><button class="sg-btn ghost" onclick="SG.transferCoin()">Kirim coin</button></div></div>
<div class="sg-card"><h3>Setor ke perusahaan</h3><div class="sg-row"><select id="tf-co">${Object.entries(D.companies).map(([k,c])=>`<option value="${k}">${esc(c.name)}</option>`).join('')}</select><input id="tf-camt" type="number" placeholder="Nominal"><button class="sg-btn" onclick="SG.tfCompany()">Setor</button></div></div>`,
co:()=>`<div class="sg-card"><h3>Dirikan PT (saham awal 100% milikmu)</h3><p class="sg-muted">Wajib punya gedung sendiri yang belum dipakai. Biaya pendaftaran Rp120 juta, lalu kamu dapat mengatur modal awal.</p><div class="sg-row"><input id="co-name" placeholder="Nama perusahaan"><select id="co-hq">${(state.ownedAssets||[]).filter(a=>a.category==='Gedung'&&!a.locked&&!a.usedBy).map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')||'<option value="">Belum ada gedung tersedia</option>'}</select><input id="co-cap" type="number" placeholder="Modal awal (Rp)"><button class="sg-btn" onclick="SG.createCompany()">Bayar & dirikan</button></div></div>`+
 mine().map(([k,c])=>`<div class="sg-card"><h3>${esc(c.name)} ${c.frozen?'<span class="sg-muted">(DIBEKUKAN: '+esc(c.frozen.reason)+')</span>':''}</h3><div class="sg-muted">Pemilik: ${coName(c.owners)}</div><div>Kas: <b>${rp(c.balance)}</b></div><div class="sg-row"><button class="sg-btn ghost" onclick="SG.letter('${k}')">Surat</button><button class="sg-btn ghost" onclick="SG.invitePartner('${k}')">Ajak bisnis bareng</button><button class="sg-btn ghost" onclick="SG.coPay('${k}')">TF dari perusahaan</button><button class="sg-btn ghost" onclick="SG.listShares('${k}')">Jual saham</button><button class="sg-btn ghost" onclick="SG.newAuction('${k}')">Lelang saham</button></div></div>`).join(''),
market:()=>`<div class="sg-card"><h3>Saham dijual</h3>${Object.entries(D.listings).filter(([,l])=>l.status==='open').map(([k,l])=>`<div class="sg-row"><b>${l.pct}%</b> ${esc(D.companies[l.cid]?.name)} dari ${esc(name(l.seller))} — ${rp(l.price)}${l.seller===me.uid?`<button class="sg-btn red" onclick="SG.cancelListing('${k}')">Batal</button>`:`<button class="sg-btn" onclick="SG.buyListing('${k}')">Beli</button>`}</div>`).join('')||'<p class="sg-muted">Kosong.</p>'}</div>
<div class="sg-card"><h3>Lelang saham</h3>${Object.entries(D.auctions).filter(([,a])=>a.status==='open').map(([k,a])=>{const end=a.endsAt<=now();return`<div class="sg-row"><b>${a.pct}%</b> ${esc(D.companies[a.cid]?.name)} · tertinggi ${a.top?rp(a.top.amt)+' ('+esc(a.top.name)+')':'belum ada (awal '+rp(a.start)+')'} · ${end?'berakhir':'sampai '+new Date(a.endsAt).toLocaleTimeString('id-ID')}${end?(a.seller===me.uid||a.top?.uid===me.uid?`<button class="sg-btn" onclick="SG.settle('${k}')">Selesaikan</button>`:''):a.seller!==me.uid?`<button class="sg-btn" onclick="SG.bid('${k}')">Tawar</button>`:''}</div>`}).join('')||'<p class="sg-muted">Kosong.</p>'}</div>`,
news:()=>Object.values(D.news).sort((a,b)=>b.ts-a.ts).map(n=>`<div class="sg-card"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="sg-muted">${n.company?'Berdampak pada '+esc(D.companies[n.company]?.name||'perusahaan')+' ('+n.effectPct+'%)':'Umum'}</span></div>`).join('')||'<p class="sg-muted">Belum ada berita.</p>',
notif:()=>{Object.entries(D.notifs).forEach(([k,n])=>{if(!n.read)R('notifications/'+me.uid+'/'+k+'/read').set(true)});return Object.values(D.notifs).sort((a,b)=>b.ts-a.ts).map(n=>`<div class="sg-card"><b>${esc(n.title)}</b><br>${esc(n.body)}</div>`).join('')||'<p class="sg-muted">Kosong.</p>'},
	 live:()=>Object.entries(D.liveCourts).filter(([,x])=>x?.live===true).map(([k,x])=>`<div class="sg-card"><h3><span class="admin-live-badge">LIVE</span> ${esc(x.title||'Sidang live')}</h3><p class="sg-muted">Siaran chat real-time dibuka oleh admin sejak ${new Date(x.startedAt||Date.now()).toLocaleString('id-ID')}.</p><button class="sg-btn" onclick="SG.openCourtRoom('${k}')">Tonton chat live</button></div>`).join('')||'<p class="sg-muted">Belum ada sidang live.</p>',
	 court:()=>Object.entries(D.cases).filter(([,c])=>isAdmin()||c.participants?.[me.uid]).map(([k,c])=>courtCard(k,c)+(isAdmin()?`<button class="sg-btn ghost" onclick="SG.toggleCourtLive('${k}')">${D.liveCourts?.[k]?.live?'Hentikan live':'Mulai live'}</button><select class="sg-btn" onchange="this.value&&SG.setCourtStatus('${k}',this.value)"><option value="">Ubah status</option><option>dipanggil</option><option>pemeriksaan</option><option>bukti dikumpulkan</option><option>pembelaan</option><option>menunggu putusan</option><option>banding</option>${!c.decision?'<option>selesai</option>':''}</select>${!c.decision?`<button class="sg-btn" onclick="SG.caseDecide('${k}')">Putuskan perkara</button>`:''}`:'')).join('')||'<p class="sg-muted">Tidak ada sidang untuk akun ini.</p>'};
  window.SG={google:googleLogin,submit,setMode,showPw,obNext,obBack,obGoal,obColor,close,openCourtRoom,courtMessage,courtEvidence,courtClaim,courtDefense,courtExamination,courtAppeal,tab:k=>{tab=k;render()},search,addFriend,acceptFriend,rejectFriend,send:sendChat,showUser,reportUser,tfUser,tfCompany,transferCoin,coPay,createCompany,invitePartner,acceptInvite,declineInvite,letter,listShares,buyListing,cancelListing,newAuction,bid,settle};
window.SGX={R,TS,D,esc,rp,name,lookup,audit,notify,now,$,coName,V,me:()=>me,render:()=>render()};
Object.keys(window).filter(k=>/^(admin|setAssetSpeedFromAdmin)/.test(k)&&typeof window[k]==='function').forEach(k=>{const f=window[k];window[k]=function(){if(!D.isAdmin)return toast('Khusus admin.');return f.apply(this,arguments)}});
setInterval(()=>{if(me&&tab==='market'&&$('page-social')?.classList.contains('active'))render()},15000);
window.SG=window.SG||{};window.SG.switchAccount=()=>{close();auth.signOut()};window.SG.go=p=>{close();navigate(p)};

})();
