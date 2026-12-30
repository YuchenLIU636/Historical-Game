// The font folio owns the wording. Here a line is paired with its speaker and
// the matching camera frame. All layout values are in the game's 1280×720 space.
import { chapters } from '../pages.js';

const texts = new Map(chapters.flatMap(chapter => chapter.pages.map(([id, , text]) => [id, text])));
const speech = (id, title, speaker, layout, options = {}) => ({
  id, title, speaker, layout, text: texts.get(id), ...options,
});

export const groups = [
  { id: 'camp-overview', name: '軍營全景', entries: [
    speech('camp-target', '兩名哨兵低語', '兩名哨兵', 'whisper', { text: texts.get('camp-target').split('\n')[0] }),
    speech('camp-entry', '地圖桌前沉思', '雲定興', 'thought', { text: texts.get('camp-entry').split('\n')[0], thought: true }),
  ] },
  { id: 'camp-guards', name: '帳外偷聽', entries: [
    speech('camp-soldier-1', '雁門受困', '左哨兵', 'leftGuard', { breakAfter: ['聖上'] }),
    speech('camp-soldier-2', '援軍未到', '右哨兵', 'rightGuard', { breakAfter: ['我們，'] }),
    speech('camp-soldier-3', '破解之策', '左哨兵', 'leftGuard', { breakAfter: ['現在'] }),
    speech('camp-soldier-4', '凶多吉少', '左哨兵', 'leftGuard'),
    speech('camp-soldier-5', '晦氣話', '右哨兵', 'rightGuard'),
  ] },
  { id: 'strategy', name: '李世民獻策', entries: [
    speech('advice-wall', '城牆 · 分析軍情', '李世民', 'strategy', { image: 'advice-wall', breakAfter: ['陛下，'] }),
    speech('advice-day', '白晝 · 旌旗', '李世民', 'strategy', { image: 'advice-day', breakAfter: ['聲勢，'] }),
    speech('advice-night', '夜間 · 擂鼓', '李世民', 'strategy', { image: 'advice-night', breakAfter: ['數十里，','軍鼓，'] }),
    speech('advice-conclusion', '夜間 · 退敵之計', '李世民', 'strategy', { image: 'advice-night' }),
  ] },
  { id: 'general', name: '帳內應允', entries: [
    speech('advice-approval', '將軍應允', '雲定興', 'general'),
  ] },
  { id: 'yanmen', name: '雁門疑兵', entries: [
    speech('yanmen-soldier-1', '旌旗蔽日', '左方突厥士兵', 'enemyLeft', {breakAfter:['蔽日，']}),
    speech('yanmen-soldier-2', '疑見援兵', '左方突厥士兵', 'enemyLeft'),
    speech('yanmen-soldier-3', '決意撤退', '右方突厥士兵', 'enemyRight', {breakAfter:['來了，']}),
  ] },
  { id: 'battle', name: '騎馬追擊', entries: [
    speech('battle-pursuit', '下令追擊', '李世民', 'mounted'),
  ] },
];
// Browsing uses story order, even when two visits share the same scene tab.
const byId = new Map(groups.flatMap(group => group.entries.map(entry => [entry.id, entry])));
export const entries = [...texts.keys()].filter(id => byId.has(id)).map(id => byId.get(id));

// Width is fitted to the line up to the measured safe area. anchor marks the
// point just above the head; tipRatio controls which side the body opens onto.
export const layouts = {
  whisper: { image:'camp-target', anchor:[540,158], size:24.2, min:135, tipRatio:.50 },
  thought: { image:'camp-entry', anchor:[1125,457], size:25.3, min:145, tipRatio:.50 },
  leftGuard: { image:'camp-clean', anchor:[492,155], size:27.72, min:335, tipRatio:.64 },
  rightGuard: { image:'camp-clean', anchor:[656,179], size:27.72, min:335, tipRatio:.24 },
  strategy: { anchor:[257,573], size:28.6, min:485, left:288 },
  general: { image:'advice-approval', anchor:[938,269], size:28.6, min:215, tipRatio:.5 },
  enemyLeft: { image:'yanmen-night', anchor:[230,355], size:25.3, min:292, tipRatio:.42 },
  enemyRight: { image:'yanmen-night', anchor:[1034,355], size:25.3, min:350, tipRatio:.59 },
  mounted: { image:'battle-pursuit', anchor:[281,326], size:25.3, min:245, tipRatio:.25 },
};
