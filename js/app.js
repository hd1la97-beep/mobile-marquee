import {
  getAllCustomFonts,
  saveCustomFont,
  deleteCustomFont,
  loadSavedState,
  saveState,
  loadPresets,
  savePresets,
  loadWebFonts,
  saveWebFonts,
  arrayBufferToBase64,
  base64ToArrayBuffer
} from './storage.js';
import { WakeLockController } from './wakelock.js';
import { exportPng, exportVideo } from './exporter.js';

const ICONS = {
  heart: {
    label: '愛心',
    path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
  },
  star: {
    label: '星星',
    path: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
  },
  crown: {
    label: '皇冠',
    path: 'M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z'
  },
  fire: {
    label: '火焰',
    path: 'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z'
  },
  bolt: {
    label: '閃電',
    path: 'M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z'
  },
  music: {
    label: '音符',
    path: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z'
  },
  sparkle: {
    label: '閃耀',
    path: 'M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z'
  },
  diamond: {
    label: '鑽石',
    path: 'M6 3h12l4 6-10 12L2 9l4-6z'
  },
  'arrow-r': {
    label: '右箭頭',
    path: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z'
  },
  'arrow-l': {
    label: '左箭頭',
    path: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'
  }
};

const EMOJIS = ['🔥', '❤️', '✨', '🎉', '👑', '⚡', '🎵', '🚀', '💖', '🌟', '🙌', '📣'];

