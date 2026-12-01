  const state = { room:null, left:0, statusTitle:'', statusText:'', statusSpeaker:null, statusBadge:'', result:null, seen:[], modal:null, starts:0 };

  function setBackground(){
    const app = $('#app');
    const v = state.room.venue;
    if(v.image){
      app.style.setProperty('--bg-image', `url('${v.image}')`);
    } else if(v.key==='void'){
      app.style.setProperty('--bg-image', 'radial-gradient(circle at 50% 20%, rgba(125,140,255,.34), rgba(17,20,28,.96) 40%), linear-gradient(180deg, #1c2230, #0b0f18 70%)');
    } else if(v.key==='online'){
      app.style.setProperty('--bg-image', 'linear-gradient(135deg, rgba(32,42,61,.95), rgba(10,14,22,.95)), radial-gradient(circle at 10% 10%, rgba(76,132,255,.35), transparent 30%)');
    } else {
      app.style.setProperty('--bg-image', 'linear-gradient(180deg, rgba(36,38,44,.95), rgba(14,16,20,.98)), radial-gradient(circle at 40% 10%, rgba(255,255,255,.08), transparent 25%)');
    }
  }

  const progress={scoreUnit:"yen",plays:0,wins:0,played3:false,clear3:false,clear5:false,endlessFive:false,best:0,blackBest:0,blackScores:[],scores:[]};
  try{const x=JSON.parse(localStorage.getItem('rb-progress-v1')||'{}');for(const k of ['plays','wins','best','blackBest'])if(Number.isSafeInteger(x[k])&&x[k]>=0)progress[k]=x[k];for(const k of ['played3','clear3','clear5','endlessFive'])progress[k]=x[k]===true;if(Array.isArray(x.blackScores))progress.blackScores=x.blackScores.filter(v=>Number.isInteger(v?.rounds)&&v.rounds>=0&&v.rounds<=8&&Number.isSafeInteger(v.money)&&v.money>=0).slice(0,10);if(Array.isArray(x.scores))progress.scores=x.scores.filter(v=>Number.isSafeInteger(v)&&v>0).sort((a,b)=>b-a).slice(0,10);if(x.scoreUnit!=='yen'){const convert=n=>Math.min(Number.MAX_SAFE_INTEGER,50000*n*(n+1));progress.best=convert(progress.best);progress.scores=progress.scores.map(convert);}}catch{}
  const collection={solo3:false,endings:{},traits:[],venues:[],rules:[]};
  try{const c=JSON.parse(localStorage.getItem('rb-collection-v1')||'{}');collection.solo3=c.solo3===true;for(const k of ['traits','venues','rules'])if(Array.isArray(c[k]))collection[k]=c[k].filter(x=>typeof x==='string');if(c.endings&&typeof c.endings==='object'&&!Array.isArray(c.endings))collection.endings=c.endings;}catch{}
  function saveCollection(){try{localStorage.setItem('rb-collection-v1',JSON.stringify(collection));}catch{}}
  function collect(kind,value){if(debug||!value||collection[kind].includes(value))return;collection[kind].push(value);saveCollection();}
  const humanityEntries=[['全員生存','生存率100%',100],['日常の喪失','生存率90%以上100%未満',95],['社会の復旧','生存率70%以上90%未満',75],['分断された世界','生存率50%以上70%未満',55],['文明の再建','生存率30%以上50%未満',35],['文明崩壊','生存率5%以上30%未満',10],['滅亡の危機','生存率5%未満',1]];
  function endingKey(result,md=mode){if(md===1){const q=result.total?result.survivors/result.total:0;return 'h'+(q===1?0:q>=.9?1:q>=.7?2:q>=.5?3:q>=.3?4:q>=.05?5:6);}return result.surrendered?'drop':String(md)+(result.alive?'win':'lose');}
  function collectEnding(result){if(debug||!result||!completed())return;if(babyLossEnding(result)&&!Object.hasOwn(collection.endings,'babyLoss')){collection.endings.babyLoss={scenes:babyLossScenes(result),tag:'SPECIAL ENDING',caption:'帰れなかった小さな命',venue:state.room?.venue?.key};saveCollection();}const key=endingKey(result);if(!Object.hasOwn(collection.endings,key)){const scenes=mode===1?endingScenes(result,state.room?.rule):result.surrendered?[`${streak}回戦を生き抜いた。`,'あなたはこれ以上の挑戦を望まず、会場を後にした。',`確定賞金：${yen(money)}。`]:modeEndingScenes(result,mode,streak,money);const f=endingFlavorData(result);collection.endings[key]={scenes,tag:f.tag,caption:f.caption,venue:state.room?.venue?.key};saveCollection();}}
  function traitDetail(t){
    const w=cpuTraits[t],req={'虚言癖':1,'狡猾':2,'サイコパス':3}[t];
    const pct=x=>Math.round(x*100)+'%';
    const reveal=t===chaosTrait?'直接質問による固有イベント':t==='恐怖政治'?'固有能力の発動':t==='殺人鬼'?'初期は不明。公開会場で行動ごとに25%で正体公開':req?'分析力Lv'+req+'以上で追加判定':'観察時基本判明率 '+pct(observationTraitChance(t,0));
    const level=req||0;
    const evidence=[chaosTrait,'恐怖政治','殺人鬼'].includes(t)?'固有条件を優先':'判明率（分析力Lv'+level+'）：様子を見る '+pct(observationTraitChance(t,level))+'／直接質問 '+pct(traitEvidenceChance(t,level,'direct'))+'／フレーバー '+pct(traitEvidenceChance(t,level,'flavor'));
    const spawn=t==='殺人鬼'?'ブラック3回戦以降限定：若年・中年男性の生成時12%': '出現抽選の相対重み（1・3・5回戦）：'+[1,3,5].map(n=>Number(traitWeight(t,n).toFixed(2))).join(' / ');
    const response=[chaosTrait,'恐怖政治','狡猾','サイコパス','殺人鬼'].includes(t)?'威圧で閉口させ、発言による能力を抑制。既に発生した影響や投票は戻らない。':t==='虚言癖'?'表明と投票を区別し、分析力で見抜く。': ['攻撃的','怒りっぽい','冷酷'].includes(t)?'威圧で逆上することがある。交渉や和ませるも検討。':'会話・直接質問で判断材料を増やす。';
    return [traitDescriptions()[t],socialFollowRates[t]?'既存の単独最多表明色への同調率：'+pct(socialFollowRates[t]):'',socialInfluenceRates[t]?'色表明変更時の他CPUへの説得率：同調型 '+pct(socialInfluenceRates[t])+'／その他 '+pct(socialInfluenceRates[t]*.35):'',w?'投票計算係数（確率ではない）：協力 '+w[0]+'／安全 '+w[1]+'／リスク '+w[2]+'／ばらつき '+w[3]:'投票は脱落者数を基準に決定。',reveal,evidence,spawn,'対処：'+response,...(compassionate({trait:t})?['赤子がいる場合、青で全員生存できるルールでは青選択85%以上。心配する発言70%。']:[])].filter(Boolean).join('\n');
  }
  function ruleCatalogKey(r){const legacy=t=>t.replaceAll('投票者全員が脱落し、棄権者は生存。','全員脱落。');return JSON.stringify([legacy(r.red),legacy(r.blue),r.black||'',!!r.lastOne,!!r.strictSolo,!!r.strictThreshold]);}
  function ruleCatalog(){const rows=[originalRule,...ruleTemplates,...[50,60,70].map(globalOpeningRule),...variedSoloRules(),thresholdRule(70,false),blackLastRule(false),blackLastRule(true)];return rows.map(r=>({key:ruleCatalogKey(r),name:r.lastOne?'ブラック・最多票（'+(r.black?'赤青黒':'赤青')+'）':r.name,detail:['赤：'+r.red,'青：'+r.blue,...(r.black?['黒：'+r.black]:[]),r.lastOne?'最多票が同数ならボタンを押した全員が脱落し、棄権者のみ生存。全員棄権なら全員生存。全員が同じボタンを押した場合は抽選で半数（端数切り上げ）が生存。':r.strictSolo?'条件不成立時は投票者全員が脱落し、棄権者のみ生存。青の全員生存条件を優先。':r.strictThreshold?'条件不成立時は全員脱落。青の全員生存条件を優先。': '通常条件に生存者がいない場合、押した全員が生存（全員棄権なら全員生存）。'].join('\n')}));}
  const achievementStats={survived:0,clear3:0,clear5:0,black:0,prize:0,blue:0,negotiated:0,suppressed:0,hacked:0,liar:0,fixer:0};
  try{const a=JSON.parse(localStorage.getItem('rb-achievements-v1')||'{}');for(const k of Object.keys(achievementStats))if(Number.isFinite(a[k])&&a[k]>=0)achievementStats[k]=Math.floor(a[k]);}catch{}
  let runAllBlue=true, runBabyLoss=false;
  function babyLossEnding(result){return !!(result?.alive&&(result.babyLoss||runBabyLoss));}
  function babyLossScenes(result){return ["扉が開き、あなたは生きて帰ることができた。","あの部屋にいた赤子は、帰ってこなかった。","自分では選ぶことすらできなかった小さな命。あの日の選択が、何度も頭をよぎる。","生き残ることと、正しい選択をすることは、同じなのだろうか。",...(mode===1?[]:["確定賞金："+yen(money)+"。"] )];}
  function achievementAdd(k,n=1){if(debug||!Object.hasOwn(achievementStats,k))return;achievementStats[k]+=n;try{localStorage.setItem('rb-achievements-v1',JSON.stringify(achievementStats));}catch{}}
  function achievementFinish(){if(debug||!state.result?.alive||!completed()||state.result.achievementSettled)return;state.result.achievementSettled=true;if(mode!==1)achievementAdd('prize',money);if(soloDeclaration()&&!state.result.surrendered){if(mode===3)achievementAdd('clear3');if(mode===5)achievementAdd('clear5');if(mode===-1)achievementAdd('black');if(runAllBlue&&[3,5,-1].includes(mode))achievementAdd('blue');}}
  function achievementEntries(){const traits=[...new Set([...Object.keys(cpuTraits),'殺人鬼'])];return [
    ['生還者','初めて生き残る',Math.max(achievementStats.survived,progress.wins||0),1],
    ['生存への執念','ソロ3回戦クリア',Math.max(achievementStats.clear3,Number(Object.hasOwn(collection.endings,'3win'))),1],
    ['死線を越えて','ソロ5回戦クリア',Math.max(achievementStats.clear5,Number(Object.hasOwn(collection.endings,'5win'))),1],
    ['百万長者','累計確定賞金100万円',achievementStats.prize,1000000],
    ['平和主義者','通常ソロまたはブラックを全回戦青でクリア',achievementStats.blue,1],
    ['人心掌握','交渉でCPUの投票先を10回変更',achievementStats.negotiated,10],
    ['ライアー','誘導した色と異なる投票で生存し、誘導した参加者を1人以上脱落させる',achievementStats.liar,1],
    ['フィクサー','誘導した色と異なる投票で自分だけが生き残る',achievementStats.fixer,1],
    ['人間観察','全種類の性格を発見',traits.filter(t=>collection.traits.includes(t)).length,traits.length],
    ['冷徹な支配者','デバフ系CPUを威圧で5人閉口させる',achievementStats.suppressed,5],
    ['不正アクセス','初めてハッキングに成功',achievementStats.hacked,1],
    ['闇からの生還','ブラックモードクリア',Math.max(achievementStats.black,Number(Object.hasOwn(collection.endings,'-1win'))),1]
  ];}
  function collectionAvailable(){return collection.solo3===true||(ALLOW_TEST_CPU&&debugUnlockAll);}
  function showCollection(tab='achievements'){
    if(!collectionAvailable()){state.modal={kind:'collection-locked'};$('#overlay').classList.add('show');const m=$('#modal');m.className='modal';m.innerHTML='<h3>実績一覧</h3><p>ソロモード（3回戦）を一度プレイ終了すると解禁されます。脱落でも解禁されます。</p><button id="collectionLockedClose" class="ghost">閉じる</button>';$('#collectionLockedClose').onclick=closeModal;return;}state.modal={kind:'collection'};const m=$('#modal');m.className='modal observation-modal collection-modal';$('#overlay').classList.add('show');
    const tabs={achievements:'実績',endings:'エンディング一覧',traits:'性格一覧',venues:'会場一覧',rules:'ルール一覧'};let entries=[];
    if(tab==='achievements'){const a=achievementEntries();m.innerHTML=`<h3>実績一覧</h3><div style="display:flex;flex-wrap:wrap;gap:6px"><button aria-pressed="true">実績</button><button id="openCollectionData">データ一覧</button></div><div class="scene-scroll" tabindex="0"><p>達成済み：${a.filter(x=>x[2]>=x[3]).length} / ${a.length}</p>${a.map(([name,condition,value,target])=>`<article class="hint-item"><strong>${value>=target?'達成済み':'未達成'} ／ ${esc(name)}</strong><p>${esc(condition)}</p><progress max="${target}" value="${Math.min(value,target)}" style="width:100%"></progress><p>${Math.min(value,target).toLocaleString()} / ${target.toLocaleString()}</p></article>`).join('')}</div><div class="modal-actions"><button id="collectionClose" class="ghost">閉じる</button></div>`;$('#openCollectionData').onclick=()=>showCollection('endings');$('#collectionClose').onclick=()=>{closeModal();$('#collectionOpen')?.focus();};return;}
    delete tabs.achievements;
    if(tab==='endings'){entries=humanityEntries.map(([name,condition],i)=>({key:'h'+i,name,condition:'全人類：'+condition}));for(const [md,name] of [[3,'イージー'],[5,'ノーマル'],[8,'ハード'],[-1,'ブラック']]){entries.push({key:md+'win',name:name+'クリア',condition:name+'を全回戦生存'},{key:md+'lose',name:name+'脱落',condition:name+'で脱落'});}entries.push({key:'babyLoss',name:'帰れなかった小さな命',condition:'赤子が脱落した回戦を生存し、最後まで生還する'},{key:'0lose',name:'エンドレス脱落',condition:'エンドレスで脱落'},{key:'drop',name:'ドロップアウト',condition:'3回戦以降に賞金を確定して挑戦終了'});}
    if(tab==='traits')entries=[...new Set([...Object.keys(cpuTraits),'殺人鬼'])].map(t=>({key:t,name:t,detail:traitDetail(t)}));
    if(tab==='rules')entries=ruleCatalog();
    if(tab==='venues')entries=venues.filter(v=>v.key!=='online').map(v=>({key:v.key,name:v.name,detail:v.intro,img:v.image}));
    const known=e=>tab==='endings'?Object.hasOwn(collection.endings,e.key):collection[tab].includes(e.key);
    m.innerHTML=`<h3>実績一覧 / データ一覧</h3><div class="collection-tabs"><button id="backAchievements" class="ghost">実績</button>${Object.entries(tabs).map(([k,v])=>`<button data-collection="${k}" aria-pressed="${k===tab}">${v}</button>`).join('')}</div><div class="scene-scroll" tabindex="0"><p>発見済み：${entries.filter(known).length} / ${entries.length}</p><div class="collection-grid">${[...entries.filter(known),...entries.filter(e=>!known(e))].map(e=>{const found=known(e),record=found&&tab==='endings'?collection.endings[e.key]:null;return `<article class="hint-item collection-card ${found?'discovered':'undiscovered'}"><strong>${found?esc(e.name):'？？？'}</strong>${!found&&e.condition?`<p>${esc(e.condition)}</p>`:''}${found&&e.img?`<img src="${e.img}" alt="" style="width:100%;aspect-ratio:16/9;max-height:110px;object-fit:cover;margin-top:8px">`:''}${found&&e.detail?`<details><summary>詳細を見る</summary><p style="white-space:pre-line">${esc(e.detail)}</p></details>`:''}${record&&Array.isArray(record.scenes)?`<details><summary>エンディングを見る</summary>${record.scenes.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:''}</article>`;}).join('')}</div></div><div class="modal-actions"><button id="collectionClose" class="ghost">閉じる</button></div>`;$('#backAchievements').onclick=()=>showCollection('achievements');m.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>showCollection(b.dataset.collection));$('#collectionClose').onclick=()=>{closeModal();$('#collectionOpen')?.focus();};$('#collectionClose').focus({preventScroll:true});
  }
  function saveProgress(){try{localStorage.setItem('rb-progress-v1',JSON.stringify(progress));}catch{}}
  let survivalType=null;
  let mode=1, round=1, streak=0, money=0, debug=null, blackCohort=null;
