// v1.96: real votes only; no fixture or CPU records.
export function pickHumanityRoom(rooms, random=Math.random) {
 if (!rooms.length) return null;
 const groups=[rooms.filter(r=>r.vote_count<1000),rooms.filter(r=>r.vote_count>=1000&&r.vote_count<10000),rooms.filter(r=>r.vote_count>=10000)];
 if (!groups[0].length && random()<.25) return null;
 const weighted=groups.map((rows,i)=>({rows,w:[60,35,5][i]})).filter(g=>g.rows.length);
 function choose(items, weight) {
  let x=random()*items.reduce((n,v)=>n+weight(v),0);
  for(const v of items){x-=weight(v);if(x<0)return v;}
  return items.at(-1);
 }
 return choose(choose(weighted,g=>g.w).rows,r=>1/(1+r.vote_count/1000)).id;
}
export function humanityResult(counts,choice) {
 const [red,blue,abstain=0]=counts;
 if(red===0&&blue===0)return {alive:choice===2,survivors:abstain,total:abstain};
 return {alive:blue>red||(red>blue&&choice===0)||(red===blue&&choice!==2),
 survivors:blue>red?red+blue+abstain:red>blue?red:red+blue,total:red+blue+abstain};
}