const BUILTIN_FONTS = [
  { id: 'sys-sans', name: '系統黑體', sample: '應援必勝 Aa', family: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif' },
  { id: 'sys-round', name: '圓潤可愛體', sample: '元氣滿滿 Aa', family: '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Yuanti TC", "Microsoft JhengHei", sans-serif' },
  { id: 'sys-serif', name: '典雅明體', sample: '璀璨星光 Aa', family: '"Noto Serif TC", "Songti TC", "PMingLiU", serif' },
  { id: 'sys-kai', name: '手寫楷書風', sample: '全力以赴 Aa', family: '"BiauKai", "DFKai-SB", "Kaiti TC", serif' },
  { id: 'sys-mono', name: '數位電子風', sample: 'NEON 2026', family: '"SF Mono", "Cascadia Mono", "Consolas", monospace' },
  { id: 'sys-impact', name: '粗曠海報體', sample: 'SHOW TIME!', family: 'Impact, "Arial Black", "Noto Sans TC", sans-serif' }
];

const GOOGLE_FONT_PRESETS = [
  { name: '思源黑體', query: 'Noto Sans TC' },
  { name: '思源宋體', query: 'Noto Serif TC' },
  { name: '日式圓體', query: 'Zen Maru Gothic' },
  { name: '文楷手寫', query: 'LXGW WenKai TC' },
  { name: '賽博科幻', query: 'Orbitron' },
  { name: '立體粗字', query: 'Bungee' }
];

const TEXT_SWATCHES = ['#ffffff', '#00f5ff', '#ff2bd6', '#ffe600', '#39ff14', '#ff4d6d', '#7b61ff', '#111111'];
const NEON_SWATCHES = ['#ff2bd6', '#00f5ff', '#ffe600', '#39ff14', '#ff3b30', '#9d4edd', '#ff9f1c'];

const DEFAULT_STATE = {
  text: '[sparkle] 歡迎使用霓虹手機跑馬燈 [heart] 全力應援！',
  bgColor: '#000000',
  textColor: '#ffffff',
  fontSize: 96,
  autoFit: true,
  bold: true,
  strokeEnabled: false,
  strokeColor: '#111111',
  speed: 140,
  direction: 'left', // 'left' | 'right' | 'static'
  gap: 120,
  neonEnabled: true,
  neonIntensity: 85,
  neonSync: false,
  neonColor: '#ff2bd6',
  neonEffect: 'steady', // 'steady' | 'breathe' | 'flicker' | 'rainbow'
  ledMatrix: false,
  mirror: false,
  fontId: 'sys-sans',
  fontName: '系統黑體',
  fontFamily: BUILTIN_FONTS[0].family,
  stickerDataUrl: '',
  stickerPosition: 'both',
  stickerScale: 100,
  autoWakeOnFullscreen: true,
  forceLandscape: true
};

const DEFAULT_PRESETS = [
  {
    id: 'preset-concert',
    title: '演唱會霓虹應援',
    state: {
      text: '[heart] 永遠支持你 [crown] 全場最亮！ [sparkle]',
      bgColor: '#000000',
      textColor: '#ffffff',
      neonEnabled: true,
      neonSync: false,
      neonColor: '#ff2bd6',
      neonIntensity: 100,
      neonEffect: 'breathe',
      ledMatrix: true,
      speed: 155,
      direction: 'left'
    }
  },
  {
    id: 'preset-white-board',
    title: '白底高對比舉牌',
    state: {
      text: '[arrow-r] 接機舉牌：陳先生 請往這邊走 [star]',
      bgColor: '#ffffff',
      textColor: '#111111',
      neonEnabled: false,
      strokeEnabled: false,
      ledMatrix: false,
      speed: 115,
      direction: 'left'
    }
  },
  {
    id: 'preset-cyber',
    title: '賽博彩虹 LED 燈板',
    state: {
      text: '[bolt] TONIGHT SHOW TIME [fire] LET\'S GO! [music]',
      bgColor: '#000000',
      textColor: '#00f5ff',
      neonEnabled: true,
      neonSync: true,
      neonIntensity: 95,
      neonEffect: 'rainbow',
      ledMatrix: true,
      speed: 200,
      direction: 'left'
    }
  }
];

let state = { ...DEFAULT_STATE };
let customFonts = [];
let webFonts = [];
let presets = [];
let stickerImageObj = null;
let recordSeconds = 5;

let isPlaying = true;
let isFullscreen = false;
let manualRotateOverride = null; // null 跟隨設定，true/false 手動切換
let hudHideTimer = null;

// 動畫狀態
let previewPos = 0;
let fsPos = 0;
let lastFrameTime = performance.now();

const els = {
  previewStage: document.getElementById('previewStage'),
  previewTrack: document.getElementById('previewTrack'),
  fullscreenStage: document.getElementById('fullscreenStage'),
  fsRotator: document.getElementById('fsRotator'),
  fsTrack: document.getElementById('fsTrack'),
  fsHud: document.getElementById('fsHud'),
  fsWakePill: document.getElementById('fsWakePill'),
  btnFsPlayPause: document.getElementById('btnFsPlayPause'),
  btnFsSlower: document.getElementById('btnFsSlower'),
  btnFsFaster: document.getElementById('btnFsFaster'),
  btnFsRotate: document.getElementById('btnFsRotate'),
  btnFsExit: document.getElementById('btnFsExit'),

  btnFullscreen: document.getElementById('btnFullscreen'),
  btnTogglePlay: document.getElementById('btnTogglePlay'),
  playPauseIcon: document.getElementById('playPauseIcon'),
  btnQuickBg: document.getElementById('btnQuickBg'),
  btnWakeBadge: document.getElementById('btnWakeBadge'),
  wakeBadgeText: document.getElementById('wakeBadgeText'),

  inputText: document.getElementById('inputText'),
  btnClearText: document.getElementById('btnClearText'),
  iconPalette: document.getElementById('iconPalette'),
  emojiPalette: document.getElementById('emojiPalette'),

  rangeSpeed: document.getElementById('rangeSpeed'),
  speedValue: document.getElementById('speedValue'),
  dirGroup: document.getElementById('dirGroup'),
  rangeGap: document.getElementById('rangeGap'),
  gapValue: document.getElementById('gapValue'),

  inputStickerFile: document.getElementById('inputStickerFile'),
  selectStickerPos: document.getElementById('selectStickerPos'),
  btnRemoveSticker: document.getElementById('btnRemoveSticker'),
  stickerPreviewRow: document.getElementById('stickerPreviewRow'),
  stickerThumb: document.getElementById('stickerThumb'),
  rangeStickerScale: document.getElementById('rangeStickerScale'),
  stickerScaleValue: document.getElementById('stickerScaleValue'),

  presetList: document.getElementById('presetList'),
  btnSavePreset: document.getElementById('btnSavePreset'),

  inputBgColor: document.getElementById('inputBgColor'),
  rangeFontSize: document.getElementById('rangeFontSize'),
  fontSizeValue: document.getElementById('fontSizeValue'),
  toggleAutoFit: document.getElementById('toggleAutoFit'),
  inputTextColor: document.getElementById('inputTextColor'),
  textColorSwatches: document.getElementById('textColorSwatches'),
  toggleBold: document.getElementById('toggleBold'),
  toggleStroke: document.getElementById('toggleStroke'),
  strokeColorRow: document.getElementById('strokeColorRow'),
  inputStrokeColor: document.getElementById('inputStrokeColor'),

  toggleNeon: document.getElementById('toggleNeon'),
  neonControls: document.getElementById('neonControls'),
  rangeNeonIntensity: document.getElementById('rangeNeonIntensity'),
  neonIntensityValue: document.getElementById('neonIntensityValue'),
  toggleNeonSync: document.getElementById('toggleNeonSync'),
  neonColorBlock: document.getElementById('neonColorBlock'),
  inputNeonColor: document.getElementById('inputNeonColor'),
  neonColorSwatches: document.getElementById('neonColorSwatches'),
  effectGroup: document.getElementById('effectGroup'),
  toggleLedMatrix: document.getElementById('toggleLedMatrix'),
  toggleMirror: document.getElementById('toggleMirror'),

  currentFontName: document.getElementById('currentFontName'),
  builtinFontGrid: document.getElementById('builtinFontGrid'),
  inputFontFile: document.getElementById('inputFontFile'),
  customFontList: document.getElementById('customFontList'),
  inputWebFont: document.getElementById('inputWebFont'),
  btnAddWebFont: document.getElementById('btnAddWebFont'),
  googleFontPresets: document.getElementById('googleFontPresets'),

  wakeStatusText: document.getElementById('wakeStatusText'),
  wakeDurationGroup: document.getElementById('wakeDurationGroup'),
  inputCustomWakeMinutes: document.getElementById('inputCustomWakeMinutes'),
  btnStartCustomWake: document.getElementById('btnStartCustomWake'),
  wakeTimerBox: document.getElementById('wakeTimerBox'),
  wakeCountdown: document.getElementById('wakeCountdown'),
  btnStopWake: document.getElementById('btnStopWake'),
  toggleAutoWake: document.getElementById('toggleAutoWake'),
  toggleForceLandscape: document.getElementById('toggleForceLandscape'),

  toggleBundleAssets: document.getElementById('toggleBundleAssets'),
  btnExportJson: document.getElementById('btnExportJson'),
  inputImportJson: document.getElementById('inputImportJson'),
  btnCopyShareUrl: document.getElementById('btnCopyShareUrl'),
  btnResetDefaults: document.getElementById('btnResetDefaults'),

  recordDurationGroup: document.getElementById('recordDurationGroup'),
  btnExportPng: document.getElementById('btnExportPng'),
  btnExportVideo: document.getElementById('btnExportVideo'),
  exportProgressWrap: document.getElementById('exportProgressWrap'),
  exportProgressBar: document.getElementById('exportProgressBar'),
  exportProgressText: document.getElementById('exportProgressText'),

  toast: document.getElementById('toast')
};

let toastTimer = null;
function showToast(msg, ms = 2600) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), ms);
}

// 定時防休眠控制器
const wakeController = new WakeLockController({
  onUpdate: (info) => {
    els.wakeStatusText.textContent = info.active
      ? (info.mode === 'native' ? '已鎖定常亮' : '相容常亮中')
      : '未啟用';
    els.wakeBadgeText.textContent = info.active
      ? `常亮：${info.remainingText}`
      : '常亮：關';
    els.btnWakeBadge.classList.toggle('active', info.active);
    els.fsWakePill.textContent = info.active
      ? `🔋 常亮：${info.remainingText}`
      : '🔋 常亮：關';

    els.wakeTimerBox.classList.toggle('hidden', !info.active);
    if (info.active) {
      els.wakeCountdown.textContent = info.remainingText;
    }

    els.wakeDurationGroup.querySelectorAll('.chip-btn').forEach((btn) => {
      const m = Number(btn.dataset.minutes);
      btn.classList.toggle('active', info.active ? m === info.durationMinutes : m === 0);
    });
  },
  onExpire: () => {
    showToast('⏱️ 設定的常亮時間已到，已自動解除防休眠以節省電量', 3800);
  }
});

// ---------------- 字體載入與管理 ----------------

