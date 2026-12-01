  const ALLOW_TEST_CPU = true;
  const seedVotes = [];
  const fixtureVotes = [{"id":"fixture-human-01","profile":{"age":"若年","gender":"男性"},"choice":1,"text":"青ならみんなで帰れるかもしれない。","agreeCount":0,"againstCount":0},{"id":"fixture-human-02","profile":{"age":"中年","gender":"女性"},"choice":0,"text":"私は赤を押す。まず自分が生き残りたい。","agreeCount":7,"againstCount":3},{"id":"fixture-human-03","profile":{"age":"高齢","gender":"男性"},"choice":0,"text":"まだ決めていません。","agreeCount":1,"againstCount":0},{"id":"fixture-human-04","profile":{"age":"老年","gender":"女性"},"choice":1,"text":"青にする。みんなを信じたい。","agreeCount":8,"againstCount":3},{"id":"fixture-human-05","profile":{"age":"若年","gender":"女性"},"choice":0,"text":"赤の条件も確認してから決めたい。","agreeCount":2,"againstCount":0},{"id":"fixture-human-06","profile":{"age":"中年","gender":"男性"},"choice":1,"text":"私は青を選ぶ。","agreeCount":9,"againstCount":3},{"id":"fixture-human-07","profile":{"age":"高齢","gender":"女性"},"choice":1,"text":"周りの人の意見を聞きたい。","agreeCount":3,"againstCount":0},{"id":"fixture-human-08","profile":{"age":"老年","gender":"男性"},"choice":0,"text":"赤を押すつもりです。","agreeCount":10,"againstCount":3},{"id":"fixture-human-09","profile":{"age":"若年","gender":"男性"},"choice":1,"text":"本当にこのルールを信じていいの？","agreeCount":4,"againstCount":0},{"id":"fixture-human-10","profile":{"age":"中年","gender":"女性"},"choice":1,"text":"青を押します。","agreeCount":11,"againstCount":3},{"id":"fixture-human-11","profile":{"age":"高齢","gender":"男性"},"choice":0,"text":"少し落ち着いて考えよう。","agreeCount":5,"againstCount":0},{"id":"fixture-human-12","profile":{"age":"老年","gender":"女性"},"choice":0,"text":"私は赤にする。","agreeCount":12,"againstCount":3},{"id":"fixture-human-13","profile":{"age":"若年","gender":"女性"},"choice":1,"text":"誰も犠牲にならずに済む方法はないかな。","agreeCount":6,"againstCount":0},{"id":"fixture-human-14","profile":{"age":"中年","gender":"男性"},"choice":1,"text":"青を選びます。","agreeCount":0,"againstCount":3},{"id":"fixture-human-15","profile":{"age":"高齢","gender":"女性"},"choice":0,"text":"約束を守ってくれるか心配だ。","agreeCount":7,"againstCount":0},{"id":"fixture-human-16","profile":{"age":"老年","gender":"男性"},"choice":0,"text":"赤を選ぶ。","agreeCount":1,"againstCount":3},{"id":"fixture-human-17","profile":{"age":"若年","gender":"男性"},"choice":1,"text":"みんなの判断を尊重したい。","agreeCount":8,"againstCount":0},{"id":"fixture-human-18","profile":{"age":"中年","gender":"女性"},"choice":1,"text":"青にします。","agreeCount":2,"againstCount":3},{"id":"fixture-human-19","profile":{"age":"高齢","gender":"男性"},"choice":0,"text":"まだ迷っている。","agreeCount":9,"againstCount":0},{"id":"fixture-human-20","profile":{"age":"老年","gender":"女性"},"choice":0,"text":"私は赤を選びます。","agreeCount":3,"againstCount":3}];
  function localHumanVotes(){try{const a=JSON.parse(localStorage.getItem('rb-human-declarations-v1')||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
  function storeHumanVote(room,choice){if(debug||soloDeclaration())return;const d=state.playerDeclaration;try{const a=localHumanVotes();a.push({id:'local-'+Date.now()+'-'+Math.random().toString(36).slice(2),key:room.key,profile:{...playerProfile},choice,declaration:d?d.choice:null,text:d?.text||'',agreeCount:0,againstCount:0});const global=a.filter(v=>isGlobalVoteKey(v.key)),other=a.filter(v=>!isGlobalVoteKey(v.key)).slice(-500);localStorage.setItem('rb-human-declarations-v1',JSON.stringify([...global,...other]));}catch{}}
  function isGlobalVoteKey(key){try{return JSON.parse(key)[0]==='global';}catch{return false;}}
  function humanityRoomKey(base,id){return id===0?base:JSON.stringify([...JSON.parse(base),id]);}
  function humanityMatch(base,records,rng=Math.random){
    const rooms=new Map([[0,new Set()]]),parts=JSON.parse(base);
    for(const v of records){if(!v||typeof v.id!=='string'||!v.id||!Number.isInteger(v.choice)||v.choice<0||v.choice>2)continue;let k;try{k=JSON.parse(v.key);}catch{continue;}if(!Array.isArray(k)||JSON.stringify(k.slice(0,parts.length))!==base)continue;const id=k.length===parts.length?0:k.length===parts.length+1?k[parts.length]:null;if(!Number.isSafeInteger(id)||id<0)continue;if(!rooms.has(id))rooms.set(id,new Set());rooms.get(id).add(v.id);}
    const rows=[...rooms].map(([id,ids])=>({id,n:ids.size}));
    const young=rows.filter(r=>r.n<1000);
    if(!young.length&&rng()<.25)return Math.max(...rows.map(r=>r.id))+1;
    const bands=[{w:60,rows:young},{w:35,rows:rows.filter(r=>r.n>=1000&&r.n<10000)},{w:5,rows:rows.filter(r=>r.n>=10000)}].filter(b=>b.rows.length);
    let x=rng()*bands.reduce((a,b)=>a+b.w,0),band=bands[bands.length-1];for(const b of bands){x-=b.w;if(x<0){band=b;break;}}
    const weights=band.rows.map(r=>1/(1+r.n/1000));let y=rng()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){y-=weights[i];if(y<0)return band.rows[i].id;}return band.rows.at(-1).id;
  }
  function matchVotes(key,black){const real=compatibleVotes(key,black,[...seedVotes,...localHumanVotes()]);return [...real,...(ALLOW_TEST_CPU?fixtureVotes.slice(0,Math.max(0,20-real.length)).map(v=>({...v,key})):[])];} // {id, key, choice, text} — intentionally empty until real playtest data is supplied.
  function compatibleVotes(key,black,records=seedVotes){
    const ids=new Set();return records.filter(v=>v&&v.key===key&&typeof v.id==='string'&&v.id&&!ids.has(v.id)&&Number.isInteger(v.choice)&&v.choice>=0&&v.choice<(black?4:3)&&(ids.add(v.id),true));
  }
  // Normal solo progression; Black and online keep their independent settings.
  const soloStages=[{sizes:[15],actions:7,min:2,max:4},{sizes:[9,11,13],actions:6,min:1,max:3},{sizes:[7,9,11],actions:5,min:1,max:3},{sizes:[5,7,9],actions:5,min:1,max:2},{sizes:[5,7],actions:5,min:1,max:1}];
  function soloStage(gameMode,round,playType='offline'){
    return [0,3,5,8].includes(gameMode)&&playType!=='online'&&round>=1?soloStages[Math.min(4,round-1)]:null;
  }
  function roomSizes(gameMode,round,playType='offline'){
    if(gameMode===-1)return [7,9,11,13,15];
    const stage=soloStage(gameMode,round,playType);if(stage)return [...stage.sizes];
    if(gameMode===3&&round>=2)return [round===2?10:5];
    if([5,8].includes(gameMode)&&round>=2)return [[15,7,5,5][Math.min(round-2,3)]];
    return playType==='online'?Array.from({length:11},(_,i)=>i+5):[5,7,9,11,13,15];
  }
  function availableSizes(votes,sizes=roomSizes(3,1),babyCount=0){return sizes.filter(n=>n-1-babyCount>=1&&n-1-babyCount<=votes);}
  function actionBudget(n){return n<=7?5:n<=28?6:n<=85?7:n<=160?8:n<=420?9:10;}
  function buildRoom(forcedVenueKey=null, options=null, first=false, survivalRound=0,blackMode=false,globalRoom=false,cohort=null,gameMode=null,playType=null,previousRule=null){
    blackMode=gameMode===-1 || (gameMode===null&&blackMode===true);
    const privateAllowed=survivalRound>=3;
    const ordinary=venues.filter(v=>v.key!=='backrooms'&&v.key!=='void'&&(v.key!=='room'||privateAllowed));
    let venue = forcedVenueKey ? venues.find(v=>v.key===forcedVenueKey&&(globalRoom||v.key!=='void')&&(v.key!=='room'||privateAllowed)) || pick(ordinary) : Math.random()<.005 ? venues.find(v=>v.key==='backrooms') : pick(ordinary);
    const declarationForbidden=survivalRound>=5&&!globalRoom&&Math.random()<.10;
    if(declarationForbidden&&(!venue.talk||venue.key==='room'))venue=pick(ordinary.filter(v=>v.talk&&v.key!=='room'));
    const tier=survivalRound?difficulty(survivalRound):null;
    const sizesForRound=roomSizes(gameMode,survivalRound,playType);
    let participantCount = globalRoom ? rand(25000, 280000) : pick(sizesForRound);
    const black = !globalRoom && !first && blackMode && survivalRound>=3 && participantCount>=9;
    let abstainRule = first ? null : (options && options.abstain !== 'random' ? options.abstain : pick([null,null,null,'dead','alive']));
    const rules=black?blackRules:ruleTemplates;
    const explicit=rules[options?.rule];
    const advanced=tier && Math.random()<tier.advanced;
    const pct=blackMode?Math.min(100,85+5*(survivalRound-1)):Math.min(95,60+10*Math.max(0,survivalRound-2));
    const opening=first||survivalRound<=1;
    const rule=options&&explicit&&!first ? explicit : opening ? originalRule : blackMode&&survivalRound>=3 ? blackLastRule(black) : chooseSoloRule(previousRule,survivalRound);
    if((tier||globalRoom)&&!options)abstainRule=null;
    if(rule===originalRule&&!options)abstainRule=null;
    if(blackMode||rule.strictThreshold||rule.strictSolo)abstainRule=null;
    let unlimited = globalRoom;
    if(globalRoom) venue=venues.find(v=>v.key==='void'); else if(unlimited) venue=pick(venues.filter(v=>['void','room'].includes(v.key))); 

    // ブラックは独立した8回戦。前回の生存者数に依存しない。
    let roomId = unlimited ? '∞-' + rand(101,999) : '#' + String(rand(1,9999)).padStart(4,'0');
    

    const useTestCpu=!globalRoom&&(playType==='offline'||playType==='online'||ALLOW_TEST_CPU && (options?.cpu ?? true));
    const merciless=useTestCpu&&!globalRoom&&venue.key!=='room'&&venue.key!=='backrooms'&&(options?.merciless ?? Math.random()<.08);
    let hasBabies = globalRoom ? useTestCpu : first ? false : (options?.babies ?? (useTestCpu?true:Math.random()<.30));

    const people = [];
    const unseenCpuCounts=black?[0,0,0,0]:[0,0,0];
    const counts = black?[0,0,0,0]:[0,0,0];
    const makeKey=b=>JSON.stringify([globalRoom?"global":venue.key,rule.red,rule.blue,rule.black||null,abstainRule,globalRoom?false:b]);
    if(blackMode||useTestCpu&&participantCount<=5)hasBabies=false;
    let key=makeKey(hasBabies);
    if(globalRoom){const id=humanityMatch(key,[...seedVotes,...localHumanVotes()]);key=humanityRoomKey(key,id);roomId='∞-'+String(id+1).padStart(3,'0');}
    let realOpinions=[];
    if(blackMode&&!useTestCpu)return null; // Requires authoritative cohort API in production.
    if(!useTestCpu){
      let available=globalRoom?matchVotes(key,black):compatibleVotes(key,black), babyCount=hasBabies?1:0;
      let sizes=availableSizes(available.length,sizesForRound,0);
      if(!globalRoom){
        const eligible=sizesForRound.flatMap(n=>{const baby=hasBabies&&n>5;const k=makeKey(baby);const votes=compatibleVotes(k,black);return availableSizes(votes.length,[n],baby?1:0).length?[{n,baby,k,votes}]:[];});
        if(!eligible.length)return null;
        const chosen=pick(eligible);hasBabies=chosen.baby;babyCount=hasBabies?1:0;key=chosen.k;available=chosen.votes;sizes=[chosen.n];
      }
      if(!globalRoom && !sizes.length)return null;
      unlimited=globalRoom||unlimited&&available.length>=24999;
      participantCount=globalRoom?available.length+21:pick(sizes);
      const selected=sample(available,globalRoom?available.length:participantCount-1-babyCount);
      // No fabricated adult votes or demographic attributes in this branch.
      for(const v of selected){const who={...demographicWho(v.profile),portraitSeed:Math.random(),fixture:!!v.id.startsWith('fixture-human-')};people.push(who);counts[v.choice]++;if([0,1,2,3].includes(v.declaration)||typeof v.text==='string'&&v.text.trim()&&!speechIssue(v.text)){const explicit=[0,1,2,3].includes(v.declaration);realOpinions.push({id:v.id,who,source:'human',text:explicit?(declarationLabel(v.declaration)+'を表明。'+(speechIssue(v.text||'')?'':Array.from(v.text||'').slice(0,50).join(''))):Array.from(v.text).slice(0,50).join(''),declaredColor:explicit?declarationLabel(v.declaration):undefined,agreeCount:v.agreeCount||0,againstCount:v.againstCount||0});}}
      if(globalRoom){
        const agents=Array.from({length:20},()=>cpuAgent(pickAgeDescriptor(true,true,Math.random,participantCount)));
        hasBabies=agents.some(w=>w.baby);const babies=agents.filter(w=>w.baby).length,elders=agents.filter(w=>w.age==='老年').length,children=agents.filter(w=>w.age==='幼年').length;
        const context={rule,black,abstainRule,participantCount};
        for(const [i,who] of agents.entries()){who.choice=cpuDraw(cpuWeights(who,context,babies,elders,children));counts[who.choice]++;people.push(who);realOpinions.push({id:'global-cpu-'+i,who,source:'cpu',text:cpuOpinion(who,hasBabies,rule),flavor:cpuFlavorText(who,hasBabies,rule)});}
      } else if(hasBabies){const who={...descriptors.find(d=>d.baby),cpu:true,portraitSeed:Math.random()};people.push(who);counts[cpuDraw(cpuWeights(who,{rule,black,abstainRule}))]++;if(globalRoom)participantCount++;realOpinions.push({id:'baby-'+roomId,who,source:'cpu',text:cpuOpinion(who,true)});}
    } else {
    // Generate every test vote from the same agent model. Only retain a representative sample for huge rooms.
    const selected=playType==='online'?sample(matchVotes(key,false),participantCount-1):[];
    for(const v of selected){const who={...demographicWho(v.profile),portraitSeed:Math.random(),fixture:!!v.id.startsWith('fixture-human-')};people.push(who);counts[v.choice]++;if([0,1,2,3].includes(v.declaration)||typeof v.text==='string'&&v.text.trim()&&!speechIssue(v.text)){const explicit=[0,1,2,3].includes(v.declaration);realOpinions.push({id:v.id,who,source:'human',text:explicit?(declarationLabel(v.declaration)+'を表明。'+(speechIssue(v.text||'')?'':Array.from(v.text||'').slice(0,50).join(''))):Array.from(v.text).slice(0,50).join(''),declaredColor:explicit?declarationLabel(v.declaration):undefined,agreeCount:v.agreeCount||0,againstCount:v.againstCount||0});}}
    const total=participantCount-1-selected.length, sampled=Math.min(total,150), pool=[];
    const demographicCounts=Object.fromEntries(Object.keys(ageWeights()).map(k=>[k,0]));
    const allowBabies=hasBabies&&participantCount>5;
    for(let i=0;i<total;i++){
      let desc=blackMode?pick(descriptors.filter(d=>['若年','中年'].includes(d.age))):pickAgeDescriptor(globalRoom||merciless,allowBabies,Math.random,participantCount);
      demographicCounts[desc.age]++;
      if(i<sampled)pool.push((playType==='offline'&&!globalRoom?maybeAssignSoloArchetype:w=>w)(cpuAgent(desc,Math.random,globalRoom?1:survivalRound,blackMode&&survivalRound>=3)));
    }
    if(ALLOW_TEST_CPU&&options?.forceKiller&&blackMode&&survivalRound>=3&&pool.length&&!pool.some(p=>p.trait==='殺人鬼')){
      const i=pool.findIndex(p=>p.gender==='男性'&&['若年','中年'].includes(p.age));
      const j=i<0?0:i;const old=pool[j];const desc=i<0?descriptors.find(d=>d.age===old.age&&d.gender==='男性'):old;
      pool[j]={...desc,cpu:true,trait:'殺人鬼',expression:'cold',portraitSeed:Math.random(),killerRevealed:false};delete pool[j].archetypeKey;delete pool[j].archetypeTitle;delete pool[j].portraitVariantIndex;
    }
    // Debug can explicitly request at least one baby.
    if(options?.babies===true&&allowBabies&&!demographicCounts['赤子']&&pool.length){demographicCounts[pool[0].age]--;pool[0]=cpuAgent(descriptors.find(d=>d.baby),Math.random,survivalRound);demographicCounts['赤子']++;}
    const babyTotal=demographicCounts['赤子'], elderly=demographicCounts['老年'];
    hasBabies=babyTotal>0;
    const context={rule,black,abstainRule,participantCount,youngWomen:pool.filter(p=>p.age==='若年'&&p.gender==='女性').length,youngMen:pool.filter(p=>p.age==='若年'&&p.gender==='男性').length,otherAdults:demographicCounts['中年']+demographicCounts['高齢']};
    const remaining={...demographicCounts};
    for(const who of sample(pool,pool.length)){remaining[who.age]--;who.choice=cpuDraw(cpuWeights(who,context,babyTotal,elderly,demographicCounts['幼年']));counts[who.choice]++;people.push(who);}
    for(const [age,n] of Object.entries(remaining)){
      if(!n)continue;
      const weights=Object.keys(cpuTraits).map(trait=>cpuWeights({age,baby:age==='赤子',trait},context,babyTotal,elderly,demographicCounts['幼年']));
      const traitKeys=Object.keys(cpuTraits),stage=globalRoom?1:survivalRound;const avg=counts.map((_,k)=>weights.reduce((sum,w,i)=>sum+w[k]*traitWeight(traitKeys[i],stage),0)/traitKeys.reduce((sum,t)=>sum+traitWeight(t,stage),0));
      for(let i=0;i<n;i++){const k=cpuDraw(avg);counts[k]++;unseenCpuCounts[k]++;}
    }

    }
    if(globalRoom&&!useTestCpu){people.sort((a,b)=>Number(!!a.cpu)-Number(!!b.cpu));}
    people.forEach((who,index)=>{who.participantId=index+1;});
    const opinions = !useTestCpu ? realOpinions : [...realOpinions,...people.filter(w=>w.cpu).map((who,i)=>{ return {
      id:'op'+i+'-'+Math.random().toString(36).slice(2,6),
      who,
      source: 'cpu',
      text: Array.from(cpuOpinion(who,hasBabies,rule)).slice(0,50).join(''), flavor:cpuFlavorText(who,hasBabies,rule)
    }; })];

    const monitor = globalRoom||first ? null : options && options.monitor && options.monitor !== 'random' ? (!venue.talk && ['both','opinions'].includes(options.monitor) ? (options.monitor==='both'?'votes':null) : options.monitor) : Math.random()<.03?'votes':null;
    const gameName=unlimited?'全人類':merciless?'情け無用':venue.key==='backrooms'?'???':monitor?'モニターあり':venue.key==='online'?'オンライン':venue.key==='room'?'密室':'オーソドックス';
    const secret=venue.key==='room';
    if(declarationForbidden){for(const op of opinions)restrictOpinion(op);for(let i=opinions.length-1;i>=0;i--)if(!opinions[i].text)opinions.splice(i,1);}
    const actionLimit=soloStage(gameMode,survivalRound,playType)?.actions??actionBudget(participantCount);
    if(secret) venue={...venue,talk:false,intro:'会場の詳細は秘匿されている。ほかの参加者の姿や声は確認できない。',crowd:'他の参加者の情報は得られない。'};
    return { declarationForbidden, blackMode, execution:blackMode?pick(executionTypes):null, unseenCpuCounts, useTestCpu, playType, key, gameName:secret?'完全秘匿':declarationForbidden?'表明禁止':gameName, secret, venue, rule, unlimited, participantCount, roomId, actionLimit, people, opinions, counts, black, abstainRule, monitor, hasBabies };
  }

