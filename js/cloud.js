/* Sinkronisasi Firebase atomik: koleksi besar ditulis sebagai child node agar aman untuk banyak HP. */
(()=>{
  const F=()=>window.DKFirebase;
  const SCALARS=['cart','favorites','watchlist','rentals','checks','cards','businessCycle','foodWarehouse','vehicleWarehouse','cardThemes','qrisHistory','taxLedger','taxTotal','profile','marketPrices','marketChanges','marketSpeed','marketAssetSpeed','marketVersion'];
  const uidKey=()=>F()?.me?.uid||'';
  const safeKey=k=>encodeURIComponent(String(k)).replace(/\./g,'%2E');
  const idOf=(x,prefix)=>{if(x&&x.id)return String(x.id);const raw=JSON.stringify(x||{});let h=0;for(let i=0;i<raw.length;i++)h=((h<<5)-h+raw.charCodeAt(i))|0;return `${prefix}-${Math.abs(h).toString(36)}`};
  let uid='',ready=false,loading=false,timer=0,off=[],last={scalars:'',portfolio:{},businesses:{},companies:{},rentals:{},tx:{}};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const stateScalars=()=>Object.fromEntries(SCALARS.map(k=>[k,state[k]]));
  function normalize(){
    state.portfolio=state.portfolio&&typeof state.portfolio==='object'&&!Array.isArray(state.portfolio)?state.portfolio:{};
    for(const [k,v] of Object.entries(state.portfolio))if(v&&typeof v==='object'&&!v.id)v.id=k;
    for(const list of ['businesses','companies','rentals']){state[list]=Array.isArray(state[list])?state[list]:[];state[list].forEach((x,i)=>{if(x&&!x.id)x.id=idOf(x,list.slice(0,-1)+'-'+i)})}
    state.tx=Array.isArray(state.tx)?state.tx:[];state.tx.forEach((x,i)=>{if(x&&!x.id)x.id=idOf(x,'tx-'+i)});
  }
  function applyScalars(v){for(const k of SCALARS)if(v&&Object.prototype.hasOwnProperty.call(v,k))state[k]=v[k]}
  function applyCollection(name,v){
    if(name==='portfolio'){state.portfolio={};for(const [key,x] of Object.entries(v||{})){if(!x)continue;const id=x.assetId||x.id||decodeURIComponent(key);state.portfolio[id]={...x,assetId:id,id:x.id||id}}}
    else if(name==='tx')state.tx=Object.values(v||{}).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    else state[name]=Object.values(v||{});
  }
  function snapshotItems(name){
    const src=name==='portfolio'?Object.values(state.portfolio||{}):(state[name]||[]);const out={};for(const x of src){if(!x)continue;const id=name==='portfolio'?(x.assetId||x.id):idOf(x,name.slice(0,-1));out[safeKey(id)]={...clone(x),...(name==='portfolio'?{assetId:id}:{}),id:x.id||id};}return out;
  }
  async function syncCollection(name){
    const now=snapshotItems(name),old=last[name]||{},updates={};for(const [k,v] of Object.entries(now))if(JSON.stringify(v)!==JSON.stringify(old[k]))updates[`userState/${uid}/${name}/${k}`]=v;for(const k of Object.keys(old))if(!now[k])updates[`userState/${uid}/${name}/${k}`]=null;if(Object.keys(updates).length)await F().R('').update(updates);last[name]=now}
  async function upload(){
    if(!ready||loading||!uid)return;normalize();
    const scalar=JSON.stringify(stateScalars());if(scalar!==last.scalars){await F().R(`userState/${uid}/meta`).update(stateScalars());last.scalars=scalar}
    await Promise.all(['portfolio','businesses','companies','rentals','tx'].map(syncCollection));
  }
  const base=window.persist;window.persist=function(){const r=base.apply(this,arguments);if(ready){clearTimeout(timer);timer=setTimeout(()=>upload().catch(e=>{console.warn('Firebase atomik',e.code||e.message);toast('Sebagian data belum tersimpan ke Firebase.')}),350)}return r};
  async function start(u){
    uid=u;ready=false;loading=true;last={scalars:'',portfolio:{},businesses:{},companies:{},rentals:{},tx:{}};
    try{
      const root=(await F().R(`userState/${u}`).once('value')).val()||{},legacy=(await F().R(`userData/${u}`).once('value')).val();
      if(root.meta)applyScalars(root.meta);else applyScalars(root);
      for(const n of ['portfolio','businesses','companies','rentals','tx'])if(root[n])applyCollection(n,root[n]);
      const migrating=!Object.keys(root).length&&!!legacy?.json||(!root.meta&&Object.keys(root).length>0);
      if(!Object.keys(root).length&&legacy?.json){const d=JSON.parse(legacy.json);for(const k of SCALARS)if(d[k]!==undefined)state[k]=d[k];for(const n of ['portfolio','businesses','companies','rentals','tx'])if(d[n]!==undefined)state[n]=d[n];}
      normalize();ready=true;loading=false;last.scalars=migrating?'':JSON.stringify(stateScalars());for(const n of ['portfolio','businesses','companies','rentals','tx'])last[n]=migrating?{}:snapshotItems(n);if(migrating)await upload();renderAll();
      const listeners=[
        ['meta',s=>{if(!loading){applyScalars(s.val()||{});renderAll()}}],
        ['portfolio',s=>{if(!loading){applyCollection('portfolio',s.val()||{});renderAll()}}],
        ['businesses',s=>{if(!loading){applyCollection('businesses',s.val()||{});renderAll()}}],
        ['companies',s=>{if(!loading){applyCollection('companies',s.val()||{});renderAll()}}],
        ['rentals',s=>{if(!loading){applyCollection('rentals',s.val()||{});renderAll()}}],
        ['tx',s=>{if(!loading){applyCollection('tx',s.val()||{});renderAll()}}]
      ];for(const [path,cb] of listeners){const r=F().R(`userState/${u}/${path}`);r.on('value',cb);off.push(()=>r.off('value',cb))}
    }catch(e){ready=false;loading=false;console.warn('Firebase load',e.code||e.message);toast('Data Firebase belum bisa dimuat. Cek rules/koneksi.')}
  }
  setInterval(()=>{const u=uidKey();if(u===uid)return;off.forEach(f=>f());off=[];uid=u;last={};if(u)start(u)},1000);
})();
