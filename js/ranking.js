/* Peringkat nyata antar akun: kekayaan = saldo wallet (diverifikasi rules) + porsi kas perusahaan; kejujuran = trustScores */
(()=>{
const $=id=>document.getElementById(id),F=()=>window.DKFirebase,rp=n=>'Rp '+Math.round(Number(n||0)).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tab='wealth',board={},trust={},wired='',offs=[];
const score=u=>Math.max(0,Math.min(100,Number(trust[u]??50)));
const wealth=u=>Object.values(window.D?.companies||{}).reduce((a,c)=>a+Number(c.balance||0)*Number(c.owners?.[u]||0)/100,Number(board[u]?.balance||0));
/* nilai sama = nomor peringkat sama */
function ranked(ids,val){let rank=0,prev;return ids.map(u=>({u,v:val(u)})).sort((a,b)=>b.v-a.v).map((x,i)=>{if(x.v!==prev){rank=i+1;prev=x.v}return{...x,rank}})}
function render(){
 const host=$('wealth-ranking-list'),me=F()?.me?.uid;if(!host||!me)return;
 const users=window.D?.users||{},all=Object.keys(users),honest=tab==='trust';
 const ids=honest?all:all.filter(u=>board[u]),rows=ranked(ids,honest?score:wealth),mine=rows.find(r=>r.u===me);
 $('wealth-rank-title').textContent=mine?`Posisi kamu: #${mine.rank} dari ${rows.length}`:'Kamu tidak ikut peringkat ini';
 $('wealth-me-total').innerHTML=`${mine?(honest?mine.v+'%':rp(mine.v)):'-'}<small>${honest?'skor kejujuran':'total kekayaan'}</small>`;
 document.querySelectorAll('#rank-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.t===tab));
 const rest=all.length-ids.length;
 host.innerHTML=(rows.map(({u,v,rank})=>`<div class="wealth-row ${u===me?'me':''}"><div class="wealth-rank">#${rank}</div><div class="wealth-person"><span class="wealth-avatar">${esc(String(users[u].name||'?').slice(0,2).toUpperCase())}</span><div><b>${esc(users[u].name)}${u===me?' (kamu)':''}</b><small>ID ${esc(users[u].pid)}${window.D.status?.[u]?.frozen?' · dibekukan':''}</small></div></div><div class="wealth-amount">${honest?v+'%':rp(v)}${honest&&u!==me?`<button class="rank-rate" data-u="${esc(u)}">Nilai</button>`:''}</div></div>`).join('')||'<div class="empty">Belum ada akun tercatat.</div>')+(rest>0?`<p class="subtle">${rest} akun belum tercatat saldonya.</p>`:'');
}
window.renderRanking=render;
function wire(uid){
 offs.forEach(f=>f());offs=[];board={};trust={};
 const on=(path,fn)=>{const r=F().R(path),cb=s=>fn(s.val());r.on('value',cb,e=>console.warn(path,e.code));offs.push(()=>r.off('value',cb))};
 on('leaderboard',v=>{board=v||{};render()});
 on('trustScores',v=>{trust=v||{};render()});
 on(`wallets/${uid}/balance`,v=>{if(v!==null&&!window.D?.isAdmin)F().R('leaderboard/'+uid).set({balance:v,ts:F().TS}).catch(()=>{})});
}
setInterval(()=>{const uid=F()?.me?.uid||'';if(uid!==wired){wired=uid;if(uid)wire(uid);else{offs.forEach(f=>f());offs=[]}}if($('page-ranking')?.classList.contains('active'))render()},1500);
const nav0=window.navigate;window.navigate=function(p){const r=nav0.apply(this,arguments);if(p==='ranking')render();return r};
const list=$('wealth-ranking-list');
list?.addEventListener('click',e=>{const b=e.target.closest('.rank-rate');if(b)window.DKEconomy?.rate(b.dataset.u)});
list?.closest('.screen-card')?.insertAdjacentHTML('beforebegin','<div class="filter-row" id="rank-tabs"><button class="filter-chip" data-t="wealth">Terkaya</button><button class="filter-chip" data-t="trust">Paling jujur</button></div>');
$('rank-tabs')?.addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;render()}});
})();
