  // Release and staging use the server. Never fall back to fictional votes.
  const HUMANITY_SERVER_ENABLED = false;
  let humanityBusy=false;
  async function humanityRequest(path,data){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch('/api/'+path,{credentials:'same-origin',cache:'no-store',signal:controller.signal,...(data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});
      const payload=await response.json();
      if(!response.ok)throw new Error(payload.error||'HTTP '+response.status);
      return payload;
    }finally{clearTimeout(timer);}
  }
  function humanityError(message,retry,back){
    state.modal={kind:'network-error'};
    $('#overlay').classList.add('show');$('#modal').className='modal';
    $('#modal').innerHTML='<h3>オンライン接続エラー</h3><p>'+esc(message)+'</p><button id="humanityRetry">再試行</button><button id="humanityBack" class="ghost">戻る</button>';
    $('#humanityRetry').onclick=retry;$('#humanityBack').onclick=back;
  }
  function humanityWaiting(message){
    state.modal={kind:'network-wait'};
    $('#overlay').classList.add('show');$('#modal').className='modal';
    $('#modal').innerHTML='<h3>'+esc(message)+'</h3><p>サーバーと通信しています。</p>';
  }
  function serverHumanityRoom(data){
    if(!Number.isSafeInteger(data.roomId)||data.roomId<1||!Number.isSafeInteger(data.participantCount)||data.participantCount<1)throw Error('invalid_room');
    const venue=venues.find(v=>v.key==='void');
    return {serverRoomId:data.roomId,roomId:'∞-'+String(data.roomId).padStart(3,'0'),key:'server-humanity-'+data.roomId,gameName:'全人類（オンライン）',venue,rule:originalRule,unlimited:true,participantCount:data.participantCount,humanCount:data.humanCount,cpuCount:data.cpuCount,actionLimit:5,listenRemaining:5,people:[],opinions:[],counts:[0,0,0],unseenCpuCounts:[0,0,0],black:false,blackMode:false,abstainRule:null,monitor:null,hasBabies:false,secret:false,declarationForbidden:false,useTestCpu:false,playType:'online'};
  }
  async function startServerHumanity(){
    if(humanityBusy)return;
    humanityBusy=true;humanityWaiting('全人類ルームに接続中');
    try{
      await humanityRequest('session',{});
      const joined=await humanityRequest('humanity/join',playerProfile);
      const data=await humanityRequest('humanity/result?roomId='+joined.roomId+'&attempt='+joined.attempt);
      if(Number.isInteger(data.choice))throw Error('no_unplayed_room');
      if(!Number.isSafeInteger(joined.attempt)||joined.attempt<1)throw Error('invalid_attempt');
      state.room=serverHumanityRoom(data);state.room.attempt=joined.attempt;
      const listening=await humanityRequest('humanity/opinions?roomId='+joined.roomId+'&attempt='+joined.attempt);
      state.room.listenRemaining=Number.isInteger(listening.remaining)?listening.remaining:5;
      humanityBusy=false; // Connection is complete before the initial render.
      initializeRoom();
    }catch(error){
      if(error.message==='no_unplayed_room'){
        state.modal={kind:'network-error'};$('#overlay').classList.add('show');$('#modal').className='modal';
        $('#modal').innerHTML='<h3>投票済みです</h3><p>現在参加できる全人類ルームにはすでに投票しています。新しい部屋が開放されるまで再投票できません。</p><button id="humanityBack" class="ghost">タイトルへ戻る</button>';
        $('#humanityBack').onclick=showTitle;
      }else humanityError('全人類ルームに接続できませんでした。通信を確認してください。',startServerHumanity,showTitle);
    }finally{humanityBusy=false;}
  }
  function applyServerHumanityResult(data){
    if(data.roomId!==state.room.serverRoomId||![0,1,2].includes(data.choice)||!Array.isArray(data.counts)||data.counts.length!==3||!data.counts.every(n=>Number.isSafeInteger(n)&&n>=0)||data.total!==data.counts.reduce((a,b)=>a+b,0)||data.total<1||typeof data.alive!=='boolean'||!Number.isSafeInteger(data.survivors)||data.survivors<0||data.survivors>data.total)throw Error('invalid_result');
    const choice=data.choice;
    state.room.counts=data.counts.slice();state.room.participantCount=data.participantCount;state.room.humanCount=data.humanCount;state.room.cpuCount=data.cpuCount;
    state.result={choice,counts:data.counts.slice(),total:data.total,alive:data.alive,survivors:data.survivors,remainingActions:0,profile:{...playerProfile},speech:'',humanVoteCount:data.humanVoteCount,cpuCount:data.cpuCount,reason:'サーバー集計による判定（人間 '+data.humanVoteCount+'票／CPU '+data.cpuCount+'票）。'};
    // Recovering an already-submitted vote must not unlock progress repeatedly.
    const key='rb-server-result-'+data.roomId+'-'+state.room.attempt;
    try{if(localStorage.getItem(key))state.result.recorded=true;else{recordResult();localStorage.setItem(key,'1');}}catch{}
    state.statusBadge='結果';state.statusTitle='投票完了';state.statusSpeaker=choice===2?null:'あなた / '+labels[choice]+'を選択';state.statusText=state.result.reason;
    closeModal();render();
  }
  async function submitServerHumanity(choice,draft=''){
    if(humanityBusy||state.result)return;
    humanityBusy=true;humanityWaiting('投票を送信中');
    try{applyServerHumanityResult(await humanityRequest('humanity/vote',{roomId:state.room.serverRoomId,attempt:state.room.attempt,choice,text:String(draft||'').trim()}));}
    catch{humanityError('投票結果を取得できませんでした。同じ部屋への再送は重複集計されません。',()=>submitServerHumanity(choice,draft),()=>{closeModal();render();});}
    finally{humanityBusy=false;}
  }

  function onlinePanel(title){
    state.modal={kind:'online-panel'};$('#overlay').classList.add('show');const panel=$('#modal');panel.className='modal feedback-modal';panel.replaceChildren();
    const heading=document.createElement('h3');heading.textContent=title;panel.append(heading);
    const close=document.createElement('button');close.className='ghost';close.textContent='戻る';close.onclick=()=>{closeModal();render();};panel.append(close);return panel;
  }
  function onlineText(panel,tag,value){const el=document.createElement(tag);el.textContent=String(value);panel.append(el);return el;}
  function onlineParticipantCard(op,cpu){
    const row=document.createElement('div');row.className='opinion-card';
    const line=document.createElement('div');line.className='portrait-line';
    const age=['幼年','若年','中年','高齢','老年'].includes(op.age)?op.age:'';
    const gender=['男性','女性'].includes(op.gender)?op.gender:'';
    const label=age&&gender?age+'の'+gender:[age,gender].filter(Boolean).join('・')||'プロフィール未設定';
    const who={portraitSeed:cpu&&Number.isFinite(op.portraitSeed)?Math.max(0,Math.min(.999999,op.portraitSeed)):((Number(op.participant)||0)*.61803398875)%1};
    if(typeof op.portraitId==='string'&&/^(young|middle|old|senior)-[mf]:[0-9]{1,2}$/.test(op.portraitId))who.portraitId=op.portraitId;
    const img=document.createElement('img');img.className='portrait';img.src=portraitFor(who,label);img.alt=label+'のイメージ画像';img.loading='lazy';line.append(img);
    const details=document.createElement('div');line.append(details);row.append(line);
    onlineText(details,'strong',(cpu?'#CPU-'+String(op.participant).padStart(2,'0')+'（CPU）':'#'+op.participant)+' '+label);
    const tag=onlineText(details,'p',op.declaration===null?(cpu?'未表明':'意見'):(['赤','青','棄権'][op.declaration]||'不明')+'を表明');
    if(op.declaration===0||op.declaration===1)tag.style.color=op.declaration===0?'#f04b57':'#4c84ff';
    if(typeof op.body==='string'&&op.body.trim())onlineText(details,'p',op.body);
    return row;
  }
  function showOnlineReport(room,op,trigger){
    if(state.room!==room||!trigger.isConnected||document.querySelector('.online-report-dialog'))return;
    const dialog=document.createElement('dialog');dialog.className='online-report-dialog';dialog.setAttribute('aria-labelledby','onlineReportHeading');
    const heading=onlineText(dialog,'h3','投稿を通報する');heading.id='onlineReportHeading';
    const label=onlineText(dialog,'label','通報理由');label.htmlFor='onlineReportReason';
    const reason=document.createElement('select');reason.id='onlineReportReason';
    for(const [v,name] of [['','理由を選択してください'],['abuse','不適切な表現'],['personal_info','個人情報'],['spam','スパム'],['other','その他']]){const opt=document.createElement('option');opt.value=v;opt.textContent=name;reason.append(opt);}dialog.append(reason);
    const status=onlineText(dialog,'p','');status.setAttribute('role','status');
    const actions=document.createElement('div');actions.className='modal-actions';dialog.append(actions);
    const cancel=onlineText(actions,'button','キャンセル');cancel.className='ghost';
    const send=onlineText(actions,'button','通報する');send.className='observe-btn';send.disabled=true;
    let busy=false;reason.onchange=()=>{send.disabled=!reason.value||busy;};
    cancel.onclick=()=>dialog.close();dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
    dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
    send.onclick=async()=>{if(busy||!reason.value)return;busy=true;send.disabled=cancel.disabled=reason.disabled=true;status.textContent='送信中…';
      try{await humanityRequest('humanity/report',{roomId:room.serverRoomId,id:op.id,reason:reason.value});trigger.textContent='通報済み';trigger.disabled=true;dialog.close();}
      catch{status.textContent='通報できませんでした。もう一度お試しください。';busy=false;send.disabled=cancel.disabled=reason.disabled=false;}
    };
    document.body.append(dialog);dialog.showModal();reason.focus();
  }
  async function showOnlineObservation(){
    const room=state.room;
    if(humanityBusy||state.result||room.listenRemaining<=0)return;
    humanityBusy=true;
    const panel=onlinePanel('意見を聞く');
    const status=onlineText(panel,'p','参加者の意見を聞いています…');status.setAttribute('role','status');
    const list=document.createElement('div');panel.append(list);
    try{
      const data=await humanityRequest('humanity/listen',{roomId:room.serverRoomId,attempt:room.attempt});
      if(state.room!==room)return;
      room.listenRemaining=data.remaining;
      if(state.modal?.kind!=='online-panel'||!panel.contains(list)){if(!state.result&&!state.modal)render();return;}
      status.textContent='残り '+room.listenRemaining+' 回';
      for(const op of data.opinions){const row=onlineParticipantCard(op,false);
        const report=onlineText(row,'button','通報');report.className='ghost online-report-trigger';report.setAttribute('aria-label','参加者 #'+op.participant+' の投稿を通報');report.onclick=()=>showOnlineReport(room,op,report);list.append(row);}
      for(const op of data.cpu)list.append(onlineParticipantCard(op,true));
      if(!data.opinions.length&&!data.cpu.length)onlineText(list,'p','聞ける意見はありませんでした。');
    }catch{
      if(state.room===room){try{const info=await humanityRequest('humanity/opinions?roomId='+room.serverRoomId+'&attempt='+room.attempt);room.listenRemaining=info.remaining;}catch{}}
      if(panel.contains(list))status.textContent='意見を取得できませんでした。戻って再試行してください。';
    }finally{
      humanityBusy=false;
      // Update the underlying controls even while the modal remains open.
      // Backdrop dismissal does not call render(), so never defer this to close.
      if(state.room===room&&!state.result){
        const button=$('#observeBtn');
        if(button){
          const remaining=button.querySelector('.remaining');
          if(remaining)remaining.textContent='残り '+room.listenRemaining+' 回';
          button.disabled=room.listenRemaining<=0;
        }
        if(!state.modal)render();
      }
    }
  }
  async function postOnlineDeclaration(room,choice,text){
    if(humanityBusy||state.result||state.room!==room||!room.serverRoomId)throw Error('declaration_unavailable');
    const issue=speechIssue(text);if(issue)throw Error(issue);
    humanityBusy=true;
    try{
      await humanityRequest('humanity/opinions',{roomId:room.serverRoomId,choice,text});
      if(state.room===room&&!state.result)state.playerDeclaration={choice,text};
    }finally{humanityBusy=false;}
  }
  function showOnlineDeclaration(){
    if(humanityBusy||state.result||!state.room?.serverRoomId)return;
    const room=state.room,panel=onlinePanel('意見を言う');
    onlineText(panel,'p','赤・青・棄権のいずれかを表明できます。表明と実際の投票は別です。');
    if(state.playerDeclaration)onlineText(panel,'p','現在の表明：'+declarationLabel(state.playerDeclaration.choice));
    onlineText(panel,'p','色はすぐ公開され、コメント（任意・50文字以内）は承認後に公開されます。');
    const input=document.createElement('textarea');input.maxLength=100;input.placeholder='コメント（任意・50文字まで）';input.setAttribute('aria-label','表明コメント');panel.append(input);
    input.value=state.playerDeclaration?.text||'';
    const count=onlineText(panel,'p','0 / 50');count.className='count';
    const status=onlineText(panel,'p','');status.setAttribute('role','status');
    const actions=document.createElement('div');actions.className='online-declare-actions';panel.append(actions);
    const buttons=[];
    input.oninput=()=>{input.value=Array.from(input.value).slice(0,50).join('');count.textContent=Array.from(input.value).length+' / 50';status.textContent=speechIssue(input.value);for(const b of buttons)b.disabled=!!status.textContent||humanityBusy;};
    for(const [choice,label] of ['赤','青','棄権'].entries()){
      const button=onlineText(actions,'button',label+'を表明');button.className='ghost';buttons.push(button);
      button.onclick=async()=>{if(humanityBusy||speechIssue(input.value))return;input.disabled=true;buttons.forEach(b=>b.disabled=true);status.textContent='表明を送信中…';
        try{await postOnlineDeclaration(room,choice,input.value.trim());if(state.room===room&&panel.contains(input)&&state.modal?.kind==='online-panel'){closeModal();render();}}
        catch{status.textContent='送信できませんでした。入力や通信を確認してください。';}
        finally{if(panel.contains(input)){input.disabled=false;buttons.forEach(b=>b.disabled=!!speechIssue(input.value));}}
      };
    }
    input.oninput();
  }
  async function resetOnlineTestVotes(){
    if(!ALLOW_TEST_CPU||!HUMANITY_SERVER_ENABLED)return;
    if(!confirm('このブラウザのオンラインテスト票のみリセットしますか？'))return;
    try{await humanityRequest('session',{});await humanityRequest('debug/reset-votes',{});for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith('rb-server-result-'))localStorage.removeItem(k);}alert('テスト票をリセットしました。');}catch{alert('リセットに失敗しました。');}
  }
