/* Pusat Kendali owner + penjara + bunyi/animasi uang masuk */
(()=>{
const F=()=>window.DKFirebase,$=id=>document.getElementById(id),e=s=>escapeHTML(String(s??'')),rp=n=>'Rp '+Math.round(Number(n||0)).toLocaleString('id-ID');
const R=p=>F().R(p),val=async p=>(await R(p).once('value')).val(),num=m=>{const v=Math.floor(Number(prompt(m)));return Number.isSafeInteger(v)&&v>0&&v<=1e12?v:0};
let uid='',offs=[],sel='',q='',det=null,jail=null,audio=null;

/* bunyi khas + animasi saat TF masuk */
document.addEventListener('click',()=>{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume()},{once:true});
function ding(m){[880,1175,1568].forEach((f,i)=>{if(!audio)return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11;o.frequency.value=f;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.36)});
 document.body.insertAdjacentHTML('beforeend',`<div class="cash-pop"><b>+${rp(m.amount)}</b><span>dari ${e(m.fromName)}</span></div>`);const el=document.body.lastElementChild;setTimeout(()=>el.remove(),3200)}

function showJail(){const left=jail?jail.until-Date.now():0;let el=$('jail');
 if(left<=0||window.D?.isAdmin){el?.remove();return}
 if(!el){document.body.insertAdjacentHTML('beforeend','<div id="jail"></div>');el=$('jail')}
 el.innerHTML=`<div><h2>Kamu di penjara</h2><p>${e(jail.reason)}</p><b>${Math.floor(left/3600000)} jam ${Math.floor(left/60000)%60} menit ${Math.floor(left/1000)%60} detik</b></div>`}

/* ----- data pemain ----- */
async function load(u){const raw=await val('userData/'+u),d=raw?.json?JSON.parse(raw.json):{};det={u,d,bal:Number(await val('wallets/'+u+'/balance')||0)};draw()}
async function save(){const t=Date.now();await R('userData/'+det.u).set({json:JSON.stringify(det.d),ts:t,adm:t})}
const wallet=(u,fn)=>R('wallets/'+u+'/balance').transaction(v=>v===null?v:Math.max(0,fn(v)));
const give=(u,amount,note)=>R('inbox/'+u).push({from:uid,fromName:'Admin',amount,note,ts:F().TS});
const note=(u,title,body)=>R('notifications/'+u).push({title,body,ts:F().TS}).catch(()=>{});
const LISTS={ownedAssets:'Gedung, kendaraan & aset',businesses:'Usaha / cabang',rentals:'Sewa',checks:'Cek & surat',companies:'Perusahaan lokal',tx:'Histori transaksi'};
function takeItem(list,i){const item=det.d[list].splice(i,1)[0];
 if(list==='ownedAssets'){item.locked=false;item.usedBy=null}
 state[list]=[item,...(state[list]||[])]}
const sharesOf=u=>Object.entries(window.D?.companies||{}).filter(([,c])=>Number(c.owners?.[u])>0);
async function seizeShares(u,cid){await R('companies/'+cid+'/owners').transaction(o=>{if(!o||!o[u])return o;o[uid]=Number(o[uid]||0)+Number(o[u]);delete o[u];return o})}

const act={
 async set(){const v=num('Saldo baru');if(!v)return;await wallet(det.u,()=>v)},
 async send(){const v=num('Jumlah kirim');if(v)await give(det.u,v,prompt('Catatan')||'Kiriman admin')},
 async cut(){const v=num('Jumlah potongan');if(!v||!confirm('Potong '+rp(v)+'?'))return;await wallet(det.u,b=>b-v);note(det.u,'Saldo dipotong admin',rp(v))},
 async gift(){const cat=prompt('Jenis: Mobil, Rumah, Pulau, Gedung, atau Uang');if(!cat)return;
  if(cat.toLowerCase()==='uang'){const v=num('Nilai cek uang');if(v)await give(det.u,v,'Cek admin');return}
  const name=prompt('Nama '+cat);if(!name)return;const price=num('Nilai (Rp)');if(!price)return;
  (det.d.ownedAssets=det.d.ownedAssets||[]).unshift({id:'own'+Date.now().toString(36),productId:0,name,category:cat,price,image:'',locked:false,usedBy:null});await save();note(det.u,'Cek hadiah dari admin',cat+': '+name)},
 async take(list,i){if(!confirm('Rampas item ini?'))return;takeItem(list,Number(i));await save();window.persist()},
 async share(cid){if(confirm('Sita seluruh sahamnya di perusahaan ini?'))await seizeShares(det.u,cid)},
 async all(){if(prompt('Sita SEMUA saldo, aset, usaha, sewa, portofolio, dan saham. Ketik SITA')!=='SITA')return;const u=det.u;
  const r=await R('wallets/'+u+'/balance').transaction(v=>v===null?v:0);if(!r.committed)return;const got=det.bal;
  for(const l of ['ownedAssets','businesses','rentals','companies'])while(det.d[l]?.length)takeItem(l,0);
  det.d.checks=[];det.d.portfolio={};await save();for(const[cid]of sharesOf(u))await seizeShares(u,cid);
  if(got>0)await wallet(uid,b=>b+got);window.persist();note(u,'Aset disita','Saldo dan aset disita berdasarkan putusan sidang.')},
 async jail(){const n=num('Lama hukuman (angka)');if(!n)return;const day=confirm('OK = hari, Batal = jam');const reason=prompt('Putusan sidang / alasan');if(!reason)return;
  await R('jail/'+det.u).set({until:Date.now()+n*(day?864e5:36e5),reason});await news('Putusan sidang: '+(window.D.users[det.u]?.name||''),`${reason}. Dipenjara ${n} ${day?'hari':'jam'}.`)},
 async free(){await R('jail/'+det.u).remove()},
 async court(){const c=prompt('Dakwaan yang disidangkan');if(c){const who=window.D.users[det.u]?.name||'';await news('Sidang dibuka: '+who,c);note(det.u,'Kamu dipanggil sidang',c)}}
};
async function news(title,body){const list=JSON.parse(await val('shop/news')||'[]');list.unshift({id:'news'+Date.now().toString(36),title,body,assetId:'',assetName:'Pengumuman',impact:0,date:new Date().toISOString()});await R('shop/news').set(JSON.stringify(list.slice(0,100)))}

function rows(){const users=Object.entries(window.D?.users||{}).filter(([,x])=>(x.name+' '+x.pid).toLowerCase().includes(q.toLowerCase()));
 $('ctl-list').innerHTML=users.map(([u,x])=>`<button class="ctl-user" data-open="${e(u)}"><b>${e(x.name)}</b><small>ID ${e(x.pid)}</small></button>`).join('')||'<p class="subtle">Tidak ditemukan.</p>'}
function draw(){const h=$('ctl');if(!h)return;
 if(!sel){h.innerHTML=`<h2>Pusat Kendali</h2><input id="ctl-q" placeholder="Cari nama atau ID" value="${e(q)}"><button class="btn" data-news>Siarkan berita</button><div id="ctl-list"></div>`;rows();$('ctl-q').oninput=ev=>{q=ev.target.value;rows()};return}
 if(!det||det.u!==sel){h.innerHTML='<p>Memuat…</p>';return}
 const x=window.D.users[sel]||{},btn=(a,t)=>`<button class="btn secondary" data-a="${a}">${t}</button>`;
 const sec=(k,t)=>{const l=det.d[k]||[];return `<details><summary>${t} (${l.length})</summary>${l.map((it,i)=>`<div class="doc-row"><div><b>${e(it.name||it.title||it.id)}</b><small>${e(it.category||it.type||it.status||'')} ${rp(it.price??it.amount??0)}</small></div>${['tx','checks'].includes(k)?'':`<button data-a="take" data-x="${k}" data-y="${i}">Rampas</button>`}</div>`).join('')||'<p class="subtle">Kosong.</p>'}</details>`};
 h.innerHTML=`<button data-back>← Semua pemain</button><h2>${e(x.name)}</h2><p>ID ${e(x.pid)} · Saldo <b>${rp(det.bal)}</b></p><div class="ctl-actions">${btn('set','Atur saldo')}${btn('send','Kirim saldo')}${btn('cut','Potong')}${btn('gift','Buat cek / hadiah')}${btn('court','Gelar sidang')}${btn('jail','Penjarakan')}${btn('free','Bebaskan')}${btn('all','Sita semua')}</div>
 ${Object.entries(LISTS).map(([k,t])=>sec(k,t)).join('')}<details open><summary>Saham PT bersama (${sharesOf(sel).length})</summary>${sharesOf(sel).map(([cid,c])=>`<div class="doc-row"><div><b>${e(c.name)}</b><small>${e(c.owners[sel])}% · kas ${rp(c.balance)}</small></div><button data-a="share" data-x="${e(cid)}">Sita</button></div>`).join('')}</details>`}

$('page-admin')?.insertAdjacentHTML('afterbegin','<div id="ctl" class="screen-card"></div>');
$('ctl')?.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||!window.D?.isAdmin)return;
 try{if(b.dataset.open){sel=b.dataset.open;det=null;draw();await load(sel)}
  else if('back' in b.dataset){sel='';draw()}
  else if('news' in b.dataset){const t=prompt('Judul berita'),m=t&&prompt('Isi berita');if(m){await news(t,m);toast('Berita disiarkan.')}}
  else if(b.dataset.a){await act[b.dataset.a](b.dataset.x,b.dataset.y);await load(sel);toast('Selesai.')}
 }catch(err){toast('Gagal: '+(err.code||err.message))}});
const nav0=window.navigate;window.navigate=function(p){const r=nav0.apply(this,arguments);if(p==='admin'){sel='';draw()}return r};

function wire(){const on=(p,ev,fn)=>{const r=R(p),cb=s=>fn(s.val());r.on(ev,cb,x=>console.warn(p,x.code));offs.push(()=>r.off(ev,cb))};
 on('jail/'+uid,'value',v=>{jail=v;showJail()});
 on('inbox/'+uid,'child_added',m=>{if(m?.amount>0)ding(m)})}
setInterval(()=>{const u=F()?.me?.uid||'';if(u!==uid){offs.forEach(f=>f());offs=[];uid=u;jail=null;sel='';if(u)wire()}showJail()},1000);
})();
