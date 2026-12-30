// The seated pose uses the first chapter's standing horse, with the same
// saddle, legs, stirrups, reins and grip. Coordinates below are on its 1536px art.
const mountOutline = `
  M 492 440 Q 523 437 572 500 Q 606 476 629 488 Q 641 438 672 420
  Q 711 438 706 520 Q 765 553 782 648 Q 795 676 800 691
  L 879 685 Q 890 651 904 684
  C 993 677 1050 774 1069 857 Q 1085 937 1058 1040
  C 1045 1131 1042 1220 1090 1251 Q 1060 1248 1037 1212
  Q 1050 1284 1103 1305 L 1074 1299 L 1084 1319
  C 1034 1286 1007 1292 977 1240 L 959 1376 L 963 1404
  L 977 1452 Q 949 1463 902 1450 L 907 1405 L 914 1399
  Q 910 1370 921 1233 L 905 1132 L 882 1230 L 867 1344 L 875 1387
  L 868 1419 L 874 1455 L 880 1497 Q 846 1518 798 1501
  L 810 1454 L 806 1380 L 813 1326 Q 811 1277 764 1131 L 743 1164
  L 726 1297 Q 716 1358 730 1398 L 710 1445 L 708 1482
  Q 673 1501 619 1495 L 644 1443 L 616 1438 L 634 1395
  L 649 1389 Q 671 1312 643 1257 L 644 1220 L 596 1085
  Q 566 1042 575 991 L 554 988 Q 526 954 556 922 L 568 847
  Q 539 820 554 795 Q 526 702 524 652 L 477 644
  Q 502 619 513 552 Q 478 517 492 440 Z`;

// Neck position in each 2000px portrait, and the fabric at the bent elbow.
const riders = {
  yuan: {
    neck: [1060, 939], scale: 0.76, cloth: '#54327d', edge: '#321e50', trim: '#ddb869',
    coat: 'brightness(82%) saturate(112%)',
  },
  lee: {
    neck: [1081, 942], scale: 0.65, cloth: '#404043', edge: '#211f22', trim: '#8e2918', armour: '#555459',
    coat: 'none',
  },
  jiancheng: {
    neck: [1056, 953], scale: 0.70, cloth: '#5d398a', edge: '#392155', trim: '#e2c48b',
    coat: 'sepia(13%) saturate(125%) hue-rotate(-9deg) brightness(93%)',
  },
  chaishao: {
    neck: [1055, 946], scale: 0.76, cloth: '#424043', edge: '#212024', trim: '#a01915', armour: '#68676a',
    coat: 'brightness(90%) saturate(88%)',
  },
};

function drawRider(ctx, portrait, { neck, scale, cloth, edge, trim, armour }) {
  // Seat the torso behind the mane and bring the near sleeve to the rein hand.
  ctx.save();
  // Keep the generals' shoulder guards above the hand that holds the reins.
  ctx.clip(new Path2D(armour
    ? 'M 400 -200 H 1130 V 550 H 889 L 857 610 L 825 700 H 400 Z'
    : 'M 400 -200 H 1130 V 446 H 903 V 425 H 833 L 875 580 L 827 704 H 400 Z'));
  ctx.drawImage(portrait, 0, 0, 2000, 1360,
    773 - neck[0] * scale, 404 - neck[1] * scale, 2000 * scale, 1360 * scale);
  ctx.restore();
  const sleeve = new Path2D(armour
    ? 'M 846 536 L 902 548 Q 925 636 831 691 L 791 639 L 854 591 Z'
    : 'M 814 427 Q 895 447 910 584 Q 928 652 831 691 L 791 639 Q 809 620 850 594 Q 844 521 813 497');
  const silk = ctx.createLinearGradient(865, 513, 900, 688);
  silk.addColorStop(0, cloth);
  silk.addColorStop(0.63, cloth);
  silk.addColorStop(1, edge);
  ctx.fillStyle = silk;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 7;
  ctx.fill(sleeve);
  ctx.stroke(sleeve);
  ctx.strokeStyle = trim;
  ctx.stroke(new Path2D('M 811 627 Q 844 639 849 680'));
}

function drawMount(ctx, horse, { cloth, edge, trim, armour, coat }) {
  ctx.save();
  ctx.clip(new Path2D(mountOutline));
  ctx.filter = coat;
  ctx.drawImage(horse, 0, 0);
  ctx.filter = 'none';
  if (armour) {
    // Shade the seated legs to match the dark greaves without covering the stirrups.
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = armour;
    ctx.fill(new Path2D('M 855 766 Q 902 732 940 755 Q 980 809 960 870 L 970 927 Q 955 943 901 945 Z M 560 855 L 599 868 L 588 935 L 550 935 Z'));
    ctx.globalCompositeOperation = 'source-over';
  }
  // Carry the robe across the bent knee, behind the sword and over the saddle.
  const hem = new Path2D('M 806 700 L 875 693 Q 914 727 940 756 Q 904 735 860 777 Z');
  ctx.fillStyle = trim;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 5;
  ctx.fill(hem);
  ctx.stroke(hem);
  ctx.fillStyle = armour ?? cloth;
  ctx.fill(new Path2D('M 812 701 L 873 695 L 921 739 Q 894 733 855 756 Z'));
  ctx.restore();
  ctx.save();
  ctx.clip(new Path2D('M 782 649 Q 811 615 835 650 Q 849 682 801 690 Z'));
  ctx.drawImage(horse, 0, 0);
  ctx.restore();
}

export function createHuoyiRider(scene, horse, id, portraitKey, height, key) {
  if (!scene.textures.exists(key)) {
    // Rasterise at twice display size so thin strokes survive minification.
    const scale = height / 806;
    const texture = scene.textures.createCanvas(key, Math.ceil(800 * scale), Math.ceil(1720 * scale));
    const ctx = texture.getContext();
    ctx.imageSmoothingQuality = 'high';
    ctx.setTransform(scale, 0, 0, scale, -380 * scale, 200 * scale);
    drawRider(ctx, scene.textures.get(portraitKey).getSourceImage(), riders[id]);
    drawMount(ctx, horse, riders[id]);
    texture.refresh();
  }
  return scene.add.image(0, 0, key).setName(key).setOrigin(0.5, 854 / 860)
    .setScale(0.5).setTint(0xfff5e9).setFlipX(id === 'lee');
}

export function mountHuoyiRider(scene, horse, id, portraitKey, x, feet, height) {
  scene.add.ellipse(x, feet - 3, height * 0.47, height * 0.055, 0x372211, 0.31);
  scene.add.ellipse(x, feet - 3, height * 0.29, height * 0.028, 0x24180d, 0.34);
  return createHuoyiRider(scene, horse, id, portraitKey, height, 'huoyi-mounted-' + id)
    .setPosition(x, feet);
}
