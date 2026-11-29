// UI text for every supported language.
//
// t('key', { var: value }) looks up a string in the current language (falling back to
// English) and fills in {var} placeholders. Placeholder values are inserted as-is, so
// callers must escape anything user-typed (player names) before passing it in.
// Some strings contain simple HTML (<b>, <i>) and are meant to be inserted as HTML.
//
// The secret words themselves live in words.js and are not translated.

window.I18N = (() => {
  const LANGS = {
    // label: the language's own name; hint: its English name, shown under it in the menu.
    en: { label: 'English', hint: '', html: 'en' },
    'zh-Hant': { label: '繁體中文', hint: 'Traditional Chinese', html: 'zh-Hant' },
    'zh-Hans': { label: '简体中文', hint: 'Simplified Chinese', html: 'zh-Hans' },
    ja: { label: '日本語', hint: 'Japanese', html: 'ja' },
  };

  const STRINGS = {
    en: {
      'lang.aria': 'Language',
      feedback: 'Gimme feedback!',

      'title.small': "Let's play",
      'title.lede': "Everyone gets a secret word... except one sneaky so-and-so who gets a <i>different</i> one. And they don't even know it!",
      'title.go': "Let's go!",
      'title.fine': '{min}–{max} players · one device · zero chill',

      'count.h': 'How many players?',
      'count.lede': 'Round up the gang! You need at least {min}, and we can squeeze in up to {max}.',
      'count.where': 'Where are you playing?',
      'count.regionAria': 'Word bank region',
      'count.fewer': 'Fewer players',
      'count.more': 'More players',
      'count.next': 'Next!',
      'count.tooFew': 'Need at least {min} for a proper game!',
      'count.tooMany': "{max} is the max — it's a party, not a stadium!",
      'region.UK': 'UK',
      'region.US': 'US',
      'region.JP': 'Japan',
      'region.HK': 'Hong Kong',

      'names.h': "Who's playing?",
      'names.lede': 'Pop your names in! Leave one blank and you\'ll just be "Player 3" or whatever. No pressure!',
      player: 'Player {n}',
      'names.aria': 'Player {n} name',
      'names.back': 'Back',
      'names.deal': 'Deal the words!',
      'names.dupe': 'Two "{name}"s? Ooh, confusing! Give someone a nickname',

      'wipe.shhh': 'Shhh!',
      'wipe.newWords': 'New words!',
      'wipe.round': 'Round {n}!',
      'wipe.vote': 'Vote time!',
      'wipe.tie': "It's a tie!",
      'wipe.revote': 'Re-vote!',
      'wipe.dun': 'Dun dun dunnn...',
      'wipe.crewWins': 'Crew wins!',
      'wipe.oddWins': 'Oddball wins!',

      'reroll.btn': "Someone doesn't know their word? Re-roll",
      'reroll.confirm': 'Tap again to deal new words',
      'reroll.toast': 'Fresh words dealt! Everyone peek again.',

      peek: 'Peek',
      hide: 'Hide',
      'secret.label': 'Your secret word is',
      'secret.category': 'Category: ',
      'secret.hint': 'Hide it before you pass it on!',

      'words.h': 'Psst... secret words!',
      'words.lede': "Pass the device around. Find your name, tap <b>Peek</b> to see your word, then <b>Hide</b> it before handing it over. No peeking at other people's — we see you!",
      'words.ready': "Everyone's seen it — let's go!",
      'words.hideFirst': 'Hide that word first, sneaky!',
      'words.allPeeked': "Everyone's had a look!",
      'words.progress': '{n} of {total} have peeked — {left} to go!',

      'modal.h': 'Forgot your word?',
      'modal.lede': 'No worries, happens to the best of us. Peek, then hide!',
      'modal.close': 'All good!',

      'statement.round': 'Round {n}',
      'statement.left': '{n} players left',
      'statement.h': 'Statement time!',
      'statement.lede': 'Go around and each say <b>one true thing</b> about your secret word. {quip}',
      'statement.starter': '<b>{name}</b> kicks things off!',
      'statement.vote': 'Time to vote!',
      'statement.forgot': 'Forgot your word?',

      'vote.h': "Who's the oddball?",
      'vote.lede': 'On three, everyone point at who you think is faking it! Then tally up the votes here. 1... 2... 3...',
      'vote.minus': 'Remove a vote for {name}',
      'vote.plus': 'Add a vote for {name}',
      'vote.lock': 'Lock it in!',
      'vote.tooMany': 'Only {max} votes to go around — one each!',
      'vote.allIn': 'All votes are in! Lock it in when ready',
      'vote.progress': '{total} of {count} votes counted — {left} still to go',

      'tie.h': "It's a tie!",
      'tie.lede': '{names} are neck and neck! Time to <b>debate it out</b>! Make your case, throw some shade, and agree on who gets the boot.',
      'tie.and': ' and ',
      'tie.comma': ', ',
      'tie.fine': "Once you've all agreed, tap the person you're eliminating:",
      'tie.revote': "Actually, let's re-vote",

      'reveal.lede': 'The votes are in... and the group has decided...',
      'reveal.out': 'is OUTTA HERE!',
      'reveal.aria': 'Revealing...',
      'reveal.odd': 'THE ODDBALL!',
      'reveal.notOdd': 'NOT the oddball',
      'reveal.caught': 'Nailed it! You caught the sneaky so-and-so!',
      'reveal.lastTwo': 'Oh no... and that leaves just two of you...',
      'reveal.still': 'Oops! The oddball is still among you...',
      'reveal.seeWho': 'See who won',
      'reveal.uhoh': 'Uh oh...',
      'reveal.next': 'On to round {n}!',

      'over.crew': 'CREW WINS!',
      'over.odd': 'ODDBALL WINS!',
      'over.crewLede': 'You sniffed out <b>{name}</b>! Absolutely cracking detective work, team.',
      'over.oddLede': '<b>{name}</b> fooled the lot of you! Take a bow, you magnificent sneak.',
      'over.crewWord': "Crew's word",
      'over.oddWord': "{name}'s word",
      'over.vs': 'VS',
      'over.again': 'Play again!',
      'over.change': 'Change players',

      'cat.Food': 'Food',
      'cat.Drink': 'Drink',
      'cat.Brand': 'Brand',
      'cat.Place': 'Place',
      'cat.Animal': 'Animal',
      'cat.Nature': 'Nature',
      'cat.Person': 'Person',
      'cat.Character': 'Character',
      'cat.Object': 'Object',
      'cat.Transport': 'Transport',
      'cat.Activity': 'Activity',
      'cat.Event': 'Event',

      quips: [
        'Be clever — too obvious and the oddball catches on, too vague and you look sus!',
        'Keep it sneaky! You want your crewmates to nod along, not the oddball.',
        "Pro tip: if your word feels a bit off from everyone else's... play it cool.",
      ],
    },

    'zh-Hant': {
      'lang.aria': '語言',
      feedback: '給我意見！',

      'title.small': '一起玩',
      'title.lede': '每個人都會拿到一個秘密詞語……除了一個鬼鬼祟祟的傢伙，他拿到的詞<i>不一樣</i>。而且他自己完全不知道！',
      'title.go': '開始吧！',
      'title.fine': '{min}–{max} 位玩家 · 一部裝置 · 超好玩',

      'count.h': '有幾位玩家？',
      'count.lede': '快召集朋友！最少要 {min} 人，最多可以擠 {max} 人。',
      'count.where': '你們在哪裡玩？',
      'count.regionAria': '詞庫地區',
      'count.fewer': '減少玩家',
      'count.more': '增加玩家',
      'count.next': '下一步！',
      'count.tooFew': '最少要 {min} 人才好玩！',
      'count.tooMany': '最多 {max} 人啦，這是派對不是演唱會！',
      'region.UK': '英國',
      'region.US': '美國',
      'region.JP': '日本',
      'region.HK': '香港',

      'names.h': '誰在玩？',
      'names.lede': '輸入大家的名字！留空的話就會叫「玩家 3」之類的。隨意啦！',
      player: '玩家 {n}',
      'names.aria': '玩家 {n} 的名字',
      'names.back': '返回',
      'names.deal': '發詞語！',
      'names.dupe': '兩個「{name}」？好混亂！幫其中一個改個暱稱吧',

      'wipe.shhh': '噓！',
      'wipe.newWords': '新詞語！',
      'wipe.round': '第 {n} 回合！',
      'wipe.vote': '投票時間！',
      'wipe.tie': '平手！',
      'wipe.revote': '重新投票！',
      'wipe.dun': '登登登……',
      'wipe.crewWins': '平民獲勝！',
      'wipe.oddWins': '臥底獲勝！',

      'reroll.btn': '有人不認識自己的詞語？重新發詞',
      'reroll.confirm': '再按一次發新詞語',
      'reroll.toast': '新詞語已發好！大家再看一次。',

      peek: '偷看',
      hide: '收起',
      'secret.label': '你的秘密詞語是',
      'secret.category': '類別：',
      'secret.hint': '傳給下一位之前記得收起來！',

      'words.h': '噓……秘密詞語！',
      'words.lede': '把裝置傳下去。找到你的名字，按<b>偷看</b>看你的詞語，交出去之前按<b>收起</b>。不准偷看別人的——我們看著你喔！',
      'words.ready': '大家都看過了——開始！',
      'words.hideFirst': '先把詞語收起來，小鬼！',
      'words.allPeeked': '大家都看過了！',
      'words.progress': '{n}/{total} 人看過了——還差 {left} 人！',

      'modal.h': '忘記你的詞語？',
      'modal.lede': '沒關係，誰都會這樣。看完記得收起！',
      'modal.close': '沒問題了！',

      'statement.round': '第 {n} 回合',
      'statement.left': '剩下 {n} 人',
      'statement.h': '發言時間！',
      'statement.lede': '輪流說一句關於你的秘密詞語的<b>真話</b>。{quip}',
      'statement.starter': '<b>{name}</b> 先開始！',
      'statement.vote': '投票吧！',
      'statement.forgot': '忘記你的詞語？',

      'vote.h': '誰是臥底？',
      'vote.lede': '數三聲，大家一起指向你覺得在假裝的人！然後在這裡記票。1……2……3……',
      'vote.minus': '減少 {name} 的一票',
      'vote.plus': '給 {name} 加一票',
      'vote.lock': '確定！',
      'vote.tooMany': '只有 {max} 票——每人一票！',
      'vote.allIn': '票都投完了！準備好就確定吧',
      'vote.progress': '已點算 {total}/{count} 票——還差 {left} 票',

      'tie.h': '平手！',
      'tie.lede': '{names} 票數相同！來<b>辯論一下</b>吧！說出你的理由、互相吐槽，然後決定誰要出局。',
      'tie.and': '和',
      'tie.comma': '、',
      'tie.fine': '大家同意之後，按一下要淘汰的人：',
      'tie.revote': '算了，重新投票吧',

      'reveal.lede': '票數出來了……大家決定了……',
      'reveal.out': '出局了！',
      'reveal.aria': '揭曉中……',
      'reveal.odd': '就是臥底！',
      'reveal.notOdd': '不是臥底',
      'reveal.caught': '猜中了！抓到那個鬼鬼祟祟的傢伙！',
      'reveal.lastTwo': '糟糕……只剩下兩個人了……',
      'reveal.still': '哎呀！臥底還在你們之中……',
      'reveal.seeWho': '看看誰贏了',
      'reveal.uhoh': '糟了……',
      'reveal.next': '進入第 {n} 回合！',

      'over.crew': '平民獲勝！',
      'over.odd': '臥底獲勝！',
      'over.crewLede': '你們揪出了 <b>{name}</b>！偵探功力一流！',
      'over.oddLede': '<b>{name}</b> 騙倒了所有人！鞠個躬吧，你這個厲害的小鬼。',
      'over.crewWord': '平民的詞語',
      'over.oddWord': '{name} 的詞語',
      'over.vs': 'VS',
      'over.again': '再玩一次！',
      'over.change': '更換玩家',

      'cat.Food': '食物',
      'cat.Drink': '飲品',
      'cat.Brand': '品牌',
      'cat.Place': '地方',
      'cat.Animal': '動物',
      'cat.Nature': '大自然',
      'cat.Person': '人物',
      'cat.Character': '角色',
      'cat.Object': '物品',
      'cat.Transport': '交通工具',
      'cat.Activity': '活動',
      'cat.Event': '場合',

      quips: [
        '要聰明點——太明顯會被臥底猜到，太含糊又會被懷疑！',
        '低調一點！要讓隊友點頭，不要讓臥底聽懂。',
        '小提示：如果覺得你的詞語跟大家有點不一樣……保持冷靜。',
      ],
    },

    'zh-Hans': {
      'lang.aria': '语言',
      feedback: '给我意见！',

      'title.small': '一起玩',
      'title.lede': '每个人都会拿到一个秘密词语……除了一个鬼鬼祟祟的家伙，他拿到的词<i>不一样</i>。而且他自己完全不知道！',
      'title.go': '开始吧！',
      'title.fine': '{min}–{max} 位玩家 · 一台设备 · 超好玩',

      'count.h': '有几位玩家？',
      'count.lede': '快叫上朋友！最少要 {min} 人，最多可以挤 {max} 人。',
      'count.where': '你们在哪里玩？',
      'count.regionAria': '词库地区',
      'count.fewer': '减少玩家',
      'count.more': '增加玩家',
      'count.next': '下一步！',
      'count.tooFew': '最少要 {min} 人才好玩！',
      'count.tooMany': '最多 {max} 人啦，这是派对不是演唱会！',
      'region.UK': '英国',
      'region.US': '美国',
      'region.JP': '日本',
      'region.HK': '香港',

      'names.h': '谁在玩？',
      'names.lede': '输入大家的名字！留空的话就会叫“玩家 3”之类的。随意啦！',
      player: '玩家 {n}',
      'names.aria': '玩家 {n} 的名字',
      'names.back': '返回',
      'names.deal': '发词语！',
      'names.dupe': '两个“{name}”？好混乱！给其中一个起个昵称吧',

      'wipe.shhh': '嘘！',
      'wipe.newWords': '新词语！',
      'wipe.round': '第 {n} 回合！',
      'wipe.vote': '投票时间！',
      'wipe.tie': '平局！',
      'wipe.revote': '重新投票！',
      'wipe.dun': '登登登……',
      'wipe.crewWins': '平民获胜！',
      'wipe.oddWins': '卧底获胜！',

      'reroll.btn': '有人不认识自己的词语？重新发词',
      'reroll.confirm': '再点一次发新词语',
      'reroll.toast': '新词语已发好！大家再看一次。',

      peek: '偷看',
      hide: '收起',
      'secret.label': '你的秘密词语是',
      'secret.category': '类别：',
      'secret.hint': '传给下一位之前记得收起来！',

      'words.h': '嘘……秘密词语！',
      'words.lede': '把设备传下去。找到你的名字，点<b>偷看</b>看你的词语，交出去之前点<b>收起</b>。不许偷看别人的——我们盯着你呢！',
      'words.ready': '大家都看过了——开始！',
      'words.hideFirst': '先把词语收起来，小机灵鬼！',
      'words.allPeeked': '大家都看过了！',
      'words.progress': '{n}/{total} 人看过了——还差 {left} 人！',

      'modal.h': '忘记你的词语？',
      'modal.lede': '没关系，谁都会这样。看完记得收起！',
      'modal.close': '没问题了！',

      'statement.round': '第 {n} 回合',
      'statement.left': '剩下 {n} 人',
      'statement.h': '发言时间！',
      'statement.lede': '轮流说一句关于你的秘密词语的<b>真话</b>。{quip}',
      'statement.starter': '<b>{name}</b> 先开始！',
      'statement.vote': '投票吧！',
      'statement.forgot': '忘记你的词语？',

      'vote.h': '谁是卧底？',
      'vote.lede': '数到三，大家一起指向你觉得在装的人！然后在这里记票。1……2……3……',
      'vote.minus': '减少 {name} 的一票',
      'vote.plus': '给 {name} 加一票',
      'vote.lock': '确定！',
      'vote.tooMany': '只有 {max} 票——每人一票！',
      'vote.allIn': '票都投完了！准备好就确定吧',
      'vote.progress': '已统计 {total}/{count} 票——还差 {left} 票',

      'tie.h': '平局！',
      'tie.lede': '{names} 票数相同！来<b>辩论一下</b>吧！说出你的理由、互相吐槽，然后决定谁出局。',
      'tie.and': '和',
      'tie.comma': '、',
      'tie.fine': '大家同意之后，点一下要淘汰的人：',
      'tie.revote': '算了，重新投票吧',

      'reveal.lede': '票数出来了……大家决定了……',
      'reveal.out': '出局了！',
      'reveal.aria': '揭晓中……',
      'reveal.odd': '就是卧底！',
      'reveal.notOdd': '不是卧底',
      'reveal.caught': '猜中了！抓到那个鬼鬼祟祟的家伙！',
      'reveal.lastTwo': '糟糕……只剩下两个人了……',
      'reveal.still': '哎呀！卧底还在你们中间……',
      'reveal.seeWho': '看看谁赢了',
      'reveal.uhoh': '糟了……',
      'reveal.next': '进入第 {n} 回合！',

      'over.crew': '平民获胜！',
      'over.odd': '卧底获胜！',
      'over.crewLede': '你们揪出了 <b>{name}</b>！侦探功力一流！',
      'over.oddLede': '<b>{name}</b> 骗倒了所有人！鞠个躬吧，你这个厉害的家伙。',
      'over.crewWord': '平民的词语',
      'over.oddWord': '{name} 的词语',
      'over.vs': 'VS',
      'over.again': '再玩一次！',
      'over.change': '更换玩家',

      'cat.Food': '食物',
      'cat.Drink': '饮品',
      'cat.Brand': '品牌',
      'cat.Place': '地方',
      'cat.Animal': '动物',
      'cat.Nature': '大自然',
      'cat.Person': '人物',
      'cat.Character': '角色',
      'cat.Object': '物品',
      'cat.Transport': '交通工具',
      'cat.Activity': '活动',
      'cat.Event': '场合',

      quips: [
        '要聪明点——太明显会被卧底猜到，太含糊又会被怀疑！',
        '低调一点！要让队友点头，别让卧底听懂。',
        '小提示：如果觉得你的词语跟大家有点不一样……保持冷静。',
      ],
    },

    ja: {
      'lang.aria': '言語',
      feedback: '感想を送ってね！',

      'title.small': 'さあ遊ぼう',
      'title.lede': 'みんなに秘密のお題が配られます……でも、こっそり一人だけ<i>ちがう</i>お題をもらった人が。しかも本人は気づいていない！',
      'title.go': 'はじめよう！',
      'title.fine': '{min}〜{max}人 · 端末1台 · ワイワイ必至',

      'count.h': '何人で遊ぶ？',
      'count.lede': '仲間を集めよう！最低{min}人、最大{max}人まで遊べるよ。',
      'count.where': 'どこで遊ぶ？',
      'count.regionAria': 'お題の地域',
      'count.fewer': '人数を減らす',
      'count.more': '人数を増やす',
      'count.next': '次へ！',
      'count.tooFew': '最低{min}人は必要だよ！',
      'count.tooMany': '{max}人が最大！パーティーであってスタジアムじゃないよ！',
      'region.UK': 'イギリス',
      'region.US': 'アメリカ',
      'region.JP': '日本',
      'region.HK': '香港',

      'names.h': '誰が遊ぶ？',
      'names.lede': '名前を入れてね！空欄なら「プレイヤー3」みたいになるよ。気楽にどうぞ！',
      player: 'プレイヤー{n}',
      'names.aria': 'プレイヤー{n}の名前',
      'names.back': '戻る',
      'names.deal': 'お題を配る！',
      'names.dupe': '「{name}」が2人？ややこしい！どちらかにあだ名をつけてね',

      'wipe.shhh': 'シーッ！',
      'wipe.newWords': '新しいお題！',
      'wipe.round': 'ラウンド{n}！',
      'wipe.vote': '投票タイム！',
      'wipe.tie': '同点！',
      'wipe.revote': '再投票！',
      'wipe.dun': 'ドゥン・ドゥン・ドゥーン……',
      'wipe.crewWins': 'みんなの勝ち！',
      'wipe.oddWins': '仲間はずれの勝ち！',

      'reroll.btn': 'お題がわからない人がいる？配り直す',
      'reroll.confirm': 'もう一度タップで新しいお題',
      'reroll.toast': '新しいお題を配ったよ！もう一度みんな確認してね。',

      peek: '見る',
      hide: '隠す',
      'secret.label': 'あなたのお題は',
      'secret.category': 'カテゴリー：',
      'secret.hint': '次の人に渡す前に隠してね！',

      'words.h': 'ナイショのお題！',
      'words.lede': '端末を回してね。自分の名前を見つけて<b>見る</b>をタップ、渡す前に<b>隠す</b>をタップ。人のを覗くのはナシ——見てるからね！',
      'words.ready': '全員見た——スタート！',
      'words.hideFirst': '先にお題を隠して！',
      'words.allPeeked': '全員確認したよ！',
      'words.progress': '{n}/{total}人が確認——あと{left}人！',

      'modal.h': 'お題を忘れた？',
      'modal.lede': '大丈夫、よくあること。見たら隠してね！',
      'modal.close': 'OK！',

      'statement.round': 'ラウンド{n}',
      'statement.left': '残り{n}人',
      'statement.h': 'トークタイム！',
      'statement.lede': '順番に、自分のお題について<b>本当のこと</b>を一つずつ言おう。{quip}',
      'statement.starter': '<b>{name}</b>からスタート！',
      'statement.vote': '投票しよう！',
      'statement.forgot': 'お題を忘れた？',

      'vote.h': '仲間はずれは誰？',
      'vote.lede': 'せーので、怪しいと思う人を指さそう！それからここで票を数えてね。1……2……3……',
      'vote.minus': '{name}の票を1つ減らす',
      'vote.plus': '{name}に1票追加',
      'vote.lock': '決定！',
      'vote.tooMany': '票は{max}票だけ——1人1票！',
      'vote.allIn': '全員投票したよ！準備ができたら決定しよう',
      'vote.progress': '{total}/{count}票——あと{left}票',

      'tie.h': '同点！',
      'tie.lede': '{names}が同点！<b>話し合い</b>で決めよう！主張して、ツッコんで、誰を追放するか決めてね。',
      'tie.and': 'と',
      'tie.comma': '、',
      'tie.fine': 'みんなで決めたら、追放する人をタップ：',
      'tie.revote': 'やっぱり再投票しよう',

      'reveal.lede': '投票の結果……みんなが選んだのは……',
      'reveal.out': '追放！',
      'reveal.aria': '発表中……',
      'reveal.odd': '仲間はずれだった！',
      'reveal.notOdd': '仲間はずれじゃなかった',
      'reveal.caught': '大正解！こっそり者を見つけたね！',
      'reveal.lastTwo': 'まずい……残りは2人だけ……',
      'reveal.still': 'あらら！仲間はずれはまだこの中に……',
      'reveal.seeWho': '勝者を見る',
      'reveal.uhoh': 'やばい……',
      'reveal.next': 'ラウンド{n}へ！',

      'over.crew': 'みんなの勝ち！',
      'over.odd': '仲間はずれの勝ち！',
      'over.crewLede': '<b>{name}</b>を見破った！名探偵ぶりがお見事！',
      'over.oddLede': '<b>{name}</b>がみんなをだましきった！お見事、一礼どうぞ。',
      'over.crewWord': 'みんなのお題',
      'over.oddWord': '{name}のお題',
      'over.vs': 'VS',
      'over.again': 'もう一回！',
      'over.change': 'プレイヤーを変える',

      'cat.Food': '食べ物',
      'cat.Drink': '飲み物',
      'cat.Brand': 'ブランド',
      'cat.Place': '場所',
      'cat.Animal': '動物',
      'cat.Nature': '自然',
      'cat.Person': '人',
      'cat.Character': 'キャラクター',
      'cat.Object': 'モノ',
      'cat.Transport': '乗り物',
      'cat.Activity': 'アクティビティ',
      'cat.Event': 'イベント',

      quips: [
        'うまくやろう——わかりやすすぎると仲間はずれにバレるし、ぼかしすぎると怪しまれる！',
        'こっそりね！仲間にはうなずいてもらって、仲間はずれには気づかせないように。',
        'ヒント：自分のお題がみんなとちょっと違う気がしたら……平静を装おう。',
      ],
    },
  };

  const KEY = 'oddball.lang';
  let lang = 'en';

  // Use a saved choice if there is one, otherwise guess from the browser's languages.
  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && LANGS[saved]) return saved;
    } catch (e) {}
    for (const raw of navigator.languages || [navigator.language || 'en']) {
      const l = String(raw).toLowerCase();
      if (l.startsWith('ja')) return 'ja';
      if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-Hant' : 'zh-Hans';
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }

  function set(code) {
    if (!LANGS[code]) return;
    lang = code;
    document.documentElement.lang = LANGS[code].html;
    try {
      localStorage.setItem(KEY, code);
    } catch (e) {}
  }

  function t(key, vars = {}) {
    const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
    return String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  }

  const list = (key) => STRINGS[lang][key] || STRINGS.en[key] || [];

  lang = detect();
  document.documentElement.lang = LANGS[lang].html;

  return { LANGS, t, list, set, get lang() { return lang; } };
})();
