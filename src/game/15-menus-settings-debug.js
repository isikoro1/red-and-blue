  function bindVolume(){const el=$('#bgmVolume');if(el)el.oninput=()=>{music.setVolume(el.value);$('#bgmValue').textContent=music.volume+'%';};}
  function showTitle(){
    debug=null;state.result=null;closeModal();$('#frame').classList.remove('experimental-frame'); if(state.starts>0) music.resumeRound('title');
    $('#app').style.setProperty('--bg-image',"url('@@RB_IMAGE:src/media/002.jpg@@')");
    $('#frame').innerHTML=`<main class="title-screen"><button class="ghost settings-btn" id="settingsBtn" aria-label="設定">⚙ 設定</button><div class="title-kicker">SURVIVAL EXPERIMENT · 動作検証版</div><h1><span>赤</span>と<b>青</b></h1><p>あなたは、生き残れるか。</p><button id="begin" class="begin-btn">デスゲーム開始</button><div class="mode-menu"><button id="releaseNotesOpen">更新情報 <span id="releaseNotesNew" class="release-new" hidden>NEW</span></button>${collectionAvailable()?'<button id="collectionOpen">実績一覧</button>':''}${unlocked(progress)[2]?`<button id="scores">ハイスコア（端末内） BEST ${yen(progress.best)}</button>`:''}</div></main>`;
    const releaseButton=$('#releaseNotesOpen'),releaseBadge=$('#releaseNotesNew');
    let lastSeen='';try{lastSeen=localStorage.getItem('rb-release-notes-seen')||'';}catch{}
    releaseBadge.hidden=!(progress.plays>0&&lastSeen!==releaseNotes[0].version);
    releaseButton.onclick=()=>showReleaseNotes();
    if($('#collectionOpen'))$('#collectionOpen').onclick=()=>showCollection();
    $('#begin').onclick=()=>{if(progress.plays===0)showProfileStart(1,'offline',$('#begin'));else showPlayTypeMenu($('#begin'));};document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(!b.disabled)showModeIntro(Number(b.dataset.mode),b);});const scores=$('#scores');if(scores)scores.onclick=()=>{state.result=null;state.modal={kind:'scores'};$('#overlay').classList.add('show');$('#modal').innerHTML='<h3>ハイスコア（端末内）</h3>'+ (progress.scores.length?progress.scores.map((v,i)=>'<p>'+ (i+1)+'位　'+yen(v)+'</p>').join(''):'<p>まだ登録されていません。</p>')+'<h3>ブラックモード</h3>'+ (progress.blackScores.length?progress.blackScores.map((v,i)=>'<p>'+(i+1)+'位　'+v.rounds+'回戦突破 / '+yen(v.money)+'</p>').join(''):'<p>まだ記録がありません。</p>')+'<button id="closeScores" class="ghost">閉じる</button>';$('#closeScores').onclick=closeModal;};
    if($('#inlineOpinion'))bindReactions($('#inlineOpinion'));
    bindVolume();
    bindSettings();
  }
  function showReleaseNotes(){
    state.modal={kind:'release-notes'};
    $('#overlay').classList.add('show');
    const modal=$('#modal');modal.className='modal feedback-modal release-notes-modal';
    modal.innerHTML='<h3>更新情報</h3><div class="release-notes-list">'+releaseNotes.map(entry=>'<section class="release-entry"><h4>v'+esc(entry.version)+'</h4><ul>'+entry.changes.map(change=>'<li>'+esc(change)+'</li>').join('')+'</ul></section>').join('')+'</div><div class="modal-actions"><button id="releaseNotesClose" class="ghost">戻る</button></div>';
    try{localStorage.setItem('rb-release-notes-seen',releaseNotes[0].version);}catch{}
    const badge=$('#releaseNotesNew');if(badge)badge.hidden=true;
    $('#releaseNotesClose').onclick=()=>{closeModal();$('#releaseNotesOpen')?.focus();};
    $('#releaseNotesClose').focus();
  }
  function showProfileStart(m,type='offline',opener,back){
    if(m!==1&&type==='offline'){closeModal();begin(m,type);return;}
    state.modal={kind:'profile-start'};$('#overlay').classList.add('show');const modal=$('#modal');modal.className='modal';
    modal.innerHTML=`<h3>性別・年齢層・人物画像を選択</h3><p>ゲーム内で使用する属性を選んでください。未回答でも開始できます。</p>${profileFields()}<div class="modal-actions"><button id="profileBack" class="ghost">戻る</button><button id="profileStart" class="observe-btn">ゲーム開始</button></div>`;
    $('#profileBack').onclick=()=>{closeModal();if(back)back();else opener?.focus();};
    $('#profileStart').onclick=()=>{if(state.modal?.kind!=='profile-start')return;playerProfile=cleanProfile({gender:$('#profileGender').value,age:$('#profileAge').value,portraitId:$('#profilePortrait').value});try{localStorage.setItem('rb-profile-v1',JSON.stringify(playerProfile));}catch{}closeModal();begin(m,type);};
    bindProfile();$('#profileGender').focus();
  }
  function showPlayTypeMenu(opener){
    state.modal={kind:'mode-intro'};$('#overlay').classList.add('show');$('#modal').className='modal';
    $('#modal').innerHTML=`<h3>デスゲーム開始</h3><p>プレイモードを選んでください。</p><div class="difficulty-list"><button id="playOnline" class="ghost">オンライン</button><button id="playSolo" class="ghost">キャンペーンモード（オフライン）</button></div><div class="modal-actions"><button id="playBack" class="ghost">戻る</button></div>`;
    $('#playOnline').onclick=()=>showSurvivalMenu(opener,'online');$('#playSolo').onclick=()=>showSurvivalMenu(opener,'offline');$('#playBack').onclick=()=>{closeModal();opener?.focus();};$('#playOnline').focus();
  }
  function showSurvivalMenu(opener,type='offline',initial=null){
    const available=unlocked(progress);const choices=[...(type==='online'?[[1,'全人類',true]]:[]),[3,'イージー（3回戦）',available[0]],[5,'ノーマル（5回戦）',available[1]],[8,'ハード（8回戦）',available[4]],[0,'エンドレス',available[2]],...(type==='offline'?[[-1,'ブラックモード',available[3]]]:[])].filter(x=>x[2]&&(!HUMANITY_SERVER_ENABLED||type!=='online'||x[0]===1));
    let selected=choices.some(([m,l,e])=>m===initial&&e)?initial:(choices.find(x=>x[2])?.[0]??null);
    const descriptions={1:'全人類デスゲーム。意見を聞けるのは最大5回です。',3:'3回連続で生き残ればクリア。キャンペーンではスキル習得あり。',5:'5回連続で生き残ればクリア。キャンペーンではスキル習得あり。',8:'8回連続で生き残ればクリア。',0:'生き残る限り挑戦は続く。',[-1]:'8回戦。サレンダー不可。'};
    state.modal={kind:'mode-intro'};$('#overlay').classList.add('show');$('#modal').className='modal';
    $('#modal').innerHTML=`<h3>${type==='online'?'オンライン':'キャンペーンモード（オフライン）'}</h3><p>${type==='online'?(HUMANITY_SERVER_ENABLED?'全人類のみサーバー接続済み。他のモードは準備中です。':'現在はサーバー未接続の検証版です。'):'CPUとの対戦で生き残り、スキルを習得して賞金を獲得しよう。'}</p><div class="difficulty-list">${choices.map(([m,label,enabled])=>`<button class="ghost difficulty-choice" data-difficulty="${m}" aria-pressed="${m===selected}" ${enabled?'':'disabled'}>${label}${enabled?'':'（未解禁）'}</button>`).join('')}</div>${type==='online'&&HUMANITY_SERVER_ENABLED?'<div class="online-roadmap" aria-label="今後の追加予定"><button type="button" class="ghost" disabled>オンラインランキング <small>準備中</small></button><button type="button" class="ghost" disabled>カスタムマッチ <small>準備中</small></button></div>':''}<p id="difficultyDescription">${selected===null?'全人類モードを一度プレイすると3回戦が解禁されます。':descriptions[selected]}</p><div class="modal-actions"><button id="modeBack" class="ghost">戻る</button><button id="modeStart" class="observe-btn" ${selected===null?'disabled':''}>はじめる</button></div>`;
    document.querySelectorAll('[data-difficulty]').forEach(b=>b.onclick=()=>{if(b.disabled)return;selected=Number(b.dataset.difficulty);document.querySelectorAll('[data-difficulty]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#difficultyDescription').textContent=descriptions[selected];});
    $('#modeBack').onclick=()=>showPlayTypeMenu(opener);$('#modeStart').onclick=()=>{if(!choices.some(([m,l,e])=>m===selected&&e))return;showProfileStart(selected,selected===1?'offline':type,opener,()=>showSurvivalMenu(opener,type,selected));};$('#modeBack').focus();
  }
  function showModeIntro(m,opener){if(m===-1)return;
    const descriptions={3:['サバイバル3回戦','3回連続で生き残ればクリア。'],5:['サバイバル5回戦','5回連続で生き残ればクリア。'],0:['エンドレスモード','生き残る限り、挑戦は続く。累計賞金でハイスコアを目指そう。'],'-1':['ブラックモード','黒ボタンが加わる8回戦。サレンダー不可。']};
    const d=descriptions[m];if(!d)return;state.modal={kind:'mode-intro'};$('#overlay').classList.add('show');$('#modal').className='modal';$('#modal').innerHTML=`<h3>${esc(d[0])}</h3><p>${esc(d[1])}</p><div class="modal-actions"><button id="modeBack" class="ghost">戻る</button><button id="modeStart" class="observe-btn">はじめる</button></div>`;$('#modeBack').onclick=()=>{closeModal();opener?.focus();};$('#modeStart').onclick=()=>{showProfileStart(m,'offline',opener,()=>showModeIntro(m,opener));};$('#modeBack').focus();
  }
  function bindSettings(){const b=$('#settingsBtn');if(b)b.onclick=showSettings;}
  function traitDescriptions(){
    return {
      '狂乱のカリスマ':'普段は沈黙。直接質問や会話中の発言で正体が判明し、全員の色表明を取り消す。赤・青を選ぶCPUはそれぞれ30%の確率で反対の色に変える。同一人物につき一度だけ。',
      '怒りっぽい':'感情的な発言が多く、議論を停滞させることがある。',
      '単純':'複雑な条件よりも直感に頼りやすい。',
      '知的':'条件を読み直し、積極的に意見を述べる傾向。',
      '論理的':'安全性や生存条件を重視し、説得されにくい。',
      '怯え':'安全性を重視し、危険な選択を避ける傾向。',
      '利己的':'自分の生存を優先し、実際の選択と異なる色を発言することがある。説得されにくい。',
      '保守的':'安全性を重視し、冒険を避ける。説得されにくい。',
      '殺人鬼':'ブラック3回戦以降限定。潜伏後に正体を現し、公開後は行動ごとに30%襲撃失敗、40%失神、30%脱落。制圧成功で無力化。基礎20%、若年男性+20、中年男性+15、若年女性+10ポイント（最大95%）。協力を仰ぐと協力率上昇。',
      'サイコパス':'犠牲者が増える選択を優先し、偽の色表明や他CPUへの働きかけを行う。分析力Lv3以上で、直接質問・様子を見る・同一人物のフレーバーコメント2回目以降に判明することがある。',
      '英雄気質':'全員の生存を目指す傾向が強い。',
      '優しい':'他人の生存を重視し、全員生存の選択に傾きやすい。',
      '読めない':'選択のばらつきが大きく、性格も判明しにくい。',
      '全体主義':'集団全体の生存を強く重視する。',
      '議論好き':'新しい意見を取得した際、25%で行動消費なし、15%で行動＋1。成功は1回戦につき一度。全人類モード・幼年・老年は対象外。',
      '活発':'積極的に発言し、様子を見る際に意見を聞きやすい。',
      '寡黙':'自発的な発言が少なく、質問しても沈黙することがある。',
      '落ち着いた':'安全性を重視し、自発的な発言が少ない。',
      '冷静':'安全性を重視し、自発的な発言が少なく、説得されにくい。',
      '冷酷':'自分の利益を重視し、偽の色表明や議論の妨害をすることがある。',
      '攻撃的':'危険な選択を取りやすく、議論を停滞させることがある。',
      '疑心暗鬼':'周囲を信用せず、安全性を重視する。議論を停滞させることもある。',
      '警戒':'安全性を重視し、発言が少ない。',
      '慎重':'安全性を強く重視し、発言や性格の判明が少ない。',
      '虚言癖':'嘘率は初期85%、回戦ごとに+2.5ポイント、上限95%。本当の色を表明することもある。分析力Lv1以上。3回戦以降増加。','狡猾':'期待賞金を重視し、30%で他CPUの表明に働きかける。分析力Lv2以上。3回戦以降増加。','恐怖政治':'初期は不明。発言で他CPUの85%を寡黙または怯え状態にする。寡黙は表明率20%、怯えは表明率30%。活動中の恐怖政治者を優先し、色への追随率85%。行動不能後はプレイヤーの表明に賛同しやすくなる。4回戦以降出現、5回戦以降増加。'
    };
    }
  function hintContent(){
    const descriptions=traitDescriptions();
    const item=(name,detail)=>`<div class="hint-item"><strong>${esc(name)}</strong><div>${esc(detail)}</div></div>`;
    return `<section><div class="section-title">CPUの基本特性</div>${item('発言と投票','色表明は投票の確約ではない。発言や態度だけで実際の選択は確定できない。')}${item('赤子','80%で棄権、残り20%で色をランダムに選ぶ。')}${item('老年','30%で棄権、残り70%で色をランダムに選ぶ。')}${item('年齢・性格','通常のCPUは性格や生存条件、周囲の参加者に応じて選択確率が変わる。人間の参加者にはCPUの性格は設定されない。')}${item('回戦の進行','サバイバルの後半ほど一部の難しい性格の出現比率が上がる。')}</section><section><div class="section-title">性格の特性（${Object.keys(cpuTraits).length}種類）</div>${[...Object.keys(cpuTraits),'殺人鬼'].map(t=>item(t,descriptions[t]||'')).join('')}</section><section><div class="section-title">情報収集のヒント</div>${item('様子を見る・意見を聞く','意見を集めることで表明や性格の手がかりが増える。見渡す・モニターは行動回数を消費しない。')}${item('分析力','通常の性格の判明率を高める。特殊な性格には個別の判明条件がある。')}${item('議論の停滞','一部の性格がいると、サバイバルで行動回数が1〜3回減ることがある。')}${item('全人類モード','行動回数に制限がなく、見渡す画面から移動して別の参加者と話せる。')}</section><small>ここに記載する性格・年齢の特性は架空のゲーム内CPUの仕様です。実在の人物の特性を示すものではありません。</small>`;
  }
  function showHints(){
    state.modal={kind:'hints'};const m=$('#modal');m.className='modal observation-modal hint-modal';
    m.innerHTML=`<div class="status-head"><h3>ヒント</h3></div><div class="scene-scroll" tabindex="0">${hintContent()}</div><div class="modal-actions"><button id="hintBack" class="ghost">戻る</button></div>`;
    $('#hintBack').onclick=showSettings;$('#hintBack').focus();
  }
  function showSettings(){
    if(state.result && !$('#begin'))return;
    state.modal={kind:'settings'};$('#overlay').classList.add('show');$('#modal').className='modal feedback-modal';
    $('#modal').innerHTML=`<h3>設定</h3><label class="volume-control">BGM <input id="bgmVolume" type="range" min="0" max="100" step="1" value="${music.volume}" aria-label="BGM音量"><output id="bgmValue">${music.volume}%</output></label><label for="textSpeedSetting">テキスト送り速度</label><select id="textSpeedSetting">${textSpeedOptions()}</select><label for="layoutSetting">ゲーム画面</label><select id="layoutSetting"><option value="classic" ${!experimentalLayout?'selected':''}>従来版</option><option value="experimental" ${experimentalLayout?'selected':''}>実験版（3カラム）</option></select><button id="hintOpen" class="observe-btn">ヒント</button><button id="feedbackOpen" class="observe-btn">要望・バグ報告</button>${unlocked(progress)[2]?'<button id="proposeRule" class="observe-btn">オリジナルルールを提案</button>':''}${ALLOW_TEST_CPU&&$('#begin')?'<button id="debugOpen" class="observe-btn">デスゲームのテスト</button><button id="catalogOpen" class="observe-btn">データ一覧確認</button><button id="soundOpen" class="observe-btn">サウンドテスト</button>':''}${!$('#begin')?'<button id="settingsTitle" class="ghost">タイトルへ戻る</button>':''}<div class="modal-actions"><button id="settingsClose" class="ghost">閉じる</button></div>`;
    bindVolume();$('#layoutSetting').onchange=e=>{experimentalLayout=e.target.value==='experimental';try{localStorage.setItem('rb-layout-v1',experimentalLayout?'experimental':'classic');}catch{}if(state.room&&!state.result&&!$('#begin')){closeModal();render();showSettings();}};$('#textSpeedSetting').onchange=e=>setTextSpeed(e.target.value);$('#hintOpen').onclick=showHints;const proposal=$('#proposeRule');if(proposal)proposal.onclick=showProposal;const back=$('#settingsTitle');if(back)back.onclick=()=>{state.modal={kind:'leave-confirm'};$('#modal').innerHTML='<h3>タイトルへ戻りますか？</h3><p>今回の挑戦は中断されます。</p><div class="modal-actions"><button id="leaveYes">戻る</button><button id="leaveNo" class="ghost">キャンセル</button></div>';$('#leaveYes').onclick=showTitle;$('#leaveNo').onclick=showSettings;};$('#feedbackOpen').onclick=showFeedback;const db=$('#debugOpen');if(db)db.onclick=showDebug;const cat=$('#catalogOpen');if(cat)cat.onclick=()=>showCatalog();const sb=$('#soundOpen');if(sb)sb.onclick=showSoundTest;$('#settingsClose').onclick=()=>{closeModal();$('#settingsBtn')?.focus();};
  }
  function showSoundTest(){
    if(!ALLOW_TEST_CPU||!$('#begin'))return;
    state.modal={kind:'soundtest'};$('#modal').className='modal feedback-modal';
    $('#modal').innerHTML=`<h3>サウンドテスト</h3><label for="soundTrack">BGM（15曲・個別アレンジ）</label><select id="soundTrack"><option value="title">タイトル</option>${venues.map(v=>`<option value="${esc(v.key)}">${esc(v.name)}</option>`).join('')}<option value="endingGood">グッドエンド</option><option value="endingBad">バッドエンド</option><option value="eliminated">脱落</option><option value="panic">殺人鬼登場・パニック</option></select><p id="soundStyle" aria-live="polite">${esc(music.style("title"))}</p><div class="modal-actions"><button id="soundPlay" class="observe-btn">再生・ループ</button><button id="soundStop" class="ghost">停止</button></div><label>音量 <input type="range" id="soundVolume" min="0" max="100" value="${music.volume}"><output id="soundValue">${music.volume}%</output></label><h3>効果音</h3><div class="modal-actions"><button id="soundWin" class="ghost">生存</button><button id="soundLose" class="ghost">脱落</button><button id="soundUnlock" class="ghost">実績解除</button></div><button id="soundBack" class="ghost">戻る</button>`;
    $('#soundTrack').onchange=()=>{$('#soundStyle').textContent=music.style($('#soundTrack').value);};$('#soundPlay').onclick=()=>music.resumeRound($('#soundTrack').value);$('#soundStop').onclick=()=>music.stopTest();$('#soundVolume').oninput=e=>{music.setVolume(e.target.value);$('#soundValue').textContent=music.volume+'%';};$('#soundWin').onclick=()=>{music.unlock();music.result(true);};$('#soundLose').onclick=()=>{music.unlock();music.result(false);};$('#soundUnlock').onclick=()=>{music.unlock();music.fanfare();};$('#soundBack').onclick=()=>{music.resumeRound('title');showSettings();};
  }
  function startDebug(options){if(!ALLOW_TEST_CPU)return;debug=options;runBabyLoss=false;survivalType=options.mode===-1?'offline':null;mode=options.mode;round=(options.forceKiller&&mode===-1||options.venue==='room'&&[0,3,5,8,-1].includes(mode))?3:1;streak=0;money=0;blackCohort=null;resetSkills();if(options.hackerLevel)skills.hacker=Math.max(1,Math.min(3,Number(options.hackerLevel)));start();}
  function showCatalog(tab='endings'){
    if(!ALLOW_TEST_CPU)return;state.modal={kind:'catalog'};const m=$('#modal');m.className='modal observation-modal';const tabs={endings:'エンディング',traits:'性格',attitudes:'態度',skills:'スキル',portraits:'人物画像',rules:'ルール一覧',venues:'会場一覧',moods:'会場の空気'};
    let body='';const item=(name,detail)=>`<div style="border-bottom:1px solid #8293a455;padding:8px 0"><strong>${esc(name)}</strong><div style="white-space:pre-line">${esc(detail)}</div></div>`;
    if(tab==='traits')body=[...Object.keys(cpuTraits),'殺人鬼'].map(t=>item(t,traitDetail(t))).join('');
    if(tab==='attitudes')body=Object.entries(attitudeCatalog).map(([k,v])=>item(k,v.join(' ／ '))).join('');
    if(tab==='skills'){const old=skills,oldMode=mode;try{skills=Object.fromEntries(Object.keys(skillNames).map(k=>[k,1]));mode=3;body=monitorSkills();}finally{skills=old;mode=oldMode;}}
    if(tab==='portraits')body='<div class="venue-face-grid">'+Object.entries(portraitAssets).flatMap(([k,v])=>[v,...(portraitVariants[k]||[])].map((img,i)=>`<figure><img src="${img}" alt="${esc(k)}"><figcaption>${esc(k)} ${i+1}</figcaption></figure>`)).join('')+'</div>';
    if(tab==='rules')body=ruleCatalog().map(r=>item(r.name,r.detail)).join('');
    if(tab==='venues')body=venues.map(v=>item(v.name,v.intro)).join('');
    if(tab==='moods'){const descriptions={殺伐:'冷淡な発言が続き、議論が停滞する。',険悪:'口論や対立が起こり、会話が続きにくい。',緊張:'警戒心が高く、発言を慎重に選ぶ。',疑念:'表明の真意を疑い、探り合う。',静寂:'初期状態。周囲の様子をうかがう。',和み:'仲裁や思いやりにより緊張が和らぐ。',信頼:'協力や賛同が生まれ、議論が続きやすい。'};const pct=x=>Math.round(x*100)+'%';body=item('会話継続率について','険悪・殺伐以外では発言可能なCPUがいれば初回発言を保証。2発言目以降は継続判定。聞き耳Lvごとに+10ポイント。注意喚起中は-8ポイント。最終値は5〜96%。1イベント最大12発言。')+moodOrder.map(k=>item(k,descriptions[k]+'\n基本継続率：'+pct(discussionFlow(k))+'\n注意喚起中：'+pct(discussionFlow(k,0,true)))).join('')+item('パニック','殺人鬼公開中。通常の議論・色表明は停止。協力を仰ぐと制圧協力率が上昇。')+item('和ませる発言','行動1消費。空気を1段階改善。和ませスキルにより追加1段階改善する可能性。')+item('注意を促す','行動1消費。緊張・疑念へ各50%で変化（殺伐・険悪は維持）。虚言癖・狡猾・サイコパスの影響を抑える。回戦内で持続し重複しない。');}
    if(tab==='endings'){const old=mode;try{mode=1;body=[100,95,75,55,35,10,1].map(n=>{const r={total:100,survivors:n,alive:true};return renderEndingFlavor(r)+item('生存率 '+n+'%',endingScenes(r,null).join(' '));}).join('');for(const md of [3,5,8,0,-1]){mode=md;for(const alive of [true,false]){const r={total:10,survivors:alive?5:2,alive};body+=renderEndingFlavor(r)+item((md===-1?'ブラック':md===0?'エンドレス':md+'回戦')+(alive?' 生存':' 脱落'),modeEndingScenes(r,md,md===-1&&alive?8:2,0).join(' '));}}body+=item('SPECIAL ENDING — 帰れなかった小さな命',babyLossScenes({alive:true,babyLoss:true}).join(' '));body+=renderEndingFlavor({surrendered:true,total:10,survivors:5,alive:true})+item('サレンダー','賞金を確定して挑戦を終了。');}finally{mode=old;}}
    m.innerHTML='<h3>データ一覧確認</h3><div style="display:flex;flex-wrap:wrap;gap:5px">'+Object.entries(tabs).map(([k,v])=>`<button data-catalog="${k}" aria-pressed="${k===tab}">${v}</button>`).join('')+'</div><div class="scene-scroll" tabindex="0">'+body+'</div><div class="modal-actions"><button id="catalogBack">戻る</button></div>';m.querySelectorAll('[data-catalog]').forEach(b=>b.onclick=()=>showCatalog(b.dataset.catalog));$('#catalogBack').onclick=showSettings;
  }
  function showDebug(){
    if(!ALLOW_TEST_CPU)return;
    state.modal={kind:'debug'};$('#modal').className='modal feedback-modal';
    const select=(id,label,opts)=>`<label for="${id}">${label}</label><select id="${id}">${opts.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`;
    $('#modal').innerHTML='<h3>デバッグ入室</h3><p>実績・ランキングに反映されません。</p><button id="debugUnlockAll" class="observe-btn">全モード・実績一覧解禁</button><button id="debugKiller" class="observe-btn">殺人鬼確定入室（ブラック3回戦）</button><p id="debugUnlockStatus" role="status"></p>'+select('dh','ハッカーテスト（完全な個室）',[[1,'Lv.1（50%）'],[2,'Lv.2（70%）'],[3,'Lv.3（90%）']])+'<button id="debugHacker" class="observe-btn">ハッカーテスト入室（ソロ3回戦）</button>'+select('dv','会場',venues.map(v=>[v.key,v.name]))+select('dc','サクラCPU',[['yes','ON（テスト用）'],['no','OFF（赤子のみ許可）']])+select('dm','モード',[['1','1回戦'],['3','イージー'],['5','ノーマル'],['8','ハード'],['0','エンドレス'],['-1','ブラック8回戦']])+select('dr','ルール',[['random','ランダム'],['0','最多'],['1','最少（黒ありなら過半数＋黒最少）'],['2','過半数（黒なし専用）']])+select('da','棄権',[['random','ランダム'],['none','通常'],['dead','死ぬ'],['alive','生き残る']])+select('dmerc','情け無用',[['random','ランダム'],['yes','あり'],['no','なし']])+select('dy','赤子',[['random','ランダム'],['yes','あり'],['no','なし']])+select('dt','モニター',[['random','ランダム'],['none','なし'],['votes','投票'],['opinions','発言'],['both','両方']])+ '<div class="modal-actions"><button id="debugBack" class="ghost">戻る</button><button id="debugEnter" class="observe-btn">入室</button></div>';
    const val=id=>$('#'+id).value, bool=v=>v==='random'?null:v==='yes', opt=v=>v==='none'?null:v;
    const unlockBtn=$('#debugUnlockAll');unlockBtn.disabled=debugUnlockAll;if(debugUnlockAll)$('#debugUnlockStatus').textContent='全モード・実績一覧解禁済み（今回の起動中のみ）';
    unlockBtn.onclick=()=>{if(!ALLOW_TEST_CPU)return;debugUnlockAll=true;showTitle();showSettings();showDebug();};
    $('#debugKiller').onclick=()=>startDebug({cpu:true,mode:-1,venue:'hospital',forceKiller:true,abstain:null,babies:false,monitor:'votes'});
    $('#debugHacker').onclick=()=>startDebug({cpu:true,mode:3,venue:'room',hackerLevel:Number(val('dh')),babies:false,monitor:'none'});
    $('#debugBack').onclick=showSettings;
    if(HUMANITY_SERVER_ENABLED){const b=document.createElement('button');b.textContent='自分のオンライン投票をリセット';b.className='observe-btn';b.onclick=resetOnlineTestVotes;$('#debugBack').before(b);}
    $('#debugEnter').onclick=()=>{const rule=val('dr'),black=false;startDebug({cpu:val('dc')==='yes',venue:val('dv'),mode:Number(val('dm')),black,rule:rule==='random'?null:Number(rule),abstain:opt(val('da')),babies:bool(val('dy')),merciless:bool(val('dmerc')),monitor:opt(val('dt'))});};
  }
  function showFeedback(){
    state.modal={kind:'feedback'};$('#modal').className='modal feedback-modal';
    $('#modal').innerHTML=`<h3>要望・バグ報告</h3><label for="feedbackType">種類</label><select id="feedbackType"><option value="request">要望</option><option value="bug">バグ報告</option></select><label for="feedbackText">内容</label><textarea id="feedbackText" rows="6" placeholder="改善してほしい点、発生した問題や再現手順など"></textarea><div class="count" id="feedbackCount">0 / 1000</div><p class="muted">現在は端末内に保存します。運営への送信は未接続です。</p><div id="feedbackStatus" role="status"></div><div class="modal-actions"><button id="feedbackBack" class="ghost">戻る</button><button id="feedbackSave" class="observe-btn" disabled>保存する</button></div>`;
    const input=$('#feedbackText'),btn=$('#feedbackSave');
    input.oninput=()=>{input.value=Array.from(input.value).slice(0,1000).join('');$('#feedbackCount').textContent=Array.from(input.value).length+' / 1000';btn.disabled=!input.value.trim();};
    $('#feedbackBack').onclick=showSettings;
    btn.onclick=()=>{const type=$('#feedbackType').value,text=Array.from(input.value.trim()).slice(0,1000).join('');if(!['request','bug'].includes(type)||!text)return;try{let list=JSON.parse(localStorage.getItem('rb-feedback-v1')||'[]');if(!Array.isArray(list))list=[];if(list.length>=100){$('#feedbackStatus').textContent='保存上限（100件）に達しました。';return;}list.push({type,text,version:'0.38',createdAt:new Date().toISOString()});localStorage.setItem('rb-feedback-v1',JSON.stringify(list));$('#feedbackStatus').textContent='端末内に保存しました。';input.value='';input.oninput();}catch{$('#feedbackStatus').textContent='保存できませんでした。';}};
    input.focus();
  }
  function showProposal(){
    if(!unlocked(progress)[2])return;
    state.modal={kind:'proposal'};$('#modal').className='modal feedback-modal';
    $('#overlay').classList.add('show');
    $('#modal').innerHTML=`<h3>オリジナルルールを提案</h3><p>ボタンの条件、棄権時の処遇、会場など、自由に記述してください。</p><textarea id="ruleProposal" rows="6" placeholder="例：赤が最多なら…" aria-label="提案内容"></textarea><div class="count" id="proposalCount">0 / 1000</div><p class="muted">現在は端末内に保存します。運営への送信は未接続です。</p><div id="proposalStatus" role="status"></div><div class="modal-actions"><button id="closeProposal" class="ghost">戻る</button><button id="saveProposal" class="observe-btn" disabled>提案を保存</button></div>`;
    const input=$('#ruleProposal'),btn=$('#saveProposal');
    input.oninput=()=>{input.value=Array.from(input.value).slice(0,1000).join('');$('#proposalCount').textContent=Array.from(input.value).length+' / 1000';btn.disabled=!input.value.trim();};
    $('#closeProposal').onclick=showSettings;
    btn.onclick=()=>{if(!unlocked(progress)[2])return;const value=Array.from(input.value.trim()).slice(0,1000).join('');if(!value)return;try{let list=JSON.parse(localStorage.getItem('rb-rule-proposals-v1')||'[]');if(!Array.isArray(list))list=[];if(list.length>=100){$('#proposalStatus').textContent='保存上限（100件）に達しました。';return;}list.push({text:value,createdAt:new Date().toISOString()});localStorage.setItem('rb-rule-proposals-v1',JSON.stringify(list));$('#proposalStatus').textContent='端末内に保存しました。';input.value='';input.oninput();}catch{$('#proposalStatus').textContent='保存できませんでした。';}};
    input.focus();
  }
  showTitle();
