import { TEMPLATES, PALETTES, ASPECTS, DEMO_PRESETS, parseLyrics, renderMVFrame } from './templates.js';
import { StudioAudioEngine } from './audioEngine.js';

const canvas = document.getElementById('mv-canvas');
const ctx = canvas.getContext('2d');
const presetBar = document.getElementById('preset-bar');
const templateGrid = document.getElementById('template-grid');
const paletteList = document.getElementById('palette-list');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const seekSlider = document.getElementById('seek-slider');
const timeDisplay = document.getElementById('time-display');
const recBadge = document.getElementById('rec-badge');
const audioSourceLabel = document.getElementById('audio-source-label');
const audioFileInput = document.getElementById('audio-file-input');
const coverFileInput = document.getElementById('cover-file-input');
const btnClearCover = document.getElementById('btn-clear-cover');
const inputTitle = document.getElementById('input-title');
const inputArtist = document.getElementById('input-artist');
const inputLyrics = document.getElementById('input-lyrics');
const btnExportCover = document.getElementById('btn-export-cover');
const btnRecord = document.getElementById('btn-record');
const toastEl = document.getElementById('toast');

let toastT = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (toastEl.hidden = true), 2600);
}

const audioEngine = new StudioAudioEngine();

const state = {
  presetId: DEMO_PRESETS[0].id,
  templateId: DEMO_PRESETS[0].templateId,
  paletteId: DEMO_PRESETS[0].paletteId,
  aspect: '16:9',
  title: DEMO_PRESETS[0].title,
  artist: DEMO_PRESETS[0].artist,
  rawLyrics: DEMO_PRESETS[0].lyrics,
  parsedLyrics: [],
  currentTime: 0,
  duration: 24
};

let coverImg = null;
let isRecording = false;
let mediaRecorder = null;
let recordedChunks = [];
let recStartTs = 0;

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function syncLyrics() {
  state.parsedLyrics = parseLyrics(state.rawLyrics, audioEngine.duration, 4);
}

function applyAspect(aspectKey) {
  state.aspect = aspectKey;
  const spec = ASPECTS[aspectKey] || ASPECTS['16:9'];
  canvas.width = spec.w;
  canvas.height = spec.h;
  document.querySelectorAll('.aspect-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.aspect === aspectKey);
  });
}

function applyPreset(preset) {
  state.presetId = preset.id;
  state.templateId = preset.templateId;
  state.paletteId = preset.paletteId;
  state.title = preset.title;
  state.artist = preset.artist;
  state.rawLyrics = preset.lyrics;
  inputTitle.value = preset.title;
  inputArtist.value = preset.artist;
  inputLyrics.value = preset.lyrics;
  if (audioEngine.mode === 'demo') {
    audioEngine.useDemoTrack(preset.demoAudioId);
    audioSourceLabel.textContent = `🎵 內建示範音軌：${preset.title}`;
  }
  syncLyrics();
  renderSelectors();
  showToast(`✨ 已套用「${preset.title}」示範腳本！`);
}

function renderSelectors() {
  presetBar.innerHTML = '';
  for (const pr of DEMO_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `preset-btn${pr.id === state.presetId ? ' active' : ''}`;
    b.textContent = pr.label;
    b.addEventListener('click', () => applyPreset(pr));
    presetBar.appendChild(b);
  }

  templateGrid.innerHTML = '';
  for (const t of TEMPLATES) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `tpl-card${t.id === state.templateId ? ' active' : ''}`;
    card.dataset.tpl = t.id;
    card.innerHTML = `
      <span class="tpl-title">${t.icon} ${t.name}</span>
      <span class="tpl-desc">${t.desc}</span>
    `;
    card.addEventListener('click', () => {
      state.templateId = t.id;
      renderSelectors();
      showToast(`🎞️ 切換視覺模板：${t.icon} ${t.name}`);
    });
    templateGrid.appendChild(card);
  }

  paletteList.innerHTML = '';
  for (const p of PALETTES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `pal-btn${p.id === state.paletteId ? ' active' : ''}`;
    b.innerHTML = `<span class="pal-swatch" style="background:linear-gradient(135deg,${p.c1},${p.c2})"></span>${p.name}`;
    b.addEventListener('click', () => {
      state.paletteId = p.id;
      renderSelectors();
    });
    paletteList.appendChild(b);
  }
}

// Playback controls
function updatePlayButton() {
  btnPlay.textContent = audioEngine.isPlaying ? '⏸ 暫停預覽' : '▶ 播放預覽';
  btnPlay.classList.toggle('playing', audioEngine.isPlaying);
}

btnPlay.addEventListener('click', () => {
  if (audioEngine.isPlaying) {
    audioEngine.pause();
  } else {
    audioEngine.play();
  }
  updatePlayButton();
});

btnRestart.addEventListener('click', () => {
  audioEngine.seek(0);
  if (!audioEngine.isPlaying) {
    audioEngine.play();
    updatePlayButton();
  }
});

seekSlider.addEventListener('input', () => {
  audioEngine.seek(Number(seekSlider.value));
});

