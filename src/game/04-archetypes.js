  const soloArchetypesByKey = Object.fromEntries(soloArchetypes.map(a=>[a.key,a]));
  function maybeAssignSoloArchetype(who,rng=Math.random){
    if(!who||who.baby||who.trait==='殺人鬼')return who;
    const eligible=soloArchetypes.filter(a=>a.age===who.age&&a.gender===who.gender);
    if(!eligible.length)return who;
    const chance=['若年','中年'].includes(who.age)?0.42:0.22;
    if(rng()>=chance)return who;
    const picked=eligible[Math.floor(rng()*eligible.length)];
    return {...who,archetypeKey:picked.key,archetypeTitle:picked.title,portraitLabel:who.label};
  }
  function roleEntry(who){return who?.cpu&&who.archetypeKey?soloArchetypesByKey[who.archetypeKey]:null;}
  function roleSpeechAllowed(who){return !!roleEntry(who)&&!who.baby&&!who.fainted&&!who.closedMouth&&!who.restrained&&!who.fearState&&!['殺人鬼',chaosTrait,'恐怖政治','サイコパス','狡猾','虚言癖','寡黙'].includes(who.trait);}
  function cpuFlavorText(who,hasBabies,rule){
    if(who?.trait==='殺人鬼')return personalitySpeech(who,hasBabies,rule);
    if(who?.baby)return pick(babyOpinionPool);
    const concern=babyConcern(who,hasBabies,rule);if(concern)return concern;
    if(roleSpeechAllowed(who))return pick(roleEntry(who).neutral);
    return pick((ageDialogue[who.age]||ageDialogue['中年']).neutral);
  }
  function cpuOpinion(who,hasBabies,rule){
    const text=baseCpuOpinion(who,hasBabies,rule);
    if(roleSpeechAllowed(who)&&!hasBabies&&!cpuSupportColor(text)&&text!=='…。'&&Math.random()<.65)return pick(roleEntry(who).neutral);
    return text;
  }
  function baseCpuOpinion(who,hasBabies,rule){
    if(who.baby)return pick(babyOpinionPool);
    if(who.trait)return personalitySpeech(who,hasBabies,rule);
    const p=ageDialogue[who.age]||ageDialogue['中年'];
    const colors=[['赤',rule?.red],['青',rule?.blue],['黒',rule?.black]].filter(([,text])=>typeof text==='string');
    const coop=colors.filter(([c,text])=>text.includes('全員生き残る'));
    const format=(s,c)=>s.replaceAll('{c}',c);
    if(hasBabies&&coop.length&&Math.random()<.18){let pool=p.baby;if(who.age==='中年'&&who.gender==='女性')pool=pool.slice(1);return format(pick(pool),pick(coop)[0]);}
    if(!colors.length||Math.random()<.25)return pick(p.neutral);
    const [color,text]=pick(colors), cooperative=text.includes('全員生き残る');
    let pool=(cooperative?p.coop:p.self).map(s=>format(s,color));
    if(who.age!=='幼年'){
      if(text.includes('最少'))pool.push(`${color}は最少票が条件だ。票が集まりすぎると困る。`);
      else if(text.includes('最多'))pool.push(`${color}に票が集まるかどうかが重要だと思う。`);
      if(cooperative&&rule?.thresholds&&['赤','青'].includes(color))pool.push(`${color}の全員生存条件は${rule.thresholds[color==='赤'?0:1]}%以上。`);
      if(cooperative&&rule?.pct)pool.push(`${color}の全員生存条件は${rule.pct===50&&rule.name?.includes('過半数')?'過半数':rule.pct+'%以上'}。達成できるか考えたい。`);
    }
    // 少数の一人称差分。投票先・論理・性格の抽選は性別に依存しない。
    if(who.gender==='男性'&&who.age!=='幼年'&&Math.random()<.25)pool=pool.map(s=>s.replace(/^私は/,'俺は'));
    if(who.gender==='男性'&&who.age==='幼年')pool=pool.map(s=>s.replaceAll('私は','ぼくは'));
    return Array.from(pick(pool)).slice(0,50).join('');
  }
  // Fictional test agents only; no personality inference for human participants.
