  const originalRule = {
    name:'原典ルール', red:'赤が最多なら、赤を押した人だけ生き残る', blue:'青が最多なら、全員生き残る',
    eval(c,k){const [r,b]=c;return {alive:b>r||(r>b&&k===0)||(r===b&&k!==2)};}
  };
  const ruleTemplates = [
    {
      name:'最多ルール',
      summary:'これはデスゲームです。赤と青どちらかのボタンを押してください。',
      red:'最多なら押した人だけ生き残る',
      blue:'最多なら全員生き残る',
      eval(counts, choice){
        const [r,b,s] = counts; const red = r>b && r>s; const blue = b>r && b>s;
        if(blue) return {alive:true, survivors:r+b+s, reason:'青が単独最多だった。全員が生存した。'};
        if(red) return {alive: choice===0, survivors:r, reason:'赤が単独最多だった。赤を押した人だけが生存した。'};
        return {alive:false, survivors:0, reason:'赤・青の単独最多が成立しなかった。全員が脱落した。'};
      }
    },
    {
      name:'最少ルール',
      summary:'これはデスゲームです。赤と青どちらかのボタンを押してください。',
      red:'最少なら押した人だけ生き残る',
      blue:'最少なら全員生き残る',
      eval(counts, choice){
        const [r,b,s] = counts; const m = Math.min(r,b,s); const red = r===m && r<b && r<s; const blue = b===m && b<r && b<s;
        if(blue) return {alive:true, survivors:r+b+s, reason:'青が単独最少だった。全員が生存した。'};
        if(red) return {alive: choice===0, survivors:r, reason:'赤が単独最少だった。赤を押した人だけが生存した。'};
        return {alive:false, survivors:0, reason:'赤・青の単独最少が成立しなかった。全員が脱落した。'};
      }
    },
    {
      name:'過半数ルール',
      summary:'これはデスゲームです。赤と青どちらかのボタンを押してください。',
      red:'過半数なら押した人だけ生き残る',
      blue:'過半数なら全員生き残る',
      eval(counts, choice){
        const [r,b,s] = counts; const n=r+b+s; const red = r>n/2; const blue = b>n/2;
        if(blue) return {alive:true, survivors:n, reason:'青が過半数だった。全員が生存した。'};
        if(red) return {alive: choice===0, survivors:r, reason:'赤が過半数だった。赤を押した人だけが生存した。'};
        return {alive:false, survivors:0, reason:'赤も青も過半数に届かなかった。全員が脱落した。'};
      }
    },

  ];

