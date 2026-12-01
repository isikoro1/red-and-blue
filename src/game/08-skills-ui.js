  const skillNames={analysis:'分析力',charisma:'カリスマ性',negotiation:'交渉力',eavesdrop:'聞き耳',discussion:'円滑な議論',rapport:'和ませ',intimidation:'威圧力',hacker:'ハッカー',dictator:'独裁者',awakening:'覚醒者',passion:'熱血',purity:'純真',interviewer:'インタビュアー'};const skillIcons={analysis:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="20" r="11"/><path d="m28 28 12 12M15 20l4 4 7-8"/></svg>',charisma:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l10 8 8-14 8 14 10-8-5 21H11zM12 40h24"/></svg>',negotiation:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20l9-10 9 4 5-3 10 1 9 11-8 9-5 7-5 2-11-8L3 25zM21 14l-8 9 4 3 10-7 12 12M12 30l5-5M18 35l5-5M24 39l5-5"/></svg>',eavesdrop:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 19a11 11 0 0 1 22 0c0 9-9 11-10 17-1 5-9 6-11 0M21 19a5 5 0 0 1 10 0c0 4-6 5-6 9M8 13q-5 7 0 14M3 8q-8 12 0 24"/></svg>',discussion:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h29v20H19l-9 7v-7H5zM38 19h5v19h-6v6l-8-6H19v-5M12 15h15M12 21h11"/></svg>',rapport:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 39 8 24C-2 12 15 4 24 17 33 4 50 12 40 24zM12 24h7l3-5 4 10 3-5h7"/></svg>',intimidation:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 4 43 12v14c0 9-10 15-19 19C15 41 5 35 5 26V12zM24 15v12"/><circle cx="24" cy="34" r="1.5" fill="currentColor"/></svg>',hacker:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="8" width="38" height="28" rx="2"/><path d="m13 17 7 6-7 6M25 29h10M15 42h18M24 36v6"/></svg>'};
  skillIcons.dictator=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 17l10 5 8-15 8 15 10-5-6 17H12zM12 40h24M24 25v9"/></svg>`;
  const skillRarity={analysis:0,negotiation:0,eavesdrop:0,rapport:0,charisma:1,discussion:1,intimidation:1,hacker:2,dictator:2,awakening:3,passion:2,purity:3,interviewer:1};
  skillIcons.awakening=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" aria-hidden="true"><path d="M24 3l4 13 13 8-13 5-4 16-4-16-13-5 13-8zM8 5v8M4 9h8M40 35v8M36 39h8"/></svg>`;
  skillIcons.interviewer='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"><rect x="17" y="4" width="14" height="26" rx="7"/><path d="M10 22v2a14 14 0 0 0 28 0v-2M24 38v6M16 44h16"/></svg>';
  const rarityNames=["コモン","アンコモン","レア","エピック","レジェンダリー"];
  skillIcons.passion='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round"><path d="M24 3C35 15 18 19 29 26c4-4 6-7 6-11 14 17 5 29-11 29S4 28 14 16c-1 8 3 10 5 10-4-10 7-15 5-23z"/></svg>';
  skillIcons.purity='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7"><path d="M24 40 7 23C-3 8 14 3 24 16 34 3 51 8 41 23z"/><path d="M24 20v10m-5-5h10"/></svg>';
  let skills={analysis:0,charisma:0,negotiation:0,eavesdrop:0,discussion:0,rapport:0,intimidation:0,hacker:0,dictator:0,awakening:0,passion:0,purity:0,interviewer:0};
  function resetSkills(){skills={analysis:0,charisma:0,negotiation:0,eavesdrop:0,discussion:0,rapport:0,intimidation:0,hacker:0,dictator:0,awakening:0,passion:0,purity:0,interviewer:0};}
  function skillChance(level,step,cap){return Math.min(cap,Math.max(0,level)*step);}
  function skillSummary(){return Object.keys(skillNames).filter(k=>skills[k]>0).map(k=>skillNames[k]+' Lv.'+skills[k]).join(' ｜ ');}
  function traitBase(trait){if(trait==='サイコパス')return 0;return ({'活発':.8,'攻撃的':.85,'怒りっぽい':.8,'怯え':.8,'寡黙':.85,'疑心暗鬼':.7,'警戒':.75,'慎重':.15,'虚言癖':.08,'冷酷':.15,'読めない':.05})[trait]??.35;}
  function skillTrait(who,room){if(!who?.cpu||!who.trait||!room||room.secret)return '';if(who.trait==='殺人鬼')return who.killerRevealed?who.trait:'';if(who.trait===chaosTrait&&who.chaosActivated)return who.trait;if(who.trait==='恐怖政治'&&who.fearActivated)return who.trait;return who.traitRevealed||who.psychopathRevealed?who.trait:'';}
  // Independent evidence rolls; successful identification persists for the round.
  function traitEvidenceChance(trait,level,kind){
    const hidden={'虚言癖':.12,'狡猾':.08,'サイコパス':.05};
    const base=hidden[trait]!==undefined?hidden[trait]+.035*Math.max(0,level-({'虚言癖':1,'狡猾':2,'サイコパス':3}[trait])):.12+traitBase(trait)*.24+Math.max(0,level)*.07;
    return Math.min(.95,base*(kind==='direct'?2:kind==='flavor'?.5:1));
  }
  function revealPsychopath(op,kind,rng=Math.random){
    const who=op?.who;if(kind==='discussion'||!state.room?.hasObserved)return;if(!who?.cpu||!who.trait||who.closedMouth||mode===1||who.trait===chaosTrait||who.trait==='恐怖政治')return;
    if(!['direct','discussion','flavor'].includes(kind)||!String(op.text??'').replace(/[。…・\s]/g,''))return;
    const required={'虚言癖':1,'狡猾':2,'サイコパス':3}[who.trait];
    if(required&&(skills.analysis<required||(kind==='flavor'&&who.flavorHeard<2)))return;
    if(who.traitRevealed||who.psychopathRevealed)return;
    if(rng()<traitEvidenceChance(who.trait,skills.analysis,kind)){if(required)who.psychopathRevealed=true;else who.traitRevealed=true;}
  }
  function traitMarkup(who,room){const revealed=room&&!room.secret&&who?skillTrait(who,room):'';if(revealed)collect('traits',revealed);return room&&!room.secret&&who&&(revealed||who.fearState)?`<span class="skill-reveal">${revealed?'性格：'+esc(revealed):''}${who.fearState?(revealed?' ／ ':'')+'状態：'+esc(who.fearState):''}</span>`:'';}
  // One successful positive event per round, only on a newly acquired paid opinion.
  function discussionBonus(room,opinions,rng=Math.random){
    if(mode===1||room.secret||!room.venue.talk||room.discussionBonusUsed||!opinions.some(op=>op?.source==='cpu'&&op.who?.trait==='議論好き'&&!op.who.baby&&!['幼年','老年'].includes(op.who.age)))return '';
    const roll=rng();if(roll>=.4)return '';
    const gain=roll<.25?0:1;
    state.left+=1+gain;room.discussionBonusUsed=true;
    return recordVenueEvent(room,'bonus','理路整然とした議論で話が進んだ。'+(gain?`（行動回数 ＋${gain}）`:'（行動回数の消費なし）'));
  }
  function discussionDisruption(room,rng=Math.random){if(mode===1||!room.venue.talk||room.secret||room.disrupted||state.left<=0)return '';const trouble=room.people.filter(w=>w.cpu&&!w.closedMouth&&!w.influenceSuppressed&&!w.baby&&w.age!=='老年'&&['攻撃的','怒りっぽい','サイコパス','冷酷','疑心暗鬼'].includes(w.trait));if(!trouble.length||rng()>=Math.min(.35,.06*trouble.length))return '';const loss=1;spendAction();room.disrupted=true;return recordVenueEvent(room,'disruption',`参加者同士の対立で議論が停滞した。（行動回数 −${loss}）`);}

  function declarationLabel(k){return k===2?'辞退':labels[k];}
  function soloDeclaration(){return mode!==1&&survivalType!=='online';}
  function restrictOpinion(op){if(!op)return;const forbidden=/赤(?!子|ちゃん|ん坊)|青|黒|辞退|棄権|表明|投票|票|ボタン|多数|少数|過半数|同じ色|選択|押す|押さ|押し/;const neutral=['まだ状況が飲み込めない。','少し落ち着いて考えたい。','どうすればいいんだ……。','周りの様子が気になる。'];for(const key of ['text','flavor'])if(typeof op[key]==='string'&&(forbidden.test(op[key])||(key==='text'&&op.declaredColor)))op[key]=op.source==='cpu'?neutral[(op.who?.participantId||0)%neutral.length]:'';delete op.declaredColor;}
  function declarationUnavailableReason(){if(!state.room||state.result)return '現在は発言できません。';if(state.room.secret||!state.room.venue.talk)return 'この会場では発言できません。';if(state.room.declarationForbidden)return 'この部屋では色に関する発言・表明は禁止されています。';if(soloDeclaration()&&state.left<=0)return '行動回数が残っていません。';return '';}
  function canDeclare(){return !declarationUnavailableReason();}
  function fearLeader(room,who){const active=p=>p!==who&&p.cpu&&p.trait==='恐怖政治'&&p.fearActivated&&!p.fearBlocked&&!p.closedMouth&&!p.fainted&&!p.influenceSuppressed;const leaders=room.people.filter(active);return leaders.includes(who.fearLeader)?who.fearLeader:leaders[0];}
  function fearLeaderChoice(room,leader){const k= [0,1,2,...(room.black?[3]:[])].find(k=>declarationLabel(k)===leader.publicDeclaration);return k??leader.choice;}
  function setFearChoice(room,who,k){if(room.declarationForbidden)return false;if(![0,1,2,...(room.black?[3]:[])].includes(k))return false;changeCpuChoice(room,who,k);who.publicDeclaration=declarationLabel(k);for(const op of room.opinions){if(op.who!==who||state.seen.includes(op.id))continue;op.declaredColor=who.publicDeclaration;op.text='私は'+who.publicDeclaration+'を選ぶ。';op.flavor=op.text;}return true;}
  function syncFearAllegiance(room,rng=Math.random){if(!room||!soloDeclaration())return;for(const who of room.people){if(!who.cpu||who.baby||who.closedMouth||who.fainted||who.fearState!=='怯え'||[chaosTrait,'恐怖政治','虚言癖','サイコパス','殺人鬼'].includes(who.trait))continue;const leader=fearLeader(room,who),previous=who.fearAlignedLeader,k=leader?fearLeaderChoice(room,leader):state.playerDeclaration?.choice;if(leader){who.fearLeader=leader;if(previous!==leader||who.fearAlignedColor!==k){who.fearAlignedLeader=leader;who.fearAlignedColor=k;if(rng()<.85)setFearChoice(room,who,k);}}else if(previous){delete who.fearAlignedLeader;delete who.fearLeader;delete who.fearAlignedColor;if(k!==undefined&&rng()<persuasionChance(who,skills.charisma||0)){const before=who.choice;if(setFearChoice(room,who,k)&&before!==k)recordPlayerInfluence(who,k);}}}}
  function persuasionChance(who,level){if(!who.cpu||who.baby||who.closedMouth||who.fainted||who.trait==='殺人鬼'||!who.trait||[chaosTrait,'恐怖政治','虚言癖','サイコパス'].includes(who.trait))return 0;if(who.fearState==='怯え')return Math.min(.95,.65+Math.max(0,level)*.10);if(who.age==='老年'||who.fearState)return 0;return Math.min(.85,.12+Math.max(0,level)*.23)*(['冷酷','利己的','冷静','論理的','保守的','狡猾'].includes(who.trait)?.35:1);}
  function persuadeRoom(room,choice,level,rng=Math.random){let supporters=0;for(const who of room.people){if(who.fearState==='怯え'&&fearLeader(room,who))continue;if((who.choice===choice&&(who.fearState!=='怯え'||who.publicDeclaration===declarationLabel(choice)))||rng()>=persuasionChance(who,level))continue;playerInfluenceVote(room,who,choice);who.publicDeclaration=declarationLabel(choice);supporters++;for(const op of room.opinions){if(op.who!==who||state.seen.includes(op.id))continue;op.text=`あなたの意見に納得した。私は${declarationLabel(choice)}を選ぶ。`;op.declaredColor=declarationLabel(choice);op.flavor=`私も${declarationLabel(choice)}にする。`;}}return supporters;}
  function declareChoice(choice,draft=''){if(activePanic(state.room)||!canDeclare()||!(state.modal?.kind==='declare'||(!soloDeclaration()&&state.modal?.kind==='vote'&&state.modal.choice===choice))||![0,1,2,...(state.room.black?[3]:[])].includes(choice))return;const r=state.room;const solo=soloDeclaration();const text=solo?'':Array.from(String(draft).trim()).slice(0,50).join('');const issue=speechIssue(text);if(issue){const error=$('#declarationError')||$('#speechError');if(error)error.textContent=issue;return;}state.playerDeclaration={choice,text};state.declarations++;let msg='';recordVenueEvent(r,'declaration','あなたは'+declarationLabel(choice)+'を表明した。'+(text?'「'+text+'」':''));if(solo){state.left--;const supporters=persuadeRoom(r,choice,skills.charisma);msg=supporters?`${supporters}人があなたの意見に賛同し、${declarationLabel(choice)}を表明した。`:'新たに賛同を表明した参加者はいなかった。';recordVenueEvent(r,'persuasion',msg);}state.extraOpinions=[];state.inlineOpinion={text:'あなたは'+declarationLabel(choice)+'を表明した。'+msg};state.disruptionNotice='';closeModal();doObserve('venue');}
  function appealForHelp(){if(!activePanic(state.room)||!canDeclare()||state.modal?.kind!=='declare')return;const room=state.room;spendAction();room.helpAppeals=Math.min(3,(room.helpAppeals||0)+1);const msg=recordVenueEvent(room,'appeal','あなたは制圧への協力を呼びかけた。協力者が現れやすくなった。');closeModal();doObserve('venue',msg);}
  function dictatorRate(level){return [0,.25,.45,.65,.85][Math.min(4,Math.max(0,level))]||0;}
  function dictatorAction(choice,rng=Math.random){const room=state.room;if(!soloDeclaration()||!canDeclare()||activePanic(room)||!skills.dictator||room.playerDictatorUsed||state.modal?.kind!=='declare'||![0,1,...(room.black?[3]:[])].includes(choice))return;spendAction();room.playerDictatorUsed=true;state.playerDeclaration={choice,text:''};state.declarations++;let affected=0;for(const p of room.people){if(!p.cpu||p.baby||p.closedMouth||p.fainted||p.trait==='殺人鬼'||rng()>=dictatorRate(skills.dictator))continue;affected++;p.fearState=rng()<.5?'寡黙':'怯え';delete p.publicDeclaration;for(const o of room.opinions){if(o.who!==p)continue;if(state.seen.includes(o.id))o.invalidatedDeclaration=true;else{delete o.declaredColor;o.text=cpuOpinion(p,room.hasBabies,room.rule);}}if(p.fearState==='怯え'){const leader=fearLeader(room,p);if(leader){p.fearLeader=leader;if(rng()<.85)setFearChoice(room,p,fearLeaderChoice(room,leader));}else if(!['虚言癖','サイコパス','恐怖政治',chaosTrait].includes(p.trait)){if(rng()<.85){const before=p.choice;if(setFearChoice(room,p,choice)&&before!==choice)recordPlayerInfluence(p,choice);}}}}conversationMood(room,'殺伐');const msg=`恐怖政治を実行した。${affected}人が影響を受けた。`;recordVenueEvent(room,'player-fear',msg);state.inlineOpinion={text:msg};state.extraOpinions=[];state.disruptionNotice='';closeModal();doObserve('venue');}
  function showDeclaration(){if(!canDeclare())return;state.modal={kind:'declare'};renderModal();}
  function usefulOpinion(op,room){if(room.declarationForbidden){restrictOpinion(op);return;}if(!op||op.source!=='cpu'||op.who.baby||['幼年','老年'].includes(op.who.age)||skills.negotiation===0||Math.random()>=skillChance(skills.negotiation,.25,.85))return;const colors=[['赤',room.rule.red],['青',room.rule.blue],['黒',room.rule.black]].filter(([c,t])=>t&&op.text.includes(c));const selected=colors.length===1?colors[0]:null;if(op.declaredColor||cpuSupportColor(op.text))return;if(!selected){op.text='票の内訳は分からない。生存条件と周囲の発言を比べよう。';return;}const [c,t]=selected;const detail=t.includes('全員生き残る')?`${c}の全員生存条件を満たせるかが重要だ。裏切りにも注意したい。`:t.includes('最少')?`${c}は票が集まりすぎると危険だ。少数にとどまる必要がある。`:`${c}の生存条件を満たせる票が集まるか、慎重に考えたい。`;op.text=Array.from(detail).slice(0,50).join('');}
  function skillMaxLevel(k){return k==='interviewer'?4:k==='purity'?1:k==='passion'?3:skillRarity[k]===3?3:k==='hacker'?3:k==='dictator'?4:Infinity;}
  function awakeningBonus(){return 5*Math.min(3,Math.max(0,skills.awakening||0));}
  function skillCandidates(random=Math.random){
    const pool=Object.keys(skillNames).filter(k=>skills[k]<skillMaxLevel(k)&&(k==='dictator'?soloDeclaration()&&round>=5:k==='hacker'?soloDeclaration():true)),out=[];
    while(pool.length&&out.length<3){
      const weights=pool.map(k=>[10,4,1,.25][skillRarity[k]]),total=weights.reduce((a,b)=>a+b,0);
      const high=pool.map((k,i)=>skillRarity[k]>=2?i:-1).filter(i=>i>=0),low=pool.map((k,i)=>skillRarity[k]<2?i:-1).filter(i=>i>=0);
      const highTotal=high.reduce((a,i)=>a+weights[i],0);
      const highChance=high.length?low.length?Math.min(1,highTotal/total+awakeningBonus()/100):1:0;
      const group=random()<highChance?high:low;
      let n=random()*group.reduce((a,i)=>a+weights[i],0),j=0;
      while(j<group.length-1&&n>=weights[group[j]])n-=weights[group[j++]];
      out.push(pool.splice(group[j],1)[0]);
    }return out;
  }
  function rerollCost(r,earned,times){r=Math.max(1,Math.floor(r));times=Math.max(0,Math.floor(times));if(r===1)return Math.ceil(2000000*(times+1)/3);const base=Math.min(20000000,2000000*(r-1)),pct=Math.min(15,r+3);return Math.ceil((base+Math.ceil(Math.max(0,earned)*pct*(times+1)/100))/3);}
  function advanceSurvival(){
    if(!state.result?.alive||completed()||mode===1)return;
    if(survivalType==='online'){state.modal=null;round++;start();return;}
    showSkillChoice();
  }
  function showSkillChoice(){
    if(!state.result?.alive||completed()||mode===1||survivalType==='online')return;
    state.result.skillCandidates ||= skillCandidates();state.result.rerolls ||= 0;const cost=rerollCost(round,state.result.earned||0,state.result.rerolls);state.modal={kind:'skill',selected:null};const modal=$('#modal');modal.className='modal skill-selection';
    const descriptions={interviewer:'意見を聞く際、行動回数を消費しない確率が20/30/40/50%。最大Lv.4。',analysis:'様子を見る際の性格解析成功率がレベルごとに10ポイント上昇する（上限95%・特殊性格の必要Lvあり）。',charisma:'表明した際にCPUを説得する効果が上昇する。レベルが上がるほど説得しやすくなる。性格によって効果が異なる。',negotiation:'直接質問で有意義な意見を得る確率が上昇',eavesdrop:'レベルごとに会話継続率が10ポイント上昇する（上限96%）。',discussion:'次の回戦から行動回数が増える。',rapport:'色表明を聞き出しやすくなり、和ませる効果も上昇する。',intimidation:'威圧で自分の表明色に誘導しやすくなり、相手が閉口しにくくなる。',hacker:'ソロ専用。モニターをハッキングし、性格分析データを取得する。完全な個室では投票状況も一部取得できる。成功率50/70/90%。最大Lv.3。',dictator:'発言するから恐怖政治を実行できる。行動回数1消費、各部屋1回。Lv.4でCPUの恐怖政治と同等の影響確率。',passion:'LvごとにCPUの表明率＋10ポイント、嘘率−15ポイント。最大Lv.3。',purity:'CPUの嘘率−40ポイント。最大Lv.1。',awakening:`レベルごとにレア以上の抽選率が5ポイント上昇。コモン習得時にLvが2上がる確率も5ポイント上昇（初期0%、現在${awakeningBonus()}%）。最大Lv.3。`};
    modal.innerHTML='<h3>スキル習得</h3><div class="skill-grid">'+state.result.skillCandidates.map(k=>`<button class="observe-btn skill-card rarity-${skillRarity[k]}" data-skill="${k}" aria-pressed="false" aria-label="${skillNames[k]} Lv.${skills[k]} から Lv.${skills[k]+1}"><span class="skill-card-icon" aria-hidden="true">${skillIcons[k]||'◆'}</span><span class="skill-rarity">${rarityNames[skillRarity[k]]}</span><span class="skill-card-name">${skillNames[k]}</span><span class="skill-card-level">Lv.${skills[k]} → Lv.${skills[k]+1}${skillRarity[k]===0&&awakeningBonus()>0?`<small>+2の確率 ${awakeningBonus()}%</small>`:''}</span></button>`).join('')+'</div><div id="skillDescription" class="skill-description" aria-live="polite"></div><p>所持賞金：'+yen(money)+'</p><button id="skillReroll" class="ghost" '+(money<cost?'disabled':'')+'>リロール（'+yen(cost)+'）</button><div class="modal-actions"><button id="skillBack" class="ghost">戻る</button><button id="skillConfirm" disabled>確定</button></div>';
    modal.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{if(state.modal?.kind!=='skill')return;const k=b.dataset.skill;state.modal.selected=k;modal.querySelectorAll('[data-skill]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const d=$('#skillDescription');d.textContent=descriptions[k];d.hidden=false;$('#skillConfirm').disabled=false;});
    $('#skillConfirm').onclick=()=>{const k=state.modal?.kind==='skill'&&state.modal.selected;if(!state.result?.skillCandidates?.includes(k)||!state.result?.alive||completed()||skills[k]>=skillMaxLevel(k))return;state.modal=null;const gain=skillRarity[k]===0&&Math.random()<awakeningBonus()/100?2:1;skills[k]=Math.min(skillMaxLevel(k),skills[k]+gain);round++;start();if(gain===2){state.inlineOpinion={text:skillNames[k]+'：覚醒者の効果でLvが2上昇した。'};render();}};
    $('#skillReroll').onclick=()=>{if(state.modal?.kind!=='skill'||!state.result?.alive||completed()||money<cost)return;money-=cost;state.result.rerolls++;state.result.skillCandidates=skillCandidates();showSkillChoice();};
    $('#skillBack').onclick=render;modal.querySelector('[data-skill]')?.focus();
  }
  const yen=n=>n.toLocaleString("ja-JP")+"円";
  const roundMultiplier=n=>1+0.5*(n-1);
  const riskCache=new WeakMap();
  function riskMultiplier(room,choice){
    const rule=room.rule, black=!!(room.black||rule.black), size=room.participantCount||15, abstain=canAbstain(room), key=String(room.abstainRule)+':'+black+':'+size+':'+abstain;
    let cache=riskCache.get(rule);if(!cache){cache=new Map();riskCache.set(rule,cache);}
    if(!cache.has(key)){
      const n=black?4:3, sums=Array(n).fill(0), allowed=[0,1,...(abstain?[2]:[]),...(black?[3]:[])];
      const c=Array(n).fill(0), otherCount=Math.min(100,Math.max(1,size-1));
      function walk(i,left){
        if(i===allowed.length-1){c[allowed[i]]=left;for(const k of allowed){const d=c.slice();d[k]++;if(rule.lastOne){sums[k]+=blackProbability(d,k);}else if(judge({...room,abstainRule:room.abstainRule??null},d,k).alive)sums[k]++;}return;}
        for(let j=0;j<=left;j++){c[allowed[i]]=j;walk(i+1,left-j);}
      }
      walk(0,otherCount);
      const best=Math.max(...sums);cache.set(key,sums.map((v,i)=>i===2||!best?0:1+2*(best-v)/best));
    }
    return cache.get(key)[choice]??0;
  }
  // Exact guarantee for the public room size, independent of its hidden votes.
  const guaranteedCache=new WeakMap();
  function guaranteedSurvival(room,choice){
    if(!room||room.rule.lastOne)return false;
    const n=room.black?4:3, total=room.participantCount??100;
    if(!Number.isSafeInteger(total)||total<2||total>100||choice<0||choice>=n)return false;
    let cache=guaranteedCache.get(room);if(!cache){cache=new Map();guaranteedCache.set(room,cache);}
    if(cache.has(choice))return cache.get(choice);
    const c=Array(n).fill(0), normalized={...room,abstainRule:room.abstainRule??null};
    function all(i,left){
      if(i===n-1){if(i===2&&!canAbstain(room)&&left>0)return true;c[i]=left;c[choice]++;const alive=judge(normalized,c,choice).alive;c[choice]--;return alive;}
      for(let v=0;v<=left;v++){if(i===2&&!canAbstain(room)&&v>0)break;c[i]=v;if(!all(i+1,left-v))return false;}return true;
    }
    const safe=all(0,total-1);cache.set(choice,safe);return safe;
  }
  const rewardMode=()=>mode===3||mode===5||mode===8||mode===0||mode===-1;
  function prizePool(choice,stage=round){return stage*(choice===1?10000000:choice===0||choice===3?5000000:0);}
  function prize(choice=state.result?.choice,result=null){
    if(!result?.alive||!Number.isInteger(result.survivors)||result.survivors<=0)return 0;
    return Math.floor(prizePool(choice)*(1+Math.max(0,result.remainingActions||0)*0.25)/result.survivors);
  }
  function rewardDetails(r){return rewardMode()?`<div class="monitor-caption">賞金総額</div>${[0,1,...(r.black?[3]:[]),2].map(k=>`<p>${labels[k]}：${yen(prizePool(k))}</p>`).join('')}<p>獲得賞金は選択色の賞金総額÷実際の生存者数×（1＋投票直前の残り行動回数×0.25）（1円未満切り捨て）。脱落時は累計賞金を失います。</p>`:'';}
  function canDropOut(){return soloDeclaration()&&mode!==-1&&state.result?.alive&&round>=3&&!completed();}
  function canSurrender(){return soloDeclaration()?canDropOut():mode!==1&&mode!==-1&&state.result?.alive&&streak>=(mode===3?2:3)&&!completed();}
  function registerCurrentScore(){if(mode===-1||debug||!completed()||!state.result.alive||state.result.scoreRegistered||money<=0)return;state.result.scoreRegistered=true;progress.scores.push(money);progress.scores.sort((a,b)=>b-a);progress.scores=progress.scores.slice(0,10);saveProgress();}
  function surrender(){if(!canSurrender())return;state.result.surrendered=true;achievementFinish();if(!debug&&mode===0){progress.best=Math.max(progress.best,money);saveProgress();}if(!debug&&mode===3){const before=unlocked(progress);progress.played3=true;if(survivalType!=='online'){collection.solo3=true;saveCollection();}state.result.unlocks=newUnlocks(before,unlocked(progress));saveProgress();}registerCurrentScore();render();}

  function begin(m,type='offline'){if(![1,3,5,8,0,-1].includes(m)||(m===-1&&type!=='offline')||(m!==1&&!unlocked(progress)[[3,5,0,-1,8].indexOf(m)]))return;debug=null;runAllBlue=true;runBabyLoss=false;survivalType=[0,3,5,8,-1].includes(m)?type:null;mode=m;round=1;streak=0;money=0;blackCohort=null;resetSkills();start();}
  function completed(){return !!state.result.surrendered||mode===1||!state.result.alive||(mode>0&&round>=mode)||(mode===-1&&round>=8);}
  let debugUnlockAll=false;
  function unlocked(p){if(ALLOW_TEST_CPU&&debugUnlockAll)return [true,true,true,true,true];const advanced=!!p.clear5, endlessBlack=!!(p.clear3||p.clear5);return [p.plays>=1,p.plays>=1,p.plays>=1&&endlessBlack,p.plays>=1&&endlessBlack,p.plays>=1&&advanced].map(Boolean);}
  function newUnlocks(before,after){return after.flatMap((v,i)=>v&&!before[i]?[i]:[]);}
  function recordPlayerInfluence(who,choice){if(who?.cpu&&who.choice===choice)who.playerInfluencedChoice=choice;}
  function playerInfluenceVote(room,who,choice){const before=who.choice;changeCpuChoice(room,who,choice);if(before!==choice&&who.choice===choice)recordPlayerInfluence(who,choice);}
  function betrayalAchievements(room,result){if(!soloDeclaration()||!result?.alive||result.attackDeath)return;const betrayed=(result.casualties||[]).some(c=>{const p=room.people[c.index];return p?.cpu&&Number.isInteger(p.playerInfluencedChoice)&&p.choice===p.playerInfluencedChoice&&result.choice!==p.playerInfluencedChoice;});if(!betrayed)return;achievementAdd('liar');if(result.survivors===1)achievementAdd('fixer');}
  function recordResult(){if(state.result.recorded)return;state.result.recorded=true;if(state.result.alive&&state.room?.hasBabies&&!state.result.attackDeath){const r=state.room;const res=state.result;const lost=soloDeclaration()?(res.casualties||[]).some(c=>r.people[c.index]?.baby):!r.rule.lastOne&&r.people.some(p=>p.baby&&!judge(r,res.counts,p.choice).alive);if(lost)runBabyLoss=true;}state.result.babyLoss=runBabyLoss;if(state.result.alive){streak++;if(mode!==1){state.result.earned=prize(state.result.choice,state.result);money+=state.result.earned;}}else{state.result.earned=0;money=0;}if(debug)return;if(state.result.alive)achievementAdd('survived');betrayalAchievements(state.room,state.result);if(state.result.choice!==1)runAllBlue=false;achievementFinish();const before=unlocked(progress);if(mode===1){progress.plays++;if(state.result.alive)progress.wins++;}if(mode===3&&completed()){progress.played3=true;if(survivalType!=='online'){collection.solo3=true;saveCollection();}}if(state.result.alive&&round===mode){if(mode===3)progress.clear3=true;if(mode===5)progress.clear5=true;}if(mode===0&&completed()&&state.result.alive)progress.best=Math.max(progress.best,money);if(mode===0&&state.result.alive&&streak>=5)progress.endlessFive=true;if(mode===-1&&completed()){progress.blackBest=Math.max(progress.blackBest,money);progress.blackScores.push({rounds:streak,money});progress.blackScores.sort((a,b)=>b.rounds-a.rounds||b.money-a.money);progress.blackScores=progress.blackScores.slice(0,10);}state.result.unlocks=newUnlocks(before,unlocked(progress));saveProgress();}
  function shareText(){const r=state.result;return `${debug?"[デバッグ] ":""}「赤と青」 ${mode===1?'1回戦':mode===0?'エンドレス':mode===-1?'ブラックモード':mode+'回戦モード'}｜${r.surrendered?'サレンダー':r.alive?'生存':'脱落'}${mode!==1?'・'+streak+'回戦突破・スコア '+yen(money):''}\n会場：${state.room.venue.name}\n選択：${labels[r.choice]}\n${r.counts.map((n,i)=>i===3&&!state.room.black?'':labels[i]+' '+n+'票').filter(Boolean).join(' / ')}\n#赤と青`;}
  function drawResultCard(canvas){
    const c=canvas.getContext('2d'),r=state.result;const g=c.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#24151e');g.addColorStop(1,'#10243a');c.fillStyle=g;c.fillRect(0,0,1200,630);c.strokeStyle='#81949e';c.lineWidth=2;c.strokeRect(22,22,1156,586);
    const text=(t,x,y,size,color='#edf2f8')=>{c.fillStyle=color;c.font=`bold ${size}px sans-serif`;c.fillText(t,x,y);};
    text('赤と青  /  SURVIVAL EXPERIMENT',60,84,35);text(r.surrendered?'サレンダー':r.alive?'生存':'脱落',60,202,100,r.alive?'#ffedb0':'#ff8189');text(mode===1?'全人類モード':`${streak}回戦突破  /  ${yen(money)}`,60,270,32);text(`あなたの選択：${labels[r.choice]}　生存者：${r.survivors} / ${r.total}人`,60,330,32);
    let x=60;for(const [i,color] of [[0,'#f04b57'],[1,'#4c84ff'],[2,'#8f95a5'],[3,'#333']]){const w=1080*(r.counts[i]||0)/Math.max(1,r.total);c.fillStyle=color;c.fillRect(x,370,w,34);x+=w;}text(`赤 ${r.counts[0]}票　青 ${r.counts[1]}票　棄権 ${r.counts[2]}票`,60,470,32);text('#赤と青',60,565,29,'#b9c8d8');if(debug)text('DEBUG',1000,565,24);
  }
  function shareUrl(){return /^https?:$/.test(location.protocol)?location.href.split('#')[0]:'';}
  function start(){
    const first = !debug && mode===1 && (progress.plays===0 || state.starts===0);
    const globalRoom = mode===1 && !debug;
    state.room = buildRoom(debug?.venue || null,debug,first,mode===1?0:round,mode===-1,globalRoom,null,mode,survivalType,round>1?state.room?.rule:null);
    if(state.room&&[0,3,5,8].includes(mode)&&(state.room.black||state.room.rule.black||state.room.counts.length!==3))throw new Error('Survival must have only red and blue');
    if(!state.room){const blackUnavailable=mode===-1;showTitle();state.modal={kind:'no-match'};$('#overlay').classList.add('show');$('#modal').innerHTML='<h3>入室できる部屋がありません</h3><p>'+ (blackUnavailable?'ブラックモードのオンライン対戦は準備中です。':'この条件で必要な人間の投票データがまだ集まっていません。') +'</p><button id="noMatchClose" class="ghost">閉じる</button>';$('#noMatchClose').onclick=closeModal;return;}
    collect('venues',state.room.venue.key);collect('rules',ruleCatalogKey(state.room.rule));
    closeModal(); music.resumeRound(state.room.venue.key);
    state.result=null;state.disruptionNotice='';state.extraOpinions=[];state.room.skillActionBonus=mode!==1&&survivalType!=='online'?skills.discussion:0;state.room.actionLimit+=state.room.skillActionBonus;state.declarations=0;state.playerDeclaration=null;for(const who of state.room.people){who.psychopathRevealed=false;who.traitRevealed=false;who.flavorHeard=0;}
    state.starts++;
    state.animateRule=true;
    state.left = state.room.actionLimit;
    state.result = null;
    state.monitorView=false;
    state.seen = []; state.nearbyOffset=0;state.usedActions=0; state.observations=0; state.monitorObservations=0;
    bonusOverview();
    setBackground();
    render();
  }

  function overview(room,depth=0){
    const {venue, people, participantCount:n}=room;
    if(!venue.talk) return 'ほかに人の姿はない。他の参加者の様子は分からない。';
    if(venue.key==='online') return '画面の向こうにも参加者がいるらしい。姿は見えない。';
    const visible=people.slice(0,Math.min(people.length,n<=12?Math.max(1,Math.ceil(n*(depth+1)/4)):Math.ceil((n<=80?8:24)*Math.pow(1.6,depth))));
    const groups=Object.entries(countLabels(visible.filter(p=>!p.baby))).sort((a,b)=>b[1]-a[1]);
    const baby=visible.some(p=>p.baby);
    let text;
    if(n<=80){
      const babyOpinionPool = ["だぁ。ばぶばぶ。きゃっきゃ！", "あうー。", "うぇぇぇん！", "ばぶっ！", "まんま……。", "きゃっ、きゃっ！", "あーうー、んま！", "ふぇ……ふぇぇん！", "ぶーぶー。", "だだだぁ！", "すぅ……すぅ……。", "あっ！ あっ！"];
  
  const labels=groups.slice(0,3).map(([k,v])=>k+(v>1?'が数人':'が一人'));
      text=(n<=12?'周囲には':'近くには')+(labels.length?labels.join('、')+'いる。':'人影が見える。');
      if(groups.length>3||n>12)text+='ほかにも人がいるようだ。';
    }else{
      const young=visible.filter(p=>p.age==='若年').length;
      text=(n>=1000?'見渡す限り人がいる。':'かなりの人数が集まっている。')+(young>visible.length/2?'全体的に若い人が多そうだ。':'さまざまな年代の人がいるようだ。');
    }
    if(baby)text+='中には赤子の姿も見える。';
    return text;
  }
  function observationGraph(room,depth){
    const n=room.participantCount,people=room.people;
    const limit=Math.min(people.length,n<=12?Math.max(1,Math.ceil(n*(depth+1)/4)):Math.ceil((n<=80?8:24)*Math.pow(1.6,depth)));
    const visible=people.slice(0,limit);if(!visible.length)return '';
    const genders=['男性','女性','不明'],ages=[...ageGroups,'不明'];
    const tally=ps=>genders.map(g=>ps.filter(p=>(genderGroups.includes(p.gender)?p.gender:'不明')===g).length);
    const pct=(v,total)=>(100*v/total).toFixed(1)+'%';
    const colors=['male','female','unknown'];
    const bar=(counts,total)=>`<div class="gender-track">${counts.map((c,i)=>`<div class="gender-${colors[i]}" style="width:${100*c/total}%" title="${genders[i]} ${c}人"></div>`).join('')}</div>`;
    const totals=tally(visible);
    return `<section class="observed-chart" aria-label="参加者の属性分布"><div class="section-title">参加者データ</div><small>集計対象：${visible.length}人 / ${n.toLocaleString()}人（投票先は不明）</small><div class="gender-legend">${totals.map((c,i)=>`<span class="gender-text-${colors[i]}">${genders[i]} ${pct(c,visible.length)}</span>`).join('')}</div>${bar(totals,visible.length)}${ages.map(age=>{const ps=visible.filter(p=>(ageGroups.includes(p.age)?p.age:'不明')===age);if(!ps.length)return '';const c=tally(ps);return `<div class="observed-row"><div class="observed-label"><span>${age}</span><span>${pct(ps.length,visible.length)}${depth>=4?'・'+ps.length+'人':''}</span></div>${bar(c,visible.length)}<div class="gender-detail">${c.map((v,i)=>v?`<span class="gender-text-${colors[i]}">${genders[i]} ${pct(v,ps.length)}</span>`:'').join('')}</div></div>`;}).join('')}</section>`;
  }
  function declarationOverview(room){
    if(mode!==1)return '';
    if(room.secret||!room.venue.talk)return '';
    const people=room.people||[];if(!people.length)return '';
    const items=[{label:'赤表明',value:'赤',color:'#f04b57'},{label:'青表明',value:'青',color:'#4c84ff'}];
    if(room.black)items.push({label:'黒表明',value:'黒',color:'#000000',legendColor:'#e1e5eb'});items.push({label:'辞退表明',value:'辞退',color:'#c5a66d'});
    const counts=items.map(item=>people.filter(p=>!p.closedMouth&&p.publicDeclaration===item.value).length+(state.playerDeclaration&&declarationLabel(state.playerDeclaration.choice)===item.value?1:0));
    const declaredTotal=counts.reduce((a,b)=>a+b,0);
    const undecided=Math.max(0,people.length-declaredTotal);
    const total=room.participantCount,closed=people.filter(p=>p.closedMouth).length;const rows=[...items.map((item,i)=>({...item,n:counts[i]})),{label:'閉口',color:'#a18ab8',n:closed},{label:'表明なし',color:'#8f95a5',n:Math.max(0,total-declaredTotal-closed)}];
    return `<section class="observed-chart" aria-label="全体の表明率"><div class="section-title">全体の表明率</div><div class="declaration-track" role="img" aria-label="${rows.map(x=>x.label+' '+x.n+'人').join('、')}">${rows.map(x=>`<div style="width:${100*x.n/Math.max(1,total)}%;background:${x.color}${x.value==='黒'?';box-shadow:inset 0 0 0 1px #66717e':''}"></div>`).join('')}</div><div class="gender-legend">${rows.map(x=>`<span style="color:${x.legendColor||x.color}">${x.label} ${x.n}人（${(100*x.n/Math.max(1,total)).toFixed(1)}%）</span>`).join('')}</div><small>公開された表明のみ（実際の投票先ではありません）</small></section>`;
  }

  function bonusOverview(){
    state.statusTitle='会場の様子';
    state.statusBadge='';
    state.statusSpeaker=null;
    state.statusSpeech=''; state.statusOpinions=[]; state.inlineOpinion=null;
    state.monitorView=false;
    state.statusText=state.room.venue.intro+'\n\n'+overview(state.room);
  }
  const details={
    backrooms:['同じ模様の壁が延々と続いている。','蛍光灯の音が突然止まり、また鳴り始めた。','湿ったカーペットに足跡が残っている。','曲がり角の向こうに人影が見えた気がした。'],
    hospital:['廊下の蛍光灯が不規則に点滅している。','壁には剥がれかけた案内板が残っている。','遠くで何かが床を擦る音がした。','窓の外は暗く、外の様子は分からない。'],
    void:['遠くの人影は霧に溶け込むように見える。','足音はするのに、床の材質が分からない。','空間の端を探しても境界は見つからない。'],
    online:['画面の隅に接続中の表示がある。','部屋は静かだ。画面に新しい発言が流れてきた。','外ではいつも通りの生活音が聞こえる。'],
    room:['壁に継ぎ目があるが、出口は見当たらない。','天井から低い機械音が聞こえる。','机の周囲を見たが、連絡手段はない。']
  };
  function countLabels(arr){
    const o={}; arr.forEach(p=>o[p.label]=(o[p.label]||0)+1); return o;
  }
  function sample(arr, n){
    const a=[...arr];
    for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a.slice(0, Math.min(n,a.length));
  }

  const portraitAssets = {"killer":"@@RB_IMAGE:src/media/011.jpg@@","young-m": "@@RB_IMAGE:src/media/012.jpg@@", "young-f": "@@RB_IMAGE:src/media/013.jpg@@", "middle-m": "@@RB_IMAGE:src/media/014.jpg@@", "middle-f": "@@RB_IMAGE:src/media/015.jpg@@", "old-m": "@@RB_IMAGE:src/media/016.jpg@@", "old-f": "@@RB_IMAGE:src/media/017.jpg@@", "baby": "@@RB_IMAGE:src/media/018.jpg@@", "unknown": "@@RB_IMAGE:src/media/019.jpg@@", "unknown2": "@@RB_IMAGE:src/media/020.jpg@@", "child-m":"@@RB_IMAGE:src/media/021.jpg@@", "child-f":"@@RB_IMAGE:src/media/022.jpg@@", "senior-m":"@@RB_IMAGE:src/media/023.jpg@@", "senior-f":"@@RB_IMAGE:src/media/024.jpg@@"};
  function portraitKey(label){if(label.includes('赤子'))return 'baby';const gender=label.includes('女性')?'f':label.includes('男性')?'m':null;if(!gender)return 'unknown';const age=label.includes('若年')?'young':label.includes('中年')?'middle':label.includes('高齢')?'old':label.includes('幼年')?'child':label.includes('老年')?'senior':null;return age?age+'-'+gender:'unknown';}
  const portraitVariants={"young-m": ["@@RB_IMAGE:src/media/025.jpg@@", "@@RB_IMAGE:src/media/026.jpg@@", "@@RB_IMAGE:src/media/027.jpg@@", "@@RB_IMAGE:src/media/028.jpg@@"], "young-f": ["@@RB_IMAGE:src/media/029.jpg@@", "@@RB_IMAGE:src/media/030.jpg@@", "@@RB_IMAGE:src/media/031.jpg@@", "@@RB_IMAGE:src/media/032.jpg@@"], "middle-m": ["@@RB_IMAGE:src/media/033.jpg@@", "@@RB_IMAGE:src/media/034.jpg@@"], "middle-f": ["@@RB_IMAGE:src/media/035.jpg@@", "@@RB_IMAGE:src/media/036.jpg@@"], "old-m": ["@@RB_IMAGE:src/media/037.jpg@@"], "senior-m": ["@@RB_IMAGE:src/media/038.jpg@@"], "old-f": ["@@RB_IMAGE:src/media/039.jpg@@"], "senior-f": ["@@RB_IMAGE:src/media/040.jpg@@"]};
  const soloPortraitAssets = {"yankee": "@@RB_IMAGE:assets/solo-portraits/yankee.jpg@@", "newRichBoss": "@@RB_IMAGE:assets/solo-portraits/newRichBoss.jpg@@", "gyaru": "@@RB_IMAGE:assets/solo-portraits/gyaru.jpg@@", "youtuber": "@@RB_IMAGE:assets/solo-portraits/youtuber.jpg@@", "literatureGirl": "@@RB_IMAGE:assets/solo-portraits/literatureGirl.jpg@@", "author": "@@RB_IMAGE:assets/solo-portraits/author.jpg@@", "doctor": "@@RB_IMAGE:assets/solo-portraits/doctor.jpg@@", "otaku": "@@RB_IMAGE:assets/solo-portraits/otaku.jpg@@", "gamer": "@@RB_IMAGE:assets/solo-portraits/gamer.jpg@@", "macho": "@@RB_IMAGE:assets/solo-portraits/macho.jpg@@", "detective": "@@RB_IMAGE:assets/solo-portraits/detective.jpg@@", "nun": "@@RB_IMAGE:assets/solo-portraits/nun.jpg@@", "fortuneTeller": "@@RB_IMAGE:assets/solo-portraits/fortuneTeller.jpg@@", "host": "@@RB_IMAGE:assets/solo-portraits/host.jpg@@", "hostess": "@@RB_IMAGE:assets/solo-portraits/hostess.jpg@@"};
  function portraitFor(who,label){if(who?.trait==='殺人鬼'&&who.killerRevealed)return "@@RB_IMAGE:src/media/011.jpg@@";if(who?.trait!=='殺人鬼'&&soloPortraitAssets[who?.archetypeKey])return soloPortraitAssets[who.archetypeKey];const selected=who?.portraitId&&profilePortrait(who.portraitId);if(selected)return selected;const key=portraitKey(who?.portraitLabel||label);const choices=[portraitAssets[key],...(portraitVariants[key]||[])].filter(Boolean);if(Number.isInteger(who?.portraitVariantIndex)&&choices[who.portraitVariantIndex])return choices[who.portraitVariantIndex];return choices[Math.floor((who?.portraitSeed||0)*choices.length)%choices.length]||portraitAssets[key]||portraitAssets['unknown'];}
  function threatClass(who,room){if(!who||!room||room.secret)return '';if(who.trait==='殺人鬼'&&who.killerRevealed)return 'killer-highlight';return [chaosTrait,'恐怖政治','サイコパス','狡猾','虚言癖'].includes(skillTrait(who,room))?'danger-highlight':'';}
  function displayName(who,label){const shown=who?.archetypeTitle?`${who.archetypeTitle}（${label}）`:label;return (who?.participantId?`#${who.participantId} `:'')+shown+(mode!==1&&survivalType!=='online'?'':who?.cpu||who?.trait||who?.baby?' (CPU)':'');}
  // Fictional visible behavior, stable for each action step; never read hidden votes.
  const attitudeCatalog={angry:['眉をひそめている','苛立った様子で腕を組む','声を荒らげる','落ち着きなく足を踏み鳴らす'],afraid:['不安そうに辺りを見回す','手を握りしめる','肩を震わせている','怯えた様子で立ち尽くす'],focused:['説明書をじっと読んでいる','周囲の声に耳を傾ける','真剣な顔で考え込む','静かにボタンを見つめる'],guarded:['周囲を警戒している','口を閉ざしている','焦りを隠すように腕を組む','険しい顔で黙り込む'],cold:['無表情で立っている','淡々と周囲を見回す','不穏な静けさを漂わせる','表情を変えずに待つ'],soft:['周囲を気遣う様子','不安そうな人に目を向ける','手を合わせて祈る','覚悟を決めたように深呼吸する'],plain:['戸惑っている様子だ','落ち着きなく視線を動かす','疲れた顔をしている','諦めたように肩を落とす'],baby:['きょろきょろしている','小さな声を上げる','泣き始める','泣き疲れた様子']};
  function activePanic(room){return !!room?.blackMode&&!room.secret&&room.venue.talk&&room.people.some(p=>p.trait==='殺人鬼'&&p.killerRevealed&&!p.restrained&&!p.fainted);}
  function panicSpeech(who){if(who.trait==='殺人鬼'&&who.killerRevealed)return pick(killerPanicLines);return pick(['誰か助けて！','こんなの聞いてない！','落ち着いて！ みんなで協力しよう！','お願い、近づかないで！','どうすればいいんだ……！','早く終わらせてくれ！']);}
  function visibleAttitude(who,used,index){
    if(who.fainted)return '失神している';
    if(activePanic(state.room))return who.restrained?'制圧されている':who.trait==='殺人鬼'&&who.killerRevealed?'狂乱している':who.closedMouth?'恐怖で声を出せずにいる':['悲鳴を上げている','顔を青ざめさせている','動揺している','周囲を警戒している'][index%4];

    const paths=attitudeCatalog;const stage=Math.min(3,Math.floor(Math.max(0,used)/2));
    if(who.baby)return paths.baby[stage];
    if(who.closedMouth)return '口を閉ざしている';
    if(!who.trait)return '';
    const styles=['plain','afraid','focused','guarded','soft'];
    if(who.fearState)return paths[who.fearState==='怯え'?'afraid':'guarded'][stage];if(roleSpeechAllowed(who)&&(index+stage)%3!==0){const pool=roleEntry(who).flavor;return pool[(index+stage)%pool.length].replace(/。$/,'');}const preferred=cpuExpressions[who.trait]||'plain';
    const style=(index+stage*3)%5===0?styles[(index+stage)%styles.length]:preferred;
    return paths[style][stage];
  }
  function nearbyIndices(room){const offset=mode===1?(state.nearbyOffset||0):0;return Array.from({length:Math.min(15,Math.max(0,room.people.length-offset))},(_,i)=>offset+i);}
  function moveNearby(){const r=state.room;if(mode!==1||r.secret||!r.venue.talk||r.people.length<=15)return;state.nearbyOffset=(state.nearbyOffset||0)+15;if(state.nearbyOffset>=r.people.length)state.nearbyOffset=0;doObserve('venue');finishNovel();}
  // Present visible actions and dialogue in a single chronological feed.
  const OBSERVATION_MAX=20;
  function observationPortrait(who){return who?{...who}:who;}
  function snapshotObservationSpeech(op){if(!op?.who)return;const map=state.observationVisuals;const prior=map?.get(op.who);const who=observationPortrait(op.who);if(map){who.publicDeclaration=op.declaredColor&&!op.invalidatedDeclaration?op.declaredColor:prior?.publicDeclaration;map.set(op.who,who);}op.observationPortrait=who;}
  function observationPlan(room,rng=Math.random){
    const speech=[], gestures=[];
    room.people.forEach((who,index)=>{const roll=rng();if(roll<.30&&!who.closedMouth&&!who.fainted)speech.push(who);else if(roll>=.30&&roll<.55)gestures.push(index);});
    return {speech,gestures:gestures.slice(0,speech.length?10:OBSERVATION_MAX)};
  }
  function observationIndices(room,opinions){
    const used=mode===1?(state.usedActions||0):room.actionLimit-state.left;
    const speakers=new Set((opinions||[]).map(op=>room.opinions.find(x=>x.id===op.id)?.who));
    return (state.observationPlan?.gestures||[]).filter(i=>!speakers.has(room.people[i])&&visibleAttitude(room.people[i],used,i));
  }
  function prepareObservation(room,opinions,rng=Math.random){
    room.hasObserved=true;
    state.observationIndices=observationIndices(room,opinions);
    const level=mode===1||survivalType==='online'?0:skills.analysis;
    const speakers=new Set((opinions||[]).map(entry=>room.opinions.find(op=>op.id===entry.id)?.who).filter(Boolean));
    const indices=new Set([...state.observationIndices,...room.people.map((who,index)=>speakers.has(who)&&easyObservationTrait(who.trait)?index:-1).filter(index=>index>=0)]);
    for(const index of indices){
      const who=room.people[index];
      if(!who?.cpu||!who.trait||room.secret||who.fainted||skillTrait(who,room)||who.trait==='殺人鬼')continue;
      const required={'虚言癖':1,'狡猾':2,'サイコパス':3}[who.trait]||0;
      if(level<required)continue;
      const probability=state.observationIndices.includes(index)?observationTraitChance(who.trait,level):Math.min(.95,traitEvidenceChance(who.trait,level,'discussion')+.10);
      if(rng()<probability){who.traitRevealed=true;collect('traits',who.trait);for(const entry of opinions||[]){const op=room.opinions.find(o=>o.id===entry.id);if(op?.who===who&&op.observationPortrait)op.observationPortrait.traitRevealed=true;}}
    }
  }
  function easyObservationTrait(trait){return ['活発','攻撃的','怒りっぽい','怯え','寡黙','疑心暗鬼','警戒'].includes(trait);}
  function observationTraitChance(trait,level){return Math.min(.95,(trait==='サイコパス'?.05:traitBase(trait))+(easyObservationTrait(trait)?.10:0)+.10*Math.max(0,level-({'虚言癖':1,'狡猾':2,'サイコパス':3}[trait]||0)));}
  function observationFeed(room,opinions){
    const used=mode===1?(state.usedActions||0):room.actionLimit-state.left;
    const entries=opinions||[];
    const chosen=state.observationIndices||[];
    const cards=chosen.map(index=>{const who=room.people[index];return `<div class="opinion-card observation-action">${portraitLine(who.label,'（'+visibleAttitude(who,used,index)+'）',{...who,...state.observationInitial?.get(who)})}</div>`;});
    const result=[];
    entries.forEach((entry,i)=>{
      if(i===0&&cards.length)result.push(cards.shift());
      const op=room.opinions.find(x=>x.id===entry.id);
      if(room.declarationForbidden)restrictOpinion(op);const raw=String(op?.text??entry.text??'');
      const action=/^[（(].*[）)]$/s.test(raw);
      result.push(action?`<div class="opinion-card observation-action">${portraitLine(entry.label,raw,op?.observationPortrait||state.observationInitial?.get(op?.who)||op?.who)}</div>`:opinionCard(op,entry.label,entry.text,op?.observationPortrait||state.observationInitial?.get(op?.who)||op?.who));
      if(i%2===0&&cards.length)result.push(cards.shift());
    });
    result.push(...cards);
    if(state.statusSpeech)result.push(`<p>${esc(state.statusSpeech)}</p>`);
    return result.join('');
  }
  function attitudeMarkup(who,room,index){const text=visibleAttitude(who,mode===1?(state.usedActions||0):room.actionLimit-state.left,index);return text?`<span class="attitude">${esc(text)}</span>`:'';}
  function spendAction(){if(mode===1){state.usedActions=(state.usedActions||0)+1;return;}if(state.left>0&&state.room?.blackMode&&!state.room.secret&&state.room.venue.talk)state.room.killerPending=(state.room.killerPending||0)+1;state.left=Math.max(0,state.left-1);}
  function personOpinionKnown(room,who){
    return !!who?.fainted||!!who?.closedMouth&&!(who.trait==='殺人鬼'&&who.killerRevealed&&!who.restrained);
  }
  function observationSummaryMarkup(){
    if(!['conversation','person'].includes(state.modal?.view))return '';
    const lines=[];
    const push=text=>{
      String(text||'').split(/\n+/).map(s=>s.trim()).filter(Boolean).forEach(line=>{if(!lines.includes(line))lines.push(line);});
    };
    push(state.modal?.notice);
    if(state.disruptionNotice!==state.modal?.notice)push(state.disruptionNotice);
    if(!lines.length)return '';
    return `<section class="observation-summary" role="status">${lines.map((line,index)=>`<p class="${index===0?'primary':'secondary'}">${esc(line)}</p>`).join('')}</section>`;
  }
  function venueFeedback(){
    const items=[state.inlineOpinion,...(state.extraOpinions||[])].filter(Boolean);
    const notice=state.disruptionNotice;
    if(!items.length&&!notice)return '';
    return `<section class="venue-feedback"><div class="section-title">直近の行動結果</div>${items.map(o=>o.id?opinionCard(state.room.opinions.find(x=>x.id===o.id),o.label,o.text):`<p class="empty-opinion">${esc(o.text)}</p>`).join('')}${notice&&!items.some(o=>o.text===notice)&&state.modal?.notice!==notice?`<p role="status" class="disruption-notice">${esc(notice)}</p>`:''}</section>`;
  }
  function venueFaces(room){
    if(room.secret||!room.venue.talk)return '';
    const visible=nearbyIndices(room).map(i=>room.people[i]);
    if(!visible.length)return '';
    return `<section class="venue-faces"><div class="section-title">周囲の参加者（${visible.length}人）</div><div class="venue-face-grid">${visible.map((who,index)=>`<figure><button class="person-target ${threatClass(who,room)} ${declarationClass(who)}" ${personOpinionKnown(room,who)?'disabled aria-label="閉口"':`data-person="${nearbyIndices(room)[index]}" aria-label="${esc(who.label)}に意見を聞く"`}><img class="${who.trait&&!(who.trait==='殺人鬼'&&!who.killerRevealed)?'cpu-expression expr-'+cpuExpressions[who.trait]:''}" src="${portraitFor(who,who.label)}" alt="${esc(who.label)}のイメージ画像"><span class="person-caption">${esc(displayName(who,who.label))}${declarationStatus(who)}${threatMarkup(who,room)}${traitMarkup(who,room)}</span></button></figure>`).join('')}</div></section>`;
  }
  function portraitLine(label,body,who){return `<div class="portrait-line ${threatClass(who,state.room)} ${declarationClass(who)}">${label?`<img class="portrait ${who?.trait&&!(who.trait==='殺人鬼'&&!who.killerRevealed)?'cpu-expression expr-'+cpuExpressions[who.trait]:''}" src="${portraitFor(who,label)}" alt="イメージ画像">`:''}<div>${label?`<div class="speaker">${esc(displayName(who,label))}${declarationStatus(who)}${threatMarkup(who,state.room)}${traitMarkup(who,state.room)}</div>`:''}<p>${esc(body)}</p></div></div>`;}
  // Reactions are local to the current room. Server aggregation is not yet connected.
  function reactionStats(op){
    const agree=(Number(op.agreeCount)||0)+(op.reaction==='agree'?1:0),against=(Number(op.againstCount)||0)+(op.reaction==='against'?1:0),total=agree+against;
    return {agree,against,total,agreePct:total?agree/total*100:0,againstPct:total?against/total*100:0};
  }
  function changeReaction(op,choice){
    if(!reactionsEnabled()||!op||!['agree','against'].includes(choice))return false;
    op.reaction=op.reaction===choice?null:choice;return true;
  }
  function reactionMarkup(op){
    const s=reactionStats(op),idx=state.room.opinions.indexOf(op);
    if(idx<0)return '';
    const pct=n=>s.total?n.toFixed(0)+'%':'—';
    return `<button type="button" data-reaction="agree" aria-pressed="${op.reaction==='agree'}">賛同 ${s.agree}票（${pct(s.agreePct)}）</button><button type="button" data-reaction="against" aria-pressed="${op.reaction==='against'}">反対 ${s.against}票（${pct(s.againstPct)}）</button><span class="reaction-total">計 ${s.total}票</span><div class="reaction-track" aria-hidden="true"><span style="width:${s.agreePct}%"></span><span style="width:${s.againstPct}%"></span></div>`;
  }
  // Preliminary local moderation. The production API must enforce its own policy.
  function speechIssue(text){
    if(typeof text!=='string')return '入力が正しくありません。';
    const s=text.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'');
    const compact=s.replace(/[\s・.。,_＿*＊/\\\-]+/g,'');
    if(/[a-z0-9._%+-]+\s*@\s*[a-z0-9.-]+\.[a-z]{2,}/i.test(s)||/(?:https?:\/\/|www\.|(?:line\.me|discord\.gg|t\.me)\/)/i.test(s)||/(?:^|\s)@[a-z0-9_]{2,}/i.test(s))return '連絡先・URL・SNS IDは投稿できません。';
    if(/(?:\+81|0)(?:[\s()\-]*\d){9,10}(?!\d)/.test(s)||/\b\d{3}-\d{4}\b/.test(s)||/(?:\d[\s-]*){12,19}/.test(s)||/(?:都|道|府|県).{1,16}(?:市|区|町|村).{0,20}(?:\d|丁目|番地)/.test(s)||/(?:住所|本名|電話番号|メールアドレス|line\s*id)\s*[:：]/i.test(s))return '個人情報と思われる内容は投稿できません。';
    if(/死ね|しね|殺すぞ|ころすぞ|首吊れ|自殺しろ|きちがい|キチガイ|かたわ|めくら|ちんこ|まんこ|fuck|bitch|nigger/i.test(compact))return '暴言・差別表現などが含まれています。';
    return '';
  }
  function reportableOpinion(op){return !!op&&op.source==='human'&&typeof op.id==='string'&&op.id.length>0&&op.id.length<=128;}
  function saveOpinionReport(op,reason,store){
    if(!reportableOpinion(op)||!['abuse','privacy','spam','other'].includes(reason))return 'invalid';
    try{const key='rb-opinion-reports-v1';let list=JSON.parse(store.getItem(key)||'[]');if(!Array.isArray(list))list=[];if(list.some(x=>x&&x.id===op.id))return 'duplicate';if(list.length>=200)return 'full';list.push({id:op.id,reason,createdAt:new Date().toISOString()});store.setItem(key,JSON.stringify(list));return 'saved';}catch{return 'error';}
  }
  function reportButton(op){const idx=state.room.opinions.indexOf(op);return reportableOpinion(op)&&idx>=0?`<button type="button" class="report-op" data-report-index="${idx}" aria-label="発言を通報" ${op.reported?'disabled':''}>${op.reported?'通報済み':'通報'}</button>`:'';}
  const reportBound=new WeakSet();
  function bindReports(container){if(reportBound.has(container))return;reportBound.add(container);container.addEventListener('click',e=>{const b=e.target.closest('button[data-report-index]');if(!b||!container.contains(b))return;showOpinionReport(state.room.opinions[Number(b.dataset.reportIndex)]);});}
  function showOpinionReport(op){
    if(!reportableOpinion(op)||op.reported||$('#reportLayer'))return;
    const parents=[$('#frame'),$('#modal'),$('#resultMonitorLayer')].filter(Boolean),old=parents.map(p=>p.inert),opener=document.activeElement;parents.forEach(p=>p.inert=true);
    const layer=document.createElement('div');layer.id='reportLayer';layer.className='humanity-layer';layer.style.zIndex='10000';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','発言の通報');
    layer.innerHTML='<section class="humanity-card"><h3>発言を通報</h3><p>理由を選択してください。</p><select id="reportReason" aria-label="通報理由"><option value="abuse">暴言・差別・不適切な表現</option><option value="privacy">個人情報</option><option value="spam">スパム・宣伝</option><option value="other">その他</option></select><p class="muted">現在は端末内に記録されます。運営への送信は未接続です。</p><p id="reportStatus" role="status"></p><div class="modal-actions"><button id="reportCancel" class="ghost">閉じる</button><button id="reportSubmit" class="observe-btn">通報を記録</button></div></section>';
    document.body.append(layer);const close=()=>{layer.remove();parents.forEach((p,i)=>p.inert=old[i]);opener?.focus();};$('#reportCancel',layer).onclick=close;$('#reportSubmit',layer).onclick=()=>{let status;try{status=saveOpinionReport(op,$('#reportReason',layer).value,localStorage);}catch{status='error';}$('#reportStatus',layer).textContent=({saved:'端末内に通報を記録しました。',duplicate:'すでに記録済みです。',full:'保存上限に達しました。',error:'保存できませんでした。',invalid:'通報できません。'})[status];if(status==='saved'||status==='duplicate'){op.reported=true;$('#reportSubmit',layer).disabled=true;document.querySelectorAll('button[data-report-index="'+state.room.opinions.indexOf(op)+'"]').forEach(b=>{b.disabled=true;b.textContent='通報済み';});}};layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close();}else if(e.key==='Tab'){const nodes=[...layer.querySelectorAll('button:not(:disabled),select')];const i=nodes.indexOf(document.activeElement);e.preventDefault();nodes[(i+(e.shiftKey?-1:1)+nodes.length)%nodes.length].focus();}});$('#reportReason',layer).focus();
  }
  function soloAgreeChoice(op){if(!soloDeclaration()||!state.room||state.room.declarationForbidden||!op?.who?.cpu||op.invalidatedDeclaration||op.who.closedMouth||op.who.fainted)return undefined;return [0,1,2,...(state.room.black?[3]:[])].find(k=>declarationLabel(k)===op.declaredColor&&op.who.publicDeclaration===op.declaredColor);}
  function canSoloReact(){return !!state.room&&!state.result&&!state.room.secret&&state.room.venue.talk&&!state.room.declarationForbidden&&!activePanic(state.room);}
  function soloReact(op,reaction,rng=Math.random){const k=soloAgreeChoice(op),r=state.room;if(k===undefined||op.playerReaction||op.playerAgreed||!canSoloReact()||!['agree','against'].includes(reaction))return false;op.playerReaction=reaction;let count=0;const alternatives=[0,1,2,...(r.black?[3]:[])].filter(c=>c!==k&&(c!==2||canAbstain(r)));const rate=Math.min(.18,.04+.025*skills.charisma);for(const p of r.people){if(p===op.who||!socialEligible(r,p)||!Number.isInteger(p.choice)||rng()>=rate)continue;if(reaction==='agree'&&p.choice!==k){if(setFearChoice(r,p,k)){recordPlayerInfluence(p,k);count++;}}else if(reaction==='against'&&p.choice===k&&alternatives.length){if(setFearChoice(r,p,alternatives[Math.floor(rng()*alternatives.length)]))count++;}}const msg=reaction==='agree'?`あなたは${declarationLabel(k)}の意見に賛同した。${count}人が新たに賛同した。`:`あなたは${declarationLabel(k)}の意見に反対した。${count}人が別の選択に変更した。`;recordVenueEvent(r,reaction,msg);let notice=msg;if(reaction==='against'&&rng()<.4){const loss=state.left>0?1:0;if(loss)spendAction();conversationMood(r,'険悪');const event='相手が逆上し、議論が停滞した。'+(loss?'（行動回数 −1）':'（残り行動回数なし）');recordVenueEvent(r,'disruption',event);notice+='\n'+event;}state.modal.notice=notice;render();finishNovel();return true;}
