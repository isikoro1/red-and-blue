  // The build enables this only for staging. Never fall back to fictional votes.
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
    return {serverRoomId:data.roomId,roomId:'∞-'+String(data.roomId).padStart(3,'0'),key:'server-humanity-'+data.roomId,gameName:'全人類（オンライン）',venue,rule:originalRule,unlimited:true,participantCount:data.participantCount,humanCount:data.humanCount,cpuCount:data.cpuCount,actionLimit:10,people:[],opinions:[],counts:[0,0,0],unseenCpuCounts:[0,0,0],black:false,blackMode:false,abstainRule:null,monitor:null,hasBabies:false,secret:false,declarationForbidden:false,useTestCpu:false,playType:'online'};
  }
  async function startServerHumanity(){
    if(humanityBusy)return;
    humanityBusy=true;humanityWaiting('全人類ルームに接続中');
    try{
      await humanityRequest('session',{});
      const joined=await humanityRequest('humanity/join',playerProfile);
      const data=await humanityRequest('humanity/result?roomId='+joined.roomId);
      if(Number.isInteger(data.choice))throw Error('no_unplayed_room');
      state.room=serverHumanityRoom(data);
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
    const key='rb-server-result-'+data.roomId;
    try{if(localStorage.getItem(key))state.result.recorded=true;else{recordResult();localStorage.setItem(key,'1');}}catch{}
    state.statusBadge='結果';state.statusTitle='投票完了';state.statusSpeaker=choice===2?null:'あなた / '+labels[choice]+'を選択';state.statusText=state.result.reason;
    closeModal();render();
  }
  async function submitServerHumanity(choice){
    if(humanityBusy||state.result)return;
    humanityBusy=true;humanityWaiting('投票を送信中');
    try{applyServerHumanityResult(await humanityRequest('humanity/vote',{roomId:state.room.serverRoomId,choice}));}
    catch{humanityError('投票結果を取得できませんでした。同じ部屋への再送は重複集計されません。',()=>submitServerHumanity(choice),()=>{closeModal();render();});}
    finally{humanityBusy=false;}
  }
