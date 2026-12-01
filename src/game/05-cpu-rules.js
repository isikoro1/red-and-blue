  const chaosTrait='狂乱のカリスマ';
  const cpuTraits={
    [chaosTrait]:[.1,.5,.8,.9],
    '怒りっぽい':[.15,.35,1.1,.35], '単純':[.45,.25,.55,.65], '知的':[.65,.9,.45,.15],
    '論理的':[.5,1.25,.45,.08], '怯え':[.3,1.2,.1,.3], '利己的':[.03,1,.7,.1],
    '保守的':[.4,1.25,.1,.12], 'サイコパス':[0,.65,1.5,.2],
    '英雄気質':[1.6,.35,.65,.15], '優しい':[1.8,.5,.1,.1], '読めない':[.3,.25,.8,1.5],
    '全体主義':[2,.55,.15,.1], '議論好き':[.6,.9,.5,.2], '活発':[.6,.4,.7,.35], '寡黙':[.3,.8,.2,.15], '落ち着いた':[.5,1,.2,.1], '冷静':[.4,1.2,.2,.08], '冷酷':[0,1,.8,.1], '攻撃的':[.1,.4,1.3,.3], '疑心暗鬼':[.1,1.1,.6,.6], '警戒':[.3,1.2,.3,.2], '慎重':[.5,1.4,.1,.1], '虚言癖':[.1,.8,.7,.4], '狡猾':[0,1.3,1.2,.1], '恐怖政治':[0,.8,1.2,.3]
  };
  const cpuExpressions={[chaosTrait]:'plain','怒りっぽい':'angry','単純':'plain','知的':'focused','論理的':'focused','怯え':'afraid','利己的':'guarded','保守的':'guarded','サイコパス':'cold','英雄気質':'focused','優しい':'soft','読めない':'plain','全体主義':'focused','議論好き':'focused','活発':'plain','寡黙':'guarded','落ち着いた':'soft','冷静':'focused','冷酷':'cold','攻撃的':'angry','疑心暗鬼':'guarded','警戒':'guarded','慎重':'focused','虚言癖':'plain','狡猾':'guarded','恐怖政治':'angry'};
  function traitWeight(trait,stage=1){if(['虚言癖','狡猾'].includes(trait))return stage>=3?3:0.35;if(trait==='恐怖政治')return stage<4?0:stage>=5?3:0.2;if(trait==='サイコパス')return stage>=5?3:0.2;if(trait===chaosTrait)return stage<3?0:.35*(1+Math.min(9,Math.max(0,stage-1))*.25);return ['攻撃的','疑心暗鬼','警戒','慎重','虚言癖','冷酷','サイコパス','利己的','読めない','論理的','知的','寡黙'].includes(trait)?1+Math.min(9,Math.max(0,stage-1))*.65:1;}
  function cpuAgent(desc,rng=Math.random,stage=1,blackOnly=false){
    if(blackOnly&&['若年','中年'].includes(desc.age)&&desc.gender==='男性'&&rng()<.12)return {...desc,cpu:true,trait:'殺人鬼',expression:'cold',portraitSeed:rng()};
    const keys=Object.keys(cpuTraits)
      .filter(t=>traitWeight(t,stage)>0)
      .filter(t=>![chaosTrait,'虚言癖','狡猾','サイコパス','恐怖政治'].includes(t)||['若年','中年','高齢','老年'].includes(desc.age));
    let roll=rng()*keys.reduce((sum,t)=>sum+traitWeight(t,stage),0);
    const trait=keys.find(t=>(roll-=traitWeight(t,stage))<0)||keys.at(-1);
    const who={...desc,cpu:true,trait,expression:cpuExpressions[trait],portraitSeed:rng()};
    return who;
  }
  function canAbstain(room){return true;}
  const strategyCache=new WeakMap();
  function strategicChoice(room,trait){
    const key=[room.participantCount,room.abstainRule,room.black,trait].join(':');let cache=strategyCache.get(room.rule);if(!cache){cache=new Map();strategyCache.set(room.rule,cache);}if(cache.has(key))return cache.get(key);
    const choices=[0,1,...(room.black?[3]:[]),...(room.rule.lastOne&&trait==='サイコパス'?[2]:[])], allowed=[...new Set([...choices,2])], total=Math.min(15,Math.max(2,room.participantCount||10)), sums=choices.map(()=>0), c=Array(room.black?4:3).fill(0);
    function walk(i,left){if(i===allowed.length-1){c[allowed[i]]=left;choices.forEach((k,j)=>{c[k]++;let alive,survivors;if(room.rule.lastOne){survivors=blackOutcome(c).survivors;alive=blackProbability(c,k);}else{const r=judge({...room,abstainRule:room.abstainRule??null},c,k);alive=Number(r.alive);survivors=r.survivors;}sums[j]+=trait==='サイコパス'?(total-survivors)*2+alive:alive*prizePool(k,1)/Math.max(1,survivors);c[k]--;});return;}for(let v=0;v<=left;v++){c[allowed[i]]=v;walk(i+1,left-v);}}
    walk(0,total-1);const best=choices[sums.indexOf(Math.max(...sums))];cache.set(key,best);return best;
  }
  function compassionate(who){return ['優しい','英雄気質','全体主義'].includes(who.trait)&&!who.baby;}
  function babyConcern(who,hasBabies,rule,rng=Math.random){if(!hasBabies||!compassionate(who)||rng()>=.7)return '';if(rule?.blue?.includes('全員生き残る')&&who.choice===1)return pick(['赤ちゃんもいる。私は青を押す。みんなで助けよう。','あの子を置いていけない。青に協力してほしい。','赤ちゃんまでいるんだ。みんなで青を選ぼう。']);return pick(['赤ちゃんが心配だ。誰かそばにいてあげて。','あの子まで巻き込まれているなんて……。']);}
  function cpuWeights(who,room,babies=0,elders=0,children=0){
    const colors=room.black?[0,1,3]:[0,1], n=room.black?4:3, w=Array(n).fill(0);
    if(who.trait==='殺人鬼'){w[2]=1;return w;}
    if(!who.baby&&['狡猾','サイコパス'].includes(who.trait)){w[strategicChoice(room,who.trait)]=1;return w;}
    if(who.baby||who.age==='老年'){const abstain=canAbstain(room)?(who.baby?.8:.3):0;w[2]=abstain;for(const k of colors)w[k]=(1-abstain)/colors.length;return w;}
    const [care,safety,risk,noise]=cpuTraits[who.trait]||cpuTraits['単純'];
    const ageFactor=({'幼年':0,'若年':.55,'中年':.85,'高齢':1.2})[who.age]??0;
    const protection=ageFactor*babies*.18+(care*.16)*(babies*2+elders+children+ (room.youngWomen||0)*.45+(room.youngMen||0)*.3+(room.otherAdults||0)*.2);
    const cooperative=colors.filter(k=>[room.rule.red,room.rule.blue,null,room.rule.black][k]?.includes('全員生き残る')&&!room.rule.lastOne);
    for(const k of [...colors,2]){
      const text=[room.rule.red,room.rule.blue,'',room.rule.black][k]||'';
      const multiplier=riskMultiplier(room,k);
      const safe=multiplier?Math.max(0,3-multiplier)/2:0;
      w[k]=Math.max(.025,.15+safety*safe+risk*(multiplier/3)*.45+noise*.4);
      if(k===2&&room.rule.lastOne)w[k]=.10+safety*.35+noise*.15;else if(k===2)w[k]=room.abstainRule==='dead'?.035:room.abstainRule==='alive'?(.25+safety):(.10+noise*.15);
      if(cooperative.includes(k))w[k]+=care+protection;
    }
    if(['冷酷','サイコパス'].includes(who.trait)){
      for(const k of [...colors,2]){const m=riskMultiplier(room,k);const safe=guaranteedSurvival(room,k);const benefit=safe?1.2:m>0?(1-.24*(m-1))*m:0;w[k]*=Math.exp(2.8*benefit);if(k===2&&room.abstainRule==='dead')w[k]=.001;}
    }
    if(!canAbstain(room))w[2]=0;const total=w.reduce((a,b)=>a+b,0);const normalized=w.map(v=>v/total);if(babies>0&&compassionate(who)&&cooperative.includes(1)){return normalized.map((v,i)=>i===1?.85+.15*v:.15*v);}return normalized;
  }
  function cpuDraw(weights,rng=Math.random){let x=rng();for(let i=0;i<weights.length;i++){x-=weights[i];if(x<0)return i;}return weights.length-1;}
  const killerPanicLines=['ギャハハハァ！血を見せろぉおお！','ああああ！殺したいなぁ！','さいっこーだぜぇ！餌だらけだぁ！！！','ヒャハハハ！楽しくなってきたなぁ！','もっと騒げぇ！まだ終わりじゃねえぞぉ！','アハハハハ！いい顔してるじゃねえか！','おいおい！もう終わりかぁ！？','ギャハハッ！最高のゲームだなぁ！'];
  function personalitySpeech(who,hasBabies,rule){
    const concern=babyConcern(who,hasBabies,rule);if(concern)return concern;
    if(who.trait==='殺人鬼'&&!who.killerRevealed)return pick(['まだ決めていない。','少し様子を見たい。','どうするべきだろう。']);
    if(who.trait==='殺人鬼')return pick(killerPanicLines);
    if(who.trait===chaosTrait)return '・・・。';
    if(who.trait==='恐怖政治')return '逆らう者は許さない。黙って私の指示に従え。';
    if(who.trait==='虚言癖'){const c=pick([0,1,...(rule.black?[3]:[])].filter(k=>k!==who.choice));return `私は${labels[c]}を押す。`;}
    let choice=who.choice; if(['冷酷','サイコパス','利己的','虚言癖'].includes(who.trait)&&!who.baby&&who.age!=='老年'&&Math.random()<(who.trait==='利己的'?.45:.75)){const other=[0,1,...(rule.black?[3]:[])].filter(k=>k!==choice);const c=['赤','青',null,'黒'][pick(other)];return pick([`私は${c}を押す。みんなもそうしたらいい。`,`迷う必要はない。${c}に集めよう。`,`約束する。私は${c}にする。`]);} if(who.trait==='寡黙'&&!who.baby&&who.age!=='老年'&&Math.random()<.65)return '…。'; const color=['赤','青',null,'黒'][choice], p=ageDialogue[who.age]||ageDialogue['中年'];
    if(who.baby)return pick(babyOpinionPool);
    if(who.age==='老年')return choice===2?pick(['よく分からん。押さずに待つよ。','もう少し待ってみようか。']):pick([`${color}にしてみようかね。`,'はて、ここはどこかね？','どれを押せばいいんだろう。']);
    if(choice===2)return pick(who.age==='幼年'?['こわいから押さない。','まだ決められないよ。']:['今は押さずに待つつもりだ。','どの選択も怖い。まだ押せない。']);
    if(who.trait==='議論好き'&&!['幼年','老年'].includes(who.age))return pick(['まず生存条件を整理しよう。票数と割合を混同してはいけない。','表明と実際の投票は別だ。根拠を確認してから判断しよう。','全員が同じ前提で話せるよう、ルールをもう一度確認しよう。']);
    if(!color)return pick(p.neutral);
    const text=[rule.red,rule.blue,null,rule.black][choice]||'', coop=text.includes('全員生き残る');
    let pool=(coop?p.coop:p.self).map(s=>s.replaceAll('{c}',color));
    if(coop&&hasBabies&&['優しい','英雄気質','全体主義'].includes(who.trait))pool.push(...p.baby.map(s=>s.replaceAll('{c}',color)));
    if(who.age!=='幼年'){
      const t={'怒りっぽい':`もう迷ってる暇はない！ ${color}にするぞ！`,'単純':`${color}でいいだろう。考えすぎても仕方ない。`,'知的':`${color}の条件を読み直した。まだ他人の票は分からない。`,'論理的':`${color}の生存条件を比較した。私はこれを選ぶ。`,'怯え':`怖い……。でも${color}を押すしかないと思う。`,'利己的':`自分が帰れる可能性を考えた。${color}を選ぶ。`,'保守的':`無理な賭けは避けたい。${color}にするつもりだ。`,'サイコパス':`他人がどうなるかは関係ない。${color}にする。`,'英雄気質':coop?`誰も置いていきたくない。私は${color}にする！`:`できることを考えた。今回は${color}にする。`,'優しい':coop?`みんなで帰りたい。${color}に協力してほしい。`:`誰かを失うのは嫌だ。でも${color}にする。`,'読めない':`さあ、${color}かな。まだ本心は言わない。`,'全体主義':coop?`全体の生存を優先したい。${color}に集まろう。`:`集団の状況を考えた。今回は${color}だ。`};
      Object.assign(t,{'攻撃的':`もう議論はいい！ ${color}にするぞ。`,'疑心暗鬼':`誰も信用できない。私は${color}にする。`,'警戒':`まだ周囲を信用できない。${color}を考えている。`,'慎重':`条件を確認したい。今のところ${color}だ。`,'虚言癖':`私は${color}にする。`});if(t[who.trait])pool.push(t[who.trait],t[who.trait]);
    }
    if(Math.random()<.15)return pick(p.neutral);
    return Array.from(pick(pool)).slice(0,50).join('');
  }
  const labels=['赤','青','押さない（棄権）','黒'];
  const blackRules=[
    {red:'最多なら押した人だけ生き残る',blue:'最多なら全員生き残る',black:'最多なら黒を押した人だけ生き残る',eval(c,k){const max=Math.max(...c);const w=c.map((v,i)=>v===max?i:-1).filter(i=>i>=0);return {alive:w.length===1&&(w[0]===1||w[0]===k&&k!==2)};}},
    {red:'過半数なら押した人だけ生き残る',blue:'過半数なら全員生き残る',black:'単独最少なら黒を押した人だけ生き残る',eval(c,k){const n=c.reduce((a,b)=>a+b,0);const safe=c[3]>0&&c[3]<c[0]&&c[3]<c[1]&&c[3]<c[2];return {alive:c[1]>n/2||(k===0&&c[0]>n/2)||(k===3&&safe)};}}
  ];
  function blackLastRule(black=true){
    const text='最多票のボタンを押した人だけ生き残る';
    return {name:'最後の一人',red:text,blue:text,...(black?{black:text}:{}),lastOne:true,eval(c,k){return {alive:blackProbability(c,k)>0};}};
  }
  function blackWinner(c){const colors=c.length===4?[0,1,3]:[0,1];const max=Math.max(...colors.map(i=>c[i]));const winners=colors.filter(i=>c[i]===max);return max>0&&winners.length===1?winners[0]:2;}
  function blackOutcome(c){const total=c.reduce((a,b)=>a+b,0),group=blackWinner(c),size=c[group];const lottery=group!==2&&size===total&&total>1;return {group,size,survivors:lottery?Math.ceil(total/2):size,lottery};}
  function blackProbability(c,k){const o=blackOutcome(c);return k===o.group&&o.size>0?o.survivors/o.size:0;}
  function blackJudgement(c,k,rng=Math.random){const o=blackOutcome(c);return {alive:k===o.group&&o.size>0&&(!o.lottery||rng()<o.survivors/o.size),survivors:o.survivors,reason:o.lottery?'全員が同じボタンを押したため、抽選で半数（端数切り上げ）が生存。':o.group===2?(o.size?'最多票が同数、または全員棄権のため、棄権者だけ生存。':'最多票が同数で棄権者もいないため、全員脱落。'):'生存した選択：'+labels[o.group]+'。'};}
  function judge(room,c,k){
    if(room.rule.lastOne)return blackJudgement(c,k);
    if(room.rule.strictThreshold){const total=c.reduce((a,b)=>a+b,0),all=room.rule.allSurvive(c),red=total>0&&c[0]*100>=30*total;return {alive:all||(red&&k===0),survivors:all?total:red?c[0]:0,reason:all?'青70%の全員生存条件を満たした。':red?'赤30%の条件を満たしたため、赤を押した人だけ生存。':'どちらの条件も満たさず、全員脱落。'};}
    let eligible=c.map((_,i)=>i===2&&room.abstainRule!==null?room.abstainRule==='alive':room.rule.eval(c,i).alive);
    let fallback='';
    if(!room.rule.strictSolo&&!c.some((v,i)=>v>0&&eligible[i])){
      const pressed=c.some((v,i)=>i!==2&&v>0);
      eligible=c.map((v,i)=>v>0&&(pressed?i!==2:i===2));
      fallback=pressed?'通常条件の生存者がいないため、ボタンを押した全員が生存。':'全員棄権のため、全員生存。';
    }
    const survivors=c.reduce((sum,v,i)=>sum+(eligible[i]?v:0),0);
    const reason=fallback||('生存した選択：'+(labels.filter((_,i)=>i<c.length&&eligible[i]).map(label=>label===labels[2]?'棄権者':label).join('・')||'なし')+'。');
    return {alive:eligible[k],survivors,reason};
  }
  function reverseColors(rule){
    return {...rule,name:'逆配色・'+(rule.name||'黒あり'),red:rule.blue.replace(/青/g,'赤'),blue:rule.red.replace(/赤/g,'青'),eval(c,k){const d=c.slice();[d[0],d[1]]=[d[1],d[0]];return rule.eval(d,k===0?1:k===1?0:k);}};
  }
  function thresholdRule(pct,black,coop=1){
    const allSurvive=c=>{const n=c.reduce((a,b)=>a+b,0);return n>0&&c[1]*100>=70*n;};
    return {name:'協力率 赤30%・青70%',thresholds:[30,70],strictThreshold:true,allSurvive,red:'赤が全参加者の30%以上なら赤を押した人だけ生き残る。',blue:'青が全参加者の70%以上なら全員生き残る。どちらの条件も満たさない場合は全員脱落。',eval(c,k){const n=c.reduce((a,b)=>a+b,0);return {alive:allSurvive(c)||(n>0&&k===0&&c[0]*100>=30*n)};}};
  }
  // Distinct rule families, with no consecutive repeats in a solo run.
  function variedSoloRules(){
    function make(name,red,blue,evalFn,family){return {name,red,blue,family,strictSolo:true,eval(c,k){return {alive:evalFn(c,k)||(k===2&&!evalFn(c,0)&&!evalFn(c,1))};}};}
    const n=c=>c.reduce((a,b)=>a+b,0), minority=(c,i)=>c[i]>0&&c[i]<c[1-i];
    return [
      make('多数決','赤が青より多ければ赤を押した人だけ生き残る。同票なら投票者全員が脱落し、棄権者は生存。','青が赤より多ければ全員生き残る。',(c,k)=>c[1]>c[0]||(k===0&&c[0]>c[1]),'majority'),
      make('少数決','赤が青より少なく、1票以上なら赤を押した人だけ生き残る。','青が赤より少なく、1票以上なら全員生き残る。どちらも成立しなければ投票者全員が脱落し、棄権者は生存。',(c,k)=>minority(c,1)||(k===0&&minority(c,0)),'minority'),
      ...[[30,70],[40,60],[50,80]].map(([a,b])=>make('協力率 '+a+'・'+b,`赤が全参加者の${a}%以上なら赤を押した人だけ生き残る。`,`青が全参加者の${b}%以上なら全員生き残る。どちらも成立しなければ投票者全員が脱落し、棄権者は生存。`,(c,k)=>n(c)>0&&(c[1]*100>=b*n(c)||(k===0&&c[0]*100>=a*n(c))),'threshold')),
      make('票差','赤が青より2票以上多ければ赤を押した人だけ生き残る。','青が赤より2票以上多ければ全員生き残る。どちらも成立しなければ投票者全員が脱落し、棄権者は生存。',(c,k)=>c[1]-c[0]>=2||(k===0&&c[0]-c[1]>=2),'margin'),
      make('協力と少数派','赤が青より少なく、1票以上なら赤を押した人だけ生き残る。','青が全参加者の80%以上なら全員生き残る。どちらも成立しなければ投票者全員が脱落し、棄権者は生存。',(c,k)=>c[1]*100>=80*n(c)||(k===0&&minority(c,0)),'mixed'),
      make('一致団結','赤が全参加者の過半数なら赤を押した人だけ生き残る。','全参加者が青を押せば全員生き残る。どちらも成立しなければ投票者全員が脱落し、棄権者は生存。',(c,k)=>c[1]===n(c)||(k===0&&c[0]*2>n(c)),'unanimity')
    ];
  }
  function chooseSoloRule(previous,stage,rng=Math.random){
    if(stage<=1)return originalRule;
    const allowed=stage===2?['majority','minority','threshold']:stage===3?['majority','minority','threshold','margin']:['majority','minority','threshold','margin','mixed','unanimity'];
    const previousFamily=previous?.family||(previous===originalRule?'majority':null);
    const pool=variedSoloRules().filter(r=>allowed.includes(r.family)&&r.family!==previousFamily&&!(stage===2&&r.family==='threshold'&&r.name!=='協力率 30・70'));
    const families=[...new Set(pool.map(r=>r.family))];const family=families[Math.floor(rng()*families.length)];const candidates=pool.filter(r=>r.family===family);return candidates[Math.floor(rng()*candidates.length)];
  }
  function globalOpeningRule(pct){
    const strict=pct===50, condition=strict?'過半数':pct+'%以上';
    return {name:'全人類・協力率 '+condition,pct,coop:1,red:'青が'+condition+'でなければ、赤を押した人だけ生き残る',blue:'青が'+condition+'なら、全員生き残る',eval(c,k){const total=c.reduce((a,b)=>a+b,0);const all=strict?c[1]*2>total:c[1]*100>=pct*total;return {alive:all||k===0};}};
  }
  function difficulty(r){return {black:r===1?0:Math.min(.65,.15+(r-2)*.10),advanced:r===1?0:Math.min(1,.35+(r-2)*.20)};}
  // Production builds must set this to false. Seed records must be real, consented playtest votes.
