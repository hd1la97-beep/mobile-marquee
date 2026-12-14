function hslFromHexOffset(hex, hueShiftDeg) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const nh = ((h * 360 + hueShiftDeg) % 360 + 360) % 360;
  return `hsl(${Math.round(nh)}, ${Math.max(70, Math.round(s * 100))}%, ${Math.max(45, Math.min(72, Math.round(l * 100)))}%)`;
}

function tokenizeText(text, icons) {
  const parts = [];
  const regex = /\[([a-z0-9-]+)\]/gi;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const key = match[1].toLowerCase();
    if (icons[key]) {
      parts.push({ type: 'icon', key, icon: icons[key] });
    } else {
      parts.push({ type: 'text', value: match[0] });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return parts;
}

function buildSegments(state, icons, stickerImg) {
  const segs = [];
  const hasSticker = Boolean(stickerImg && state.stickerDataUrl);
  if (hasSticker && (state.stickerPosition === 'before' || state.stickerPosition === 'both')) {
    segs.push({ type: 'sticker', img: stickerImg });
  }
  segs.push(...tokenizeText(state.text || '霓虹跑馬燈', icons));
  if (hasSticker && (state.stickerPosition === 'after' || state.stickerPosition === 'both')) {
    segs.push({ type: 'sticker', img: stickerImg });
  }
  return segs;
}

function drawSvgPath(ctx, pathData, x, y, size, fillColor) {
  ctx.save();
  ctx.translate(x, y - size * 0.5);
  const scale = size / 24;
  ctx.scale(scale, scale);
  const path = new Path2D(pathData);
  ctx.fillStyle = fillColor;
  ctx.fill(path);
  ctx.restore();
}

function drawMarqueeFrame(ctx, width, height, state, icons, stickerImg, elapsedSec) {
  const fontSize = Math.round(Math.min(height * 0.48, Math.max(48, state.fontSize * 1.45)));
  const weight = state.bold ? '800' : '400';
  const fontStr = `${weight} ${fontSize}px ${state.fontFamily}`;

  ctx.save();
  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0, 0, width, height);

  if (state.mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }

  ctx.font = fontStr;
  ctx.textBaseline = 'middle';

  const segs = buildSegments(state, icons, stickerImg);
  const stickerH = fontSize * (state.stickerScale / 100);
  const iconSize = fontSize * 0.88;
  const pieceGap = fontSize * 0.16;

  // 測量單段寬度
  let itemWidth = 0;
  const measured = segs.map((seg) => {
    let w = 0;
    if (seg.type === 'text') {
      w = ctx.measureText(seg.value).width;
    } else if (seg.type === 'icon') {
      w = iconSize;
    } else if (seg.type === 'sticker') {
      const ratio = seg.img.naturalWidth / (seg.img.naturalHeight || 1);
      w = stickerH * ratio;
    }
    itemWidth += w + pieceGap;
    return { ...seg, w };
  });

  const cycleGap = state.gap * 1.3;
  const unitWidth = Math.max(120, itemWidth + cycleGap);

  // 動態霓虹強度/色相
  let alpha = 1;
  let textColor = state.textColor;
  let glowColor = state.neonSync ? state.textColor : state.neonColor;

  if (state.neonEnabled) {
    if (state.neonEffect === 'breathe') {
      alpha = 0.72 + 0.28 * (0.5 + 0.5 * Math.cos(elapsedSec * 2.6));
    } else if (state.neonEffect === 'flicker') {
      const cycle = (elapsedSec * 1.2) % 2.8;
      if ((cycle > 0.55 && cycle < 0.62) || (cycle > 1.5 && cycle < 1.56)) {
        alpha = 0.45;
      }
    } else if (state.neonEffect === 'rainbow') {
      const shift = elapsedSec * 90;
      textColor = hslFromHexOffset(textColor, shift);
      glowColor = hslFromHexOffset(glowColor, shift);
    }
  }

  ctx.globalAlpha = alpha;

  const drawSingleRun = (startX) => {
    const centerY = height / 2;
    let cursorX = startX;
    const intensity = state.neonIntensity / 100;

    for (const seg of measured) {
      if (seg.type === 'text') {
        if (state.neonEnabled) {
          ctx.save();
          ctx.fillStyle = textColor;
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 24 * intensity;
          ctx.fillText(seg.value, cursorX, centerY);
          ctx.shadowBlur = 46 * intensity;
          ctx.fillText(seg.value, cursorX, centerY);
          ctx.restore();
        }
        if (state.strokeEnabled) {
          ctx.save();
          ctx.strokeStyle = state.strokeColor;
          ctx.lineWidth = Math.max(2, fontSize * 0.04);
          ctx.lineJoin = 'round';
          ctx.strokeText(seg.value, cursorX, centerY);
          ctx.restore();
        }
        ctx.fillStyle = textColor;
        ctx.fillText(seg.value, cursorX, centerY);
      } else if (seg.type === 'icon') {
        if (state.neonEnabled) {
          ctx.save();
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 28 * intensity;
          drawSvgPath(ctx, seg.icon.path, cursorX, centerY, iconSize, textColor);
          ctx.restore();
        } else {
          drawSvgPath(ctx, seg.icon.path, cursorX, centerY, iconSize, textColor);
        }
      } else if (seg.type === 'sticker') {
        ctx.save();
        if (state.neonEnabled) {
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 18 * intensity;
        }
        ctx.drawImage(seg.img, cursorX, centerY - stickerH / 2, seg.w, stickerH);
        ctx.restore();
      }
      cursorX += seg.w + pieceGap;
    }
  };

  if (state.direction === 'static' || state.speed === 0) {
    drawSingleRun((width - itemWidth) / 2);
  } else {
    const speedPx = state.speed * 1.45;
    const rawOffset = (elapsedSec * speedPx) % unitWidth;
    let x = state.direction === 'left' ? -rawOffset : rawOffset - unitWidth;
    while (x < width + unitWidth) {
      drawSingleRun(x);
      x += unitWidth;
    }
  }

  ctx.restore();

  // LED 點陣質感
  if (state.ledMatrix) {
    ctx.save();
    const isLight = state.bgColor.toLowerCase() === '#ffffff';
    ctx.fillStyle = isLight ? 'rgba(20, 20, 30, 0.14)' : 'rgba(0, 0, 0, 0.42)';
    const step = 8;
    for (let y = 0; y < height; y += step) {
      ctx.fillRect(0, y, width, 2);
    }
    for (let x = 0; x < width; x += step) {
      ctx.fillRect(x, 0, 2, height);
    }
    ctx.restore();
  }
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function exportPng(state, icons, stickerImg) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  drawMarqueeFrame(ctx, canvas.width, canvas.height, state, icons, stickerImg, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('無法產生圖片'));
      triggerDownload(blob, `neon-marquee-${Date.now()}.png`);
      resolve();
    }, 'image/png');
  });
}

