import {cpuVotes} from './cpu-backfill.mjs';
// Independent stable random stream for declarations; never return private choices.
const comments=[
 ['全員が青を選ぶとは限らない。自分の命を優先したい。','青を信じて裏切られるのは怖い。','赤が多い気がする。ここは生き残りたい。','他人の約束だけで命は賭けられない。','悪いけど、家に帰りたいんだ。','みんなが何と言おうと、自分で決める。','協力したいけど、最後に裏切る人がいそうだ。','青を選ぶ勇気がない。'],
 ['青なら誰も犠牲にならずに済む。','全員で帰れる可能性を捨てたくない。','赤を選ぶ人にも考え直してほしい。','お互いに信じ合えれば大丈夫だと思う。','自分だけ助かっても後悔すると思う。','怖いけど、私は協力する。','青に票を集めよう。まだ間に合う。','誰かを犠牲にする選択はしたくない。']
];
const undecided=['まだ決められない。もう少し意見を聞きたい。','（黙って周囲を見渡している）','どちらの言葉を信じればいいんだろう。','（腕を組み、考え込んでいる）','このルール、本当に信じていいのか？','（落ち着かない様子で手元を見つめている）'];
export function cpuOpinions(roomId,humanVotes){
 return cpuVotes(roomId,humanVotes).map((choice,i)=>{
  let x=(Math.imul(roomId,0x85ebca6b)^Math.imul(i+1,0xc2b2ae35))>>>0;
  const random=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
  const declared=random()<.75;
  const declaration=declared?(random()<.20?1-choice:choice):null;
  const pool=declared?comments[declaration]:undecided;
  const body=pool[Math.floor(random()*pool.length)];
  const age=['若年','若年','中年','中年','高齢','老年','幼年'][Math.floor(random()*7)];
  const gender=random()<.5?'男性':'女性';
  const attitudes=['周囲の参加者の顔を順番に見ている。','小さく息を吐き、ボタンを見つめている。','腕を組み、他の発言に耳を傾けている。','落ち着かない様子で視線を泳がせている。','口元を引き締めて考え込んでいる。','少し離れた場所から静かに様子をうかがっている。','何か言いかけて、口を閉じた。','手を握りしめている。'];
  const flavor=attitudes[Math.floor(random()*attitudes.length)];
  return {participant:i+1,declaration,body,age,gender,portraitSeed:random(),flavor};
 });
}
