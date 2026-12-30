import { beginPortraitConversation } from '../ui/portraitConversation.js';

const pages = [
  { speaker: 'yuan', lines: [
    '諸位將士、父老，今天下喪亂，',
    '陛下往江南而突厥屢次犯邊，',
    '蒼生困窮，百姓流離失所、骨肉分離。',
  ] },
  { speaker: 'yuan', lines: [
    '我李淵貴為唐國公兼太原留守，即深受陛下信任、百姓擁戴，',
    '此時若不救濟，總為上天所責。',
  ] },
  { speaker: 'yuan', lines: [
    '我今大舉義兵，欲安定天下，遠迎主上，救萬民於水火！',
    '凡我義師將士，當同心協力，建不世之功，定天下之太平！',
  ] },
];

export function beginUprisingSpeech(scene, stage, createPortrait, onFinished) {
  beginPortraitConversation(scene, {
    stage, pages, speakerNames: { yuan: '李淵' }, createPortrait, onReturnToStage: onFinished,
  });
}
