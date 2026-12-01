  function submitVote(choice, draft){
    if(state.result || !Number.isInteger(choice) || choice<0 || choice>3 || (choice===3&&!state.room.black) || (choice===2&&(!canAbstain(state.room)||(mode!==1&&state.left>0))) || typeof draft!=='string') return;
    const r = state.room;
    if(r.serverRoomId){void submitServerHumanity(choice,draft);return;}
    draft = '';
    const issue=speechIssue(draft);if(issue){const error=$('#speechError');if(error)error.textContent=issue;return;}
    resolveKillerChoices(r,choice);
    const counts = [...r.counts];
    counts[choice] += 1;
    const res = judge(r,counts,choice);
    storeHumanVote(r,choice);
    const remainingActions=mode===1?0:Math.max(0,state.left);
    state.left = Math.max(0, state.left-1);
    state.result = { choice, remainingActions, profile:soloDeclaration()?cleanProfile(null):{...playerProfile}, speech:draft, counts, total: counts.reduce((a,b)=>a+b,0), ...res };
    if(soloDeclaration())state.result.casualties=soloCasualties(r,counts,choice,!!res.alive);
    state.statusBadge = '結果';
    state.statusTitle = choice===2 ? '棄権' : '投票完了';
    const speech = draft.trim() ? `\n\nあなたの発言：\n「${draft.trim()}」` : '';
    state.statusSpeaker = choice===2 ? null : `あなた / ${labels[choice]}を選択`;
    state.statusText = res.reason + speech;
    closeModal();
    render();
  }

  function finishSkip(auto=false){
    if(state.result||!canAbstain(state.room)) return;
    if(state.room.serverRoomId){void submitServerHumanity(2);return;}
    resolveKillerChoices(state.room,2);
    const counts = [...state.room.counts]; counts[2] += 1;
    const res = judge(state.room,counts,2);
    storeHumanVote(state.room,2);
    state.left = 0;
    state.result = { choice:2, counts, total: counts.reduce((a,b)=>a+b,0), ...res, auto };
    if(soloDeclaration())state.result.casualties=soloCasualties(state.room,counts,2,!!res.alive);
    state.statusBadge = '結果';
    state.statusTitle = auto ? '時間切れ / 棄権' : '棄権';
    state.statusSpeaker = null;
    state.statusText = (auto ? '行動回数を使い切ったため、棄権扱いになった。\n\n' : 'あなたはボタンを押さないことを選んだ。\n\n') + res.reason;
    closeModal();
    render();
  }

  function closeModal(){
    if(state.modal?.kind==='soundtest')music.resumeRound('title');state.modal = null; $('#overlay').classList.remove('show'); $('#modal').className='modal';
  }

  function showSurrenderConfirm(){
    if(!canSurrender()||$('#surrenderLayer'))return;
    const parent=$('#modal'),frame=$('#frame'),opener=$('#dropoutBtn')||$('#surrenderBtn');
    const oldParent=parent.inert,oldFrame=frame.inert;parent.inert=true;frame.inert=true;
    const layer=document.createElement('div');layer.id='surrenderLayer';layer.className='humanity-layer';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-labelledby','surrenderHeading');
    layer.innerHTML=`<section class="humanity-card"><h3 id="surrenderHeading">ドロップアウトしますか？</h3><p>挑戦を終了し、現在の賞金を確定します。</p><p class="prize">確定賞金：${yen(money)}</p><div class="modal-actions"><button id="surrenderCancel" class="ghost">戻る</button><button id="surrenderConfirm">ドロップアウトする</button></div></section>`;
    document.body.append(layer);
    const close=()=>{layer.remove();parent.inert=oldParent;frame.inert=oldFrame;opener?.focus();};
    $('#surrenderCancel',layer).onclick=close;
    $('#surrenderConfirm',layer).onclick=()=>{if(!canSurrender())return;close();surrender();};
    layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}if(e.key==='Tab'){e.preventDefault();const a=$('#surrenderCancel',layer),b=$('#surrenderConfirm',layer);(document.activeElement===a?b:a).focus();}});
    $('#surrenderCancel',layer).focus();
  }
  function showCasualtyData(index){
    if(!state.result?.casualties?.[index]||$('#casualtyDataLayer'))return;
    const item=state.result.casualties[index],who=state.room.people[item.index];
    const parent=$('#modal'),frame=$('#frame'),opener=document.querySelector(`[data-casualty-index="${index}"]`);
    const oldParent=parent.inert,oldFrame=frame.inert;parent.inert=true;frame.inert=true;
    const layer=document.createElement('div');layer.id='casualtyDataLayer';layer.className='humanity-layer';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-labelledby','casualtyHeading');
    const attrs=[who?.age,who?.gender].filter(Boolean).join(' / ')||'不明';
    layer.innerHTML=`<section class="humanity-card"><div class="row monitor-header"><h3 id="casualtyHeading">画像データ</h3><button class="ghost" id="closeCasualtyData">戻る</button></div><div class="portrait-line"><img class="portrait ${item.trait&&cpuExpressions[item.trait]?'cpu-expression expr-'+cpuExpressions[item.trait]:''}" src="${item.image}" alt="${esc(item.label)}のイメージ画像"><div><div class="speaker">${esc(item.label)}</div><p class="casualty-comment">${esc(item.comment)}</p></div></div><dl class="data-list"><dt>区分</dt><dd>CPU</dd><dt>属性</dt><dd>${esc(attrs)}</dd><dt>性格</dt><dd>${esc(item.trait||'不明')}</dd><dt>最終選択</dt><dd>${esc(voteLabelShort(item.choice))}</dd><dt>表明</dt><dd>${esc(item.declaration||'なし')}</dd></dl></section>`;
    document.body.append(layer);
    const close=()=>{layer.remove();parent.inert=oldParent;frame.inert=oldFrame;opener?.focus();};
    $('#closeCasualtyData',layer).onclick=close;$('#closeCasualtyData',layer).focus();
    layer.addEventListener('click',e=>{if(e.target===layer)close();});
    layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
  }
  function showResultMonitor(){
    if(!state.result||$('#resultMonitorLayer'))return;
    const parent=$('#modal'),frame=$('#frame'),opener=$('#resultMonitor');
    const oldParent=parent.inert,oldFrame=frame.inert;parent.inert=true;frame.inert=true;
    const layer=document.createElement('div');layer.id='resultMonitorLayer';layer.className='humanity-layer';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','終了した回戦のルール');
    layer.innerHTML=`<section class="humanity-card monitor-modal"><div class="row monitor-header"><h3>${soloDeclaration()?'回戦データ':'モニター'}</h3><button class="ghost" id="closeResultMonitor">結果に戻る</button></div>${soloDeclaration()?roundResultData(state.room):monitorContent(state.room)}</section>`;
    document.body.append(layer);bindReports(layer);bindMonitorTabs(layer);const button=$('#closeResultMonitor',layer);
    const close=()=>{layer.remove();parent.inert=oldParent;frame.inert=oldFrame;opener?.focus();};
    button.onclick=close;button.focus();layer.addEventListener('click',e=>{if(e.target===layer)close();});
    layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
  }
  function showHumanityScenario(){
    if(!state.result || !completed() || $('#humanityLayer'))return;
    const parent=$('#modal'), frame=$('#frame'), opener=$('#humanityBtn');
    const oldParent=parent.inert,oldFrame=frame.inert;
    parent.inert=true;frame.inert=true;
    const layer=document.createElement('div');layer.id='humanityLayer';layer.className='humanity-layer';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label',mode===1?'人類のその後':'エンディング');
    layer.innerHTML=`<section class="humanity-card">${humanityScenario(state.result)}<button class="ghost" id="closeHumanity">結果に戻る</button></section>`;
    document.body.append(layer);
    const good=!babyLossEnding(state.result)&&(mode===1?state.result.survivors/state.result.total>=.7:state.result.alive);
    music.resumeRound(good?'endingGood':'endingBad');
    const button=$('#closeHumanity',layer);
    const close=()=>{if(state.result&&!state.result.alive)music.resumeRound('eliminated');else music.stopTest();layer.remove();parent.inert=oldParent;frame.inert=oldFrame;opener?.focus();};
    button.onclick=close;button.focus();
    layer.addEventListener('click',e=>{if(e.target===layer)close();});
    layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.key==='Tab'){e.preventDefault();button.focus();}});
  }
  function endingScenes(result,rule){
    const n=result.total, alive=result.survivors, dead=n-alive, ratio=n?alive/n:0;
    const threshold=rule?.pct;
    const votes=result.counts;
    const reached=threshold&&votes&&n?(threshold===50?votes[1]*2>n:votes[1]*100>=threshold*n):null;
    const opening=threshold&&votes? (reached?`青への投票が必要な協力率（${threshold===50?'過半数':threshold+'%以上'}）に達した。`:`青への投票は必要な協力率（${threshold===50?'過半数':threshold+'%以上'}）に届かなかった。`):'赤と青の選択が、人類の運命を決めた。';
    const scenes=ratio===1?['全員生存：あの空間から、誰一人欠けることなく帰還した。','翌朝、世界中で同じ体験が語られた。見知らぬ人々の選択が、自分の命を守ったのだ。','数年後、この日は人類が危機を乗り越えた日として記憶される。']:ratio>=.9?['日常の喪失：街は残った。だが、帰ってこなかった人々の席は空いたままだ。','数か月後、生活は少しずつ戻る。犠牲者の名前が各地の慰霊碑に刻まれる。','人類は存続した。しかし、あの日の選択を巡る議論は終わらない。']:ratio>=.7?['社会の復旧：突然の人口減少により、交通や医療が混乱した。','一年後、各地で人員と物資の再配分が進む。互いに助け合う地域が復旧を牽引した。','十年後、文明は存続する。失われた人々の記憶とともに。']:ratio>=.5?['分断された世界：家族や職場の多くが失われ、社会の信頼が揺らいだ。','数年後、残された都市は統合され、食料や電力の供給が優先された。','人類は新しい秩序を築いた。だが、かつての世界には戻れない。']:ratio>=.3?['文明の再建：広い地域で物流が途絶え、維持できない都市が増えた。','生存者は技術者や医療従事者を探し、地域ごとに生活基盤を作り直した。','数十年後、失われた技術を取り戻す世代が現れた。']:ratio>=.05?['文明崩壊：国家の機能が各地で失われ、都市は静まり返った。','数年後、生存者は小さな共同体を作り、食料と知識を分け合った。','人類は存続する。しかし、文明の復興には長い年月が必要だ。']:['滅亡の危機：世界各地の共同体は孤立した。','数十年後、この世界線では物資と知識の継承が途絶え、共同体は次々に消えていった。','やがて人類の歴史は幕を閉じた。'];
    const fallback=result.reason?.startsWith('通常条件の生存者がいない')||result.reason?.startsWith('全員棄権のため');
    return [opening,...(fallback?[result.reason]:[]),...scenes];
  }
  function modeEndingScenes(result,gameMode,cleared,earned){
    const finish=cleared?`${cleared}回戦を生き抜いた。`:'最初の試練で足を止めることになった。';
    const score=`最終スコア：${earned.toLocaleString('ja-JP')}円。`;
    if(gameMode===3)return result.alive?[finish,'最後の扉が開く。外の光が、ようやく現実に戻ったことを教えてくれる。','だが、あの場所にはまだ次の試練が残されている。',score]:[finish,'次の扉は開かなかった。あなたの挑戦はここで終わった。','残された参加者は、それぞれの選択を胸に先へ進む。',score];
    if(gameMode===5)return result.alive?[finish,'五つの試練が終わり、会場の照明が一斉に消えた。','出口の先には、終わりのない試練への招待状が置かれていた。',score]:[finish,'積み重ねた判断も、最後の一票を変えることはできなかった。','あなたの記録だけが、静かに保存された。',score];
    if(gameMode===8)return result.alive?[finish,'八つの試練を越え、最後の扉が開いた。',score]:[finish,'八つの試練の途中で挑戦が終わった。',score];
    if(gameMode===-1)return result.alive&&cleared===8?[finish,'八つの試練を越えた。黒いボタンが沈黙する。','出口が開いた。',score]:[finish,'あなたの挑戦は終わった。','黒い試練は続く。',score];
    return [finish,'終わりのないはずの試練が、あなたにとっての終点を迎えた。','あなたが選び続けた道は、一つの記録として残る。',score];
  }
  function endingFlavorData(result){
    const n=result.total, alive=result.survivors, ratio=n?alive/n:0;
    if(mode!==1){
      if(result.surrendered)return {img:state.room?.venue?.image||'@@RB_IMAGE:src/media/003.jpg@@',tag:'SURRENDER',caption:'あなたは賞金を確定し、試練を終えた。'};
      if(mode===3)return result.alive?{img:'@@RB_IMAGE:src/media/003.jpg@@',tag:'SURVIVAL 3',caption:'三つの試練を越え、出口の光が見えた。'}:{img:'@@RB_IMAGE:src/media/002.jpg@@',tag:'SURVIVAL 3',caption:'出口は閉ざされ、試練だけが静かに残った。'};
      if(mode===5||mode===8)return result.alive?{img:'@@RB_IMAGE:src/media/005.jpg@@',tag:'SURVIVAL 5',caption:'長い試練の果てに、次の扉だけが静かに開く。'}:{img:'@@RB_IMAGE:src/media/009.jpg@@',tag:'SURVIVAL 5',caption:'積み重ねた判断も、最後の一票には届かなかった。'};
      if(mode===-1)return result.alive?{img:'@@RB_IMAGE:src/media/003.jpg@@',tag:'BLACK MODE',caption:'八つの試練を越え、黒い沈黙の先へ進む。'}:{img:state.room?.venue?.image||'@@RB_IMAGE:src/media/010.jpg@@',tag:'BLACK MODE',caption:'黒い試練は続く。あなたの物語だけがここで終わった。'};
      return result.alive?{img:'@@RB_IMAGE:src/media/006.jpg@@',tag:'ENDLESS',caption:'終わりのない試練の果てに、記録だけが残る。'}:{img:'@@RB_IMAGE:src/media/010.jpg@@',tag:'ENDLESS',caption:'挑戦は止まり、残された記録だけが脈打っている。'};
    }
    if(ratio===1)return {img:'@@RB_IMAGE:src/media/003.jpg@@',tag:'HUMANITY',caption:'人類は、互いを信じたまま朝を迎えた。'};
    if(ratio>=.7)return {img:'@@RB_IMAGE:src/media/006.jpg@@',tag:'HUMANITY',caption:'傷つきながらも、世界は再び動き出す。'};
    if(ratio>=.3)return {img:'@@RB_IMAGE:src/media/009.jpg@@',tag:'HUMANITY',caption:'文明は崩れ、新しい秩序が瓦礫の上に築かれる。'};
    if(ratio>=.05)return {img:'@@RB_IMAGE:src/media/008.jpg@@',tag:'HUMANITY',caption:'生き残った者たちは、暗い地下で火を絶やさない。'};
    return {img:'@@RB_IMAGE:src/media/003.jpg@@',tag:'HUMANITY',caption:'物語る者を失い、世界だけが静かに残された。'};
  }
  function renderEndingFlavor(result){
    const flavor=endingFlavorData(result);
    return `<figure class="ending-flavor" style="background-image:url('${flavor.img}')"><div class="ending-flavor-tag">${esc(flavor.tag)}</div><figcaption class="ending-flavor-caption">${esc(flavor.caption)}</figcaption></figure>`;
  }

  function humanityScenario(result){
    collectEnding(result);
    if(babyLossEnding(result))return `<section class="humanity-story"><div class="section-title">SPECIAL ENDING — 帰れなかった小さな命</div>${babyLossScenes(result).map((text,i)=>`<p class="story-stage" style="--delay:${i*.65}s">${esc(text)}</p>`).join('')}</section>`;
    const n=result.total, alive=result.survivors, dead=n-alive, ratio=n?alive/n:0;
    if(mode!==1){const scenes=result.surrendered?[`${streak}回戦を生き抜いた。`,'あなたはこれ以上の挑戦を望まず、会場を後にした。',`確定賞金：${yen(money)}。`]:modeEndingScenes(result,mode,streak,money);return `<section class="humanity-story">${renderEndingFlavor(result)}<div class="section-title">${mode===3?'イージー':mode===5?'ノーマル':mode===8?'ハード':mode===-1?'ブラックモード':'エンドレスモード'} — ENDING</div>${scenes.map((text,i)=>`<p class="story-stage" style="--delay:${i*.65}s">${esc(text)}</p>`).join('')}</section>`;}
    const scenes=endingScenes(result,state.room?.rule);
    return `<section class="humanity-story">${renderEndingFlavor(result)}<div class="section-title">人類のその後</div><p>生存：${alive.toLocaleString()}人（${(ratio*100).toFixed(1)}%）<br>死亡：${dead.toLocaleString()}人</p>${scenes.map((text,i)=>`<p class="story-stage" style="--delay:${i*.65}s">${esc(text)}</p>`).join('')}<small>投票結果をもとにした架空のシナリオ</small></section>`;
  }
  // Preserve layout and markup; never interpret participant text as HTML.
