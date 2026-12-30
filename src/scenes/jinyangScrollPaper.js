// A flat albedo texture. The two windings, projected shape and light are drawn by the scroll renderer.
export function makeScrollPaper(source) {
  const sheet = document.createElement('canvas');
  sheet.width = 940;
  sheet.height = 330;
  const ctx = sheet.getContext('2d');
  const { width, height } = sheet;
  // Choose one uninterrupted rectangle of paper in its native proportions, below the corner motifs.
  const cropWidth = source.width * 0.73;
  const cropHeight = cropWidth * height / width;
  ctx.drawImage(source, (source.width - cropWidth) / 2, (source.height - cropHeight) / 2,
    cropWidth, cropHeight, 0, 0, width, height);
  ctx.fillStyle = 'rgba(255,244,216,0.29)';
  ctx.fillRect(0, 0, width, height);

  // Short bast fibres sit in the body of the paper, irregular but identical on every redraw.
  let seed = 29641;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.lineCap = 'round';
  for (const ink of ['rgba(146,112,63,0.10)', 'rgba(255,252,232,0.29)']) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (let i = 0; i < 340; i++) {
      const x = random() * width, y = random() * height;
      const run = 1.1 + random() * 6.4, rise = (random() - 0.5) * 3.7;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + run * 0.5, y + rise * 0.5 - 0.45, x + run, y + rise);
    }
    ctx.stroke();
  }

  // The two narrow lengths of woven silk carry a small repeating ruyi cloud.
  const silk = 51;
  const cloud = new Path2D('M-17 5 C-13 4 -12 1 -8 1 C-7 -4 -3 -6 0 -4 C1 -8 7 -9 9 -5 C12 -4 12 -1 10 1 C14 1 16 3 16 5 C12 3 8 4 5 5 C1 7 -4 7 -7 5 C-10 4 -13 6 -17 5 Z M-8 1 C-4 -1 0 -1 2 1 C4 2 7 1 7 -1');
  for (const x of [0, width - silk]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 0, silk, height);
    ctx.clip();
    ctx.fillStyle = '#b1a17a';
    ctx.fillRect(x, 0, silk, height);
    ctx.fillStyle = 'rgba(248,226,185,0.18)';
    for (let thread = 0; thread < height; thread += 3) ctx.fillRect(x, thread, silk, 0.7);
    ctx.fillStyle = 'rgba(90,77,56,0.13)';
    for (let thread = 1; thread < silk; thread += 3) ctx.fillRect(x + thread, 0, 0.7, height);
    ctx.strokeStyle = 'rgba(241,224,184,0.46)';
    ctx.lineWidth = 1;
    for (let row = 0; row < 14; row++) {
      for (const column of [-1, 0, 1]) {
        ctx.save();
        ctx.translate(x + 25 + column * 42 + row % 2 * 21, row * 26 + 10);
        ctx.stroke(cloud);
        ctx.restore();
      }
    }
    ctx.restore();
    const seam = x === 0 ? silk : x - 3;
    ctx.fillStyle = '#c9b58b';
    ctx.fillRect(seam, 0, 3, height);
    ctx.fillStyle = '#ddcaa3';
    ctx.fillRect(seam + 1, 0, 1, height);
  }
  return sheet;
}