async function registerCustomFontFace(record) {
  try {
    const face = new FontFace(record.family, record.buffer.slice(0));
    await face.load();
    document.fonts.add(face);
    return true;
  } catch {
    return false;
  }
}

function loadGoogleOrCssFont(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let href = '';
  let familyName = trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    href = trimmed;
    const match = trimmed.match(/family=([^:&]+)/i);
    if (match) {
      familyName = decodeURIComponent(match[1]).replace(/\+/g, ' ');
    } else {
      familyName = trimmed.split('/').pop().replace(/\.[^.]+$/, '') || 'CustomWebFont';
    }
  } else {
    const encoded = encodeURIComponent(trimmed).replace(/%20/g, '+');
    href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;700;900&display=swap`;
  }

  let hash = 0;
  for (let i = 0; i < href.length; i++) {
    hash = ((hash << 5) - hash + href.charCodeAt(i)) | 0;
  }
  const linkId = `webfont-${Math.abs(hash).toString(36)}`;
  if (!document.getElementById(linkId)) {
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  return {
    id: `web-${familyName.toLowerCase().replace(/\s+/g, '-')}`,
    name: familyName,
    family: `"${familyName}", "Noto Sans TC", sans-serif`,
    href
  };
}

function renderFontUI() {
  els.currentFontName.textContent = state.fontName;

  // 內建字體網格
  els.builtinFontGrid.innerHTML = '';
  for (const f of BUILTIN_FONTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `font-card ${state.fontId === f.id ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="font-card-sample" style="font-family: ${f.family}">${f.sample}</div>
      <div class="font-card-name">${f.name}</div>
    `;
    btn.addEventListener('click', () => {
      applyFont(f.id, f.name, f.family);
    });
    els.builtinFontGrid.appendChild(btn);
  }

  // 本機已匯入字體與網路字體清單
  els.customFontList.innerHTML = '';
  if (customFonts.length === 0 && webFonts.length === 0) {
    els.customFontList.innerHTML = '<div class="hint-text-sm">尚未匯入自訂字體，點上方按鈕即可從手機載入 .ttf / .otf / .woff2。</div>';
  }

  for (const cf of customFonts) {
    const row = document.createElement('div');
    row.className = `list-item ${state.fontId === cf.id ? 'active' : ''}`;
    const sizeKb = Math.round((cf.buffer?.byteLength || 0) / 1024);
    row.innerHTML = `
      <div class="list-item-main">
        <div class="list-item-title" style="font-family: ${cf.family}">${cf.name}</div>
        <div class="list-item-sub">本機字體檔 · ${cf.fileName} (${sizeKb} KB)</div>
      </div>
      <div class="list-item-actions">
        <button type="button" class="mini-btn" data-act="export" title="匯出此字體檔">匯出</button>
        <button type="button" class="mini-btn danger" data-act="del" title="刪除">刪除</button>
      </div>
    `;
    row.querySelector('.list-item-main').addEventListener('click', () => {
      applyFont(cf.id, cf.name, `"${cf.family}", sans-serif`);
    });
    row.querySelector('[data-act="export"]').addEventListener('click', () => {
      const blob = new Blob([cf.buffer], { type: cf.mimeType || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = cf.fileName || `${cf.name}.ttf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast(`已匯出字體檔：${cf.fileName}`);
    });
    row.querySelector('[data-act="del"]').addEventListener('click', async () => {
      await deleteCustomFont(cf.id);
      customFonts = customFonts.filter((x) => x.id !== cf.id);
      if (state.fontId === cf.id) {
        applyFont(BUILTIN_FONTS[0].id, BUILTIN_FONTS[0].name, BUILTIN_FONTS[0].family);
      } else {
        renderFontUI();
      }
      showToast(`已移除字體：${cf.name}`);
    });
    els.customFontList.appendChild(row);
  }

  for (const wf of webFonts) {
    const row = document.createElement('div');
    row.className = `list-item ${state.fontId === wf.id ? 'active' : ''}`;
    row.innerHTML = `
      <div class="list-item-main">
        <div class="list-item-title" style="font-family: ${wf.family}">${wf.name}</div>
        <div class="list-item-sub">網路字體 (Google Fonts / CSS)</div>
      </div>
      <div class="list-item-actions">
        <button type="button" class="mini-btn danger" data-act="del">移除</button>
      </div>
    `;
    row.querySelector('.list-item-main').addEventListener('click', () => {
      applyFont(wf.id, wf.name, wf.family);
    });
    row.querySelector('[data-act="del"]').addEventListener('click', () => {
      webFonts = webFonts.filter((x) => x.id !== wf.id);
      saveWebFonts(webFonts);
      if (state.fontId === wf.id) {
        applyFont(BUILTIN_FONTS[0].id, BUILTIN_FONTS[0].name, BUILTIN_FONTS[0].family);
      } else {
        renderFontUI();
      }
    });
    els.customFontList.appendChild(row);
  }
}

function applyFont(id, name, family) {
  state.fontId = id;
  state.fontName = name;
  state.fontFamily = family;
  saveState(state);
  renderFontUI();
  rebuildMarqueeStages();
  showToast(`已套用字體：${name}`);
}

// ---------------- 跑馬燈 DOM 與樣式更新 ----------------

function buildItemElement() {
  const item = document.createElement('span');
  item.className = 'marquee-item';

  const appendSticker = () => {
    if (!state.stickerDataUrl) return;
    const img = document.createElement('img');
    img.src = state.stickerDataUrl;
    img.alt = '';
    img.className = 'marquee-sticker';
    img.style.setProperty('--sticker-height', `${state.stickerScale / 100}em`);
    item.appendChild(img);
  };

  if (state.stickerDataUrl && (state.stickerPosition === 'before' || state.stickerPosition === 'both')) {
    appendSticker();
  }

  const rawText = state.text || '輸入你的跑馬燈文字';
  const regex = /\[([a-z0-9-]+)\]/gi;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      item.appendChild(document.createTextNode(rawText.slice(lastIndex, match.index)));
    }
    const key = match[1].toLowerCase();
    if (ICONS[key]) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'marquee-svg-icon');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', ICONS[key].path);
      path.setAttribute('fill', 'currentColor');
      svg.appendChild(path);
      item.appendChild(svg);
    } else {
      item.appendChild(document.createTextNode(match[0]));
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < rawText.length) {
    item.appendChild(document.createTextNode(rawText.slice(lastIndex)));
  }

  if (state.stickerDataUrl && (state.stickerPosition === 'after' || state.stickerPosition === 'both')) {
    appendSticker();
  }

  return item;
}

