/* Server-first sync: tidak ada data aplikasi yang disimpan di localStorage. */
(()=>{
  const F=()=>window.DKFirebase;
  const KEYS=['tx','cart','favorites','portfolio','watchlist','ownedAssets','businesses','companies','rentals','checks','cards','businessCycle','foodWarehouse','vehicleWarehouse','cardThemes','qrisHistory','taxLedger','taxTotal','profile','marketPrices','marketChanges','marketSpeed','marketAssetSpeed','marketVersion'];
  let uid='',ready=false,last='',timer=0,off=null,loading=false;
  const pack=()=>JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,state[k]])));
  const upload=()=>{if(!ready||loading)return;const json=pack();if(json===last)return;last=json;F().R('userData/'+uid).set({json,ts:F().TS}).catch(e=>{last='';console.warn('Firebase sync',e.code);toast('Data belum tersimpan ke Firebase.')})};
  const base=window.persist;
  window.persist=function(){const r=base.apply(this,arguments);if(ready){clearTimeout(timer);timer=setTimeout(upload,500)}return r};
  async function start(u){
    uid=u; ready=false; loading=true;
    try{
      const snap=await F().R('userData/'+u).once('value');
      const data=snap.val();
      if(data?.json){const d=JSON.parse(data.json);for(const k of KEYS)if(d[k]!==undefined)state[k]=d[k];hydrateCompanyAssets();}
      ready=true; loading=false; last=pack(); renderAll(); upload();
      const ref=F().R('userData/'+u), cb=s=>{const v=s.val();if(!v?.json||v.json===last||loading)return;try{const d=JSON.parse(v.json);for(const k of KEYS)if(d[k]!==undefined)state[k]=d[k];last=v.json;hydrateCompanyAssets();renderAll()}catch(e){console.warn('Firebase merge',e)}};
      ref.on('value',cb); off=()=>ref.off('value',cb);
    }catch(e){loading=false;console.warn('Firebase load',e.code||e.message);toast('Data Firebase belum bisa dimuat. Cek rules/koneksi.')}
  }
  setInterval(()=>{const u=F()?.me?.uid||'';if(u===uid)return;off?.();off=null;uid=u;last='';if(u)start(u)},1000);
})();
