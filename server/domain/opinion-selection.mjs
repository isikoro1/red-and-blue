// Pure selection policy; no HTTP or persistence dependency.
// Reconstruct previous draws from the stable seed and candidate snapshot.
export function selectOpinions(humans, cpus, seed, draw) {
 const ordered=(rows,salt)=>rows.map(row=>{
  let hash=salt>>>0;
  for(const ch of String(row.participant))hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
  return {row,hash};
 }).sort((a,b)=>a.hash-b.hash||Number(a.row.participant)-Number(b.row.participant)).map(x=>x.row);
 const pool=[...ordered(humans,parseInt(seed.slice(10,18),16)).map(row=>({row,cpu:false})),...ordered(cpus,parseInt(seed.slice(18,26),16)).map(row=>({row,cpu:true}))];
 let remaining=pool.slice(),previous=[],picked=[];
 for(let turn=1;turn<=draw;turn++){
  if(!remaining.length)remaining=pool.slice();
  const amount=Math.min(remaining.length,1+parseInt(seed.slice((turn-1)*2,turn*2),16)%2);
  picked=[];
  for(let i=0;i<amount;i++){
   let index=remaining.findIndex(x=>!previous.includes(x));
   if(index<0)index=0;
   picked.push(remaining.splice(index,1)[0]);
  }
  previous=picked;
 }
 return {opinions:picked.filter(x=>!x.cpu).map(x=>x.row),cpu:picked.filter(x=>x.cpu).map(x=>x.row)};
}