function computeTextShadow() {
  if (!state.neonEnabled) return 'none';
  const glow = state.neonSync ? state.textColor : state.neonColor;
  const k = state.neonIntensity / 100;
  const r1 = Math.round(6 * k);
  const r2 = Math.round(16 * k);
  const r3 = Math.round(32 * k);
  const r4 = Math.round(58 * k);
  return `0 0 ${r1}px #ffffff, 0 0 ${r2}px ${glow}, 0 0 ${r3}px ${glow}, 0 0 ${r4}px ${glow}`;
}

function isLightColor(hex) {
  const c = (hex || '#000000').replace('#', '');
  if (c.length < 6) return false;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 180;
}

function applyStageStyles(stageEl, trackEl, isFull) {
  stageEl.style.backgroundColor = state.bgColor;
  stageEl.classList.toggle('bg-light', isLightColor(state.bgColor));
  stageEl.classList.toggle('led-on', state.ledMatrix);
  stageEl.classList.toggle('is-mirrored', state.mirror);
  stageEl.classList.toggle('is-static', state.direction === 'static' || state.speed === 0);

  stageEl.classList.remove('effect-breathe', 'effect-flicker', 'effect-rainbow');
  if (state.neonEnabled && state.neonEffect !== 'steady') {
    stageEl.classList.add(`effect-${state.neonEffect}`);
  }

  // 計算字體大小
  let computedSize = state.fontSize;
  if (!isFull) {
    computedSize = Math.min(state.fontSize, 108);
  } else if (state.autoFit) {
    const rotated = shouldForceRotate();
    const availH = rotated ? window.innerWidth : window.innerHeight;
    computedSize = Math.max(48, Math.round(availH * 0.52));
  } else {
    computedSize = Math.round(state.fontSize * 1.45);
  }

  trackEl.style.fontFamily = state.fontFamily;
  trackEl.style.fontSize = `${computedSize}px`;
  trackEl.style.fontWeight = state.bold ? '800' : '400';
  trackEl.style.color = state.textColor;
  trackEl.style.textShadow = computeTextShadow();
  trackEl.style.setProperty('--marquee-gap', `${state.gap}px`);

  if (state.strokeEnabled) {
    trackEl.style.webkitTextStroke = `${Math.max(1.5, computedSize * 0.028)}px ${state.strokeColor}`;
  } else {
    trackEl.style.webkitTextStroke = '0px transparent';
  }

  // SVG 圖案同步發光
  const glow = state.neonSync ? state.textColor : state.neonColor;
  const filterGlow = state.neonEnabled
    ? `drop-shadow(0 0 ${Math.round(12 * (state.neonIntensity / 100))}px ${glow})`
    : 'none';

  trackEl.querySelectorAll('.marquee-svg-icon, .marquee-sticker').forEach((el) => {
    el.style.filter = filterGlow;
  });
}

function populateTrack(stageEl, trackEl, isFull) {
  trackEl.innerHTML = '';
  const isStatic = state.direction === 'static' || state.speed === 0;
  const first = buildItemElement();
  trackEl.appendChild(first);
  applyStageStyles(stageEl, trackEl, isFull);

  if (isStatic) {
    trackEl.dataset.unitWidth = '0';
    trackEl.style.transform = 'translate3d(0, 0, 0)';
    return;
  }

  const rotated = isFull && stageEl.classList.contains('force-rotated');
  const rect = first.getBoundingClientRect();
  const measuredWidth = rotated ? rect.height : rect.width;
  const unitWidth = Math.max(60, measuredWidth > 0 ? measuredWidth : first.offsetWidth);
  const stageWidth = Math.max(
    rotated ? stageEl.getBoundingClientRect().height : stageEl.getBoundingClientRect().width,
    window.innerWidth,
    window.innerHeight
  );
  const copies = Math.min(18, Math.max(3, Math.ceil((stageWidth * 2) / unitWidth) + 1));

  for (let i = 1; i < copies; i++) {
    trackEl.appendChild(buildItemElement());
  }

  trackEl.dataset.unitWidth = String(unitWidth);
  applyStageStyles(stageEl, trackEl, isFull);

  // 避免重新量測後位移超出單循環長度導致畫面跳動
  if (isFull) {
    fsPos = ((fsPos % unitWidth) + unitWidth) % unitWidth - unitWidth;
  } else {
    previewPos = ((previewPos % unitWidth) + unitWidth) % unitWidth - unitWidth;
  }
}

function rebuildMarqueeStages() {
  populateTrack(els.previewStage, els.previewTrack, false);
  if (isFullscreen) {
    populateTrack(els.fullscreenStage, els.fsTrack, true);
  }
}

// 60fps 絲滑捲動主迴圈
function animateLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (isPlaying && state.direction !== 'static' && state.speed > 0) {
    const dirSign = state.direction === 'left' ? -1 : 1;

    // 預覽區
    const pUnit = parseFloat(els.previewTrack.dataset.unitWidth || '0');
    if (pUnit > 0) {
      previewPos += dirSign * state.speed * dt;
      if (dirSign < 0 && previewPos <= -pUnit) previewPos += pUnit;
      if (dirSign > 0 && previewPos >= 0) previewPos -= pUnit;
      els.previewTrack.style.transform = `translate3d(${previewPos.toFixed(2)}px, 0, 0)`;
    }

    // 全螢幕區（等比略快以匹配大字級視覺速度）
    if (isFullscreen) {
      const fUnit = parseFloat(els.fsTrack.dataset.unitWidth || '0');
      if (fUnit > 0) {
        fsPos += dirSign * (state.speed * 1.45) * dt;
        if (dirSign < 0 && fsPos <= -fUnit) fsPos += fUnit;
        if (dirSign > 0 && fsPos >= 0) fsPos -= fUnit;
        els.fsTrack.style.transform = `translate3d(${fsPos.toFixed(2)}px, 0, 0)`;
      }
    }
  }

  requestAnimationFrame(animateLoop);
}

// ---------------- 全螢幕控制 ----------------

function shouldForceRotate() {
  const isPortrait = window.innerHeight > window.innerWidth;
  if (manualRotateOverride !== null) return manualRotateOverride;
  return state.forceLandscape && isPortrait;
}

