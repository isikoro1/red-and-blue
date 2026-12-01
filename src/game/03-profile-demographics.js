  const ageGroups=['赤子','幼年','若年','中年','高齢','老年'];
  const genderGroups=['男性','女性'];
  function cleanProfile(p){return {portraitId:typeof p?.portraitId==='string'&&/^(?:young|middle|old|senior)-[mf]:[0-9]{1,2}$/.test(p.portraitId)?p.portraitId:'',age:ageGroups.includes(p?.age)?p.age:'',gender:genderGroups.includes(p?.gender)?p.gender:''};}
  let playerProfile=cleanProfile(null);
  try{playerProfile=cleanProfile(JSON.parse(localStorage.getItem('rb-profile-v1')||'null'));}catch{}
  if(['赤子','幼年'].includes(playerProfile.age))playerProfile.age='';
  function profilePortraitChoices(age,gender){const keys=Object.keys(portraitAssets).filter(k=>/^(young|middle|old|senior)-[mf]$/.test(k));const ageKey=({'若年':'young','中年':'middle','高齢':'old','老年':'senior'})[age];const sexKey=gender==='男性'?'m':gender==='女性'?'f':null;return keys.filter(k=>(!ageKey||k.startsWith(ageKey+'-'))&&(!sexKey||k.endsWith('-'+sexKey))).flatMap(k=>[portraitAssets[k],...(portraitVariants[k]||[])].filter(Boolean).map((src,i)=>({id:k+':'+i,src})));}
  function profilePortrait(id){const [k,n]=String(id||'').split(':');if(!/^(young|middle|old|senior)-[mf]$/.test(k)||!/^\d{1,2}$/.test(n||''))return null;return [portraitAssets[k],...(portraitVariants[k]||[])][Number(n)]||null;}
  function profileFields(){const options=(items,value)=>'<option value="">未回答</option>'+items.map(x=>`<option value="${x}" ${x===value?'selected':''}>${x}</option>`).join('');return `<div class="profile-fields"><label>性別<select id="profileGender">${options(genderGroups,playerProfile.gender)}</select></label><label>年齢層<select id="profileAge">${options(ageGroups.filter(x=>!['赤子','幼年'].includes(x)),playerProfile.age)}</select></label></div><h4>人物画像（任意）</h4><input type="hidden" id="profilePortrait" value="${esc(playerProfile.portraitId)}"><div id="profilePortraitGrid" class="profile-portrait-grid"></div>`;}
  function bindProfile(){const g=$('#profileGender'),a=$('#profileAge'),hidden=$('#profilePortrait'),grid=$('#profilePortraitGrid');if(!g||!a||!grid)return;const draw=()=>{const choices=profilePortraitChoices(a.value,g.value);if(!choices.some(x=>x.id===hidden.value))hidden.value='';grid.innerHTML='<button type="button" class="ghost" data-avatar="" aria-pressed="'+(!hidden.value)+'">自動</button>'+choices.map((x,i)=>`<button type="button" class="ghost" data-avatar="${x.id}" aria-pressed="${x.id===hidden.value}" aria-label="人物画像 ${i+1}"><img src="${x.src}" alt="人物画像 ${i+1}"></button>`).join('');grid.querySelectorAll('[data-avatar]').forEach(b=>b.onclick=()=>{hidden.value=b.dataset.avatar;grid.querySelectorAll('[data-avatar]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});};g.onchange=draw;a.onchange=draw;draw();}
  let experimentalLayout=false;try{experimentalLayout=localStorage.getItem('rb-layout-v1')==='experimental';}catch{}
  function experimentalRoster(room,snapshot=false){if(!room||room.secret||!room.venue.talk)return '<p class="muted">参加者情報は非公開です。</p>';return nearbyIndices(room).map(i=>{const live=room.people[i];const who=snapshot?(state.observationInitial?.get(live)||live):live;return `<div class="exp-person"><img src="${portraitFor(who,who.label)}" alt=""><span>${esc(displayName(who,who.label))}${declarationStatus(who)}</span></div>`;}).join('');}
  function experimentalSide(room){return `<div class="exp-brand"><b>RED</b> AND <b>BLUE</b><small>実験版 UI</small></div><h4>会場情報</h4><p>${esc(room.venue.name)}</p><p>参加者 ${room.participantCount.toLocaleString()}人</p><p>${mode===1?'行動回数無制限':'残り '+state.left+'回'}</p>${!room.secret&&soloDeclaration()?'<h4>所持スキル</h4>'+ownedSkillHud():''}${!room.secret&&!soloDeclaration()?`<h4>あなた</h4><div class="exp-person"><img src="${portraitFor(playerProfile,[playerProfile.age,playerProfile.gender].filter(Boolean).join('の')||'参加者')}" alt=""><span>プレイヤー</span></div>`:''}`;}
  function demographicWho(p){const v=cleanProfile(p);return {...v,label:[v.age,v.gender].filter(Boolean).join('の')||'参加者'};}
  const descriptors = [
    { label:'若年の女性', gender:'女性', age:'若年' },
    { label:'高齢の男性', gender:'男性', age:'高齢' },
    { label:'若年の男性', gender:'男性', age:'若年' },
    { label:'中年の女性', gender:'女性', age:'中年' },
    { label:'赤子', gender:'不明', age:'赤子', baby:true },
    { label:'高齢の女性', gender:'女性', age:'高齢' },
    { label:'中年の男性', gender:'男性', age:'中年' },
    ...['幼年','老年'].flatMap(age=>['男性','女性'].map(gender=>({label:age+'の'+gender,age,gender})))
  ];
  // Age bands, not individual descriptor counts, determine the distribution.
  function ageWeights(merciless=false,babies=true,participantCount=Infinity){
    const weights=merciless?{'赤子':1,'幼年':1,'若年':1,'中年':1,'高齢':1,'老年':1}:{'赤子':2,'幼年':5,'若年':32,'中年':32,'高齢':24,'老年':5};
    if(!babies||participantCount<=5)weights['赤子']=0;
    if(participantCount<=5)weights['老年']=0;
    return weights;
  }
  function pickAgeDescriptor(merciless,babies,rng=Math.random,participantCount=Infinity){
    const weights=ageWeights(merciless,babies,participantCount),entries=Object.entries(weights);let x=rng()*entries.reduce((a,[,w])=>a+w,0);
    for(const [age,w] of entries){x-=w;if(x<0){const pool=descriptors.filter(d=>d.age===age);return pool[Math.floor(rng()*pool.length)];}}
    return descriptors[0];
  }
