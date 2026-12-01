  const venues = [
    {key:'backrooms',name:'???',talk:true,image:'@@RB_IMAGE:src/media/001.jpg@@',intro:'黄色い壁紙と湿ったカーペット。蛍光灯が低く唸っている。同じような部屋が延々と続いている。',crowd:'曲がり角の先から、かすかな物音が聞こえる。'},
    { key:'hospital', name:'廃病院', talk:true, image:'@@RB_IMAGE:src/media/002.jpg@@', intro:'薄暗い廃病院だ。古びた壁と割れた窓が見える。廊下の奥にも人影がある。', crowd:'足音とささやき声が遠くで響いている。' },
    { key:'void', image:'@@RB_IMAGE:src/media/003.jpg@@', name:'謎の空間', talk:true, intro:'境界の見えない空間に、無数の人影が立っている。足元以外の感覚が曖昧だ。', crowd:'さまざまな言語のような声が、あちこちから聞こえる。' },
    { key:'room', image:'@@RB_IMAGE:src/media/004.jpg@@', name:'完全な個室', talk:false, intro:'窓のない小さな個室だ。机の上に赤と青のボタンだけがある。', crowd:'外部の気配は分からない。会話はできない。' },
    {key:'mansion',name:'洋館',talk:true,image:'@@RB_IMAGE:src/media/005.jpg@@',intro:'古びた洋館の広間だ。大階段とシャンデリアが見える。',crowd:'階段の陰から声が聞こえる。'},
    {key:'lab',name:'研究所',talk:true,image:'@@RB_IMAGE:src/media/006.jpg@@',intro:'青白い照明の下に実験装置が並んでいる。',crowd:'装置の低い駆動音が響く。'},
    {key:'warehouse',name:'倉庫',talk:true,image:'@@RB_IMAGE:src/media/007.jpg@@',intro:'天井の高い倉庫だ。木箱が積み上げられている。',crowd:'箱の向こうから足音がする。'},
    {key:'bunker',name:'地下施設',talk:true,image:'@@RB_IMAGE:src/media/008.jpg@@',intro:'厚い鉄扉と配管に囲まれた地下施設だ。',crowd:'換気装置の音が響いている。'},
    {key:'ruins',name:'廃墟',talk:true,image:'@@RB_IMAGE:src/media/009.jpg@@',intro:'崩れた建物に外光が差し込んでいる。',crowd:'瓦礫の隙間から風が吹き込む。'},
    {key:'factory',name:'工場跡',talk:true,image:'@@RB_IMAGE:src/media/010.jpg@@',intro:'錆びた機械と巨大な配管が並んでいる。',crowd:'金属のきしむ音がする。'}
  ];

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

