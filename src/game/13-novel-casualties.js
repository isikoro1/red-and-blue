  const textSpeeds={slow:.5,normal:1,fast:2,veryfast:4,instant:0};
  let textSpeed='normal';
  try{const saved=localStorage.getItem('rb-text-speed');if(Object.hasOwn(textSpeeds,saved))textSpeed=saved;}catch{}
  function setTextSpeed(value){if(!Object.hasOwn(textSpeeds,value))return;textSpeed=value;try{localStorage.setItem('rb-text-speed',value);}catch{}}
  function novelDelay(ms){return Math.round(ms/(textSpeeds[textSpeed]||1));}
  function textSpeedOptions(){return Object.entries({slow:'遅い（0.5倍）',normal:'標準（1倍）',fast:'速い（2倍）',veryfast:'最速（4倍）',instant:'即時表示'}).map(([key,label])=>`<option value="${key}" ${textSpeed===key?'selected':''}>${label}</option>`).join('');}
  let novelPlayback=null;
  function finishNovel(){
    const active=novelPlayback;if(!active)return;
    clearTimeout(active.timer);
    if(active.revealAll)active.revealAll();
    for(const el of active.sequenceElements||[])if(el?.style)el.style.visibility='visible';
    for(const span of active.spans||[])if(span?.style)span.style.visibility='visible';
    novelPlayback=null;
  }
  function skipNovel(e){
    if(!novelPlayback)return;
    if(novelPlayback.sequenceElements){
      if(e.type==='keydown'&&(!['Enter',' '].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.repeat))return;
      if(e.target?.closest?.('input,textarea,select,[contenteditable=true],button,a'))return;
      finishNovel();e.preventDefault();e.stopImmediatePropagation();return;
    }
    const hasVisibleWork=(novelPlayback.spans||[]).some(s=>s.isConnected)||(novelPlayback.sequenceElements||[]).some(el=>el.isConnected&&el.style.visibility==='hidden');
    if(!hasVisibleWork)return;
    if(e.type==='keydown'&&(e.ctrlKey||e.altKey||e.metaKey||['Tab','Escape','Shift','Control','Alt','Meta'].includes(e.key)))return;
    if(e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
    finishNovel();if(e.type==='click'&&e.target?.closest?.('button'))return;e.preventDefault();e.stopImmediatePropagation();
  }
  document.addEventListener('click',skipNovel,true);
  document.addEventListener('keydown',skipNovel,true);
  function animateNovel(elements){
    finishNovel();
    if(textSpeed==='instant')return;
    const nodes=[];
    for(const el of elements){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){if(walker.currentNode.nodeValue.trim())nodes.push(walker.currentNode);}}
    const spans=[];
    for(const node of nodes){const fragment=document.createDocumentFragment();for(const ch of Array.from(node.nodeValue)){const span=document.createElement('span');span.style.visibility='hidden';span.textContent=ch;spans.push(span);fragment.append(span);}node.replaceWith(fragment);}
    if(!spans.length)return;
    const active={spans,timer:null,index:0};novelPlayback=active;
    function tick(){if(novelPlayback!==active)return;if(!active.spans.some(s=>s.isConnected)){finishNovel();return;}const span=spans[active.index++];span.style.visibility='visible';if(active.index===spans.length){novelPlayback=null;return;}active.timer=setTimeout(tick,novelDelay(/[。！？]/.test(span.textContent)?150:48));}
    active.timer=setTimeout(tick,novelDelay(120));
  }
  function animateObservationSequence(container){
    if(!container)return;
    finishNovel();
    const items=Array.from(container.children).filter(el=>el&&((el.textContent||'').trim()||el.querySelector('img')));
    if(!items.length||textSpeed==='instant')return;
    const notice=container.parentElement.querySelector('p.disruption-notice');
    if(notice)notice.style.visibility='hidden';
    // Reserve the final viewport height, but only insert visible rows one at a time.
    const height=container.getBoundingClientRect().height;
    container.style.height=height+'px';container.style.flexShrink='0';
    for(const el of items){el.style.visibility='hidden';el.classList.add('chat-pending');}
    container.scrollTop=0;
    const duration=novelDelay(700);
    const active={spans:[],timer:null,index:0,sequenceElements:items,animation:null,revealAll(){if(active.animation)active.animation.cancel();for(const el of items){el.style.visibility='visible';el.classList.remove('chat-pending');el.style.removeProperty('opacity');el.style.removeProperty('transform');}if(notice)notice.style.visibility='visible';}};
    novelPlayback=active;
    function showItem(){
      if(novelPlayback!==active)return;
      if(!container.isConnected){finishNovel();return;}
      if(active.index>=items.length){active.revealAll();novelPlayback=null;return;}
      const el=items[active.index++];
      el.classList.remove('chat-pending');el.style.visibility='visible';
      el.style.opacity='1';
      container.scrollTop=container.scrollHeight;
      active.animation=el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration,easing:'ease-out',fill:'none'});
      active.timer=setTimeout(showItem,duration+novelDelay(90));
    }
    requestAnimationFrame(showItem);
  }
  const defeatHints=["赤子は80％で棄権する。青が全員生存につながるルールでは、他のCPUが青に傾きやすい。", "性格によっては、分析力スキルがなければ正体を見破れない。", "回戦が進むほど、難しい性格の参加者が増える。", "色表明は投票の確約ではない。発言をそのまま信じないこと。", "虚言癖は高確率で実際の投票先と異なる色を表明するが、本当のことも言う。分析力Lv1以上で見破れる。", "狡猾を見破るには分析力Lv2以上が必要だ。", "サイコパスを見破るには分析力Lv3以上と発言の取得が必要だ。", "議論好きの意見を聞くと、行動回数が増えることがある。", "狂乱のカリスマは直接質問や会話中の発言で、全員の色表明を取り消すことがある。", "見渡すとモニターは行動回数を消費しない。", "老年のCPUは30％の確率で棄権する。", "スキルのリロールには賞金が必要で、繰り返すほど費用が増える。", "棄権の生存条件もルールによって異なる。", "全人類モードのモニターに表示される表明率は、実際の投票率ではない。"];
  function defeatHint(result,gameMode=mode,type=survivalType,rng=Math.random,room=state.room){
    if(!result||result.alive||result.surrendered||gameMode===1||type==='online')return '';
    if(!result.defeatHint)result.defeatHint=room?.people?.some(p=>p.cpu&&p.trait==='恐怖政治')?'恐怖政治は、和ませスキルで防ぐ確率が上がる。':defeatHints[Math.min(defeatHints.length-1,Math.floor(rng()*defeatHints.length))];
    return `<aside class="defeat-hint" aria-label="攻略ヒント"><small>HINT</small><p>${esc(result.defeatHint)}</p></aside>`;
  }
  function pickBySeed(list,seed=0){const n=list?.length||0;if(!n)return '';const value=Math.abs(Math.floor((seed||0)*10000));return list[value%n];}
  function voteLabelShort(k){return k===2?'辞退':labels[k]??'不明';}
  const executionTypes=[{name:'電気',scene:'警告音が響き、照明が一瞬消えた。やがて会場は静まり返った。'},{name:'炎',scene:'赤い光が会場を染め、非常ベルが鳴り響いた。やがて音が途絶えた。'},{name:'銃撃',scene:'乾いた音が響いた。照明が落ち、会場は沈黙に包まれた。'}];
  function executionAftermath(room,result){if(result.attackDeath)return '<section class="aftermath-section">投票前に襲撃を受け、脱落した。</section>';return room.execution&&result.total>result.survivors?`<section class="aftermath-section"><div class="section-title">処刑：${esc(room.execution.name)}</div><p>${esc(room.execution.scene)}</p></section>`:'';}
  function finalCommentFor(who,room){
    if(who.baby||who.age==='赤子')return pickBySeed(['……？','あう……。','ばぶ……。','（周囲を見つめている）','（泣いている）'],who.portraitSeed||0);
    const seed=(who.portraitSeed||0)+(who.choice+1)*.17;
    const general=['いやだ！ まだ死にたくない！','お願いだ、もう一度だけ……！','嘘だろ……誰か助けてくれ！','待って！ お願い、待って！','帰りたかった……。こんなの嫌だ……。','どうして……どうして私が……！'];
    const special={'優しい':['みんなで帰れると思ったのに……お願い、助けて！'],'英雄気質':['誰か……残った人たちだけでも、帰ってくれ……！'],'攻撃的':['ふざけるな！ まだ終わりじゃないだろ！'],'怒りっぽい':['嫌だ！ こんな結末、認めない！'],'怯え':['こわい……いやだ、いやだ！'],'恐怖政治':['待て！ 私まで脱落するなんて……！'],'サイコパス':['待て……こんなはずじゃない！'],'虚言癖':['ごめん！ 嘘だったんだ！ お願い、助けて！'],'殺人鬼':['ああ……まさか自分まで……！']};
    if(room.blackMode&&Math.abs(Math.floor(seed*10000))%5===0)return pickBySeed(['ぎゃああー！','いやああっ！','（自主規制コメント）','やめてくれ……！'],seed+.013);
    if(who.age==='幼年')return pickBySeed(['こわいよ……。','おうちに帰りたい……。'],seed);
    return pickBySeed([...general,...(special[who.trait]||[])],seed);
  }
  function soloCasualties(room,counts,playerChoice,playerAlive){
    if(!soloDeclaration()||!room?.people?.length)return [];
    let aliveFlags=[];
    if(room.rule.lastOne){
      const {group,lottery,survivors:need}=blackOutcome(counts);
      if(lottery){
        const pool=room.people.map((who,index)=>({who,index})).filter(x=>x.who.choice===group).sort((a,b)=>((a.who.portraitSeed||0)-(b.who.portraitSeed||0))||String(a.who.label).localeCompare(String(b.who.label),'ja'));
        const keep=new Set();
        let slots=need-((playerChoice===group&&playerAlive)?1:0);
        for(const item of pool.slice(0,Math.max(0,slots)))keep.add(item.index);
        aliveFlags=room.people.map((who,index)=>keep.has(index));
      }else{
        aliveFlags=room.people.map(who=>who.choice===group);
      }
    }else if(room.rule.strictThreshold){
      const total=counts.reduce((a,b)=>a+b,0),all=room.rule.allSurvive(counts),red=total>0&&counts[0]*100>=30*total;
      aliveFlags=room.people.map(who=>all||(red&&who.choice===0));
    }else{
      let eligible=counts.map((_,i)=>i===2&&room.abstainRule!==null?room.abstainRule==='alive':room.rule.eval(counts,i).alive);
      if(!room.rule.strictSolo&&!counts.some((v,i)=>v>0&&eligible[i])){const pressed=counts.some((v,i)=>i!==2&&v>0);eligible=counts.map((v,i)=>v>0&&(pressed?i!==2:i===2));}
      aliveFlags=room.people.map(who=>!!eligible[who.choice]);
    }
    state.result.survivorIndices=room.people.map((who,index)=>({who,index})).filter(({who,index})=>who.cpu&&aliveFlags[index]).map(x=>x.index);
    return room.people.map((who,index)=>({who,index,alive:aliveFlags[index]})).filter(x=>x.who.cpu&&!x.alive).map(({who,index})=>({
      index,
      label:displayName(who,who.label),
      image:portraitFor(who,who.label),
      choice:who.choice,
      declaration:who.publicDeclaration||null,
      trait:who.trait||'',
      comment:finalCommentFor(who,room)
    })).sort((a,b)=>(a.choice===2)-(b.choice===2));
  }
  function sampleResultIndices(indices,rng=Math.random){
    const pool=indices.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,4);
  }
  function survivorCommentFor(who,result){
    const seed=(who.portraitSeed||0)+.341;
    if(who.baby||who.age==='赤子')return pickBySeed(['（静かに周囲を見つめている）','（泣き止んだ）','あう……。'],seed);
    if(who.age==='幼年')return pickBySeed(['もう帰れるの？','……助かったの？','みんな、大丈夫なの？'],seed);
    const general=['……生き残った。','まだ信じられない。','こんなことになるなんて……。','とにかく、今は生きている。'];
    const special={'優しい':['助からなかった人たちのことが忘れられない。'],'英雄気質':['残った私たちだけでも生きて帰ろう。'],'論理的':['結果が出た。次はもっと慎重に考えよう。'],'冷酷':['これが結果だ。'],'恐怖政治':['これで終わりだと思うな。'],'サイコパス':['……興味深い結果だった。']};
    if(result.survivors===result.total)return pickBySeed(['全員助かったんだ……。','よかった。誰も脱落しなかった。','ようやく少し安心できる。'],seed);
    return pickBySeed([...general,...(special[who.trait]||[])],seed);
  }
  function renderSoloCasualties(result){
    if(!soloDeclaration()||!result)return '';
    const items=result.casualties||[];
    result.commentCasualtyIndices??=sampleResultIndices(items.map((_,i)=>i));
    result.commentSurvivorIndices??=sampleResultIndices(result.survivorIndices||[]);
    const card=(item,button='')=>`<article class="casualty-card"><div class="portrait-line"><img class="portrait ${item.trait&&cpuExpressions[item.trait]?'cpu-expression expr-'+cpuExpressions[item.trait]:''}" src="${item.image}" alt="${esc(item.label)}のイメージ画像"><div><div class="speaker">${esc(item.label)}</div><div class="casualty-meta">最終選択：${esc(voteLabelShort(item.choice))}${item.declaration?` ／ 表明：${esc(item.declaration)}`:''}</div><p class="casualty-comment">${esc(item.comment)}</p></div></div>${button}</article>`;
    const dead=items.length?`<section class="aftermath-section"><div class="section-title">脱落したCPUの最期のコメント</div><div class="casualty-grid">${result.commentCasualtyIndices.map(i=>card(items[i],`<button class="ghost" type="button" data-casualty-index="${i}">データを見る</button>`)).join('')}</div></section>`:'<section class="aftermath-section">投票で脱落したCPUはいません。</section>';
    const alive=result.commentSurvivorIndices.map(i=>state.room.people[i]).filter(Boolean);
    const living=alive.length?`<section class="aftermath-section"><div class="section-title">生き残ったCPUのコメント</div><div class="casualty-grid">${alive.map(who=>card({label:displayName(who,who.label),image:portraitFor(who,who.label),trait:who.trait,choice:who.choice,declaration:who.publicDeclaration,comment:survivorCommentFor(who,result)})).join('')}</div></section>`:'';
    return dead+living;
  }
  function roundResultData(r){return `
        ${ruleContent(r,false)}
        <div class="muted">${state.result.choice===2 ? (state.result.auto ? '行動回数切れにより棄権' : '押さない（棄権）') : `あなたの選択：${labels[state.result.choice]}`}</div>
${mode!==1?`<p>${streak}回戦突破${mode===0&&!debug?' / BEST '+yen(progress.best):''}</p><p class="prize">${state.result.alive?'獲得賞金 ＋'+yen(state.result.earned||0)+'（総額 '+yen(prizePool(state.result.choice))+' ÷ 生存者 '+state.result.survivors+'人 × '+(1+0.25*(state.result.remainingActions||0))+'倍／残り'+(state.result.remainingActions||0)+'回）':'死亡により累計賞金を全額失いました。'}　${completed()?'最終スコア':'所持金'}：${yen(money)}</p>`:''}${debug?'<p class="muted">デバッグ・記録対象外</p>':''}
        <div class="muted">${esc(state.result.reason)}</div>
        ${state.result.speech ? `<p style="overflow-wrap:anywhere;white-space:pre-wrap">あなたの発言：「${esc(state.result.speech)}」</p>` : ""}
        <div class="section-title">投票結果</div><div class="bars">
          ${barRow('赤', state.result.counts[0], state.result.total, '#f04b57')}
          ${barRow('青', state.result.counts[1], state.result.total, '#4c84ff')}
          ${r.black?barRow('黒',state.result.counts[3],state.result.total,'#000000'):''}
          ${barRow('棄権', state.result.counts[2], state.result.total, '#8f95a5')}
          <div class="row"><span>生存者</span><strong>${state.result.survivors.toLocaleString()} / ${state.result.total.toLocaleString()}人</strong></div>
        </div>
`; }