export async function exportVideo(state, icons, stickerImg, durationSec = 5, onProgress) {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('此瀏覽器不支援影片錄製功能，建議改用「匯出靜態圖片」或升級瀏覽器。');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  if (typeof canvas.captureStream !== 'function') {
    throw new Error('此瀏覽器不支援畫布串流錄影。');
  }

  const candidates = [
    { mime: 'video/mp4;codecs=h264', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' }
  ];

  const picked = candidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) || { mime: '', ext: 'webm' };
  const stream = canvas.captureStream(30);
  const recorder = picked.mime
    ? new MediaRecorder(stream, { mimeType: picked.mime, videoBitsPerSecond: 4_500_000 })
    : new MediaRecorder(stream);

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return new Promise((resolve, reject) => {
    let rafId = 0;
    const startTime = performance.now();
    const totalMs = durationSec * 1000;

    recorder.onerror = (err) => {
      cancelAnimationFrame(rafId);
      reject(err.error || new Error('錄影失敗'));
    };

    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      const blob = new Blob(chunks, { type: picked.mime || 'video/webm' });
      triggerDownload(blob, `neon-marquee-${Date.now()}.${picked.ext}`);
      resolve({ ext: picked.ext, size: blob.size });
    };

    const renderLoop = (now) => {
      const elapsedMs = now - startTime;
      const pct = Math.min(100, Math.round((elapsedMs / totalMs) * 100));
      drawMarqueeFrame(ctx, canvas.width, canvas.height, state, icons, stickerImg, elapsedMs / 1000);
      if (typeof onProgress === 'function') onProgress(pct);

      if (elapsedMs < totalMs) {
        rafId = requestAnimationFrame(renderLoop);
      } else {
        if (recorder.state !== 'inactive') recorder.stop();
      }
    };

    recorder.start(200);
    rafId = requestAnimationFrame(renderLoop);
  });
}
