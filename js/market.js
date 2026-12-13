/* Pasar bersama: satu harga untuk semua perangkat. Perangkat mana pun yang online boleh memajukan 1 tick per 5 detik. */
(()=>{
const F=()=>window.DKFirebase,TICK=5000;
/* periode: [node riwayat, ukuran bucket ms, jumlah titik] */
const RES={'1H':['m1',6e4,60],'1D':['m30',18e5,48],'1W':['h3',108e5,56],'1M':['h12',432e5,60],'1Y':['w1',6048e5,52]};
const key=id=>id.replace(/\./g,'~'),shared=()=>investmentAssets.filter(a=>!a.isCompany);
let live=null,hist={},offset=0,wired='',offs=[],busy=false,got=false;
const now=()=>Date.now()+offset;

function repaint(){const p=getCurrentPage();
 if(p==='invest')renderInvestment();
 if(p==='asset-detail'&&!['trade-amount','trade-quantity'].includes(document.activeElement?.id))renderAssetDetail();
 if(p==='news')renderNews()}
function apply(){if(!live?.prices)return;
 for(const a of shared()){const k=key(a.id);if(live.prices[k]>0){state.marketPrices[a.id]=live.prices[k];state.marketChanges[a.id]=Number(live.changes?.[k]||0)}}
 repaint()}

/* hanya fungsi murni: titik grafik dari riwayat + harga sekarang */
function points(buckets,size,count,price,t){
 const list=Object.values(buckets||{}).filter(x=>x&&x.p&&x.t>t-size*count).sort((a,b)=>a.t-b.t);
 return{list,now:t,price}}
function series(id,period,price){const[res,size,count]=RES[period]||RES['1D'],k=key(id),t=now();
 const{list}=points(hist[res],size,count,price,t),v=[],times=[];
 for(const b of list)if(b.p[k]>0){v.push(b.p[k]);times.push(b.t)}
 v.push(price);times.push(t);
 /* Bagian sebelum pencatatan dimulai diisi pola grafik lama (rumus, sama di semua HP), lalu tergeser oleh data asli */
 const gap=times[0]-(t-size*count);
 if(gap>size){const a=assetById(id),seed=[...a.symbol].reduce((x,c)=>x+c.charCodeAt(0),0)+period.length*13,scale={'1H':.004,'1D':.012,'1W':.028,'1M':.075,'1Y':.20}[period]||.012;
  const wave=i=>{const x=i/51;return 1+scale*(Math.sin(i*.39+seed)*.24+Math.sin(i*.145+seed*.53)*.38+Math.cos(i*.071+seed*.3)*.21+(x-.48)*(a.change/100*.38))};
  const n=Math.max(1,Math.min(51,Math.round(51*gap/(size*count)))),first=v[0],t1=times[0],pv=[],pt=[];
  for(let i=51-n;i<51;i++){pv.push(first*wave(i)/wave(51));pt.push(t1-gap*(51-i)/n)}
  v.unshift(...pv);times.unshift(...pt)}
 return{values:v,times}}
function labels(times){const a=times[0],b=times[times.length-1];return[0,1,2,3,4].map(i=>{if(i===4)return'Sekarang';const d=new Date(a+(b-a)*i/4);
 return b-a<=864e5*1.5?d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})})}

function next(cur){const t=now();if(cur&&t-cur.ts<TICK)return;
 const prices={...(cur?.prices||{})},changes={...(cur?.changes||{})};
 for(const a of shared()){const k=key(a.id),p=Number(prices[k]||a.price),step=marketStepFor(a),move=(Math.random()-.5)*2*step,cap=assetSpeedFor(a)==='fast'?12:8;
  prices[k]=Math.max(a.price*.01,p*(1+move));changes[k]=Math.max(-cap,Math.min(cap,Number(changes[k]??a.change)+move*100))}
 return{prices,changes,ts:Math.round(t)}}
async function tick(){
 if(!F()?.me||busy||!got||(live&&now()-live.ts<TICK))return;busy=true;
 try{const r=await F().R('market/live').transaction(next);
  if(r.committed){const v=r.snapshot.val(),t=v.ts;
   for(const[res,size,count]of Object.values(RES)){const b=Math.floor(t/size);if(hist[res]?.[b])continue;
    F().R(`market/history/${res}/${b}`).set({t,p:v.prices}).catch(()=>{});
    for(const old of Object.keys(hist[res]||{}))if(Number(old)<b-count)F().R(`market/history/${res}/${old}`).remove().catch(()=>{})}}
 }catch(e){console.warn('pasar',e.code||e.message)}finally{busy=false}}
function wire(){
 offs.forEach(f=>f());offs=[];live=null;hist={};got=false;
 const on=(ref,fn)=>{const cb=s=>fn(s.val());ref.on('value',cb,e=>console.warn('pasar',e.code));offs.push(()=>ref.off('value',cb))};
 on(F().R('.info/serverTimeOffset'),v=>offset=Number(v||0));
 on(F().R('market/live'),v=>{live=v;got=true;apply()});
 for(const[res,,count]of Object.values(RES))on(F().R('market/history/'+res).limitToLast(count+1),v=>{hist[res]=v||{};repaint()})}
window.DKMarket={series,labels};
setInterval(()=>{const uid=F()?.me?.uid||'';if(uid!==wired){wired=uid;if(uid)wire();else{offs.forEach(f=>f());offs=[];got=false}}tick()},1000);

/* harga pasar tidak lagi dibuat di HP masing-masing; hanya perusahaan lokal yang masih bergerak di sini */
window.moveMarketTick=function(){for(const a of investmentAssets.filter(x=>x.isCompany)){const step=marketStepFor(a);if(!step)continue;const m=(Math.random()-.5)*2*step;
 state.marketPrices[a.id]=Math.max(a.price*.01,investmentPrice(a)*(1+m));state.marketChanges[a.id]=Math.max(-3,Math.min(3,Number(state.marketChanges[a.id]??a.change)+m*100))}repaint()};
startMarketAuto();
window.simulateMarketMove=()=>toast('Harga bergerak otomatis dan sama untuk semua perangkat.');
const setPrice=window.adminSetMarketPrice;
window.adminSetMarketPrice=function(){setPrice.apply(this,arguments);
 if(!window.D?.isAdmin)return;const id=document.getElementById('admin-market-asset')?.value,a=shared().find(x=>x.id===id),p=Number(state.marketPrices[id]);
 if(a&&p>0)F().R('market/live/prices/'+key(id)).set(p).catch(()=>toast('Harga gagal disimpan ke server.'))};
})();
