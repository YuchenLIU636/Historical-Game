// Each entry points to two stills of the same text-bearing moment.
export const chapters = [
  { name: '招兵與出征', pages: [
    ['recruitment', '長安招兵', '大業十一年，朝廷大量募兵\n是否選擇參軍？\n是　否'],
    ['history', '歷史背景介紹', '大業十一年，隋煬帝楊廣在巡幸北塞時，突厥始畢可汗率十萬大軍密謀襲擊聖駕。此時十萬大軍圍城於雁門。\n點擊進入關卡'],
    ['chapter-title', '第一關標題', '第一關：雁門之圍'],
    ['wall-narration', '城牆旁白', '此時隋煬帝車駕正在雁門，官軍不敵，隋煬帝被圍困在雁門城中。'],
    ['wall-rescue', '皇帝求援', '收到皇帝求援，隨軍出征'],
  ]},
  { name: '夜間軍營', pages: [
    ['camp-target', '營外目標', '......\n請走到目標點位'],
    ['camp-soldier-1', '左哨兵 · 雁門受困', '聽說了嗎，現在聖上正被圍困在雁門城內。'],
    ['camp-soldier-2', '右哨兵 · 援軍未到', '對啊，目前只有我們，其他援軍還沒到呢。'],
    ['camp-soldier-3', '左哨兵 · 破解之策', '哎，也不知道現在將軍想到破解之策了沒有。'],
    ['camp-soldier-4', '左哨兵 · 凶多吉少', '這次恐怕凶多吉少咯。'],
    ['camp-soldier-5', '右哨兵 · 晦氣話', '嘖，別說這些晦氣話。'],
    ['camp-entry', '雲定興與進帳提示', '？？？\n按空格進帳'],
    ['camp-hint', '帳內提示', '提示：請走到雲定興將軍面前進行交談'],
    ['camp-advice', '向將軍獻策', '點擊／空格給將軍獻策'],
  ]},
  { name: '獻策與退敵', pages: [
    ['advice-wall', '李世民 · 分析軍情', '始畢可汗敢率大軍圍困陛下，必定是認為我軍在倉促間沒有援兵。'],
    ['advice-day', '李世民 · 白日旌旗', '我們只需大張聲勢，白天時引旌旗綿延數十里，'],
    ['advice-night', '李世民 · 夜擂軍鼓', '我們只需大張聲勢，白天時引旌旗綿延數十里，晚上時不斷擂響軍鼓，讓敵軍以為我方的大量援軍已至。'],
    ['advice-conclusion', '李世民 · 望風而逃', '敵方不知我方虛實，自然會望風而逃。'],
    ['advice-approval', '雲定興 · 應允', '此計甚好！'],
    ['yanmen-soldier-1', '突厥士兵 · 旌旗蔽日', '這白天旌旗蔽日，晚上擂鼓隆隆，'],
    ['yanmen-soldier-2', '突厥士兵 · 疑見援兵', '難道隋的援兵到了？'],
    ['yanmen-soldier-3', '突厥士兵 · 決意撤退', '敵方大軍都來了，我們趕緊撤退吧！'],
  ]},
  { name: '戰鬥一', pages: [
    ['battle-pursuit', '李世民 · 追擊', '他們在撤退！\n我們趕緊追擊！'],
    ['battle-start', '開始戰鬥', '點擊／空格開始戰鬥'],
    ['battle-dodge', '躲避敵軍', 'W/S　躲避敵軍攻擊｜00:10'],
    ['battle-weapon', '選擇武器', '敵軍正在撤退，趁現在反擊！\n弓箭（五箭）\n點擊選擇武器'],
    ['battle-counter', '弓箭反擊', '弓箭反擊　W/S　調整站位　SPACE　長按蓄力・鬆開放箭　00:15\n剩餘箭數　蓄力'],
    ['battle-reinforcements', '配合援軍', '請配合援軍出擊\n點擊／空格'],
    ['battle-sortie', '隨援軍出擊', '隨援軍出擊　00:15　W/A/S/D　移動　K/L/J　近身拼殺'],
  ]},
  { name: '結算', pages: [
    ['results-unrest', '亂世死', '死於戰亂／饑荒。'],
    ['results-dodge', '戰死 · 一星', '恭喜救駕成功！\n獲得「英勇就義」稱號'],
    ['results-sortie', '戰死 · 二星', '恭喜救駕成功！\n獲得「英勇就義」稱號'],
    ['results-survived', '存活 · 三星', '恭喜擊退敵軍，俘虜敵軍2000人，救駕成功！\n獲得「智勇雙全」稱號'],
  ]},
];

// Older bookmarks from the playable font preview now open the matching still.
export const legacySections = {
  changan_recruitment: 'recruitment', history_intro: 'history', chapter1_title: 'chapter-title',
  yanmen_wall: 'wall-narration', camp_out_intro: 'camp-target', camp_in: 'camp-hint',
  yanmen_intro: 'yanmen-soldier-1', battle1: 'battle-pursuit', battle1_dodge: 'battle-dodge',
  battle1_counter: 'battle-weapon', battle1_reinforcements: 'battle-reinforcements',
  results_unrest: 'results-unrest', results_dodge: 'results-dodge', results_sortie: 'results-sortie',
  results_survived: 'results-survived',
};