function syncFullscreenRotation() {
  const rotate = shouldForceRotate();
  els.fullscreenStage.classList.toggle('force-rotated', rotate);
  populateTrack(els.fullscreenStage, els.fsTrack, true);
}

function showFsHudTemporarily() {
  els.fsHud.classList.remove('hud-hidden');
  clearTimeout(hudHideTimer);
  hudHideTimer = setTimeout(() => {
    if (isFullscreen) els.fsHud.classList.add('hud-hidden');
  }, 3200);
}

async function enterFullscreen() {
  isFullscreen = true;
  manualRotateOverride = null;
  fsPos = 0;
  document.body.classList.add('fs-open');
  els.fullscreenStage.classList.remove('hidden');

  // 嘗試原生全螢幕與橫向鎖定（Android Chrome 有效；iPhone Safari 自動優雅降級為全螢幕覆蓋層 + 90° 旋轉）
  try {
    if (els.fullscreenStage.requestFullscreen) {
      await els.fullscreenStage.requestFullscreen();
    }
    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // fallback handled automatically
  }

  if (state.autoWakeOnFullscreen && !wakeController.active) {
    await wakeController.start(15);
    showToast('已自動開啟 15 分鐘防休眠常亮');
  }

  syncFullscreenRotation();
  showFsHudTemporarily();
}

async function exitFullscreen() {
  isFullscreen = false;
  document.body.classList.remove('fs-open');
  els.fullscreenStage.classList.add('hidden');
  clearTimeout(hudHideTimer);

  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
    if (screen.orientation && screen.orientation.unlock) {
      screen.orientation.unlock();
    }
  } catch {
    // ignore
  }
}

// ---------------- UI 同步與事件 ----------------

function updateStickerImage(dataUrl) {
  if (!dataUrl) {
    stickerImageObj = null;
    els.stickerPreviewRow.classList.add('hidden');
    els.btnRemoveSticker.classList.add('hidden');
    return;
  }
  const img = new Image();
  img.onload = () => {
    stickerImageObj = img;
    rebuildMarqueeStages();
  };
  img.src = dataUrl;
  els.stickerThumb.src = dataUrl;
  els.stickerPreviewRow.classList.remove('hidden');
  els.btnRemoveSticker.classList.remove('hidden');
}

function syncControlsFromState() {
  els.inputText.value = state.text;
  els.rangeSpeed.value = state.speed;
  els.speedValue.textContent = `${state.speed} px/s`;
  els.rangeGap.value = state.gap;
  els.gapValue.textContent = `${state.gap} px`;

  els.dirGroup.querySelectorAll('.seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.dir === state.direction);
  });

  document.querySelectorAll('.speed-presets .chip-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.speed) === state.speed);
  });

  els.selectStickerPos.value = state.stickerPosition;
  els.rangeStickerScale.value = state.stickerScale;
  els.stickerScaleValue.textContent = `${state.stickerScale}%`;
  updateStickerImage(state.stickerDataUrl);

  // 背景
  els.inputBgColor.value = state.bgColor;
  document.querySelectorAll('.bg-card[data-bg]').forEach((b) => {
    b.classList.toggle('active', b.dataset.bg.toLowerCase() === state.bgColor.toLowerCase());
  });
  document.querySelector('.custom-color-card').classList.toggle(
    'active',
    state.bgColor.toLowerCase() !== '#000000' && state.bgColor.toLowerCase() !== '#ffffff'
  );

  // 文字外觀
  els.rangeFontSize.value = state.fontSize;
  els.fontSizeValue.textContent = `${state.fontSize} px`;
  els.toggleAutoFit.checked = state.autoFit;
  els.inputTextColor.value = state.textColor;
  els.toggleBold.checked = state.bold;
  els.toggleStroke.checked = state.strokeEnabled;
  els.strokeColorRow.classList.toggle('hidden', !state.strokeEnabled);
  els.inputStrokeColor.value = state.strokeColor;

  els.textColorSwatches.querySelectorAll('.color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.color.toLowerCase() === state.textColor.toLowerCase());
  });

  // 霓虹特效
  els.toggleNeon.checked = state.neonEnabled;
  els.neonControls.classList.toggle('hidden', !state.neonEnabled);
  els.rangeNeonIntensity.value = state.neonIntensity;
  els.neonIntensityValue.textContent = `${state.neonIntensity}%`;
  els.toggleNeonSync.checked = state.neonSync;
  els.neonColorBlock.classList.toggle('hidden', state.neonSync);
  els.inputNeonColor.value = state.neonColor;

  els.neonColorSwatches.querySelectorAll('.color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.color.toLowerCase() === state.neonColor.toLowerCase());
  });

  els.effectGroup.querySelectorAll('.chip-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.effect === state.neonEffect);
  });

  els.toggleLedMatrix.checked = state.ledMatrix;
  els.toggleMirror.checked = state.mirror;
  els.toggleAutoWake.checked = state.autoWakeOnFullscreen;
  els.toggleForceLandscape.checked = state.forceLandscape;

  renderFontUI();
  rebuildMarqueeStages();
}

function updateState(patch, rebuild = true) {
  Object.assign(state, patch);
  saveState(state);
  if (rebuild) rebuildMarqueeStages();
}

function renderPresetsUI() {
  els.presetList.innerHTML = '';
  for (const p of presets) {
    const item = document.createElement('div');
    item.className = 'list-item';
    const isBuiltIn = p.id.startsWith('preset-');
    item.innerHTML = `
      <div class="list-item-main">
        <div class="list-item-title">${p.title}</div>
        <div class="list-item-sub">${(p.state.text || '').slice(0, 32)}</div>
      </div>
      <div class="list-item-actions">
        <button type="button" class="mini-btn" data-act="apply">套用</button>
        ${isBuiltIn ? '' : '<button type="button" class="mini-btn danger" data-act="del">刪除</button>'}
      </div>
    `;
    const doApply = () => {
      state = { ...state, ...p.state };
      saveState(state);
      syncControlsFromState();
      showToast(`已套用範本：${p.title}`);
    };
    item.querySelector('.list-item-main').addEventListener('click', doApply);
    item.querySelector('[data-act="apply"]').addEventListener('click', doApply);
    const delBtn = item.querySelector('[data-act="del"]');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        presets = presets.filter((x) => x.id !== p.id);
        savePresets(presets);
        renderPresetsUI();
        showToast('已刪除範本');
      });
    }
    els.presetList.appendChild(item);
  }
}

