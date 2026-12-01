  const soloArchetypes = [
  {
    "key": "yankee",
    "title": "ヤンキー",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "newRichBoss",
    "title": "成金社長",
    "age": "中年",
    "gender": "男性"
  },
  {
    "key": "gyaru",
    "title": "ギャル",
    "age": "若年",
    "gender": "女性"
  },
  {
    "key": "youtuber",
    "title": "YouTuber",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "literatureGirl",
    "title": "文学少女",
    "age": "若年",
    "gender": "女性"
  },
  {
    "key": "author",
    "title": "文豪",
    "age": "中年",
    "gender": "男性"
  },
  {
    "key": "doctor",
    "title": "医者",
    "age": "中年",
    "gender": "男性"
  },
  {
    "key": "otaku",
    "title": "オタク",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "gamer",
    "title": "ゲーマー",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "macho",
    "title": "マッチョ",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "detective",
    "title": "元刑事",
    "age": "中年",
    "gender": "男性"
  },
  {
    "key": "nun",
    "title": "修道女",
    "age": "若年",
    "gender": "女性"
  },
  {
    "key": "fortuneTeller",
    "title": "占い師",
    "age": "中年",
    "gender": "女性"
  },
  {
    "key": "host",
    "title": "ホスト",
    "age": "若年",
    "gender": "男性"
  },
  {
    "key": "hostess",
    "title": "キャバ嬢",
    "age": "若年",
    "gender": "女性"
  }
].map(character => ({...character, ...archetypeDialogues[character.key], flavor: archetypeFlavorTexts[character.key]}));