// Aspect buttons
document.querySelectorAll('.aspect-btn').forEach((b) => {
  b.addEventListener('click', () => {
    if (isRecording) {
      showToast('⚠️ 錄製中請勿切換影片比例喔！');
      return;
    }
    applyAspect(b.dataset.aspect);
    showToast(`📐 已切換畫布比例：${ASPECTS[b.dataset.aspect].label}`);
  });
});

// Inputs
inputTitle.addEventListener('input', () => { state.title = inputTitle.value; });
inputArtist.addEventListener('input', () => { state.artist = inputArtist.value; });
inputLyrics.addEventListener('input', () => {
  state.rawLyrics = inputLyrics.value;
  syncLyrics();
});

// Local MP3 / WAV upload
audioFileInput.addEventListener('change', async () => {
  const file = audioFileInput.files?.[0];
  if (!file) return;
  const dur = await audioEngine.loadAudioFile(file);
  state.duration = dur;
  seekSlider.max = String(Math.max(1, Math.round(dur)));
  syncLyrics();
  audioSourceLabel.textContent = `🎵 已載入自訂音檔：${file.name}`;
  audioEngine.play();
  updatePlayButton();
  showToast(`🎵 已載入「${file.name}」（${fmtTime(dur)}）！`);
});

// Custom cover image upload
coverFileInput.addEventListener('change', () => {
  const file = coverFileInput.files?.[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    coverImg = img;
    btnClearCover.hidden = false;
    showToast('🖼️ 已套用自訂封面圖（黑膠／電影模板效果最美！）');
  };
  img.src = URL.createObjectURL(file);
});

btnClearCover.addEventListener('click', () => {
  coverImg = null;
  btnClearCover.hidden = true;
  coverFileInput.value = '';
});

// Export PNG Cover
btnExportCover.addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = `mv-cover-${Date.now()}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
  showToast('📸 已下載高清 MV 封面縮圖 PNG！');
});

// Real-time Browser Video Recording (Canvas + Web Audio -> .webm!)
function stopRecording() {
  if (!isRecording) return;
  isRecording = false;
  btnRecord.classList.remove('recording');
  btnRecord.textContent = '🔴 錄製匯出影片';
  recBadge.classList.remove('recording');
  recBadge.textContent = '🎬 即時 60fps 程式算圖就緒';
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

btnRecord.addEventListener('click', () => {
  if (isRecording) {
    stopRecording();
    return;
  }
  if (typeof canvas.captureStream !== 'function' || typeof window.MediaRecorder === 'undefined') {
    showToast('⚠️ 目前瀏覽器不支援直接錄製影片，建議使用新版 Chrome / Edge！');
    return;
  }

  audioEngine.ensureContext();
  if (!audioEngine.isPlaying) {
    audioEngine.seek(0);
    audioEngine.play();
    updatePlayButton();
  }

  const videoStream = canvas.captureStream(30);
  const audioStream = audioEngine.getRecordingAudioStream();
  const tracks = [...videoStream.getVideoTracks()];
  if (audioStream) tracks.push(...audioStream.getAudioTracks());
  const combined = new MediaStream(tracks);

  const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

  recordedChunks = [];
  try {
    mediaRecorder = mimeType ? new MediaRecorder(combined, { mimeType }) : new MediaRecorder(combined);
  } catch (_) {
    mediaRecorder = new MediaRecorder(videoStream);
  }

  mediaRecorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
  };
  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.title || 'code-mv').replace(/\s+/g, '_')}-${Date.now()}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`🎬 影片算圖完成！（${(blob.size / 1024 / 1024).toFixed(2)} MB .webm，\$0 零額度！）`);
  };

  mediaRecorder.start(250);
  isRecording = true;
  recStartTs = performance.now();
  btnRecord.classList.add('recording');
  btnRecord.textContent = '⏹ 停止並下載影片';
  recBadge.classList.add('recording');
  showToast('🔴 開始即時算圖錄製！再按一次「⏹ 停止並下載影片」即可匯出！');
});

window.__MV_STUDIO__ = { state, audioEngine, applyAspect };

// Init
inputTitle.value = state.title;
inputArtist.value = state.artist;
inputLyrics.value = state.rawLyrics;
syncLyrics();
renderSelectors();
applyAspect('16:9');

let lastTs = performance.now();
let animTime = 0;

function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  animTime += dt;

  const audioData = audioEngine.sample(dt, animTime);
  state.currentTime = audioEngine.currentTime;
  state.duration = audioEngine.duration;

  seekSlider.max = String(Math.max(1, state.duration));
  seekSlider.value = String(state.currentTime);
  timeDisplay.textContent = `${fmtTime(state.currentTime)} / ${fmtTime(state.duration)}`;

  if (isRecording) {
    const recSec = (ts - recStartTs) / 1000;
    recBadge.textContent = `🔴 算圖錄製中 ${fmtTime(recSec)} • 30fps HD`;
  }

  renderMVFrame(ctx, canvas.width, canvas.height, state, audioData, animTime, coverImg);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
