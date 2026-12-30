// Coordinates in LeeInRoom's 2048 × 1152 illustration. Each outline includes
// its vessel's contact shadow, stopping below the fingers and above the table lip.
const VESSELS = new Path2D(`
  M 960 767 Q 962 763 970 763 Q 981 762 989 764 Q 994 764 994 772
  Q 993 782 988 788 Q 982 791 970 789 Q 962 788 961 780 Q 960 773 960 767 Z
  M 1001 768 Q 1002 765 1010 765 Q 1027 764 1044 765 Q 1053 765 1052 774
  Q 1050 783 1042 789 Q 1036 791 1027 791 Q 1013 791 1006 784 Q 1000 778 1001 768 Z
  M 1064 771 Q 1064 765 1073 765 Q 1074 759 1079 757 Q 1084 755 1090 759
  Q 1097 760 1098 765 Q 1103 768 1101 776 Q 1101 786 1093 789
  Q 1082 791 1070 789 Q 1063 784 1064 771 Z
`);
const PATCH = { x: 952, y: 756, width: 155, height: 35 };
const KEY = 'jinyang-cleared-desk';

export function addClearedDesk(scene, room, litFigure) {
  const corner = room.getTopLeft();
  const { x, y, width, height } = PATCH;
  if (!scene.textures.exists(KEY)) {
    const texture = scene.textures.createCanvas(KEY, width, height);
    const ctx = texture.getContext();
    ctx.drawImage(room.texture.getSourceImage(), -x, -y);
    const figureCorner = litFigure.getTopLeft();
    ctx.drawImage(litFigure.texture.getSourceImage(),
      Math.round((figureCorner.x - corner.x) / room.scaleX) - x,
      Math.round((figureCorner.y - corner.y) / room.scaleY) - y);

    // Read the already lit scene so that the repaired robe has exactly the same
    // night colours. Sampling each scanline also carries the bench and tabletop
    // edges through the former cups, including their changes in light and grain.
    const source = ctx.getImageData(0, 0, width, height).data;
    const patch = ctx.createImageData(width, height);
    const sample = (sx, sy, channel) => source[((sy - y) * width + sx - x) * 4 + channel];
    const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
    for (let sy = y; sy < y + height; sy++) {
      for (let sx = x; sx < x + width; sx++) {
        const pixel = ((sy - y) * width + sx - x) * 4;
        // The sleeve on the candle side projects beyond the lap for a few pixels.
        const leftHem = 990 - 0.19 * (sy - 763);
        const rightHem = Math.max(1068, 1072 - 0.21 * (sy - 764), 1087 - 1.7 * (sy - 760));
        const insideRobe = Math.min(sx - leftHem, rightHem - sx);
        const grain = sx % 3;
        for (let channel = 0; channel < 3; channel++) {
          let colour;
          if (sy < 780) {
            const wood = mix(sample(955 + grain, sy, channel), sample(1101 + grain, sy, channel), (sx - 956) / 146);
            const cloth = sx < 1060
              ? mix(sample(999 + grain, sy, channel), sample(1050 + grain, sy, channel), (sx - 1000) / 51)
              : sample((sy < 764 ? 1074 : 1062) + grain, sy, channel);
            const ink = sample(990, 769, channel);
            colour = mix(wood, mix(ink, cloth, (insideRobe - 0.3) / 2), insideRobe + 0.8);
          } else {
            const [left, right] = sx < 997 ? [956, 996] : sx < 1060 ? [998, 1054] : [1061, 1101];
            colour = mix(sample(left + grain, sy, channel), sample(right + grain, sy, channel), (sx - left) / (right - left));
          }
          patch.data[pixel + channel] = colour;
        }
        patch.data[pixel + 3] = 255;
      }
    }
    ctx.putImageData(patch, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.translate(-x, -y);
    ctx.fillStyle = '#fff';
    ctx.fill(VESSELS);
    ctx.restore();
    texture.refresh();
  }
  return scene.add.image(corner.x + x * room.scaleX, corner.y + y * room.scaleY, KEY)
    .setOrigin(0).setScale(room.scaleX).setName('jinyang-cleared-desk');
}
