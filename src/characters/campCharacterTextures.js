import Phaser from 'phaser';

const VISIBLE_ALPHA_THRESHOLD = 32;
const characterScans = new WeakMap();

// Only loaded portraits, walk sheets and our finished cutouts are static.
// Phaser may recycle a canvas after destroying its owning texture.
function scansFor(source) {
  const cached = characterScans.get(source);
  if (source instanceof HTMLImageElement) {
    if (!source.complete || !source.naturalWidth) return null;
    const { currentSrc, width, height } = source;
    if (cached && cached.currentSrc === currentSrc && cached.width === width && cached.height === height) {
      return cached;
    }
    const entry = { currentSrc, width, height };
    characterScans.set(source, entry);
    return entry;
  }
  if (cached?.texture?.canvas === source && cached.width === source.width && cached.height === source.height) {
    return cached;
  }
  return null;
}

export function makeWhiteBackgroundTransparent(
  scene,
  sourceKey,
  outputKey,
  { cleanWhiteFringe = false, removeGeneratedWatermark = false, backgroundSeeds = [] } = {},
) {
  if (scene.textures.exists(outputKey)) return;

  const source = scene.textures.get(sourceKey).getSourceImage();
  const { width, height } = source;
  const texture = scene.textures.createCanvas(outputKey, width, height);
  const context = texture.getContext();
  context.drawImage(source, 0, 0);

  const imageData = context.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const queue = new Uint32Array(width * height);
  let queueRead = 0;
  let queueWrite = 0;

  const addConnectedWhitePixel = (pixelIndex) => {
    const offset = pixelIndex * 4;
    if (
      pixels[offset + 3] > 0
      && pixels[offset] >= 245
      && pixels[offset + 1] >= 245
      && pixels[offset + 2] >= 245
    ) {
      pixels[offset + 3] = 0;
      queue[queueWrite] = pixelIndex;
      queueWrite += 1;
    }
  };

  for (let x = 0; x < width; x += 1) {
    addConnectedWhitePixel(x);
    addConnectedWhitePixel((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y += 1) {
    addConnectedWhitePixel(y * width);
    addConnectedWhitePixel(y * width + width - 1);
  }
  // An enclosed gap, such as the one inside a rein, may not touch the outer margin.
  for (const [x, y] of backgroundSeeds) addConnectedWhitePixel(y * width + x);

  while (queueRead < queueWrite) {
    const pixelIndex = queue[queueRead];
    queueRead += 1;
    const x = pixelIndex % width;
    const y = (pixelIndex / width) | 0;

    if (x > 0) addConnectedWhitePixel(pixelIndex - 1);
    if (x < width - 1) addConnectedWhitePixel(pixelIndex + 1);
    if (y > 0) addConnectedWhitePixel(pixelIndex - width);
    if (y < height - 1) addConnectedWhitePixel(pixelIndex + width);
  }

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const offset = (y * width + x) * 4;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      const minChannel = Math.min(red, green, blue);
      const maxChannel = Math.max(red, green, blue);
      if (pixels[offset + 3] === 0 || minChannel < 220 || maxChannel - minChannel > 28) continue;

      const touchesTransparentPixel = [
        offset - 4,
        offset + 4,
        offset - width * 4,
        offset + width * 4,
      ].some((neighborOffset) => pixels[neighborOffset + 3] === 0);

      if (touchesTransparentPixel) {
        const brightness = (red + green + blue) / 3;
        pixels[offset + 3] = Math.min(
          pixels[offset + 3],
          Math.round(((255 - brightness) / 35) * 255),
        );
      }
    }
  }

  if (cleanWhiteFringe) {
    // Trim only the near-white outline next to transparency. The source frames
    // are large, so four source pixels remove the visible matte without changing
    // the character's display scale or the static Lee sprites.
    for (let pass = 0; pass < 4; pass += 1) {
      const transparent = new Uint8Array(width * height);
      const fringeOffsets = [];
      for (let pixelIndex = 0; pixelIndex < width * height; pixelIndex += 1) {
        if (pixels[pixelIndex * 4 + 3] === 0) transparent[pixelIndex] = 1;
      }

      for (let y = 1; y < height - 1; y += 1) {
        for (let x = 1; x < width - 1; x += 1) {
          const pixelIndex = y * width + x;
          const offset = pixelIndex * 4;
          if (pixels[offset + 3] === 0) continue;

          const red = pixels[offset];
          const green = pixels[offset + 1];
          const blue = pixels[offset + 2];
          const minChannel = Math.min(red, green, blue);
          const maxChannel = Math.max(red, green, blue);
          if (minChannel < 215 || maxChannel - minChannel > 42) continue;

          const touchesTransparent = transparent[pixelIndex - width - 1] === 1
            || transparent[pixelIndex - width] === 1
            || transparent[pixelIndex - width + 1] === 1
            || transparent[pixelIndex - 1] === 1
            || transparent[pixelIndex + 1] === 1
            || transparent[pixelIndex + width - 1] === 1
            || transparent[pixelIndex + width] === 1
            || transparent[pixelIndex + width + 1] === 1;
          if (touchesTransparent) fringeOffsets.push(offset + 3);
        }
      }

      fringeOffsets.forEach((alphaOffset) => {
        pixels[alphaOffset] = 0;
      });
    }
  }

  if (removeGeneratedWatermark) {
    // All supplied walk frames place the generated mark in this bottom-right
    // margin, clear of the character silhouette.
    const watermarkStartX = Math.floor(width * 0.79);
    const watermarkStartY = Math.floor(height * 0.965);
    for (let y = watermarkStartY; y < height; y += 1) {
      for (let x = watermarkStartX; x < width; x += 1) {
        pixels[(y * width + x) * 4 + 3] = 0;
      }
    }
  }

  context.putImageData(imageData, 0, 0);
  texture.refresh();
  characterScans.set(texture.canvas, { texture, width, height });
}


