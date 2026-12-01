  function specialOpinion(op,room,rng=Math.random){if(room.declarationForbidden&&op?.who?.trait!=='恐怖政治'){restrictOpinion(op);return;}if(op?.who?.trait==='殺人鬼'){op.text=personalitySpeech(op.who,false,room.rule);delete op.declaredColor;return;}
    const who=op?.who;if(!who?.cpu||who.baby||who.closedMouth)return;
    if(who.influenceSuppressed&&['恐怖政治','狡猾','サイコパス'].includes(who.trait)&&rng()<.8){recordVenueEvent(room,'suppressed','威圧の影響で参加者の悪影響が抑えられた。');return;}
    const choices=[0,1,...(room.black?[3]:[])];
    if(who.trait===chaosTrait){if(!who.fainted&&!who.chaosActivated){const activated=triggerChaos(room,who,rng);op.text=activated?'その約束、本当に信じているのか？ 誰が裏切るか、誰にも分からない。':'……。';delete op.declaredColor;op.intent='reaction';if(activated){op.chaosEvent=true;for(const [person,visual] of state.observationVisuals||[])state.observationVisuals.set(person,{...visual,publicDeclaration:undefined});}}return;}
    if(who.fearState||who.trait==='寡黙'){const rate=Math.min(1,(who.fearState==='怯え'?.3:.2)+declarationBonus());if(rng()>=rate){suppressOpinion(op);return;}const available=choices;const k=available.includes(who.choice)?who.choice:available[Math.floor(rng()*available.length)];op.declaredColor=labels[k];op.text=`私は${labels[k]}を押す。`;return;}
    if(who.trait==='虚言癖'){if(room.warned&&rng()>=warningFactor(room,who.trait)){delete op.declaredColor;op.text='……今は何も言わない。';return;}op.declaredColor=labels[who.choice];op.text=`私は${labels[who.choice]}を押す。`;return;}
    if(who.trait==='恐怖政治'&&!who.fearActivated){who.fearActivated=true;let affected=0;op.text='逆らう者は許さない。黙って私の指示に従え。';delete op.declaredColor;if(mode!==1&&survivalType!=='online'&&skills.rapport>0&&rng()<fearDefenseChance(skills.rapport)){who.fearBlocked=true;recordVenueEvent(room,'fear-blocked','和ませの効果で緊張が和らぎ、恐怖の拡散を防いだ。');return;}for(const p of room.people){if(p===who||!p.cpu||p.closedMouth||p.baby||rng()>=.85)continue;affected++;p.fearState=rng()<.5?'寡黙':'怯え';delete p.publicDeclaration;if(p.fearState==='怯え'){p.fearLeader=who;if(rng()<.3)changeCpuChoice(room,p,2);else if(p.choice===2)changeCpuChoice(room,p,choices[Math.floor(rng()*choices.length)]);}for(const o of room.opinions){if(o.who!==p)continue;if(state.seen.includes(o.id)){o.invalidatedDeclaration=true;}else{delete o.declaredColor;o.text=cpuOpinion(p,room.hasBabies,room.rule);}}}syncFearAllegiance(room,rng);if(affected)recordVenueEvent(room,'fear','威圧的な発言により会場に恐怖が広がった。参加者が口を閉ざし、怯え始めた。');else recordVenueEvent(room,'fear-attempt','威圧的な発言が響いたが、周囲に目立った変化はなかった。');return;}
    if(['狡猾','サイコパス'].includes(who.trait)&&!who.influenceUsed){who.influenceUsed=true;const target=who.trait==='狡猾'?who.choice:choices.filter(k=>k!==who.choice).sort((a,b)=>projectedLoss(room,b)-projectedLoss(room,a))[0];if(choices.includes(target)&&(who.trait==='サイコパス'||rng()<.3*warningFactor(room,who.trait))){for(const p of room.people){if(p===who||!p.cpu||p.closedMouth||p.baby||p.trait==='虚言癖'||p.fearState||rng()>=.5*warningFactor(room,who.trait))continue;p.publicDeclaration=labels[target];if(who.trait==='サイコパス')changeCpuChoice(room,p,target);for(const o of room.opinions){if(o.who!==p||state.seen.includes(o.id))continue;o.text=`私は${labels[target]}を押す。`;o.declaredColor=labels[target];}}}if(who.trait==='サイコパス'&&choices.includes(target)){op.text=`私は${labels[target]}を押す。`;op.declaredColor=labels[target];}}
  }
  const socialFollowRates={'怯え':.65,'寡黙':.55,'単純':.50,'落ち着いた':.35,'保守的':.35,'慎重':.25};
  const socialInfluenceRates={'論理的':.55,'知的':.45,'議論好き':.35};
  function socialEligible(room,p){return p.cpu&&!p.baby&&!p.closedMouth&&!p.fainted&&!p.fearState&&!['虚言癖','狡猾','サイコパス','恐怖政治','殺人鬼',chaosTrait].includes(p.trait);}
  function socialDeclaration(op,room,rng=Math.random){if(room?.declarationForbidden)return;if(!room||!soloDeclaration()||!socialEligible(room,op.who))return;const who=op.who,choices=[0,1,...(room.black?[3]:[])], prior=who.publicDeclaration;let k=choices.find(k=>labels[k]===op.declaredColor);if(k===undefined)return;
    const totals=choices.map(k=>({k,n:room.people.filter(p=>p!==who&&!p.closedMouth&&!p.fainted&&p.publicDeclaration===labels[k]).length+(state.playerDeclaration?.choice===k?1:0)})).sort((a,b)=>b.n-a.n);
    if(totals[0].n>totals[1].n&&totals[0].k!==k&&rng()<(socialFollowRates[who.trait]||0)){k=totals[0].k;setFearChoice(room,who,k);op.declaredColor=labels[k];op.text='皆の表明を聞いて、私は'+labels[k]+'にする。';}
    if(prior===labels[k]||!socialInfluenceRates[who.trait])return;
    let changed=0;for(const p of room.people){if(p===who||!socialEligible(room,p)||p.choice===k&&p.publicDeclaration===labels[k])continue;const rate=socialInfluenceRates[who.trait]*(socialFollowRates[p.trait]?1:.35);if(rng()<rate){setFearChoice(room,p,k);changed++;}}
    if(changed)recordVenueEvent(room,'social-influence',who.label+'の発言に納得し、'+changed+'人が'+labels[k]+'を表明した。');
  }
  // One deliberate lie decision per CPU per room; re-evaluate only when actual vote changes.
  const lieProfiles={'優しい':[.01,.005],'英雄気質':[0,.0025],'虚言癖':[.85,.025],'全体主義':[.02,.02],'単純':[0,.0025],'論理的':[.03,.025],'知的':[.04,.03],'冷静':[.03,.03],'落ち着いた':[.02,.02],'慎重':[.05,.04],'警戒':[.08,.04],'疑心暗鬼':[.10,.045],'利己的':[.45,.05],'冷酷':[.75,.03],'狡猾':[.40,.06],'読めない':[.20,.05],'サイコパス':[.75,.03],'恐怖政治':[.20,.05]};
  function declarationBonus(){return soloDeclaration()?.10*(skills.passion||0):0;}
  function declarationLieRate(trait,stage){const [base,step]=lieProfiles[trait]||[.04,.03];const reduction=soloDeclaration()?(.15*(skills.passion||0)+.40*(skills.purity||0)):0;return Math.max(0,Math.min(.95,base+Math.max(0,stage-1)*step)-reduction);}
  function applyDeclarationTruth(op,room,rng=Math.random){const p=op.who;if(!p?.cpu||!Number.isInteger(p.choice)||(p.fearState&&p.trait!=='虚言癖')||['殺人鬼',chaosTrait].includes(p.trait))return;const choices=[0,1,2,...(room.black?[3]:[])];if(!choices.includes(p.choice))return;if(p.lieVote!==p.choice||p.lieColor===undefined){p.lieVote=p.choice;const others=choices.filter(k=>k!==p.choice);p.lieColor=rng()<declarationLieRate(p.trait,mode===1?1:round)?others[Math.floor(rng()*others.length)]:p.choice;}const color=declarationLabel(p.lieColor);if(op.declaredColor!==color){op.declaredColor=color;op.text='私は'+color+'にする。';}}
  function publishDeclaration(op){if(state.room?.declarationForbidden){restrictOpinion(op);return;}if(!op||op.who.closedMouth||op.who.baby||op.who.trait===chaosTrait||op.invalidatedDeclaration)return;const c=op.declaredColor||(op.source==='cpu'?cpuSupportColor(op.text):declaredColor(op.text));if(c){const prior=op.who.publicDeclaration;op.declaredColor=c==='棄権'?'辞退':c;socialDeclaration(op,state.room);applyDeclarationTruth(op,state.room);if(op.source==='cpu'&&roleSpeechAllowed(op.who)&&op.declaredColor&&Math.random()<.75){op.text=op.declaredColor==='辞退'?pick(['私は辞退する。','今回は辞退する。']):pick(roleEntry(op.who).lines).replaceAll('{c}',op.declaredColor);}op.who.publicDeclaration=op.declaredColor;op.newDeclaration=(prior!==op.declaredColor||op.who.lastSpokenDeclaration!==op.declaredColor)?op.declaredColor:null;op.who.lastSpokenDeclaration=op.declaredColor;}else{op.newDeclaration=null;}}
  function declarationClass(who){if(who?.fainted)return 'decl-fainted';if(who?.closedMouth)return 'decl-closed';return ({'赤':'decl-red','青':'decl-blue','辞退':'decl-abstain','黒':'decl-black'})[who?.publicDeclaration]||'';}
  function declarationStatus(who){if(who?.fainted)return '<span class="declaration-status">失神</span>';if(who?.closedMouth)return '<span class="declaration-status">閉口</span>';if(!who?.publicDeclaration)return '';const cls=({'赤':'red','青':'blue','辞退':'abstain','黒':'black'})[who.publicDeclaration]||'';return `<span class="declaration-status ${cls}">${esc(who.publicDeclaration)}表明</span>`;}
  function threatMarkup(who,room){const threat=threatClass(who,room);return threat==='killer-highlight'?'<span class="threat-label killer-label">DANGER</span>':threat==='danger-highlight'?'<span class="threat-label warning-label">要注意</span>':'';}
  function speechVisibility(op){if(op.source==='human')return 1;return ({'論理的':2.5,'知的':2.2,'議論好き':3,'活発':3,'怒りっぽい':1.8,'攻撃的':2,'疑心暗鬼':1.1,'警戒':.4,'慎重':.5,'寡黙':.2,'落ち着いた':.08,'冷静':.08,'冷酷':.25,'サイコパス':.4})[op.who.trait]??(op.who.baby?.35:1);}
  function popularOpinion(pool, random=Math.random, flavor=false){
    pool=pool.filter(op=>!op.who.closedMouth);
    if(pool.some(op=>op.source==='human'))pool=pool.filter(op=>op.source==='human');
    const weights=pool.map(op=>{const votes=Math.max(0,Number(op.agreeCount)||0)+Math.max(0,Number(op.againstCount)||0)+(op.reaction?1:0);return speechVisibility(op)*(flavor?1/(1+votes):1+votes);});
    const total=weights.reduce((a,b)=>a+b,0);if(!total)return null;
    let n=random()*total;return pool.find((op,i)=>(n-=weights[i])<0)||null;
  }
  function afterPerson(){
    state.extraOpinions=[];const eventStart=(state.room.venueEvents||[]).length;
    const pool=state.room.opinions.filter(op=>!op.isFlavor&&!state.seen.includes(op.id)&&(!state.seen.includes(op.id+'-flavor')||(op.source==='cpu'&&!state.seen.includes(op.id+'-flavor-2'))));const op=popularOpinion(pool,Math.random,true);
    if(op){const f=op.source==='cpu'?{id:op.id+(state.seen.includes(op.id+'-flavor')?'-flavor-2':'-flavor'),who:op.who,source:'cpu',text:op.who.trait===chaosTrait?'・・・。':op.flavor||op.text,isFlavor:true}:op;if(f!==op)state.room.opinions.push(f);spontaneousDeclaration(f,state.room);state.inlineOpinion={id:f.id,label:f.who.label,text:'「'+f.text+'」'};state.seen.push(f.id);if(f.isFlavor){f.who.flavorHeard=(f.who.flavorHeard||0)+1;revealPsychopath(f,'flavor');}beginSpeechLog(state.room,f);specialOpinion(f,state.room);publishDeclaration(f);finishSpeechLog(state.room,f);state.inlineOpinion.text='「'+f.text+'」';}
    else state.inlineOpinion={text:'周囲から新しい声は聞こえなかった。'};
    const notice=eventNotice(state.room,eventStart);if(notice)state.disruptionNotice=notice;
    closeModal();doObserve('venue');
  }
  function closeMouth(who){who.closedMouth=true;delete who.publicDeclaration;}
  function intimidationOdds(level,afraid=false){return {convert:Math.min(afraid?.95:.85,Math.max(0,level)*.20+(afraid?.55:0)),close:Math.max(.05,.35-Math.max(0,level)*.07-(afraid?.15:0))};}
  function personInteraction(room,who,action,rng=Math.random,targetChoice=state.playerDeclaration?.choice){
    if(!who?.cpu||who.closedMouth||who.baby||!soloDeclaration()||state.left<=0)return '';
    if(action==='negotiate'&&(room.declarationForbidden||![0,1,2,...(room.black?[3]:[])].includes(targetChoice)))return '';
    if(action==='restrain')return restrainKiller(room,who,rng);if(activePanic(room))return '';
    if(!['intimidate','negotiate'].includes(action))return '';
    if(who.trait==='殺人鬼'&&who.killerRevealed)return '';
    spendAction();if(who.fearState==='怯え'&&fearLeader(room,who)&&!['恐怖政治','狡猾','サイコパス',chaosTrait].includes(who.trait))return recordVenueEvent(room,action,'相手は恐怖政治者を恐れ、あなたの指示に従えない。');const level=skills.negotiation||0;const hard=['サイコパス','恐怖政治','狡猾',chaosTrait].includes(who.trait);let msg='';
    if(action==='intimidate'){
      if(hard){who.influenceSuppressed=true;closeMouth(who);achievementAdd('suppressed');msg='相手の影響力を抑え込んだ。相手は口を閉ざし、以後は発言も色表明もしない。';}
      else if(['攻撃的','怒りっぽい','冷酷'].includes(who.trait)&&rng()<(who.fearState==='怯え'?.10:.65)){spendAction();msg='相手が逆上し、行動回数を追加で消費した。';}
      else {const odds=intimidationOdds(skills.intimidation||0,who.fearState==='怯え'),choice=state.playerDeclaration?.choice;const roll=rng();if(choice!==undefined&&roll<odds.convert&&who.trait!=='殺人鬼'&&(who.trait!=='虚言癖'||who.choice!==choice)){if(who.fearState!=='怯え')delete who.fearState;who.publicDeclaration=declarationLabel(choice);if(who.trait!=='虚言癖')playerInfluenceVote(room,who,choice);msg='相手は威圧に屈し、'+declarationLabel(choice)+'を表明した。';}else{const remaining=choice!==undefined&&roll>=odds.convert?(roll-odds.convert)/(1-odds.convert):roll;if(remaining<odds.close){closeMouth(who);msg='相手は口を閉ざした。以後、発言も色表明もしない。';}else{who.fearState=remaining<(1+odds.close)/2?'寡黙':'怯え';delete who.publicDeclaration;msg='相手は'+who.fearState+'状態になった。';}}}
    }else{
      const choice=targetChoice, color=declarationLabel(choice);
      if(hard&&rng()<Math.max(.15,.65-level*.08)*warningFactor(room,who.trait)){spendAction();const alternatives=[0,1,...(room.black?[3]:[])].filter(k=>k!==choice);const opposite=choice===0?1:choice===1?0:alternatives[0];let count=0;for(const p of room.people){if(p===who||!p.cpu||p.baby||p.closedMouth||p.fearState||['虚言癖','殺人鬼'].includes(p.trait)||rng()>=.45*warningFactor(room,who.trait))continue;if(p.publicDeclaration!==labels[opposite]){p.publicDeclaration=labels[opposite];changeCpuChoice(room,p,opposite);count++;}}msg='逆に言いくるめられ、行動回数を追加で消費した。反対側の表明が'+count+'人増えた。';}
      else if(rng()<Math.min(.95,(who.trait==='虚言癖'?.85:.55)+level*.08)){
        if(who.trait==='虚言癖'){const op={who,declaredColor:color,text:''};applyDeclarationTruth(op,room,rng);who.publicDeclaration=op.declaredColor;msg='相手は'+op.declaredColor+'を表明した。';}
        else if(who.trait==='殺人鬼'){msg='相手は交渉に応じなかった。';}
        else{who.publicDeclaration=color;if(who.choice!==choice)achievementAdd('negotiated');playerInfluenceVote(room,who,choice);msg='相手は'+color+'を表明した。';}
      }else msg='交渉はまとまらなかった。';
    }
    for(const p of room.people){if(!p.cpu||p.closedMouth||!p.publicDeclaration)continue;for(const op of room.opinions){if(op.who!==p||state.seen.includes(op.id))continue;op.declaredColor=p.publicDeclaration;op.text='私は'+p.publicDeclaration+'を選ぶ。';}}
    return recordVenueEvent(room,action,msg);
  }
  function performPersonInteraction(index,action,targetChoice){const room=state.room,who=room.people[index];if(state.result||state.modal?.kind!=='ask-person'||state.modal.index!==index||room.secret||!room.venue.talk||!nearbyIndices(room).includes(index))return;const msg=personInteraction(room,who,action,Math.random,targetChoice);if(!msg)return;state.statusOpinions=[];state.statusSpeech=msg;state.statusTitle=action==='restrain'?'制圧する':action==='intimidate'?'威圧する':'交渉する';state.disruptionNotice='';state.modal={kind:'observation',view:'person',fresh:false};render();}
  function askPerson(index){finishNovel();
    const room=state.room,who=room.people[index];
    if(state.result||room.secret||!room.venue.talk||!nearbyIndices(room).includes(index)||!who||personOpinionKnown(room,who))return;
    state.modal={kind:'ask-person',index};renderModal();
  }
  function triggerChaos(room,who,rng=Math.random){
    if(who.trait!==chaosTrait||who.chaosActivated||who.closedMouth||who.fainted)return false;
    if(who.influenceSuppressed&&rng()<.8){recordVenueEvent(room,'suppressed','威圧により会場の混乱を防いだ。');return false;}
    who.chaosActivated=true;
    for(const p of room.people){delete p.publicDeclaration;if(!p.cpu||!Number.isInteger(p.choice)||![0,1].includes(p.choice))continue;if(rng()<.3){delete p.playerInfluencedChoice;room.counts[p.choice]--;p.choice=1-p.choice;room.counts[p.choice]++;}}
    const unseen=room.unseenCpuCounts;if(unseen){const old=unseen.slice();for(const k of [0,1])for(let i=0;i<old[k];i++)if(rng()<.3){unseen[k]--;unseen[1-k]++;room.counts[k]--;room.counts[1-k]++;}}
    for(const op of room.opinions){if(state.seen.includes(op.id)){op.invalidatedDeclaration=true;continue;}if(op.source!=='cpu')continue;delete op.declaredColor;op.text=cpuOpinion(op.who,room.hasBabies,room.rule);}
    recordVenueEvent(room,'chaos','狂乱のカリスマの能力が発動し、会場が混乱した。全員の色表明が取り消された。');
    return true;
  }
  function interviewerChance(level){return level>0?(10+10*Math.min(4,Math.floor(level)))/100:0;}
  function spendInterviewAction(room,rng=Math.random){
    if(soloDeclaration()&&state.left>0&&skills.interviewer>0&&rng()<interviewerChance(skills.interviewer)){
      recordVenueEvent(room,'interviewer','インタビュアー発動：行動回数を消費しなかった。');return true;
    }
    spendAction();return false;
  }
  function confirmPerson(index){
    const room=state.room,who=room.people[index];
    if(state.result||state.modal?.kind!=='ask-person'||state.modal.index!==index||room.secret||!room.venue.talk||!nearbyIndices(room).includes(index)||!who||personOpinionKnown(room,who))return;
    const interviewStart=(room.venueEvents||[]).length;
    if(activePanic(room)){if(state.left<=0)return;spendInterviewAction(room);const op={id:'panic-direct-'+(room.conversationSeq=(room.conversationSeq||0)+1),who,source:'cpu',text:panicSpeech(who),isFlavor:true};room.opinions.push(op);state.statusOpinions=[{id:op.id,label:who.label,text:'「'+op.text+'」'}];state.statusSpeech='';state.disruptionNotice=eventNotice(room,interviewStart);state.statusTitle='参加者の反応';state.modal={kind:'observation',view:'person',fresh:false};render();return;}
    if(who.trait===chaosTrait){
      const id='chaos-'+index;let event=room.opinions.find(o=>o.id===id);const fresh=!who.chaosActivated;
      if(!fresh){if(mode!==1&&state.left<=0)return;spendInterviewAction(room);}if(fresh){if(mode!==1&&state.left<=0)return;spendInterviewAction(room);if(!triggerChaos(room,who)){state.statusOpinions=[];state.statusSpeech='威圧により会場の混乱を防いだ。';state.disruptionNotice=eventNotice(room,interviewStart);state.statusTitle='参加者の意見';state.modal={kind:'observation',view:'person',fresh:false};render();return;}event={id,who,source:'cpu',text:'その約束、本当に信じているのか？ 誰が裏切るか、誰にも分からない。',isFlavor:true};room.opinions.push(event);state.seen.push(id);finishSpeechLog(room,event);}
      state.statusOpinions=event?[{id,label:who.label,text:'「'+event.text+'」'}]:[];state.statusSpeech='';state.disruptionNotice=eventNotice(room,interviewStart);state.statusTitle='参加者の意見';state.modal={kind:'observation',view:'person',fresh:false};state.extraOpinions=[];state.inlineOpinion=fresh?{text:'狂乱のカリスマの能力が発動し、会場が混乱した。全員の色表明が取り消された。'}:state.inlineOpinion;render();return;
    }

    const eventStart=interviewStart;let op=room.opinions.find(o=>o.who===who&&!o.isFlavor);if(op&&state.seen.includes(op.id)&&who.cpu){op={...op,id:'repeat-'+index+'-'+(room.repeatSerial=(room.repeatSerial||0)+1),text:cpuOpinion(who,room.hasBabies,room.rule),declaredColor:undefined,newDeclaration:null,invalidatedDeclaration:false,isFlavor:true};room.opinions.push(op);}
    {if(mode!==1&&state.left<=0)return;spendInterviewAction(room);usefulOpinion(op,room);directDeclaration(op,room);state.statusOpinions=op?[{id:op.id,label:who.label,text:'「'+op.text+'」'}]:[];if(op){beginSpeechLog(room,op);specialOpinion(op,room);state.statusOpinions[0].text='「'+op.text+'」';if(!state.seen.includes(op.id))state.seen.push(op.id);publishDeclaration(op);finishSpeechLog(room,op);state.statusOpinions[0].text='「'+op.text+'」';}}
    revealPsychopath(op,'direct');state.statusSpeech=op?'':'返事はなかった。';state.disruptionNotice=eventNotice(room,eventStart,discussionBonus(room,[op])||discussionDisruption(room));state.statusTitle='参加者の意見';state.modal={kind:'observation',view:'person',fresh:true};render();
  }
  function venueProgress(room,left){
    if(activePanic(room))return '悲鳴が飛び交い、参加者は恐怖と混乱に包まれている。';
    const stage=Math.max(0,Math.min(3,Math.floor((room.actionLimit-left)*4/room.actionLimit)));
    if(room.secret||!room.venue.talk)return ['周囲の様子は分からない。','外部からの情報は届かない。','静けさが続く。','残りの判断機会が少なくなった。'][stage];
    if(room.venue.key==='online')return ['画面の向こうの様子は見えない。','画面を見つめる時間が長く感じられる。','残りの判断機会が少なくなってきた。','画面の静けさが重く感じられる。'][stage];
    const paths=[['周囲を見回す人々がいる。','参加者同士で話し始める姿が見える。','互いに声をかけ合う人々がいる。','決意したような表情でボタンを見つめている。'],['戸惑う人々が目につく。','あちこちで声が大きくなっている。','落ち着きなく歩き回る人がいる。','張り詰めた空気の中、声が途切れ始める。'],['静かに立ち尽くす人々がいる。','黙って周囲を見つめる者が増えている。','不安そうに手を握りしめる人がいる。','会場には重い静寂が漂っている。']];
    const path=paths[Array.from(room.roomId).reduce((a,c)=>a+c.charCodeAt(0),0)%paths.length];
    return path[stage]+(room.hasBabies&&stage>=1?' どこかから赤子の泣き声が聞こえる。':'');
  }
  function extraOpinionCount(level,rng=Math.random){return rng()<Math.min(.9,.3+Math.max(0,level)*.25)?1+Math.floor(rng()*2):0;}
  function observationOpinionCount(gameMode,round,playType,level,rng=Math.random){
    const stage=soloStage(gameMode,round,playType);
    if(!stage)return 1+extraOpinionCount(level,rng);
    const base=stage.min+Math.floor(rng()*(stage.max-stage.min+1));
    // In normal solo the base range replaces the old free 30% bonus; the skill adds its own bonus.
    return base+(level>0&&rng()<Math.min(.9,level*.25)?1+Math.floor(rng()*2):0);
  }
  function conversationMood(room,mood){
    if(activePanic(room))mood='パニック';
    const descriptions={パニック:'悲鳴が飛び交い、通常の議論は成立しない。',険悪:'互いの声が荒くなり、議論が衝突している。',緊張:'参加者は言葉を慎重に選び、周囲を警戒している。',疑念:'互いの表明を疑い、探り合う空気が広がっている。',信頼:'参加者の間に少しずつ信頼が生まれている。',殺伐:'冷たい言葉が飛び交い、会場が静まり返っている。',静寂:'参加者は慎重に周囲の様子をうかがっている。',和み:'張り詰めた空気が少しだけ和らいだ。'};
    if(room.conversationMood!==mood){room.conversationMood=mood;recordVenueEvent(room,'conversation-mood','会場の空気：'+mood+'。'+descriptions[mood]);}return descriptions[mood];
  }
  const moodOrder=['殺伐','険悪','緊張','疑念','静寂','和み','信頼'];
  function discussionFlow(mood,level=0,warned=false){const base=({'殺伐':.12,'険悪':.32,'緊張':.42,'疑念':.48,'静寂':.62,'和み':.78,'信頼':.88})[mood]??.62;return Math.max(.05,Math.min(.96,base+Math.max(0,level)*.10)-(warned?.08:0));}
  function warningFactor(room,trait){return room.warned&&['虚言癖','狡猾','サイコパス'].includes(trait)?.5:1;}
  function warnRoom(rng=Math.random){if(activePanic(state.room)||!soloDeclaration()||!canDeclare()||state.modal?.kind!=='declare')return;const room=state.room;const old=room.conversationMood||'静寂';const next=['殺伐','険悪'].includes(old)?old:rng()<.5?'緊張':'疑念';spendAction();room.warned=true;conversationMood(room,next);const msg='あなたは参加者に、他人の表明を鵜呑みにしないよう注意を促した。会場の警戒心が高まった。';recordVenueEvent(room,'warning',msg);state.extraOpinions=[];state.inlineOpinion={text:msg};closeModal();doObserve('venue');}
  function sootheRoom(){if(activePanic(state.room)||!soloDeclaration()||!canDeclare()||state.modal?.kind!=='declare')return;const room=state.room;spendAction();const old=room.conversationMood||'静寂';const next=moodOrder[Math.min(moodOrder.length-1,Math.max(0,moodOrder.indexOf(old))+1+(skills.rapport>0&&Math.random()<Math.min(.85,.2*skills.rapport)?1:0))];conversationMood(room,next);recordVenueEvent(room,'soothe','あなたは参加者に落ち着くよう呼びかけた。会場の空気：'+next+'。');state.extraOpinions=[];state.inlineOpinion={text:'あなたは参加者に落ち着くよう呼びかけた。'};closeModal();doObserve('venue');}
  function revealKillerInConversation(room,who,rng=Math.random){
    if(!room.blackMode||room.secret||!room.venue.talk||who.trait!=='殺人鬼'||who.killerRevealed||who.restrained||who.fainted||who.closedMouth||rng()>=.25)return false;
    who.killerRevealed=true;collect('traits','殺人鬼');room.conversationMood='パニック';recordVenueEvent(room,'killer','#'+who.participantId+' '+who.label+'が殺人鬼として正体を現した。会場がパニックに陥った。');return true;
  }
  function soloConversation(room,rng=Math.random){
    if(activePanic(room)){
      const pool=room.people.filter(w=>w.cpu&&!w.closedMouth&&!w.fainted), killers=pool.filter(w=>w.trait==='殺人鬼'&&w.killerRevealed), others=pool.filter(w=>!killers.includes(w));
      const speakers=[...killers,...others.slice().sort(()=>rng()-.5).slice(0,4)];
      return speakers.slice(0,OBSERVATION_MAX-(state.observationPlan?.gestures?.length||0)).map(w=>{const op={id:'panic-'+(room.conversationSeq=(room.conversationSeq||0)+1),who:w,source:'cpu',text:panicSpeech(w),isFlavor:true};room.opinions.push(op);state.seen.push(op.id);snapshotObservationSpeech(op);finishSpeechLog(room,op);return op;});
    }
    const available=room.people.filter(w=>w.cpu&&!w.closedMouth&&!w.fainted), chosen=[], turns=[];
    const aggressive=['攻撃的','怒りっぽい'], kind=['優しい','英雄気質','全体主義'], skeptical=['疑心暗鬼','警戒','慎重','虚言癖','狡猾'], cold=['冷酷','サイコパス','恐怖政治','殺人鬼'];
    let mood=room.conversationMood||'静寂';
    function say(w,previous,flavor=false){
      const op={id:'conversation-'+(room.conversationSeq=(room.conversationSeq||0)+1),who:w,source:'cpu',text:cpuOpinion(w,room.hasBabies,room.rule),isFlavor:flavor};
      const c=previous?.declaredColor||(!previous?.intent?cpuSupportColor(previous?.text):null), own=labels[w.choice];
      if(previous&&!w.baby&&w.trait!==chaosTrait&&!w.fearState&&!['殺人鬼','恐怖政治','サイコパス','狡猾','虚言癖','寡黙'].includes(w.trait)){
        const prevIntent=previous.intent||'opinion', other=c&&c!==own, usable=w.choice!==2;
        const choose=xs=>xs[Math.floor(rng()*xs.length)];
        op.intent='reply';
        if(previous.who.baby){mood='和み';op.text=choose(['大丈夫だよ。誰か、この子のそばにいて。','泣いているね。少し声を落とそう。']);}
        else if(prevIntent==='challenge'||prevIntent==='doubt'){
          if(aggressive.includes(w.trait)){mood='険悪';op.intent='challenge';op.text=choose(['じゃあ、あんたはどうするんだよ！','疑ってばかりで何も決まらないだろ！']);}
          else if(kind.includes(w.trait)){mood='和み';op.intent='mediate';op.text=choose(['信用できない気持ちは分かります。でも責め合うのはやめませんか。','お互い怖いんです。まず話を聞きましょう。']);}
          else if(usable){op.intent='commit';op.declaredColor=own;op.text=choose([`疑うのは自由だ。でも私は${own}を押す。`,`約束はできないと思われても仕方ない。私は${own}にする。`]);}
          else op.text='まだ答えは出せない。少し考えさせてほしい。';
        }else if(aggressive.includes(w.trait)){mood='険悪';op.intent='challenge';op.text=other?choose([`なぜ${c}なんだ？ こっちの命まで任せられるか！`,`それで助かる保証がどこにあるんだよ！`]):choose(['口だけなら何とでも言える。根拠を言ってくれ！','そんな曖昧な話で決める気か？']);}
        else if(kind.includes(w.trait)){mood=room.hasBabies?'和み':'信頼';if(room.hasBabies&&room.rule.blue.includes('全員生き残る')){op.text='でも、あの赤ちゃんのことも考えてください。青で助け合いませんか。';op.declaredColor='青';op.intent='commit';}else if(c===own&&usable){op.text=`私も${own}に賛成です。一緒に周りを説得しませんか。`;op.declaredColor=own;op.intent='commit';}else{op.text=choose(['その気持ちは分かります。でも全員のことも考えませんか。','待ってください。誰かを犠牲にする前に、もう少し話しましょう。']);op.intent='mediate';}}
        else if(skeptical.includes(w.trait)){mood='疑念';op.intent='doubt';op.text=c?choose([`本当に${c}を押すつもりか？ 裏切らない証拠はあるのか。`,`その${c}表明、信じていいのか？`]):choose(['その話、本心から言っているのか？','何か隠しているんじゃないのか。']);}
        else if(['論理的','知的','議論好き'].includes(w.trait)){op.intent='challenge';op.text=c?`その${c}の案だと、必要な票数は足りるのか？`:'その意見の根拠は何だ？ ルールと照らし合わせよう。';}
        else if(usable&&c===own){mood='信頼';op.intent='commit';op.declaredColor=own;op.text=`分かった。私も${own}にする。`;}
        else if(usable&&other){op.intent='challenge';op.text=`その案は怖いな。別の選択も考えた方がよくないか？`;}
        else if(prevIntent==='mediate'){op.text='……そうだな。少し落ち着いて考えよう。';mood='和み';}
        else op.text=choose(['そう言われても、まだ迷っているんだ。','どう答えたらいいか分からない。','つまり、みんなの票次第ってことか。']);
        if(w.age==='幼年'){delete op.declaredColor;op.intent='reply';op.text=choose(['ねえ、みんな帰れるの？','けんかしないで……。','どっちにしたらいいの？']);}
        if(w.age==='老年'){delete op.declaredColor;op.intent='reply';op.text=choose(['そうかね……。もう少し話を聞かせておくれ。','慌てずに考えましょう。']);}
        // Silence or flavor responds to the scene, rather than changing the topic.
        if(flavor&&!op.declaredColor&&rng()<.35){op.text=choose(['……。','（相手の顔をじっと見つめる）','（ため息をつく）']);op.intent='reaction';}
      }
      if(cold.includes(w.trait))mood='殺伐';
      room.opinions.push(op);beginSpeechLog(room,op);if(!op.intent)spontaneousDeclaration(op,room,rng);else if(!op.declaredColor&&declarationBonus()>0&&!['reaction','challenge','doubt'].includes(op.intent)){directDeclaration(op,room,rng,0);}if(revealKillerInConversation(room,w,rng)){op.killerEvent=true;op.text=panicSpeech(w);op.intent='reaction';delete op.declaredColor;}else{specialOpinion(op,room,rng);if(!op.intent||op.declaredColor)publishDeclaration(op);}revealPsychopath(op,'discussion',rng);state.seen.push(op.id);if(room.declarationForbidden)restrictOpinion(op);snapshotObservationSpeech(op);finishSpeechLog(room,op);turns.push(op);return op;
    }
    const starters=(state.observationPlan?.speech||[]).filter(w=>available.includes(w));
    const budget=OBSERVATION_MAX-(state.observationPlan?.gestures?.length||0);
    const reserved=new Set(starters);
    const gestures=new Set((state.observationPlan?.gestures||[]).map(i=>room.people[i]));
    for(const starter of starters){
      if(turns.length>=budget)break;
      if(starter.closedMouth||starter.fainted)continue;
      let prev=say(starter,null);if(prev.killerEvent)break;
      for(let i=0;i<11&&turns.length<budget;i++){
        if(rng()>=discussionFlow(mood,skills.eavesdrop,room.warned))break;
        const pool=available.filter(w=>!w.closedMouth&&!w.fainted&&w!==prev.who&&!gestures.has(w)&&(!reserved.has(w)||w===starter)&&(!w.fearState||rng()<.25)&&(w.trait!=='寡黙'||rng()<.35));
        if(!pool.length)break;
        const w=pool[Math.floor(rng()*pool.length)];
        prev=say(w,prev,rng()<.10);if(prev.killerEvent)break;
      }
      reserved.delete(starter);if(activePanic(room))break;
    }
    if(turns.length&&!activePanic(room))conversationMood(room,mood);
    return turns;
  }
  function doObserve(kind="venue",notice=""){
    if(state.result||(mode!==1&&kind!=="venue"&&state.left<=0) || (kind==="discussion" && (!state.room.venue.talk || state.room.secret)))return;
    const room=state.room;const eventStart=(room.venueEvents||[]).length;
    if(kind!=="venue")spendAction();
    if(kind==="discussion"){state.observationPlan=observationPlan(room);state.observationVisuals=new Map(room.people.map(w=>[w,observationPortrait(w)]));state.observationInitial=new Map(state.observationVisuals);}
    state.monitorView=false;
    state.statusTitle=kind==='discussion'?'様子を見る':'見渡す';
    state.statusBadge='';
    state.statusSpeaker=null;
    state.statusSpeech=''; state.statusOpinions=[];
    const scenes=room.secret?[room.venue.crowd]:details[room.venue.key]||[room.venue.crowd];
    if(kind==='venue')state.observations++;
    const depth=Math.max(1,(mode===1?(state.usedActions||0):room.actionLimit-state.left)+1);
    state.statusText=(room.secret?room.venue.crowd:room.venue.intro+'\n'+scenes.slice(0,Math.min(depth,scenes.length)).join('\n'))+(room.secret?'\n他の参加者の情報は分からない。':'');
    if(kind==='venue')state.statusText+='\n\n'+venueProgress(room,mode===1?Math.max(0,room.actionLimit-(state.usedActions||0)):state.left)+(room.secret?'':'\n\n誰かに意見を聞こうか？');
    if(kind==='venue'&&notice)state.statusText+='\n\n'+notice;
    if(kind==='discussion' && soloDeclaration() && room.venue.talk){
      const turns=soloConversation(room);state.statusTitle='様子を見る';state.statusOpinions=turns.map(op=>({id:op.id,label:op.who.label,text:'「'+op.text+'」'}));state.statusSpeech=turns.length?'':'誰も口を開こうとしない。議論は進まなかった。';
      state.disruptionNotice=activePanic(room)?eventNotice(room,eventStart,''):eventNotice(room,eventStart,discussionBonus(room,turns)||(turns.length?discussionDisruption(room):''));prepareObservation(room,state.statusOpinions);state.modal={kind:'observation',view:'conversation'};render();return;
    }
    if(kind==='discussion' && room.venue.talk){
      const pool=room.opinions.filter(op=>!op.isFlavor&&!state.seen.includes(op.id));
      if(pool.length){
        const selected=(state.observationPlan?.speech||[]).map(w=>popularOpinion(pool.filter(o=>o.who===w))).filter(Boolean).slice(0,OBSERVATION_MAX-(state.observationPlan?.gestures?.length||0));selected.forEach(op=>{beginSpeechLog(room,op);spontaneousDeclaration(op,room);specialOpinion(op,room);publishDeclaration(op);revealPsychopath(op,'discussion');snapshotObservationSpeech(op);finishSpeechLog(room,op);});if(!selected.length)state.statusSpeech='新しい発言は聞こえなかった。';
        state.statusOpinions=selected.map(op=>({id:op.id,label:room.venue.key==='online'?'画面上の参加者（'+op.who.label+'）':op.who.label,text:'「'+op.text+'」'}));
        state.seen.push(...selected.map(op=>op.id));
      }else state.statusSpeech='新しい発言は聞こえなかった。';
    }
    if(kind==='discussion'){state.disruptionNotice=eventNotice(room,eventStart,discussionBonus(room,state.statusOpinions.map(o=>room.opinions.find(x=>x.id===o.id)))||discussionDisruption(room));state.inlineOpinion=null;state.extraOpinions=[];prepareObservation(room,state.statusOpinions);state.modal={kind:'observation',view:'conversation'};render();return;}
    state.modal={kind:"observation",view:kind,notice};render();
  }