function insertAtCursor(str) {
  const el = els.inputText;
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const next = el.value.slice(0, start) + str + el.value.slice(end);
  el.value = next;
  el.focus();
  const pos = start + str.length;
  el.setSelectionRange(pos, pos);
  updateState({ text: next });
}

function initPalettes() {
  // SVG 應援圖案盤
  for (const [key, icon] of Object.entries(ICONS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'palette-btn';
    btn.title = `插入 ${icon.label}`;
    btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${icon.path}" fill="currentColor"/></svg>`;
    btn.addEventListener('click', () => insertAtCursor(`[${key}]`));
    els.iconPalette.appendChild(btn);
  }

  // Emoji 盤
  for (const em of EMOJIS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'palette-btn';
    btn.textContent = em;
    btn.addEventListener('click', () => insertAtCursor(em));
    els.emojiPalette.appendChild(btn);
  }

  // 文字色盤
  for (const color of TEXT_SWATCHES) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'color-dot';
    dot.dataset.color = color;
    dot.style.backgroundColor = color;
    dot.addEventListener('click', () => {
      updateState({ textColor: color });
      syncControlsFromState();
    });
    els.textColorSwatches.appendChild(dot);
  }

  // 霓虹光暈色盤
  for (const color of NEON_SWATCHES) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'color-dot';
    dot.dataset.color = color;
    dot.style.backgroundColor = color;
    dot.addEventListener('click', () => {
      updateState({ neonColor: color, neonSync: false });
      syncControlsFromState();
    });
    els.neonColorSwatches.appendChild(dot);
  }

  // 推薦 Google Fonts 快速按鈕
  for (const preset of GOOGLE_FONT_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.textContent = preset.name;
    btn.addEventListener('click', () => {
      const wf = loadGoogleOrCssFont(preset.query);
      if (wf) {
        if (!webFonts.some((x) => x.id === wf.id)) {
          webFonts.push(wf);
          saveWebFonts(webFonts);
        }
        applyFont(wf.id, preset.name, wf.family);
      }
    });
    els.googleFontPresets.appendChild(btn);
  }
}

// ---------------- 匯出／匯入設定檔與分享連結 ----------------

