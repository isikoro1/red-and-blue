  function monitor(){if(state.result)return;doMonitor();}
  function doMonitor(){if(state.result||state.modal?.kind==='monitor')return;state.monitorObservations=(state.monitorObservations||0)+1;state.modal={kind:'monitor'};render();}
  function ruleReward(choice){if(mode===1)return '';return `<span class="rule-reward">（賞金総額：${yen(prizePool(choice))}）</span>`;}
  function ruleContent(r,details=true){return `            <div class="section-title">ルール</div><div class="rule-copy"><span class="gm-intro"><img src="@@RB_IMAGE:src/media/056.jpg@@" alt="ゲームマスター"> <span>これはデスゲームです。<br>${r.black?'赤・青・黒のいずれかのボタンを押してください。':'赤と青どちらかのボタンを押してください。'}</span></span></div>
            <div class="rule-line red">赤ボタン：${esc(r.rule.red)}${ruleReward(0)}</div>
            <div class="rule-line blue">青ボタン：${esc(r.rule.blue)}${ruleReward(1)}</div>
            ${r.black?`<div class="rule-line" style="color:#ddd">黒ボタン：${esc(r.rule.black)}${ruleReward(3)}</div>`:''}
            
            ${r.declarationForbidden?'<div class="rule-line rule-extra" style="color:#efcc86">表明禁止：色に関する発言・表明は禁止。通常の会話・観察・投票は可能。</div>':''}${r.execution?`<div class="rule-line rule-extra">死亡時の処刑方法：${esc(r.execution.name)}</div>`:''}${r.rule.lastOne?`<div class="rule-line rule-extra">最多票が同数なら投票者全員が脱落し、棄権者だけ生存。全員棄権なら全員生存。全員が同じボタンを押した場合は抽選で半数（切り上げ）が生存。</div>`:''}${!canAbstain(r)?'<div class="rule-line rule-extra">棄権不可。必ずボタンを選択してください。</div>':r.abstainRule?`<div class="rule-line">棄権時：${r.abstainRule==='dead'?'死ぬ':'生き残る'}</div>`:''}

            ${details?`<div class="other">
              <div class="section-title">その他</div>
              ${['votes','both'].includes(r.monitor)?'モニターで他人の投票状況を確認できます。':'他人の投票結果は分かりません。'}<br>${r.venue.talk&&!r.secret?'モニターで取得済みの発言ログを閲覧できます。<br>':''}
              ${r.hasBabies?'赤子':'赤子'}${mode!==1&&survivalType!=='online'?'':'（CPU）'}${r.hasBabies?'が参加しています。':'は参加していません。'}<br>
              相談は${r.venue.talk ? '可能です。' : 'できません。'}
            </div>`:''}`; }
  function ownedSkillIcon(k){return `<span class="owned-skill-icon rarity-${skillRarity[k]}" title="${skillNames[k]} Lv.${skills[k]}" role="img" aria-label="${skillNames[k]} Lv.${skills[k]}">${skillIcons[k]}<span class="owned-skill-level" aria-hidden="true">${skills[k]}</span></span>`;}
  function ownedSkillHud(){if(mode===1||survivalType==='online')return '';const owned=Object.keys(skillNames).filter(k=>skills[k]>0);return owned.length?`<aside class="owned-skill-hud" aria-label="習得済みスキル">${owned.map(ownedSkillIcon).join('')}</aside>`:'';}
  function monitorSkills(){
    if(mode===1||survivalType==='online')return '';
    const descriptions={
      interviewer:()=>`意見を聞く際、行動回数を消費しない確率：${Math.round(interviewerChance(skills.interviewer)*100)}%。最大Lv.4。`,
      analysis:()=>`様子を見る際の性格解析成功率が上昇する（上限95%）。`,
      charisma:()=>`相談可能な部屋で選択を表明しCPUを説得できる。性格によって効果が異なり、表明は行動回数を消費する。`,
      negotiation:()=>`直接質問で有意義な意見を聞き出しやすくなる。`,
      eavesdrop:()=>`レベルごとに会話継続率が10ポイント上昇する（上限96%）。`,
      discussion:()=>`各回戦の行動回数が増える。`,
      rapport:()=>`色表明を聞き出しやすくなり、和ませる効果も上昇する。`,
      intimidation:()=>`威圧で自分の表明色に誘導しやすくなり、相手が閉口しにくくなる。`,
      passion:()=>`表明率＋${10*skills.passion}ポイント、嘘率−${15*skills.passion}ポイント。最大Lv.3。`,
      purity:()=>`嘘率−40ポイント。最大Lv.1。`,
      awakening:()=>`レア以上の抽選率＋${awakeningBonus()}ポイント。コモンのLv.2上昇確率：${awakeningBonus()}%。最大Lv.3。`,
      dictator:()=>`恐怖政治の影響確率：${Math.round(dictatorRate(skills.dictator)*100)}%。各部屋1回。`,
      hacker:()=>`モニターのハッキング成功率：${Math.round(hackChance(skills.hacker)*100)}%。1部屋につき1回。`
    };
    const owned=Object.keys(skillNames).filter(k=>skills[k]>0);
    return owned.length?`<section class="monitor-skills" aria-label="習得済みスキル"><div class="monitor-caption">習得済みスキル</div>${owned.map(k=>`<div class="monitor-skill">${ownedSkillIcon(k)}<div><strong>${skillNames[k]} Lv.${skills[k]} ／ ${rarityNames[skillRarity[k]]}</strong><p>${descriptions[k](skills[k])}</p></div></div>`).join('')}</section>`:'';
  }
  function hackChance(level){return level>0?Math.min(.9,(50+20*(level-1))/100):0;}
  function hackVoteRate(left){return Math.max(.1,Math.min(.9,(110-20*left)/100));}
  function attemptHack(r,rng=Math.random){
    if(!soloDeclaration()||!skills.hacker||state.result||state.left<=0||r.hack)return false;
    const left=state.left;spendAction();
    const success=rng()<hackChance(skills.hacker);
    r.hack={success,left,rate:r.secret?hackVoteRate(left):0,votes:[]};
    if(success){
      achievementAdd('hacked');
      r.hack.votes=r.people.map(p=>r.secret&&rng()<r.hack.rate&&Number.isInteger(p.choice)?p.choice:null);
      for(const p of r.people)if(p.trait)collect('traits',p.trait);
    }
    return true;
  }
  function hackAvailable(){return soloDeclaration()&&skills.hacker>0&&!state.result;}
  function hackPanel(r){
    if(!soloDeclaration()||!skills.hacker||state.result)return '';
    const h=r.hack;
    if(!h)return `<section class="monitor-skills"><p>参加者の性格分析データを取得します。完全な個室では投票先の一部も取得できます。</p><p>各部屋で実行できるのは1回のみです。残り行動回数：${state.left}回</p><button id="executeHack" ${state.left<=0?'disabled':''}>ハッキングを実行</button><p>行動回数 −1 ／ 成功率 ${Math.round(hackChance(skills.hacker)*100)}%</p>${r.secret?`<p>現在の投票状況開示率：${Math.round(hackVoteRate(state.left)*100)}%</p>`:''}</section>`;
    if(!h.success)return '<section class="monitor-skills"><div class="monitor-caption">ハッキング失敗</div><p>アクセスが拒否された。この部屋では再試行できない。</p></section>';
    return `<section class="monitor-skills"><div class="monitor-caption">ハッキング成功：性格分析データ</div>${r.secret?`<p>取得時点の投票状況：${h.votes.filter(v=>v!==null).length} / ${r.people.length}人（開示率 ${Math.round(h.rate*100)}%）</p>`:''}${r.people.map((p,i)=>`<div class="monitor-op">${portraitLine(p.label,`参加者 ${i+1}${p.trait?' ／ 性格：'+p.trait:''}${r.secret?' ／ 投票先：'+(h.votes[i]===null?'不明':esc(labels[h.votes[i]])):''}`,p)}</div>`).join('')}</section>`;
  }
  function monitorActionLabel(r){
    if(r.unlimited||r.venue.key==='void'||mode===1)return '行動回数∞';
    const bonus=r.skillActionBonus||0;
    return `行動回数：${r.actionLimit-bonus}回${bonus?`（+${bonus}回）`:''}`;
  }
  function monitorContent(r){
    const restricted=r.secret&&!state.result;
    const counts=state.result?.counts||r.counts,total=counts.reduce((a,b)=>a+b,0);
    const votes=(state.result||['votes','both'].includes(r.monitor))?`<div class="monitor-caption">${state.result?'確定した投票結果':'現在の投票状況（あなたの票は未集計）'}</div>${barRow('赤',counts[0],total,'#f04b57')}${barRow('青',counts[1],total,'#4c84ff')}${r.black?barRow('黒',counts[3],total,'#000000'):''}${barRow('棄権',counts[2],total,'#8f95a5')}`:'';
    const status=restricted?`<div class="monitor-status"><span>${monitorActionLabel(r)}</span></div>`:`<div class="section-title">ステータス</div><div class="monitor-status">
            ${debug?`<span>DEBUG</span>`:""}${mode===-1?`<span>BLACK MODE / 残り ${r.participantCount.toLocaleString()}人</span>`:""}${mode!==1?`<span>第${round}回戦 / ${mode===-1?8:mode===0?"∞":mode}</span><span class="prize">所持金：${yen(money)}${rewardMode()?'':' ／ 賞金：'+yen(prize())}</span>`:""}<span>タイプ：${esc(r.gameName)}</span><span>参加者：${r.unlimited ? '無制限 ∞ / 現在 ' + r.participantCount.toLocaleString() + '人' : r.participantCount.toLocaleString() + '人'}</span>
            <span>会場：${esc(r.venue.name)}</span><span>${monitorActionLabel(r)}</span>
          </div>`;
    const rules=restricted?'<p>この部屋ではモニターのルール情報は開示されません。</p>':`${ruleContent(r,false)}${state.result?`<div class="monitor-caption">判定理由</div><p>あなたの選択：${esc(labels[state.result.choice])} ／ ${state.result.alive?'生存':'脱落'}</p><p>${esc(state.result.reason)}</p>`:''}`;
    const data=`${restricted?'':votes}${!restricted&&mode===1?declarationOverview(r):''}${observationGraph(r,state.monitorObservations||1)}`;
    const logs=r.venue.talk&&!r.secret?unifiedLog(r):'<p>この部屋ではログを閲覧できません。</p>';
    const tabs=['ステータス','ルール','参加者データ','ログ'];
    const contents=[status+monitorSkills(),rules,data,logs];
    return `<div class="monitor-tabs" role="tablist" aria-label="モニター項目">${tabs.map((t,i)=>`<button type="button" role="tab" aria-selected="${i===0}" aria-controls="monitor-panel-${i}" id="monitor-tab-${i}" data-monitor-tab="${i}" tabindex="${i===0?0:-1}">${t}</button>`).join('')}</div><div class="monitor-data" tabindex="0">${contents.map((c,i)=>`<section role="tabpanel" id="monitor-panel-${i}" aria-labelledby="monitor-tab-${i}" ${i===0?'':'hidden'}>${c}</section>`).join('')}</div>`;
  }

  function bindMonitorTabs(root,initial=0){
    const tabs=[...root.querySelectorAll('[data-monitor-tab]')];if(!tabs.length)return;
    const select=(i,focus=false)=>{tabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(i===j));tab.tabIndex=i===j?0:-1;root.querySelector('#monitor-panel-'+j).hidden=i!==j;});root.querySelector('.monitor-data').scrollTop=0;if(state.modal?.kind==='monitor')state.modal.tab=i;if(focus)tabs[i].focus();};
    tabs.forEach((tab,i)=>{tab.onclick=()=>select(i);tab.onkeydown=e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();select(j,true);};});select(Math.max(0,Math.min(tabs.length-1,initial)));
  }

  function openVoteModal(choice){
    if(choice===2&&(!canAbstain(state.room)||(mode!==1&&state.left>0)))return;
    const label = labels[choice];
    state.modal = { kind:'vote', choice, draft:'', title:`${label}を選びますか？` };
    renderModal();
  }

  function restrainKiller(room,who,rng=Math.random){
    if(!room.blackMode||room.secret||!who.killerRevealed||who.restrained||state.left<=0)return '';
    spendAction();let helpers=0,boost=0;
    for(const p of room.people){if(p===who||!p.cpu||p.closedMouth||p.fearState||p.fainted)continue;const chance=({優しい:.75,英雄気質:.95,全体主義:.8,攻撃的:.65,冷静:.55,慎重:.35,怯え:.1,冷酷:.15,利己的:.2,サイコパス:.05,狡猾:.15,殺人鬼:.05})[p.trait]??.4;if(rng()<Math.min(.95,chance+(room.helpAppeals||0)*.2)){helpers++;boost+=p.age==='若年'&&p.gender==='男性'?.20:p.age==='中年'&&p.gender==='男性'?.15:p.age==='若年'&&p.gender==='女性'?.10:0;}}
    const chance=Math.min(.95,.2+boost);const success=rng()<chance;
    if(success){who.restrained=true;who.influenceSuppressed=true;closeMouth(who);achievementAdd('suppressed');}
    return recordVenueEvent(room,'restrain','協力者：'+helpers+'人。'+(success?'制圧に成功した。相手は閉口し、以後襲撃しない。':'制圧に失敗した。'));
  }
  function killerEvents(room,rng=Math.random){
    if(!room.blackMode||room.secret||!room.venue.talk||state.result)return '';
    const pending=room.killerPending||0;room.killerPending=0;if(!pending)return '';
    const messages=[];
    for(let turn=0;turn<pending;turn++){
      for(const who of [...room.people]){
        if(!room.people.includes(who)||who.trait!=='殺人鬼'||who.restrained||who.fainted)continue;
        if(!who.killerRevealed){if(rng()<.25){who.killerRevealed=true;delete who.closedMouth;collect('traits','殺人鬼');messages.push(recordVenueEvent(room,'killer',who.label+'が正体を現した。会場に緊張が走る。『'+pick(killerPanicLines)+'』'));room.conversationMood='パニック';}continue;}
        const roll=rng();
        if(roll<.30){messages.push(recordVenueEvent(room,'killer','襲撃は失敗した。'));continue;}
        if(roll<.70){const pool=room.people.filter(p=>p!==who&&!p.fainted);if(!pool.length){messages.push(recordVenueEvent(room,'killer','参加者は恐怖に包まれている。'));continue;}const p=pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];changeCpuChoice(room,p,2);p.fainted=true;closeMouth(p);messages.push(recordVenueEvent(room,'killer',p.label+'が失神した。棄権扱いになる。'));continue;}
        const targets=[null,...room.people.filter(p=>p!==who)];const target=targets[Math.min(targets.length-1,Math.floor(rng()*targets.length))];
        if(!target){const reason='殺人鬼に襲撃され、投票前に脱落した。';messages.push(recordVenueEvent(room,'killer',reason));state.result={choice:2,counts:room.counts.slice(),total:room.participantCount,alive:false,survivors:room.participantCount-1,reason,attackDeath:true,casualties:[]};state.left=0;return messages.join('\n');}
        const idx=room.people.indexOf(target);room.counts[target.choice]--;room.people.splice(idx,1);room.participantCount--; (room.attackVictims??=[]).push(target.label);if(room.hack?.votes)room.hack.votes.splice(idx,1);room.opinions=room.opinions.filter(o=>o.who!==target);state.statusOpinions=(state.statusOpinions||[]).filter(o=>room.opinions.some(x=>x.id===o.id));
        messages.push(recordVenueEvent(room,'killer',target.label+'が襲撃を受け、投票前に脱落した。'));room.conversationMood='パニック';
      }
    }
    return messages.join('\n');
  }
  function resolveKillerChoices(room,playerChoice){
    if(!room.rule.lastOne)return;
    for(const who of room.people.filter(p=>p.cpu&&p.trait==='殺人鬼'&&!p.restrained&&!p.fainted)){
      const candidates=[0,1,2,...(room.black?[3]:[])];
      const scores=candidates.map(k=>{const c=room.counts.slice();c[who.choice]--;c[k]++;c[playerChoice]++;return blackJudgement(c,k,()=>0).survivors;});
      const best=Math.min(...scores);changeCpuChoice(room,who,candidates[scores.indexOf(best)]);
    }
  }
