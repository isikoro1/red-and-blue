import {cpuVotes} from './cpu-backfill.mjs';
// Independent stable random stream for declarations; never return private choices.
const comments=[
 ['全員が青を選ぶとは限らない。自分の命を優先したい。','青を信じて裏切られるのは怖い。','赤が多い気がする。ここは生き残りたい。','他人の約束だけで命は賭けられない。','悪いけど、家に帰りたいんだ。','みんなが何と言おうと、自分で決める。','協力したいけど、最後に裏切る人がいそうだ。','青を選ぶ勇気がない。'],
 ['青なら誰も犠牲にならずに済む。','全員で帰れる可能性を捨てたくない。','赤を選ぶ人にも考え直してほしい。','お互いに信じ合えれば大丈夫だと思う。','自分だけ助かっても後悔すると思う。','怖いけど、私は協力する。','青に票を集めよう。まだ間に合う。','誰かを犠牲にする選択はしたくない。']
];
const undecided=['まだ決められない。もう少し意見を聞きたい。','今はまだどちらとも言えない。','どちらの言葉を信じればいいんだろう。','もう少し考える時間が欲しい。','このルール、本当に信じていいのか？','正直、怖くて決められない。'];
export function cpuOpinions(roomId,humanVotes){
 const votes=cpuVotes(roomId,humanVotes);
 // Initial backfill never exceeds ten CPUs. Apply a hard cap even if human members
 // who have not voted temporarily push the displayed room population above ten.
 // Stable shuffled ranking avoids always selecting the lowest participant IDs.
 const rank=votes.map((_,i)=>({i,key:Math.imul((Math.imul(roomId,0x9e3779b9)^Math.imul(i+1,0x85ebca6b))>>>0,0xc2b2ae35)>>>0})).sort((a,b)=>a.key-b.key||a.i-b.i);
 const declaredCount=Math.floor(votes.length/2);
 const declaring=new Set(rank.slice(0,declaredCount).map(v=>v.i));
 // Round to nearest feasible count (five declarations => one lie).
 const lying=new Set(rank.slice(0,Math.round(declaredCount*.2)).map(v=>v.i));
 return votes.map((choice,i)=>{
  let x=(Math.imul(roomId,0x85ebca6b)^Math.imul(i+1,0xc2b2ae35))>>>0;
  const random=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
  const previousDeclared=random()<.75;
  if(previousDeclared)random(); // preserve existing profile random stream
  const declaration=declaring.has(i)?(lying.has(i)?1-choice:choice):null;
  const declared=declaration!==null;
  const pool=declared?comments[declaration]:undecided;
  const body=pool[Math.floor(random()*pool.length)];
  const age=['若年','若年','中年','中年','高齢','老年','幼年'][Math.floor(random()*7)];
  const gender=random()<.5?'男性':'女性';
  const attitudes=['周囲の参加者の顔を順番に見ている。','小さく息を吐き、ボタンを見つめている。','腕を組み、他の発言に耳を傾けている。','落ち着かない様子で視線を泳がせている。','口元を引き締めて考え込んでいる。','少し離れた場所から静かに様子をうかがっている。','何か言いかけて、口を閉じた。','手を握りしめている。'];
  const flavor=attitudes[Math.floor(random()*attitudes.length)];
  return {participant:i+1,declaration,body,age,gender,portraitSeed:random(),flavor};
 });
}
