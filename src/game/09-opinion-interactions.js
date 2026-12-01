  function opinionCard(op,label,body,visualWho=op?.who){
    const idx=state.room.opinions.indexOf(op);
    return `<div class="opinion-card ${['conversation','person'].includes(state.modal?.view)&&!state.room.declarationForbidden&&(!op?.invalidatedDeclaration||visualWho===op?.observationPortrait)?({赤:'fresh-red',青:'fresh-blue',辞退:'fresh-abstain',黒:'fresh-black'}[op?.declaredColor||op?.newDeclaration]||''):''}">${reportButton(op)}${portraitLine(label,body,visualWho)}${idx>=0&&soloAgreeChoice(op)!==undefined?`<div class="opinion-reactions"><button data-solo-agree="${idx}" data-solo-reaction="agree" aria-pressed="${op.playerReaction==='agree'||op.playerAgreed?'true':'false'}" ${op.playerReaction||op.playerAgreed||!canSoloReact()?'disabled':''}>${op.playerReaction==='agree'||op.playerAgreed?'賛同済み':'賛同する'}</button><button data-solo-agree="${idx}" data-solo-reaction="against" aria-pressed="${op.playerReaction==='against'?'true':'false'}" ${op.playerReaction||op.playerAgreed||!canSoloReact()?'disabled':''}>${op.playerReaction==='against'?'反対済み':'反対する'}</button></div>`:''}${idx<0||!reactionsEnabled()?'':`<div class="opinion-reactions" data-op-index="${idx}">${reactionMarkup(op)}</div>`}</div>`;
  }
  function bindReactions(modal){
    bindReports(modal);
    modal.onclick=e=>{
      const agree=e.target.closest('button[data-solo-agree]');if(agree){if(!agree.disabled&&!state.result&&state.modal?.kind==='observation')soloReact(state.room.opinions[Number(agree.dataset.soloAgree)],agree.dataset.soloReaction);return;}const button=e.target.closest('button[data-reaction]');if(!button||state.result||(modal.id!=='inlineOpinion'&&state.modal?.kind!=='observation'))return;
      const wrap=button.closest('[data-op-index]'),idx=Number(wrap.dataset.opIndex),op=state.room.opinions[idx],choice=button.dataset.reaction;
      if(!changeReaction(op,choice))return;
      modal.querySelectorAll(`[data-op-index="${idx}"]`).forEach(el=>{el.innerHTML=reactionMarkup(op);});
      wrap.querySelector(`button[data-reaction="${choice}"]`)?.focus({preventScroll:true});
    };
  }
  function remaining(){if(mode===1||state.left<=0)return '';return `<span class="remaining ${state.left<=1?'warn':''}">（残り ${state.left} 回）</span>`;}
  function observe(kind="venue"){
    if(state.result || (mode!==1&&kind!=="venue"&&state.left<=0))return;
    doObserve(kind);
  }

  // source is assigned by the trusted producer, never inferred from speech text.
  function opinionPriority(op, random=Math.random){
    if(op.who.baby) return random()<0.05?2:0;
    return op.source==='human'?2:1;
  }
  function prioritizedOpinions(pool, random=Math.random){
    return pool.map(op=>({op,priority:opinionPriority(op,random),tie:random()}))
      .sort((a,b)=>b.priority-a.priority||a.tie-b.tie).map(x=>x.op);
  }
  function declaredColor(text){
    const clauses=String(text||'').replace(/[「」]/g,'').split(/[。！？!？\n]/);
    let color=null;
    for(const clause of clauses){
      if(/(?:みんな|皆|全員)(?:で|は|も)|(?:なら|たら|れば)|(?:かどうか|べき|ませんか|ようよ)/.test(clause))continue;
      const m=clause.match(/(赤|青|黒)(?:のボタン)?(?:を押す|を選ぶ|を選びます|を押します|にする|にします|に決めた|に決めました|に賭ける|に賭けます|の条件に賭ける|の条件に賭けます|の生存条件を頼りにするつもりです|にしようと思う|を選びたい|を信じたい)(?!な|か|としたら|べき|人)/);
      if(m)color=m[1];
      else {
        const intent=clause.trim().match(/(?:^|(?:今のところ|今回は|現時点では|私は|俺は|僕は|ぼくは|でも|、)\s*)(赤|青|黒)(?:だ|です|でいく|で行く|でいいだろう|にするつもりだ|にしてみようかね|を押すしかないと思う|に票を集めよう|に集めよう|に集まろう|に協力してほしい)\s*$/);
        if(intent)color=intent[1];
      }
    }
    if(/(?:^|[。！？、]|私は|俺は|僕は)\s*(?:棄権|辞退)(?:する|します|にする|にします|を選ぶ)(?:[。！？]|$)/.test(String(text||'').replace(/[「」]/g,''))||/(?:こわいから押さない|今は押さずに待つつもりだ|押さずに待つよ)[。！？]/.test(String(text||'')))color='辞退';
    return color;
  }
  function cpuSupportColor(text){const explicit=declaredColor(text);if(explicit)return explicit;const agree=String(text||'').match(/私も(赤|青|黒)に賛成(?:です|だ|する)/);if(agree)return agree[1];const m=String(text||'').match(/(赤|青|黒)(?:なら皆が帰れる可能性がある。協力しませんか|に集まることができれば、犠牲を出さずに済む|で皆が帰れるように、力を合わせましょう|に票を集めるべきだ|で助け合いませんか|で助けてあげたい|で助けてやりたい|でみんな助かりたい|にしようよ|にしようかな|のほうが助かりそうな気がする|の生存条件を比較した。私はこれを選ぶ|を押すぞ|でいいだろう|を考えている|かな。まだ本心は言わない)/);return m?m[1]:null;}
  function directDeclaration(op,room,rng=Math.random,chance=.8){if(room.declarationForbidden){restrictOpinion(op);return;}if(op?.who?.trait==='殺人鬼')return;
    if(!op||op.who.closedMouth||op.source!=='cpu'||op.who.trait===chaosTrait||op.who.baby||op.who.age==='老年'||op.text==='…。'||rng()>=Math.min(1,chance+declarationBonus()))return;
    const who=op.who, existing=cpuSupportColor(op.text), choices=[0,1,...(room.black?[3]:[])];
    let color=existing;
    if(!color){let k=who.choice;
      if(!choices.includes(k))return;
      color=labels[k];
    }
    const prefix=who.age==='幼年'?`${color}にする。`:`私は${color}を押す。`;
    if(!existing)op.text=Array.from(prefix+op.text).slice(0,50).join('');op.declaredColor=color;
  }
  function spontaneousDeclaration(op,room,rng=Math.random){
    if(!soloDeclaration()||!(skills.rapport||skills.passion)||!room.venue.talk||room.secret||!op||op.source!=='cpu'||[chaosTrait,'寡黙'].includes(op.who.trait)||cpuSupportColor(op.text))return;
    directDeclaration(op,room,rng,skillChance(skills.rapport,.25,.9));
  }
  function changeCpuChoice(room,p,k){if(!p.cpu||!Number.isInteger(p.choice)||p.choice===k||p.fainted)return;delete p.playerInfluencedChoice;room.counts[p.choice]--;p.choice=k;room.counts[k]++;if(p.trait==='虚言癖'&&p.publicDeclaration===labels[k])delete p.publicDeclaration;}
  function suppressOpinion(op){delete op.declaredColor;op.text='・・・。';}
  function projectedLoss(room,k){const c=room.counts.slice();for(let i=0;i<c.length;i++)if(i!==k){const move=Math.floor(c[i]/2);c[i]-=move;c[k]+=move;}const total=c.reduce((a,b)=>a+b,0);if(room.rule.lastOne){return total-blackOutcome(c).survivors;}return total-judge(room,c,k).survivors;}
  function recordVenueEvent(room,kind,text){const entry={kind,text};(room.venueEvents??=[]).push(entry);(room.timeline??=[]).push({type:'event',text});return text;}
  function beginSpeechLog(room,op){if(!op?.who)return;if((room.timeline||[]).some(e=>e.type==='speech'&&e.id===op.id))return;const entry={type:'speech',id:op.id,text:op.text,who:observationPortrait(op.who)};(room.timeline??=[]).push(entry);}
  function finishSpeechLog(room,op){if(!op?.who)return;beginSpeechLog(room,op);const entry=room.timeline.find(e=>e.type==='speech'&&e.id===op.id);if(entry&&!entry.finalized){entry.text=op.text;entry.who=observationPortrait(op.observationPortrait||op.who);entry.finalized=true;}}
  function unifiedLog(room){const entries=room.timeline||[];return `<section aria-label="ログ"><div class="monitor-caption">ログ（${entries.length}件）</div>${entries.map(e=>e.type==='speech'?`<div class="monitor-op">${reportButton(room.opinions.find(o=>o.id===e.id)||{})}${portraitLine(e.who.label,'「'+e.text+'」',e.who)}</div>`:`<div class="monitor-op log-event"><span class="monitor-caption">出来事</span><p>${esc(e.text)}</p></div>`).join('')||'<p>ログなし</p>'}</section>`;}

  function venueAtmosphere(room){if(room.secret||!room.venue.talk)return '';const events=room.venueEvents||[];const lines=[];if(room.conversationMood)lines.push('現在の会場の空気：'+room.conversationMood+'。');if(room.warned)lines.push('参加者は他人の表明を警戒している。');if(events.some(e=>e.kind==='fear')&&room.people.some(w=>w.fearState))lines.push('会場には重苦しい空気が漂っている。口を閉ざす者や、怯えて周囲をうかがう者が目立つ。');if(events.some(e=>e.kind==='chaos')&&['殺伐','疑念','険悪'].includes(room.conversationMood||'疑念'))lines.push('互いの発言を疑う声が飛び交い、誰を信じればよいのか分からない雰囲気だ。');if(!lines.length&&events.some(e=>e.kind==='disruption'))lines.push('参加者同士の対立が尾を引き、張り詰めた空気が続いている。');return lines.join('\n');}
  function eventNotice(room,start,extra=''){return [...new Set([...(room.venueEvents||[]).slice(start).map(e=>e.text),extra].filter(Boolean))].join('\n');}
  function fearDefenseChance(level){return level>0?Math.min(1,(level+1)/10):0;}
  function reactionsEnabled(){return mode===1||survivalType==='online';}
