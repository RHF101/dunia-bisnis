/* Data pemain tersimpan di akun (bukan hanya di HP). Satu akun aktif di satu perangkat agar tidak saling timpa. */
(()=>{
const KEYS=['tx','cart','favorites','portfolio','watchlist','ownedAssets','businesses','companies','rentals','checks','cards','businessCycle','foodWarehouse','vehicleWarehouse','cardThemes','qrisHistory','taxLedger','taxTotal','profile'];
const F=()=>window.DKFirebase,dev=Math.random().toString(36).slice(2,12);
let uid='',ready=false,last='',timer=0,off=null,adm=null;
const pack=()=>JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,state[k]])));
function upload(){if(!ready)return;const j=pack();if(j===last)return;last=j;
 F().R('userData/'+uid).set(adm?{json:j,ts:F().TS,adm}:{json:j,ts:F().TS}).catch(e=>{last='';console.warn('simpan akun',e.code);toast('Data akun gagal disimpan ke server.')})}
const base=window.persist;
window.persist=function(){const r=base.apply(this,arguments);if(ready){clearTimeout(timer);timer=setTimeout(upload,800)}return r};
function lock(){ready=false;businessAutoEnabled=false;
 if(document.getElementById('dev-lock'))return;
 document.body.insertAdjacentHTML('beforeend','<div id="dev-lock"><div><b>Akun ini sedang dipakai di perangkat lain</b><p>Supaya data tidak bentrok, hanya satu perangkat yang aktif.</p><button class="btn" onclick="location.reload()">Pakai di perangkat ini</button></div></div>')}
async function start(u){
 uid=u;const prev=localStorage.getItem('dompetku_owner_uid');
 if(prev&&prev!==u){Object.keys(localStorage).filter(k=>k.startsWith('dompetku_')).forEach(k=>localStorage.removeItem(k));localStorage.setItem('dompetku_owner_uid',u);return location.reload()}
 localStorage.setItem('dompetku_owner_uid',u);
 try{
  await F().R('session/'+u).set(dev);
  const data=(await F().R('userData/'+u).once('value')).val();if(uid!==u)return;
  adm=data?.adm||null;if(data?.json){const d=JSON.parse(data.json);for(const k of KEYS)if(d[k]!==undefined)state[k]=d[k];last=data.json;hydrateCompanyAssets();window.persist()}
  ready=true;upload();
  const ref=F().R('session/'+u),cb=s=>{if(s.val()&&s.val()!==dev)lock()};ref.on('value',cb);const ar=F().R('userData/'+u+'/adm'),ac=s=>{if((s.val()||null)!==adm){ready=false;location.reload()}};ar.on('value',ac);off=()=>{ref.off('value',cb);ar.off('value',ac)}
 }catch(e){console.warn('muat akun',e.code||e.message);toast('Data akun belum bisa dimuat. Cek rules database.')}}
setInterval(()=>{const u=F()?.me?.uid||'';if(u===uid)return;off?.();off=null;ready=false;last='';uid=u;if(u)start(u)},1000);
})();