export function inspectCharacterImage(source) {
  const scans = scansFor(source);
  if (scans?.metrics) return scans.metrics;

  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, source.width, source.height).data;
  let left = source.width;
  let right = -1;
  let top = source.height;
  let bottom = -1;
  let alphaWeight = 0;
  let luminanceTotal = 0;
  let chromaTotal = 0;

  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const offset = (y * source.width + x) * 4;
      const alpha = pixels[offset + 3];
      if (alpha < VISIBLE_ALPHA_THRESHOLD) continue;

      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      const weight = alpha / 255;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      luminanceTotal += (red * 0.2126 + green * 0.7152 + blue * 0.0722) * weight;
      chromaTotal += (Math.max(red, green, blue) - Math.min(red, green, blue)) * weight;
      alphaWeight += weight;
    }
  }

  canvas.width = 0;
  canvas.height = 0;
  const metrics = {
    width: source.width,
    height: source.height,
    bounds: { left, right: right + 1, top, bottom: bottom + 1 },
    visibleHeight: bottom - top + 1,
    meanLuminance: luminanceTotal / alphaWeight,
    meanChroma: chromaTotal / alphaWeight,
  };
  if (scans) scans.metrics = metrics;
  return metrics;
}

export function makeNightMatchedCharacterTexture(scene, sourceKey, outputKey, referenceMetrics) {
  const source = scene.textures.get(sourceKey).getSourceImage();
  const metrics = inspectCharacterImage(source);
  if (scene.textures.exists(outputKey)) return metrics;

  const texture = scene.textures.createCanvas(outputKey, source.width, source.height);
  const context = texture.getContext();
  context.drawImage(source, 0, 0);
  const imageData = context.getImageData(0, 0, source.width, source.height);
  const pixels = imageData.data;
  const brightnessScale = Phaser.Math.Clamp(
    referenceMetrics.meanLuminance / metrics.meanLuminance,
    0.5,
    1.2,
  );
  const saturationScale = Phaser.Math.Clamp(
    referenceMetrics.meanChroma / metrics.meanChroma,
    0.25,
    1,
  );

  for (let offset = 0; offset < pixels.length; offset += 4) {
    if (pixels[offset + 3] < VISIBLE_ALPHA_THRESHOLD) continue;
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    const gray = red * 0.2126 + green * 0.7152 + blue * 0.0722;
    pixels[offset] = Phaser.Math.Clamp(
      (gray + (red - gray) * saturationScale) * brightnessScale,
      0,
      255,
    );
    pixels[offset + 1] = Phaser.Math.Clamp(
      (gray + (green - gray) * saturationScale) * brightnessScale,
      0,
      255,
    );
    pixels[offset + 2] = Phaser.Math.Clamp(
      (gray + (blue - gray) * saturationScale) * brightnessScale,
      0,
      255,
    );
  }

  context.putImageData(imageData, 0, 0);
  texture.refresh();
  return metrics;
}