async function handleExportJson() {
  const bundleAssets = els.toggleBundleAssets.checked;
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    state: {
      ...state,
      stickerDataUrl: bundleAssets ? state.stickerDataUrl : ''
    },
    webFonts: webFonts.filter((w) => w.id === state.fontId),
    bundledFont: null
  };

  if (bundleAssets) {
    const activeCustom = customFonts.find((f) => f.id === state.fontId);
    if (activeCustom) {
      payload.bundledFont = {
        id: activeCustom.id,
        name: activeCustom.name,
        family: activeCustom.family,
        fileName: activeCustom.fileName,
        mimeType: activeCustom.mimeType,
        base64: arrayBufferToBase64(activeCustom.buffer)
      };
    }
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `neon-marquee-config-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('已匯出跑馬燈設定檔 (.json)');
}

async function handleImportJson(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const incomingState = data.state || data;

    if (data.bundledFont && data.bundledFont.base64) {
      const bf = data.bundledFont;
      const record = {
        id: bf.id || `font-${Date.now()}`,
        name: bf.name,
        family: bf.family,
        fileName: bf.fileName || `${bf.name}.ttf`,
        mimeType: bf.mimeType || 'font/ttf',
        buffer: base64ToArrayBuffer(bf.base64),
        createdAt: Date.now()
      };
      await registerCustomFontFace(record);
      await saveCustomFont(record);
      customFonts = customFonts.filter((x) => x.id !== record.id);
      customFonts.push(record);
    }

    if (Array.isArray(data.webFonts)) {
      for (const wf of data.webFonts) {
        if (wf.href || wf.name) {
          const loaded = loadGoogleOrCssFont(wf.href || wf.name);
          if (loaded && !webFonts.some((x) => x.id === loaded.id)) {
            webFonts.push(loaded);
          }
        }
      }
      saveWebFonts(webFonts);
    }

    state = { ...DEFAULT_STATE, ...incomingState };
    saveState(state);
    syncControlsFromState();
    showToast('已成功匯入跑馬燈設定檔！');
  } catch {
    showToast('匯入失敗：設定檔格式不正確');
  }
}

function encodeShareConfig() {
  const shareable = {
    text: state.text,
    bgColor: state.bgColor,
    textColor: state.textColor,
    fontSize: state.fontSize,
    bold: state.bold,
    strokeEnabled: state.strokeEnabled,
    strokeColor: state.strokeColor,
    speed: state.speed,
    direction: state.direction,
    gap: state.gap,
    neonEnabled: state.neonEnabled,
    neonIntensity: state.neonIntensity,
    neonSync: state.neonSync,
    neonColor: state.neonColor,
    neonEffect: state.neonEffect,
    ledMatrix: state.ledMatrix,
    mirror: state.mirror,
    fontId: state.fontId,
    fontName: state.fontName,
    fontFamily: state.fontFamily
  };
  const json = JSON.stringify(shareable);
  return btoa(unescape(encodeURIComponent(json)));
}

function tryLoadFromShareHash() {
  if (!location.hash.startsWith('#cfg=')) return false;
  try {
    const encoded = location.hash.slice(5);
    const json = decodeURIComponent(escape(atob(encoded)));
    const parsed = JSON.parse(json);
    state = { ...DEFAULT_STATE, ...parsed };
    showToast('已載入分享連結的跑馬燈樣式！');
    return true;
  } catch {
    return false;
  }
}

// ---------------- 綁定所有事件 ----------------

function bindEvents() {
  // 分頁切換
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-panel').forEach((p) => {
        p.classList.toggle('active', p.id === `tab-${target}`);
      });
    });
  });

  // 頂部快捷按鈕
  els.btnFullscreen.addEventListener('click', enterFullscreen);
  els.btnTogglePlay.addEventListener('click', () => {
    isPlaying = !isPlaying;
    els.playPauseIcon.textContent = isPlaying ? '⏸' : '▶';
    els.btnFsPlayPause.textContent = isPlaying ? '⏸ 暫停' : '▶ 播放';
  });
  els.btnQuickBg.addEventListener('click', () => {
    const nextBg = state.bgColor.toLowerCase() === '#ffffff' ? '#000000' : '#ffffff';
    const nextText = nextBg === '#ffffff' ? '#111111' : '#ffffff';
    updateState({ bgColor: nextBg, textColor: nextText });
    syncControlsFromState();
  });
  els.btnWakeBadge.addEventListener('click', () => {
    document.querySelector('.tab-btn[data-tab="export"]').click();
  });

  // 全螢幕互動
  els.fullscreenStage.addEventListener('click', (e) => {
    if (e.target.closest('.fs-hud')) return;
    if (els.fsHud.classList.contains('hud-hidden')) {
      showFsHudTemporarily();
    } else {
      els.fsHud.classList.add('hud-hidden');
    }
  });
  els.btnFsPlayPause.addEventListener('click', () => {
    isPlaying = !isPlaying;
    els.playPauseIcon.textContent = isPlaying ? '⏸' : '▶';
    els.btnFsPlayPause.textContent = isPlaying ? '⏸ 暫停' : '▶ 播放';
    showFsHudTemporarily();
  });
  els.btnFsSlower.addEventListener('click', () => {
    const next = Math.max(0, state.speed - 30);
    updateState({ speed: next });
    syncControlsFromState();
    showFsHudTemporarily();
  });
  els.btnFsFaster.addEventListener('click', () => {
    const next = Math.min(500, state.speed + 30);
    updateState({ speed: next });
    syncControlsFromState();
    showFsHudTemporarily();
  });
  els.btnFsRotate.addEventListener('click', () => {
    manualRotateOverride = !shouldForceRotate();
    syncFullscreenRotation();
    showFsHudTemporarily();
  });
  els.btnFsExit.addEventListener('click', exitFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isFullscreen && screen.orientation) {
      // 若使用者按 Android 返回鍵退出系統全螢幕，同步關閉覆蓋層
      exitFullscreen();
    }
  });
  window.addEventListener('resize', () => {
    if (isFullscreen) syncFullscreenRotation();
    else rebuildMarqueeStages();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      if (isFullscreen) syncFullscreenRotation();
      else rebuildMarqueeStages();
    }, 180);
  });
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', () => rebuildMarqueeStages());
  }

  // 內容與速度
  els.inputText.addEventListener('input', () => updateState({ text: els.inputText.value }));
  els.btnClearText.addEventListener('click', () => {
    els.inputText.value = '';
    updateState({ text: '' });
    els.inputText.focus();
  });
  els.rangeSpeed.addEventListener('input', () => {
    const v = Number(els.rangeSpeed.value);
    els.speedValue.textContent = `${v} px/s`;
    updateState({ speed: v });
    document.querySelectorAll('.speed-presets .chip-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.speed) === v);
    });
  });
  document.querySelectorAll('.speed-presets .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.speed);
      updateState({ speed: v });
      syncControlsFromState();
    });
  });
  els.dirGroup.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ direction: btn.dataset.dir });
      syncControlsFromState();
    });
  });
  els.rangeGap.addEventListener('input', () => {
    const v = Number(els.rangeGap.value);
    els.gapValue.textContent = `${v} px`;
    updateState({ gap: v });
  });

  // 貼圖圖片上傳
  els.inputStickerFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateState({ stickerDataUrl: String(reader.result) });
      syncControlsFromState();
      showToast('已加入自訂圖片圖案');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });
  els.selectStickerPos.addEventListener('change', () => {
    updateState({ stickerPosition: els.selectStickerPos.value });
  });
  els.rangeStickerScale.addEventListener('input', () => {
    const v = Number(els.rangeStickerScale.value);
    els.stickerScaleValue.textContent = `${v}%`;
    updateState({ stickerScale: v });
  });
  els.btnRemoveSticker.addEventListener('click', () => {
    updateState({ stickerDataUrl: '' });
    syncControlsFromState();
    showToast('已移除自訂圖片');
  });

  // 範本儲存
  els.btnSavePreset.addEventListener('click', () => {
    const suggested = (state.text || '我的範本').replace(/\[[^\]]+\]/g, '').trim().slice(0, 14) || '我的應援範本';
    const title = prompt('請輸入範本名稱：', suggested);
    if (!title || !title.trim()) return;
    presets.unshift({
      id: `user-${Date.now()}`,
      title: title.trim(),
      state: { ...state }
    });
    savePresets(presets);
    renderPresetsUI();
    showToast(`已儲存範本：${title.trim()}`);
  });

  // 背景與文字樣式
  document.querySelectorAll('.bg-card[data-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bg = btn.dataset.bg;
      const patch = { bgColor: bg };
      // 貼心自動防呆：避免黑底黑字或白底白字
      if (bg === '#ffffff' && state.textColor.toLowerCase() === '#ffffff') {
        patch.textColor = '#111111';
      } else if (bg === '#000000' && state.textColor.toLowerCase() === '#111111') {
        patch.textColor = '#ffffff';
      }
      updateState(patch);
      syncControlsFromState();
    });
  });
  els.inputBgColor.addEventListener('input', () => {
    updateState({ bgColor: els.inputBgColor.value });
    syncControlsFromState();
  });
  els.rangeFontSize.addEventListener('input', () => {
    const v = Number(els.rangeFontSize.value);
    els.fontSizeValue.textContent = `${v} px`;
    updateState({ fontSize: v });
  });
  els.toggleAutoFit.addEventListener('change', () => updateState({ autoFit: els.toggleAutoFit.checked }));
  els.inputTextColor.addEventListener('input', () => {
    updateState({ textColor: els.inputTextColor.value });
    syncControlsFromState();
  });
  els.toggleBold.addEventListener('change', () => updateState({ bold: els.toggleBold.checked }));
  els.toggleStroke.addEventListener('change', () => {
    updateState({ strokeEnabled: els.toggleStroke.checked });
    els.strokeColorRow.classList.toggle('hidden', !els.toggleStroke.checked);
  });
  els.inputStrokeColor.addEventListener('input', () => updateState({ strokeColor: els.inputStrokeColor.value }));

  // 霓虹特效
  els.toggleNeon.addEventListener('change', () => {
    updateState({ neonEnabled: els.toggleNeon.checked });
    els.neonControls.classList.toggle('hidden', !els.toggleNeon.checked);
  });
  els.rangeNeonIntensity.addEventListener('input', () => {
    const v = Number(els.rangeNeonIntensity.value);
    els.neonIntensityValue.textContent = `${v}%`;
    updateState({ neonIntensity: v });
  });
  els.toggleNeonSync.addEventListener('change', () => {
    updateState({ neonSync: els.toggleNeonSync.checked });
    els.neonColorBlock.classList.toggle('hidden', els.toggleNeonSync.checked);
  });
  els.inputNeonColor.addEventListener('input', () => {
    updateState({ neonColor: els.inputNeonColor.value, neonSync: false });
    syncControlsFromState();
  });
  els.effectGroup.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ neonEffect: btn.dataset.effect });
      syncControlsFromState();
    });
  });
  els.toggleLedMatrix.addEventListener('change', () => updateState({ ledMatrix: els.toggleLedMatrix.checked }));
  els.toggleMirror.addEventListener('change', () => updateState({ mirror: els.toggleMirror.checked }));

  // 字體匯入
  els.inputFontFile.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let lastLoaded = null;
    for (const file of files) {
      try {
        const buffer = await file.arrayBuffer();
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        const family = `UserFont_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const record = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          family,
          fileName: file.name,
          mimeType: file.type || 'font/ttf',
          buffer,
          createdAt: Date.now()
        };
        const ok = await registerCustomFontFace(record);
        if (!ok) throw new Error('無效字體檔');
        await saveCustomFont(record);
        customFonts.push(record);
        lastLoaded = record;
      } catch {
        showToast(`無法載入字體檔：${file.name}`);
      }
    }
    if (lastLoaded) {
      applyFont(lastLoaded.id, lastLoaded.name, `"${lastLoaded.family}", sans-serif`);
      showToast(`已成功匯入並套用字體：${lastLoaded.name}`);
    }
    e.target.value = '';
  });

  els.btnAddWebFont.addEventListener('click', () => {
    const val = els.inputWebFont.value.trim();
    if (!val) return showToast('請輸入 Google Fonts 名稱或字體連結');
    const wf = loadGoogleOrCssFont(val);
    if (wf) {
      if (!webFonts.some((x) => x.id === wf.id)) {
        webFonts.push(wf);
        saveWebFonts(webFonts);
      }
      els.inputWebFont.value = '';
      applyFont(wf.id, wf.name, wf.family);
    }
  });

  // 定時防休眠常亮
  els.wakeDurationGroup.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const minutes = Number(btn.dataset.minutes);
      const res = await wakeController.start(minutes);
      if (minutes === 0) {
        showToast('已關閉防休眠常亮');
      } else if (minutes === -1) {
        showToast(res.mode === 'native' ? '🔋 已開啟持續常亮保護' : '🔋 已開啟相容常亮模式');
      } else {
        showToast(`🔋 已開啟 ${minutes} 分鐘防休眠常亮`);
      }
    });
  });

  els.btnStartCustomWake.addEventListener('click', async () => {
    const mins = parseInt(els.inputCustomWakeMinutes.value, 10);
    if (!mins || mins < 1 || mins > 480) {
      return showToast('請輸入 1 到 480 之間的分鐘數');
    }
    await wakeController.start(mins);
    showToast(`🔋 已啟動 ${mins} 分鐘防休眠常亮倒數`);
  });

  els.btnStopWake.addEventListener('click', async () => {
    await wakeController.stop(false);
    showToast('已手動解除防休眠常亮');
  });

  els.toggleAutoWake.addEventListener('change', () => updateState({ autoWakeOnFullscreen: els.toggleAutoWake.checked }, false));
  els.toggleForceLandscape.addEventListener('change', () => updateState({ forceLandscape: els.toggleForceLandscape.checked }, false));

  // 設定匯出／匯入／分享
  els.btnExportJson.addEventListener('click', handleExportJson);
  els.inputImportJson.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleImportJson(file);
    e.target.value = '';
  });
  els.btnCopyShareUrl.addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}#cfg=${encodeShareConfig()}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('🔗 已複製分享連結，傳給朋友即可直接開啟！');
    } catch {
      prompt('請複製以下分享連結：', url);
    }
  });
  els.btnResetDefaults.addEventListener('click', () => {
    if (!confirm('確定要將跑馬燈設定恢復為預設值嗎？（已匯入的本機字體會保留）')) return;
    state = { ...DEFAULT_STATE };
    saveState(state);
    syncControlsFromState();
    showToast('已恢復預設樣式');
  });

  // 圖片與影片匯出
  els.recordDurationGroup.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      recordSeconds = Number(btn.dataset.sec);
      els.recordDurationGroup.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.sec) === recordSeconds);
      });
    });
  });

  els.btnExportPng.addEventListener('click', async () => {
    try {
      await exportPng(state, ICONS, stickerImageObj);
      showToast('🖼️ 已匯出高畫質 PNG 圖片！');
    } catch (err) {
      showToast(err.message || '圖片匯出失敗');
    }
  });

  els.btnExportVideo.addEventListener('click', async () => {
    els.btnExportVideo.disabled = true;
    els.exportProgressWrap.classList.remove('hidden');
    els.exportProgressBar.style.width = '0%';
    els.exportProgressText.textContent = `正在錄製 ${recordSeconds} 秒跑馬燈影片...`;
    try {
      const res = await exportVideo(state, ICONS, stickerImageObj, recordSeconds, (pct) => {
        els.exportProgressBar.style.width = `${pct}%`;
        els.exportProgressText.textContent = `正在錄製影片：${pct}%`;
      });
      showToast(`🎥 影片匯出完成 (.${res.ext})！`);
    } catch (err) {
      showToast(err.message || '影片匯出失敗', 3800);
    } finally {
      els.btnExportVideo.disabled = false;
      setTimeout(() => els.exportProgressWrap.classList.add('hidden'), 1200);
    }
  });
}

// ---------------- 啟動初始化 ----------------

async function bootstrap() {
  initPalettes();

  const saved = loadSavedState();
  if (saved) state = { ...DEFAULT_STATE, ...saved };

  presets = loadPresets() || [...DEFAULT_PRESETS];
  webFonts = loadWebFonts();
  for (const wf of webFonts) {
    loadGoogleOrCssFont(wf.href || wf.name);
  }

  try {
    customFonts = await getAllCustomFonts();
    for (const cf of customFonts) {
      await registerCustomFontFace(cf);
    }
  } catch {
    customFonts = [];
  }

  tryLoadFromShareHash();
  bindEvents();
  renderPresetsUI();
  syncControlsFromState();

  requestAnimationFrame(animateLoop);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

bootstrap();
