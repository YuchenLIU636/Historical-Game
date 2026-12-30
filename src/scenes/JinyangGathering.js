import Phaser from 'phaser';
import { preloadParchment } from '../ui/parchment.js';
import { addClearedDesk } from './jinyangClearedDesk.js';
import { layOutGatheringScroll } from './jinyangGatheringScroll.js';
import { preloadGatheringFlight } from './jinyangGatheringFlight.js';
import { addJinyangNameplate, preloadJinyangNameplate } from './jinyangNameplate.js';

const ROOM = 'jinyang-lee-in-room';
const NIGHT_FIGURE = 'jinyang-seated-lee-night';
const FIGURE_AREA = { x: 948, y: 474, width: 145, height: 394 };

// Source-image coordinates. The separate lower silhouette sits behind the table rail;
// the gaps along the upper silhouette leave the three cups in the foreground.
const FIGURE = new Path2D(`
  M 986 509
  C 987 500 988 488 995 484 C 1000 478 1007 480 1018 480
  C 1028 479 1035 476 1043 478 C 1055 479 1058 492 1058 510
  C 1073 521 1083 542 1084 567 C 1086 580 1084 598 1081 606
  C 1078 615 1071 620 1062 621 C 1060 632 1051 642 1043 647
  C 1048 650 1054 654 1057 660 L 1054 663
  C 1066 679 1075 703 1082 720 C 1086 731 1088 745 1086 754 L 1085 762
  C 1079 761 1078 763 1076 766 Q 1070 766 1068 770 Q 1067 773 1066 780
  L 1043 780 Q 1047 775 1047 772 Q 1048 768 1041 768
  Q 1026 767 1012 768 Q 1005 768 1005 772 Q 1005 775 1009 780
  L 988 780 Q 991 774 990 770 Q 990 766 985 765 Q 979 763 971 764 L 966 764
  C 963 762 961 755 960 751 C 957 737 960 724 964 714
  C 970 698 980 677 990 664 Q 998 654 1010 648
  C 996 646 988 639 983 630 L 980 623
  Q 966 621 963 611 Q 952 599 953 575
  C 951 551 960 528 975 517 Z
  M 978 819 Q 1028 828 1072 820 L 1072 833
  Q 1058 837 1041 838 Q 1021 840 1001 837 Q 987 836 975 833 Z
  M 990 836 Q 1005 839 1024 839 Q 1046 839 1059 836
  Q 1064 842 1062 851 Q 1062 859 1056 861 Q 1045 864 1032 862
  Q 1027 862 1024 856 Q 1020 863 1014 863 Q 1001 864 990 861
  Q 984 859 984 855 Q 983 846 986 840 Z
`);

function addNightLighting(scene, room) {
  const { x, y, width, height } = FIGURE_AREA;
  if (!scene.textures.exists(NIGHT_FIGURE)) {
    const texture = scene.textures.createCanvas(NIGHT_FIGURE, width, height);
    const ctx = texture.getContext();
    ctx.save();
    ctx.drawImage(room.texture.getSourceImage(), -x, -y);
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = 'rgba(128,128,128,0.35)';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'multiply';
    // Match LeeNight's muted face, with a little more light on the candle side.
    const light = ctx.createLinearGradient(0, 0, width, 0);
    light.addColorStop(0, '#b5b8bd');
    light.addColorStop(1, '#c5c7ca');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#fff';
    ctx.translate(-x, -y);
    ctx.fill(FIGURE);
    ctx.restore();
    texture.refresh();
  }
  const corner = room.getTopLeft();
  return scene.add.image(corner.x + x * room.scaleX, corner.y + y * room.scaleY, NIGHT_FIGURE)
    .setOrigin(0).setScale(room.scaleX);
}

export function preloadJinyangGathering(scene) {
  preloadParchment(scene);
  preloadJinyangNameplate(scene);
  preloadGatheringFlight(scene);
  if (!scene.textures.exists(ROOM)) {
    scene.load.image(ROOM, new URL('../../assets/2/LeeInRoom.png', import.meta.url).href);
  }
}

export default class JinyangGathering extends Phaser.Scene {
  constructor() {
    super('JinyangGathering');
  }

  preload() {
    preloadJinyangGathering(this);
  }

  create() {
    if (this.sys.isTransitionIn()) this.cameras.main.setAlpha(0);
    const { width, height } = this.scale;
    const room = this.add.image(width / 2, 0, ROOM).setOrigin(0.5, 0);
    // The imprint is on the lowest floor tiles. Frame the art above that strip.
    const cleanHeight = room.height - 72;
    room.setScale(Math.max(width / room.width, height / cleanHeight));
    const litFigure = addNightLighting(this, room);
    addClearedDesk(this, room, litFigure);
    addJinyangNameplate(this, litFigure, '李世民');
    layOutGatheringScroll(this, room);
  }
}