// Compare skin in the face region rather than whole-character averages: dark
// armor otherwise makes skin unnaturally bright. Sheets use one shared gain.
export function measureFaceLuminance(source, frameSize = null) {
  const scans = scansFor(source);
  if (scans?.faces?.has(frameSize)) return scans.faces.get(frameSize);

  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(source, 0, 0);
  const pixels = context.getImageData(0, 0, source.width, source.height).data;
  const cellWidth = frameSize ?? source.width;
  const cellHeight = frameSize ?? source.height;
  let total = 0;
  let count = 0;
  for (let cy = 0; cy < source.height; cy += cellHeight) {
    for (let cx = 0; cx < source.width; cx += cellWidth) {
      let top = cy + cellHeight;
      let bottom = cy;
      for (let y = cy; y < cy + cellHeight; y += 1) {
        for (let x = cx; x < cx + cellWidth; x += 1) {
          if (pixels[(y * source.width + x) * 4 + 3] >= VISIBLE_ALPHA_THRESHOLD) {
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        }
      }
      const faceTop = Math.floor(top + (bottom - top) * 0.24);
      const faceBottom = Math.ceil(top + (bottom - top) * 0.49);
      for (let y = faceTop; y < faceBottom; y += 1) {
        for (let x = cx; x < cx + cellWidth; x += 1) {
          const offset = (y * source.width + x) * 4;
          const [r, g, b, a] = pixels.subarray(offset, offset + 4);
          const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722;
          // Warm skin tones; exclude helmet gray, gold trim, eyes and hair.
          if (a >= 200 && luminance > 100 && r - g >= 3 && r - g <= 50
            && g - b >= 2 && g - b <= 35 && (r - b) / r < 0.32) {
            total += luminance;
            count += 1;
          }
        }
      }
    }
  }
  const luminance = count >= 100 ? total / count : null;
  if (scans) {
    scans.faces ??= new Map();
    scans.faces.set(frameSize, luminance);
  }
  return luminance;
}

export function makeInteriorCharacterTexture(scene, sourceKey, outputKey, referenceSource, frameSize = null) {
  const source = scene.textures.get(sourceKey).getSourceImage();
  const metrics = inspectCharacterImage(source);
  if (scene.textures.exists(outputKey)) return metrics;
  const sourceFace = measureFaceLuminance(source, frameSize);
  const referenceFace = measureFaceLuminance(referenceSource);
  const gain = Phaser.Math.Clamp(sourceFace && referenceFace
    ? referenceFace / sourceFace
    : inspectCharacterImage(referenceSource).meanLuminance / metrics.meanLuminance, 0.75, 1.8);
  const texture = scene.textures.createCanvas(outputKey, source.width, source.height);
  const context = texture.getContext();
  context.drawImage(source, 0, 0);
  const data = context.getImageData(0, 0, source.width, source.height);
  for (let offset = 0; offset < data.data.length; offset += 4) {
    if (data.data[offset + 3] === 0) continue;
    data.data[offset] *= gain;
    data.data[offset + 1] *= gain;
    data.data[offset + 2] *= gain;
  }
  context.putImageData(data, 0, 0);
  texture.refresh();
  return metrics;
}

