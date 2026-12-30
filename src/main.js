import Phaser from 'phaser';
import TitleMenu from './scenes/TitleMenu.js';
import GameMenu from './scenes/GameMenu.js';
import RecruitmentScene from './scenes/RecruitmentScene.js';
import OpeningWar from './scenes/OpeningWar.js';
import Level1 from './scenes/Level1.js';
import YanmenNavigation from './scenes/YanmenNavigation.js';
import YanmenMap, { JinyangReturn, HuoyiApproach, ChanganApproach } from './scenes/YanmenMap.js';
import YanmenWall from './scenes/YanmenWall.js';
import CampOutIntro from './scenes/CampOutIntro.js';
import CampInScene from './scenes/CampInScene.js';
import AdviceScene from './scenes/AdviceScene.js';
import NightCampCutscene from './scenes/NightCampCutscene.js';
import Battle1 from './scenes/Battle1.js';
import ResultsScene from './scenes/ResultsScene.js';
import JinyangGathering from './scenes/JinyangGathering.js';
import JinyangRoomScene from './scenes/JinyangRoomScene.js';
import { JinyangPrisonEntrance, JinyangPrisonTalk } from './scenes/JinyangPrisonScenes.js';
import JinyangPrisonReflection from './scenes/JinyangPrisonReflection.js';
import LiyuanResidence from './scenes/LiyuanResidence.js';
import JinyangCityConversation from './scenes/JinyangCityConversation.js';
import JinyangUprising from './scenes/JinyangUprising.js';
import Level3 from './scenes/Level3.js';
import HuoyiFormation from './scenes/HuoyiFormation.js';
import HuoyiCouncil from './scenes/HuoyiCouncil.js';
import HuoyiMap from './scenes/HuoyiMap.js';
import HuoyiChallenge from './scenes/HuoyiChallenge.js';
import HuoyiSortie from './scenes/HuoyiSortie.js';
import HuoyiBattle from './scenes/HuoyiBattle.js';
import HuoyiOutcome from './scenes/HuoyiOutcome.js';
import HuoyiNavigation from './scenes/HuoyiNavigation.js';
import Level4, { HedongMap, HedongAftermath } from './scenes/Level4.js';
import HedongCouncil from './scenes/HedongCouncil.js';
import JingyangMarch from './scenes/JingyangMarch.js';
import JingyangCouncil from './scenes/JingyangCouncil.js';
import ChanganAssault from './scenes/ChanganAssault.js';
import ImperialEdict from './scenes/ImperialEdict.js';
import JiangduCoup from './scenes/JiangduCoup.js';
import TangCoronation from './scenes/TangCoronation.js';
import Level5 from './scenes/Level5.js';
import GaozhiDiscussion from './scenes/GaozhiDiscussion.js';
import { loadGameFont } from './ui/gameFont.js';
import { installProgress } from './progress.js';
import './style.css';

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const ALL_SCENES = [TitleMenu, RecruitmentScene, OpeningWar, Level1, YanmenMap, YanmenWall, CampOutIntro, CampInScene,
  AdviceScene, NightCampCutscene, Battle1, ResultsScene, JinyangReturn, JinyangGathering, JinyangRoomScene, JinyangPrisonEntrance,
  JinyangPrisonTalk, JinyangPrisonReflection, LiyuanResidence, JinyangCityConversation, JinyangUprising, HuoyiApproach,
  Level3, HuoyiFormation, HuoyiCouncil, HuoyiMap, HuoyiChallenge, HuoyiSortie, HuoyiBattle, HuoyiOutcome, HuoyiNavigation,
  ChanganApproach, Level4, HedongMap, HedongAftermath, HedongCouncil, JingyangMarch, JingyangCouncil, ChanganAssault, ImperialEdict,
  JiangduCoup, TangCoronation, Level5, GaozhiDiscussion, YanmenNavigation];

function startAt(scene, entry = scene) {
  return [entry, ...ALL_SCENES.filter(other => other !== scene)];
}

const params = new URLSearchParams(window.location.search);
const chapterEntries = new Map([
  ['jinyang_gathering', JinyangGathering],
  ['2.2', JinyangRoomScene], ['2.3', JinyangPrisonEntrance], ['2.4', JinyangPrisonTalk],
  ['2.5', LiyuanResidence], ['2.6', JinyangCityConversation], ['2.7', JinyangUprising],
  ['3.3', Level3], ['4.4', Level4], ['5.5', Level5],
]);
const firstScene = chapterEntries.get(params.get('chapter'));
let sceneOrder = firstScene ? startAt(firstScene) : ALL_SCENES;
let devSections;
let requestedSectionId = null;

