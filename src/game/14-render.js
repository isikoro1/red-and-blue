  function render(){
    const r = state.room; const f = $('#frame');
    if(!state.result){const incident=killerEvents(r);if(incident){state.disruptionNotice=incident;if(!state.result){state.statusSpeech=[state.statusSpeech,incident].filter(Boolean).join('\n');if(state.modal?.view==='conversation'){state.modal.notice=incident;}else{state.statusTitle='会場の異変';state.modal={kind:'observation',view:'person',fresh:false,notice:incident};}}}}
    if(!state.result){const panic=activePanic(r);if(panic)r.conversationMood='パニック';else if(r.conversationMood==='パニック')r.conversationMood='緊張';if(panic!==!!r.panicMusic){r.panicMusic=panic;music.resumeRound(panic?'panic':r.venue.key);}}
    if(!state.result)syncFearAllegiance(r);
    if(state.result)recordResult();
    const resultBlock = state.result ? (state.result.detailsShown ? `
      <div class="result result-details">
        ${completed()?humanityScenario(state.result):'<div class="section-title">回戦結果</div>'}
        ${r.attackVictims?.length?`<section class="aftermath-section"><div class="section-title">投票前の脱落者</div><p>${esc(r.attackVictims.join('、'))}</p></section>`:''}${soloDeclaration()?executionAftermath(r,state.result)+renderSoloCasualties(state.result):roundResultData(r)}
        <button class="ghost" id="resultMonitor">${soloDeclaration()?'データを見る':'モニターを見る'}</button>
        ${completed()?'<div class="share-row"><button class="ghost" id="tweetResult">Xで共有</button></div>':''}${!debug&&mode!==1&&mode!==-1&&completed()&&money>0?`<button class="again-btn" id="registerScore" ${state.result.scoreRegistered?'disabled':''}>${state.result.scoreRegistered?'登録済み（端末内）':'ハイスコア登録'}</button>`:''}${canSurrender()?'<p class="muted">ここで挑戦を終了し、現在の賞金を確定できます。</p><button class="ghost" id="dropoutBtn">ドロップアウトする</button>':''}<button class="again-btn" id="againBtn">${completed()?'もう一度挑戦':soloDeclaration()?'次のゲームへ':'次の回戦へ'}</button>${completed()?'<button class="again-btn" id="backTitle">タイトルへ戻る</button>':''}
      </div>` : `<div class="result ${state.result.alive?'victory':'defeat'}"><h2>${state.result.alive?'生存':'脱落'}</h2>${state.result.attackDeath?'<p>投票前に襲撃を受けた。</p>':defeatHint(state.result)}<button class="again-btn" id="resultNext">次へ</button></div>`) : '';


    f.innerHTML = `
      <div class="topbar">
        <div class="venue-head">
          <h1 class="title venue-title">${esc(r.venue.name)}</h1>
          <div class="meta venue-meta">
            <span>参加者：${r.unlimited ? '無制限 ∞ / 現在 ' + r.participantCount.toLocaleString() + '人' : r.participantCount.toLocaleString() + '人'}</span>
            ${r.serverRoomId?`<span>人間 ${r.humanCount}人 ／ CPU ${r.cpuCount}人</span>`:''}
            ${mode!==1?`<span>${mode===-1?'ブラックモード':mode===0?'エンドレスモード':({3:'イージー',5:'ノーマル',8:'ハード'})[mode]} ${survivalType?'（'+(survivalType==='online'?'オンライン':'キャンペーンモード')+'）':''} | ${String(round).replace(/[0-9]/g,d=>'０１２３４５６７８９'[Number(d)])}回戦目</span>`:''}
          </div>
        </div>

        <div class="header-tools">
          <button class="ghost settings-btn" id="settingsBtn" aria-label="設定">⚙ 設定</button>
          ${mode!==1?`<div class="header-money">獲得累計賞金<strong>${yen(money)}</strong></div>`:''}
        </div>
      </div>

      <div class="content">
        <div>
          <div class="panel">
            ${ruleContent(r,false)}
          </div>



        </div>

        ${`
          <div class="panel console-panel">${ownedSkillHud()}
            <div class="button-row" ${r.black?'style="grid-template-columns:repeat(3,minmax(0,1fr))"':''}>
              <button class="switch" data-vote="0" aria-label="赤を押す">
                <div class="base"><div class="cap" style="--light:#ff9ba1; --main:#ef3e4d; --dark:#8d121d">赤</div></div>
              </button>
              <button class="switch" data-vote="1" aria-label="青を押す">
                <div class="base"><div class="cap" style="--light:#a2c2ff; --main:#326de9; --dark:#163780">青</div></div>
              </button>
              ${r.black?`<button class="switch" data-vote="3" aria-label="黒を押す"><div class="base"><div class="cap" style="--light:#666; --main:#26282b; --dark:#090a0b">黒</div></div></button>`:''}
            </div>
            <div class="cmds">
              <button class="observe-btn" id="observeBtn" ${r.serverRoomId&&(r.listenRemaining<=0||humanityBusy)?'disabled':''}><span>${r.serverRoomId?'意見を聞く':'見渡す'}</span>${r.serverRoomId?`<span class="remaining">残り ${r.listenRemaining} 回</span>`:''}</button>
              ${mode===1&&canAbstain(r)?'<button class="ghost" data-vote="2" style="grid-column:1/-1">押さない（棄権）</button>':''}
            </div>
          </div>`}
      </div>
    `;

    f.classList.toggle('experimental-frame',experimentalLayout);if(experimentalLayout&&!state.result){const content=f.querySelector('.content');const left=document.createElement('aside'),right=document.createElement('aside');left.className=right.className='exp-sidebar';left.innerHTML='<h4>周囲の参加者</h4>'+experimentalRoster(r);right.innerHTML=experimentalSide(r);content.before(left);content.after(right);}
    if(state.animateRule){state.animateRule=false;animateNovel(f.querySelectorAll(' .content>div:first-child>.panel .section-title, .content>div:first-child>.panel .rule-copy, .content>div:first-child>.panel .rule-line'));}
    if(r.serverRoomId&&!state.result){
      for(const id of ['monitorBtn']){const button=$('#'+id);if(button){button.disabled=true;button.title='オンラインでの共有は準備中です';}}
      const note=document.createElement('p');note.className='muted online-room-note';note.textContent='オンライン接続中。CPUは明記され、コメントは承認制です。';f.querySelector('.venue-head').append(note);
    }
    if($('#inlineOpinion'))bindReactions($('#inlineOpinion'));
    bindVolume();
    bindSettings();
    f.querySelectorAll('[data-vote]').forEach(btn => btn.addEventListener('click', ()=>openVoteModal(Number(btn.dataset.vote))));
    $('#declareBtn')?.addEventListener('click',r.serverRoomId?showOnlineDeclaration:showDeclaration);
    const mb=$('#monitorBtn');if(mb)mb.addEventListener('click',monitor);
    const ob = $('#observeBtn'); if(ob) ob.addEventListener('click', ()=>r.serverRoomId?showOnlineObservation():observe('venue'));
    $('#discussionBtn')?.addEventListener('click',()=>{if(state.result)return;if(r.serverRoomId){showOnlineObservation();return;}if(mode!==1&&state.left===0){if(canAbstain(r))openVoteModal(2);}else if(!r.venue.talk||r.secret){spendAction();render();}else observe('discussion');});

    const again = $('#againBtn'); if(again) again.addEventListener('click', start);
    if(state.result){
      f.querySelectorAll('button').forEach(b=>b.disabled=true);
      state.modal={kind:'result'};
      $('#overlay').classList.add('show');
      $('#modal').className='modal outcome '+(state.result.alive?'win':'lose');
      $('#modal').innerHTML=resultBlock;
      if($('#againBtn'))$('#againBtn').onclick=()=>{if(completed()){if(debug)startDebug(debug);else showProfileStart(mode,survivalType||'offline',null,()=>render());}else{advanceSurvival();}}; if($('#backTitle'))$('#backTitle').onclick=showTitle;
      if($('#tweetResult'))$('#tweetResult').onclick=()=>{const u=new URL('https://twitter.com/intent/tweet');u.searchParams.set('text',shareText());if(shareUrl())u.searchParams.set('url',shareUrl());window.open(u.href,'_blank','noopener,noreferrer');};
      if($('#resultMonitor'))$('#resultMonitor').onclick=showResultMonitor;
      $('#modal').querySelectorAll('[data-casualty-index]').forEach(b=>b.onclick=()=>showCasualtyData(Number(b.dataset.casualtyIndex)));
      if($('#resultNext'))$('#resultNext').onclick=()=>{state.result.detailsShown=true;if(completed())music.resumeRound((mode===1?state.result.survivors/state.result.total>=.7:state.result.alive)?'endingGood':'endingBad');render();};
      const humanity=$('#humanityBtn');if(humanity)humanity.onclick=showHumanityScenario;
      const register=$('#registerScore');if(register)register.onclick=()=>{registerCurrentScore();register.disabled=true;register.textContent='登録済み（端末内）';};
      const sb=$('#dropoutBtn')||$('#surrenderBtn');if(sb)sb.onclick=showSurrenderConfirm;
      const resultModal=$('#modal');
      resultModal.tabIndex=-1;
      (state.result.detailsShown?resultModal:$('#resultNext'))?.focus({preventScroll:true});
      resultModal.scrollTop=0;
      if(!state.result.audioPlayed){state.result.audioPlayed=true;music.result(state.result.alive);if(!state.result.alive)music.resumeRound('eliminated');}
      if(state.result.detailsShown&&state.result.unlocks?.length&&!state.result.unlockShown){state.result.unlockShown=true;showUnlock(state.result.unlocks);}
    } else renderModal();
  }

  function showUnlock(ids){
    const names=['イージー','ノーマル','エンドレスモード','ブラックモード','ハード'];
    const modal=$('#modal'),frame=$('#frame');modal.inert=true;frame.inert=true;
    const layer=document.createElement('div');layer.className='unlock-layer';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-labelledby','unlockHeading');
    layer.innerHTML=`<section class="unlock-card"><div aria-hidden="true">${Array.from({length:36},(_,i)=>`<i class="unlock-particle" style="--a:${i*10}deg;--d:${140+i%6*30}px;--delay:${i%5*.045}s"></i>`).join('')}</div><div class="unlock-kicker">ACHIEVEMENT UNLOCKED</div><h2 id="unlockHeading">実績解除！</h2>${ids.map(i=>`<div class="unlock-item">${names[i]}</div>${i===2?'<p>ハイスコア登録・オリジナルルール提案も解禁！</p>':''}`).join('')}<p>新たな挑戦が解禁されました。</p><button id="unlockContinue">続ける</button></section>`;
    document.body.append(layer);const btn=$('#unlockContinue',layer);btn.focus();music.fanfare();
    btn.onclick=()=>{layer.remove();modal.inert=false;frame.inert=false;(state.result.detailsShown?modal:$('#resultNext'))?.focus({preventScroll:true});modal.scrollTop=0;};
    layer.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();btn.focus();}});
  }

  function barRow(name, count, total, color){
    const pct = total ? count / total * 100 : 0;
    return `<div class="row"><span>${name}</span><strong>${count.toLocaleString()}人（${pct.toFixed(1)}%）</strong></div><div class="bar"><div style="width:${pct}%; background:${color}"></div></div>`;
  }

  function renderModal(){
    const overlay = $('#overlay'); const modal = $('#modal');
    if(!state.modal){ overlay.classList.remove('show'); modal.innerHTML=''; return; }
    overlay.classList.add('show');
    modal.onclick=null;
    if(state.modal.kind==='declare'){modal.className='modal';modal.innerHTML=`<h3>発言する</h3><p>${soloDeclaration()?'行動回数を1回消費します。':''}実際の投票は表明と別の選択をしても構いません。</p>${soloDeclaration()?'':'<textarea id="declarationText" maxlength="100" placeholder="理由（任意・50文字まで）"></textarea><p id="declarationError" role="status"></p>'}${[0,1,2,...(state.room.black?[3]:[])].map(k=>`<button class="observe-btn skill-option" data-declare="${k}">${declarationLabel(k)}を表明</button>`).join('')}${soloDeclaration()&&skills.dictator&&!activePanic(state.room)?`<div class="section-title">独裁者 Lv.${skills.dictator}</div>${[0,1,...(state.room.black?[3]:[])].map(k=>`<button class="ghost skill-option" data-dictator="${k}" ${state.room.playerDictatorUsed||!canDeclare()?'disabled':''}>恐怖政治：${declarationLabel(k)}</button>`).join('')}`:''}${activePanic(state.room)?'<button id="appealBtn" class="observe-btn skill-option">協力を仰ぐ</button>':soloDeclaration()?'<button id="sootheBtn" class="observe-btn skill-option">和ませる発言</button><button id="warnBtn" class="observe-btn skill-option">注意を促す</button>':''}<div class="modal-actions"><button id="declareCancel" class="ghost">キャンセル</button></div>`;modal.querySelectorAll('[data-declare],#sootheBtn,#warnBtn').forEach(b=>b.disabled=!canDeclare()||activePanic(state.room));modal.querySelectorAll('[data-dictator]').forEach(b=>b.onclick=()=>dictatorAction(Number(b.dataset.dictator)));$('#appealBtn',modal)?.addEventListener('click',appealForHelp);modal.querySelectorAll('[data-declare]').forEach(b=>b.onclick=()=>declareChoice(Number(b.dataset.declare),$('#declarationText')?.value||''));$('#sootheBtn',modal)?.addEventListener('click',sootheRoom);$('#warnBtn',modal)?.addEventListener('click',()=>warnRoom());$('#declarationCancel')?.focus();$('#declareCancel').onclick=closeModal;return;}
    if(state.modal.kind==='ask-person'){
      const index=state.modal.index,who=state.room.people[index];if(personOpinionKnown(state.room,who)){state.modal={kind:'observation',view:'venue'};doObserve('venue');return;}
      if(state.modal.negotiating){modal.className='modal';modal.innerHTML=`<h3>どの色に誘導しますか？</h3>${portraitLine(who.label,'行動回数を1回消費します。自分の表明色は変わりません。',who)}${[0,1,2,...(state.room.black?[3]:[])].map(k=>`<button class="observe-btn skill-option" data-negotiate="${k}" ${state.left<=0||state.room.declarationForbidden?'disabled':''}>${declarationLabel(k)}に誘導する</button>`).join('')}<div class="modal-actions"><button id="negotiateBack" class="ghost">戻る</button></div>`;modal.querySelectorAll('[data-negotiate]').forEach(b=>b.onclick=()=>performPersonInteraction(index,'negotiate',Number(b.dataset.negotiate)));$('#negotiateBack',modal).onclick=()=>{state.modal.negotiating=false;renderModal();};return;}
      modal.className='modal';modal.innerHTML=`<h3>この人にどう接しますか？</h3>${portraitLine(who.label,mode===1?'行動回数の制限はありません。':state.left>0?'行動回数を1回消費します。':'行動回数が残っていません。',who)}<div class="modal-actions"><button id="askNo" class="ghost">戻る</button><button id="askYes" ${mode!==1&&state.left<=0?'disabled':''}>意見を聞く</button>${who.trait==='殺人鬼'&&who.killerRevealed&&!who.restrained?`<button id="restrainPerson" ${state.left<=0?'disabled':''}>制圧する</button>`:soloDeclaration()&&who.cpu&&!who.baby&&!activePanic(state.room)?`<button id="intimidatePerson" ${state.left<=0?'disabled':''}>威圧する</button><button id="negotiatePerson" title="誘導したい色を選択" ${state.left<=0||state.room.declarationForbidden?'disabled':''}>交渉する</button>`:''}</div>`;
      $('#askNo',modal).onclick=()=>{finishNovel();doObserve('venue');finishNovel();};$('#askYes',modal).onclick=()=>confirmPerson(index);$('#restrainPerson',modal)?.addEventListener('click',()=>performPersonInteraction(index,'restrain'));$('#intimidatePerson',modal)?.addEventListener('click',()=>performPersonInteraction(index,'intimidate'));$('#negotiatePerson',modal)?.addEventListener('click',()=>{state.modal.negotiating=true;renderModal();});$('#askNo',modal).focus();return;
    }
    if(state.modal.kind==='observation'){
      modal.className='modal observation-modal';
      const summaryMarkup=observationSummaryMarkup();
      modal.innerHTML=`<div class="status-head"><h3>${esc(state.statusTitle)}</h3>${['venue','conversation','person'].includes(state.modal.view)?`<small>会場の空気：${esc(state.room.conversationMood||'静寂')}${mode===1?' ／ 行動回数無制限':` ／ 残り${state.left}回`}</small>`:''}</div>${state.modal.view==='venue'&&state.modal.notice?`<div role="status" class="disruption-notice">${esc(state.modal.notice)}</div>`:''}${summaryMarkup}${state.modal.view==='venue'?`<div class="scene-scroll" tabindex="0">${venueFeedback()}<p>${esc(state.statusText)}</p>${venueFaces(state.room)}</div>`:''}${state.modal.view==='conversation'?`<div class="speech-box observation-feed" tabindex="0">${observationFeed(state.room,state.statusOpinions)}</div>`:state.statusOpinions?.length?`<div class="speech-box">${state.statusOpinions.map(op=>opinionCard(state.room.opinions.find(x=>x.id===op.id),op.label,op.text)).join('')}</div>`:state.statusSpeech?`<div class="speech-box">${esc(state.statusSpeech)}</div>`:''}<div class="modal-actions">${state.modal.view==='venue'?`<div class="venue-commands"><button id="venueDiscussion" class="ghost">${mode!==1&&state.left<=0?'押さない（棄権）':state.room.secret||!state.room.venue.talk?'待つ':'様子を見る'}${remaining()}</button>${soloDeclaration()?`<button id="venueDeclare" class="ghost" ${canDeclare()?'':`disabled title="${esc(declarationUnavailableReason())}" aria-label="発言する：${esc(declarationUnavailableReason())}"`}>発言する${state.playerDeclaration?'（'+declarationLabel(state.playerDeclaration.choice)+'）':''}${canDeclare()?'':`<small class="speech-disabled-reason">${esc(declarationUnavailableReason())}</small>`}</button>`:''}<button id="venueMonitor" class="ghost">モニターを見る</button></div>`:''}${mode===1&&state.modal.view==='venue'&&!state.room.secret&&state.room.venue.talk&&state.room.people.length>15?'<button id="moveNearby">移動する</button>':''}<button class="ghost" id="closeObservation">閉じる</button></div>`;
      if(experimentalLayout&&state.modal.view==='conversation'){modal.classList.add('experimental-observation');const center=document.createElement('section');center.className='exp-center';while(modal.firstChild)center.append(modal.firstChild);const left=document.createElement('aside'),right=document.createElement('aside');left.className=right.className='exp-sidebar';left.innerHTML='<h4>会話開始時の参加者</h4>'+experimentalRoster(state.room,true);right.innerHTML=experimentalSide(state.room);modal.append(left,center,right);}
      $('#venueDiscussion',modal)?.addEventListener('click',()=>{finishNovel();closeModal();if(mode!==1&&state.left<=0){openVoteModal(2);}else if(state.room.secret||!state.room.venue.talk){spendAction();render();}else observe('discussion');});
      $('#venueDeclare',modal)?.addEventListener('click',()=>{finishNovel();showDeclaration();});
      $('#venueMonitor',modal)?.addEventListener('click',()=>{finishNovel();doMonitor();});
      if($('#moveNearby',modal))$('#moveNearby',modal).onclick=moveNearby;
      bindReactions(modal);
      modal.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{finishNovel();askPerson(Number(b.dataset.person));});
      if(state.modal.view==='conversation' || state.modal.view==='person')animateObservationSequence(modal.querySelector('.observation-feed,.speech-box'));
      else animateNovel(modal.querySelectorAll('.scene-scroll p,.speech-box p,.speech-box:not(:has(p))'));
      $('#closeObservation',modal).onclick=()=>{if(state.modal.view==='conversation'){finishNovel();doObserve('venue');return;}if(state.modal.view==='person'){if(state.modal.fresh)afterPerson();else{closeModal();render();}return;}const id=state.modal.view==='discussion'?'#discussionBtn':'#observeBtn';closeModal();$(id)?.focus();};$('#closeObservation',modal).focus({preventScroll:true});return;
    }
    if(state.modal.kind==='hack'){
      if(!hackAvailable()){state.modal={kind:'monitor'};renderModal();return;}
      modal.className='modal monitor-modal';
      modal.innerHTML=`<div class="row monitor-header"><h3>ハッキング</h3><button id="backHack" class="ghost">戻る</button></div><div class="monitor-data" tabindex="0"><p>ハッカー Lv.${skills.hacker} ／ 成功率 ${Math.round(hackChance(skills.hacker)*100)}%</p>${hackPanel(state.room)}</div>`;
      $('#backHack',modal).onclick=()=>{state.modal={kind:'monitor',tab:state.modal.tab||0};renderModal();$('#hackMonitor',modal)?.focus();};
      $('#executeHack',modal)?.addEventListener('click',()=>{if(attemptHack(state.room)){render();}});
      $('#backHack',modal).focus();return;
    }
    if(state.modal.kind==='monitor'){
      modal.className='modal monitor-modal';
      modal.innerHTML=`<div class="row monitor-header"><h3>モニター</h3><div class="monitor-header-actions">${hackAvailable()?`<button id="hackMonitor" class="ghost">${state.room.hack?'ハッキング結果':'ハッキング'}</button>`:''}<button id="closeMonitor" class="ghost" aria-label="モニターを閉じる">閉じる</button></div></div>${monitorContent(state.room)}`;
      bindReports(modal);bindMonitorTabs(modal,state.modal.tab||0);
      $('#hackMonitor',modal)?.addEventListener('click',()=>{state.modal={kind:'hack',tab:state.modal.tab||0};renderModal();});
      $('#closeMonitor',modal).onclick=()=>{closeModal();$('#monitorBtn')?.focus();};
      $('#closeMonitor',modal).focus();
      return;
    }
    if(state.modal.kind==='vote'){
      const label = labels[state.modal.choice];
      const serverVote=!!state.room.serverRoomId;
      const showText = serverVote||(!soloDeclaration()&&canDeclare());
      modal.innerHTML = `
        <h3>${esc(state.modal.title)}</h3>
        <p>${state.modal.choice===2 ? (state.room.abstainRule==='dead'?'棄権すると死亡します（全員棄権の場合を除く）。本当に棄権しますか？':'本当に押さずに棄権しますか？') : '本当にこのボタンを押しますか？'}</p>
        ${showText ? `<textarea id="speechInput" maxlength="100" placeholder="${serverVote?'あなたの意見（任意・50文字まで）':'表明コメント（任意・50文字まで）'}"></textarea><div class="count" id="speechCount">0 / 50</div><p class="speech-policy">暴言・差別表現・個人情報・連絡先は投稿できません。</p><div id="speechError" class="speech-error" role="status"></div>` : ''}
        ${serverVote?`<p>表明だけなら投票は確定しません。実際の投票先は別の色でも構いません。</p><p>色はすぐ公開され、コメントは承認後に公開されます。実投票の色は公開しません。</p>${state.playerDeclaration?`<p>今回の表明：${esc(declarationLabel(state.playerDeclaration.choice))}</p>`:''}<button id="voteDeclare" class="ghost online-vote-declare">${esc(declarationLabel(state.modal.choice))}を表明する（投票しない）</button>`:showText?`<p>表明だけなら投票は確定しません。実際の投票先は別の色でも構いません。</p><p>現在の表明：${state.playerDeclaration?esc(declarationLabel(state.playerDeclaration.choice)):'なし'}</p><button id="voteDeclare" class="observe-btn">${esc(declarationLabel(state.modal.choice))}を表明する（投票しない）</button>`:''}
        <div class="modal-actions">
          <button class="ghost" id="cancelVote">キャンセル</button>
          <button class="observe-btn" id="confirmVote">${esc(label)}を確定する</button>
        </div>`;
      $('#cancelVote', modal).onclick = closeModal;
      const input = $('#speechInput', modal); if(input&&!serverVote&&state.playerDeclaration?.choice===state.modal.choice)input.value=state.playerDeclaration.text||''; const count = $('#speechCount', modal);
      if(input && count){ input.oninput = ()=> { input.value=Array.from(input.value).slice(0,50).join(''); count.textContent = `${Array.from(input.value).length} / 50`; const issue=speechIssue(input.value);$('#speechError',modal).textContent=issue;const declare=$('#voteDeclare',modal);if(declare)declare.disabled=!!issue;if(serverVote)$('#confirmVote',modal).disabled=!!issue; }; input.oninput(); }
      $('#voteDeclare',modal)?.addEventListener('click',async()=>{
        if(!serverVote){declareChoice(state.modal.choice,input.value);return;}
        if(humanityBusy||!input||speechIssue(input.value))return;
        const pending=state.modal,room=state.room,choice=pending.choice,text=input.value.trim(),button=$('#voteDeclare',modal),confirm=$('#confirmVote',modal),cancel=$('#cancelVote',modal),status=$('#speechError',modal);
        const controls=[input,button,confirm,cancel];controls.forEach(el=>el.disabled=true);
        status.textContent='表明を送信中…';
        try{
          await postOnlineDeclaration(room,choice,text);
          if(state.room===room&&state.modal===pending){closeModal();render();}
        }catch{if(state.room===room&&state.modal===pending)status.textContent='表明できませんでした。もう一度お試しください。';}
        finally{if(state.room===room&&state.modal===pending){controls.forEach(el=>el.disabled=false);}}
      });
      $('#confirmVote', modal).onclick = ()=> submitVote(state.modal.choice, input ? Array.from(input.value).slice(0,50).join('') : '');
    }
  }

  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&['hints','proposal'].includes(state.modal?.kind)){showSettings();return;}if(e.key==='Escape'&&['declare','ask-person','observation','monitor','settings','feedback','soundtest','mode-intro','profile-start'].includes(state.modal?.kind)){const k=state.modal.kind,view=state.modal.view;closeModal();$(k==='observation'?(view==='discussion'?'#discussionBtn':'#observeBtn'):k==='monitor'?'#monitorBtn':'#settingsBtn')?.focus();}});
  $('#overlay').addEventListener('click', (e)=>{ if(e.target.id==='overlay'&&(!state.result||$('#begin'))) closeModal(); });
