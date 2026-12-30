// The black JPEG background also occurs in the hair, hats and robes. Clip at
// the painted edge in the original 2000 × 2000 coordinates, including the gaps
// between the outer strands of the crown. The two reaction shots end at the waist.
const figures = {
  cry: {
    url: new URL('../../assets/4/不嘻嘻.jpg', import.meta.url).href,
    bounds: [788, 100, 982, 1900],
    path: `
      M960 301 Q1008 85 1101 101 Q1220 124 1344 105
      Q1463 86 1485 166 L1519 310 Q1681 373 1676 477
      Q1680 541 1707 699 Q1724 789 1670 892
      C1762 942 1740 1026 1585 1080 Q1560 1131 1505 1188
      L1506 1224 Q1500 1230 1475 1220 L1404 1259
      Q1587 1355 1734 1580 C1789 1683 1777 1856 1685 1934
      Q1672 1939 1645 1934 L1620 1969 L1644 2000 H890
      Q891 1971 924 1928 L867 1882 Q899 1776 987 1597
      Q1089 1342 1181 1280 Q1034 1254 956 1113
      C795 1076 781 975 837 934 Q788 840 790 806
      L822 514 Q801 384 960 301Z`,
  },
  smile: {
    url: new URL('../../assets/4/嘻嘻.jpg', import.meta.url).href,
    bounds: [161, 150, 719, 1850],
    path: `
      M212 265 L307 164 Q485 141 672 163 L763 266 L780 464
      Q905 602 840 809 C912 837 875 923 766 950
      Q714 1044 647 1082 C731 1188 830 1454 839 1613
      Q836 1663 776 1715 Q786 1820 826 1899 L820 1919 L852 2000
      H274 L299 1948 Q249 1959 258 1898 Q271 1843 260 1726
      Q219 1700 236 1652 L230 1620 Q300 1299 421 1095
      Q323 1067 282 972 C169 945 143 884 196 833
      Q108 643 218 494Z
      M226 270 L254 273 L257 440 L230 469Z
      M268 276 L300 279 L281 420 L272 433Z
      M701 275 L708 275 L713 394 L702 411Z
      M723 273 L754 270 L762 464 L736 439Z`,
  },
  emperor: {
    url: new URL('../../assets/4/冕服李淵.jpg', import.meta.url).href,
    bounds: [783, 299, 622, 1434],
    path: `
      M855 379 L919 308 Q1046 292 1171 308 L1236 380 L1244 515
      Q1333 613 1286 750 Q1362 809 1239 847
      Q1204 908 1156 938 Q1254 1066 1285 1301
      Q1288 1333 1243 1376 Q1248 1452 1277 1500 L1269 1514
      Q1319 1623 1403 1689 Q1384 1703 1277 1686
      L1269 1720 L1177 1720 L1164 1690 Q1111 1715 1057 1690
      L1047 1724 L947 1724 L938 1698 Q856 1764 785 1703
      Q834 1687 911 1534 Q872 1534 890 1463 L889 1378
      Q861 1364 872 1329 L868 1304 Q924 1071 1000 947
      Q940 930 905 866 Q792 844 843 773 Q789 646 859 523Z
      M865 383 L885 385 L885 495 L868 519Z
      M894 387 L907 389 L903 478 L897 488Z
      M1205 385 L1227 383 L1233 506 L1214 487Z`,
  },
  purple: {
    url: new URL('../../assets/4/紫袍李世民.jpg', import.meta.url).href,
    bounds: [808, 256, 554, 1534],
    path: `
      M944 397 Q955 305 982 287 Q1046 238 1188 270
      Q1249 277 1236 400 Q1340 477 1337 696
      L1360 719 L1302 759 Q1284 815 1225 831
      Q1202 887 1161 916 Q1227 941 1228 965 L1184 972
      Q1280 1070 1344 1291 L1296 1308 Q1326 1357 1264 1391
      Q1292 1515 1303 1652 L1292 1655 L1287 1686
      L1302 1695 Q1283 1758 1280 1785 L1119 1786
      L1111 1711 L1092 1710 L1084 1787 L925 1789
      Q922 1761 902 1694 L922 1686 L913 1657 L895 1650
      Q889 1616 923 1394 Q859 1380 880 1317 L851 1304
      Q925 1050 1026 970 L1032 934 Q967 924 921 840
      Q852 824 848 782 Q803 756 810 676 Q797 476 944 397Z`,
  },
};

export function preloadImperialFigures(scene, ids) {
  for (const id of ids) {
    const key = 'imperial-' + id;
    if (!scene.textures.exists(key)) scene.load.image(key, figures[id].url);
  }
}

export function imperialFigure(scene, id, x, feet, height) {
  const key = 'imperial-' + id;
  const source = scene.textures.get(key).getSourceImage();
  if (!(source instanceof HTMLCanvasElement)) {
    const { bounds: [left, top, width, h], path } = figures[id];
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = h;
    const context = canvas.getContext('2d');
    context.translate(-left, -top);
    context.clip(new Path2D(path), 'evenodd');
    context.drawImage(source, 0, 0);
    // Cache just the trimmed canvas under the same key on future scene starts.
    scene.textures.remove(key);
    scene.textures.addCanvas(key, canvas);
  }
  const image = scene.add.image(x, feet, key).setName(key).setOrigin(0.5, 1);
  return image.setScale(height / image.height);
}