if (import.meta.env.DEV) {
  const jinyangChapter = '2.2·晉陽起兵';
  const huoyiChapter = '3.3·霍邑之戰';
  const guanzhongChapter = '4.4·入主關中';
  devSections = [
    { id: 'title_menu', label: '遊戲首頁', chapter: '序幕', scene: TitleMenu },
    { id: 'changan_recruitment', label: '長安招兵', scene: RecruitmentScene },
    { id: 'history_intro', label: '歷史背景介紹', scene: OpeningWar },
    { id: 'chapter1_title', label: '第一關標題', scene: Level1 },
    { id: 'jinyang_map', label: '晉陽地圖', scene: YanmenMap },
    { id: 'yanmen_wall', label: '雁門城牆', scene: YanmenWall },
    { id: 'camp_out_intro', label: '夜間軍營初始場景', scene: CampOutIntro },
    { id: 'camp_reflection', label: '軍營沉思', scene: CampOutIntro, enter: scene => scene.showCampReflection() },
    { id: 'meet_general_yun', label: '見雲將軍', scene: CampOutIntro, enter: scene => scene.showGeneralOverview() },
    { id: 'camp_in', label: '軍帳內場景', scene: CampInScene },
    { id: 'yanmen_intro', label: '雁門之圍過場', scene: NightCampCutscene },
    { id: 'battle1', label: '戰鬥一·開篇', scene: Battle1 },
    { id: 'battle1_dodge', label: '戰鬥一·躲避', scene: Battle1, enter: scene => scene.startDodgePhase() },
    { id: 'battle1_counter', label: '戰鬥一·回擊', scene: Battle1, enter: scene => scene.startCounterPhase() },
    { id: 'battle1_reinforcements', label: '戰鬥一·援軍', scene: Battle1, enter: scene => scene.startReinforcements() },
    { id: 'results_unrest', label: '亂世死', group: '結算頁面', scene: ResultsScene, outcome: 'unrest' },
    { id: 'results_dodge', label: '戰死（躲避・一星）', group: '結算頁面', scene: ResultsScene, outcome: 'dodge' },
    { id: 'results_sortie', label: '戰死（援軍・二星）', group: '結算頁面', scene: ResultsScene, outcome: 'sortie' },
    { id: 'results_survived', label: '存活', group: '結算頁面', scene: ResultsScene, outcome: 'survived' },
    { id: 'jinyang_return', label: '返回晉陽', scene: JinyangReturn },
    { id: 'jinyang_gathering', label: '廣結豪俊', chapter: jinyangChapter, scene: JinyangGathering },
    { id: 'jinyang_report', label: '親兵來報', chapter: jinyangChapter, scene: JinyangRoomScene },
    { id: 'jinyang_prison', label: '走進牢房', chapter: jinyangChapter, scene: JinyangPrisonEntrance },
    { id: 'jinyang_prison_talk', label: '獄中對談', chapter: jinyangChapter, scene: JinyangPrisonTalk },
    { id: 'jinyang_prison_reflection', label: '獄中思考', chapter: jinyangChapter, scene: JinyangPrisonTalk, enter: scene => scene.startReflection() },
    { id: 'liyuan_residence', label: '李淵府內交談', chapter: jinyangChapter, scene: LiyuanResidence },
    { id: 'jinyang_city_conversation', label: '城內交談', chapter: jinyangChapter, scene: JinyangCityConversation },
    { id: 'jinyang_uprising', label: '大舉義兵', chapter: jinyangChapter, scene: JinyangUprising },
    { id: 'huoyi_approach', label: '晉陽出征', chapter: jinyangChapter, scene: HuoyiApproach },
    { id: 'huoyi_route', label: '進軍霍邑', chapter: huoyiChapter, scene: Level3 },
    { id: 'huoyi_title', label: '秋雨阻軍', chapter: huoyiChapter, scene: Level3, enter: scene => scene.startPage('huoyi-road') },
    { id: 'huoyi_cart', label: '糧車陷泥', chapter: huoyiChapter, scene: Level3, enter: scene => scene.startPage('huoyi-cart') },
    { id: 'huoyi_march', label: '冒雨行軍', chapter: huoyiChapter, scene: Level3, enter: scene => scene.startPage('huoyi-march') },
    { id: 'huoyi_camp', label: '雨營議進退', chapter: huoyiChapter, scene: Level3, enter: scene => scene.startPage('huoyi-camp') },
    { id: 'huoyi_formation', label: '霍邑列陣', chapter: huoyiChapter, scene: HuoyiFormation },
    { id: 'huoyi_council', label: '城前議策', chapter: huoyiChapter, scene: HuoyiCouncil },
    { id: 'huoyi_map', label: '霍邑形勢圖', chapter: huoyiChapter, scene: HuoyiMap },
    { id: 'huoyi_challenge', label: '城下叫陣（部署一、二）', chapter: huoyiChapter, scene: HuoyiChallenge, outcome: 1 },
    { id: 'huoyi_sortie', label: '宋老生出城列陣', chapter: huoyiChapter, scene: HuoyiSortie },
    { id: 'huoyi_battle_1', label: '城東合圍（部署一）', chapter: huoyiChapter, scene: HuoyiBattle, outcome: 1 },
    { id: 'huoyi_battle_2', label: '城東突圍（部署二）', chapter: huoyiChapter, scene: HuoyiBattle, outcome: 2 },
    { id: 'huoyi_defense', label: '宋老生堅守（部署三）', chapter: huoyiChapter, scene: HuoyiChallenge, outcome: 3 },
    { id: 'huoyi_win_1', label: '結局一 · 斬宋老生', chapter: huoyiChapter, scene: HuoyiOutcome, outcome: 1 },
    { id: 'huoyi_win_2', label: '結局二 · 宋老生突圍', chapter: huoyiChapter, scene: HuoyiOutcome, outcome: 2 },
    { id: 'changan_approach', label: '進軍長安', chapter: huoyiChapter, scene: ChanganApproach },
    { id: 'guanzhong_intro', label: '城樓唐旗', chapter: guanzhongChapter, scene: Level4 },
    { id: 'hedong_map', label: '河東形勢圖', chapter: guanzhongChapter, scene: HedongMap },
    { id: 'hedong_aftermath', label: '河東戰後', chapter: guanzhongChapter, scene: HedongAftermath },
    { id: 'hedong_council', label: '軍帳議策', chapter: guanzhongChapter, scene: HedongCouncil },
    { id: 'jingyang_march', label: '涇陽會師', chapter: guanzhongChapter, scene: JingyangMarch },
    { id: 'jingyang_council', label: '涇陽議事', chapter: guanzhongChapter, scene: JingyangCouncil },
    { id: 'jingyang_orders', label: '關中部署', chapter: guanzhongChapter, scene: JingyangCouncil, enter: scene => scene.startOrders() },
    { id: 'changan_assault', label: '長安會師', chapter: guanzhongChapter, scene: ChanganAssault },
    { id: 'imperial_edict', label: '大殿宣詔', chapter: guanzhongChapter, scene: ImperialEdict },
    { id: 'jiangdu_coup', label: '江都宮變', chapter: guanzhongChapter, scene: JiangduCoup },
    { id: 'yuan_letter', label: '李淵接信', chapter: guanzhongChapter, scene: JiangduCoup, enter: scene => scene.receiveLetter() },
    { id: 'tang_coronation', label: '登基大典', chapter: guanzhongChapter, scene: TangCoronation },
    { id: 'gaozhi_intro', label: '涇州軍情', chapter: '第五關', scene: Level5 },
    { id: 'gaozhi_tent', label: '高墌軍帳', chapter: '第五關', scene: Level5, enter: scene => scene.showTent() },
    { id: 'gaozhi_discussion', label: '帳外議兵', chapter: '第五關', scene: GaozhiDiscussion },
  ];

  if (params.get('dev') === '1') {
    requestedSectionId = params.get('section');
    const requestedSection = devSections.find((section) => section.id === requestedSectionId);
    if (requestedSection) {
      const initialArgument = requestedSection.outcome ?? requestedSection.enter;
      sceneOrder = startAt(requestedSection.scene,
        initialArgument ? new requestedSection.scene(initialArgument) : requestedSection.scene);
    }
  }
}

const gameConfig = {
  callbacks: {
    postBoot(game) {
      installProgress(game);
      // Let the first scene finish loading the shared paper before launching the HUD.
      const first = game.scene.scenes[0];
      const launchMenu = () => first.scene.launch('GameMenu');
      if (first.sys.isActive()) launchMenu();
      else first.sys.events.once(Phaser.Scenes.Events.CREATE, launchMenu);
    },
  },
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#080a0e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: true,
  },
  scene: [...sceneOrder, GameMenu],
};

// Phaser measures and caches text when a scene creates it, including direct section previews.
const menuFont = new URL('../assets/title/TianceKai.woff', import.meta.url).href;
Promise.all([
  loadGameFont().catch(() => console.warn('無法載入褚體，已使用系統字型。')),
  new FontFace('TianceKai', `url("${menuFont}")`).load().then(face => document.fonts.add(face))
    .catch(() => console.warn('無法載入選單楷體，已使用系統字型。')),
])
  .then(() => new Phaser.Game(gameConfig));

if (import.meta.env.DEV) {
  import('./dev/sectionPreview.js').then(({ mountSectionPreviewMenu }) => {
    mountSectionPreviewMenu(devSections, requestedSectionId);
  });
}
