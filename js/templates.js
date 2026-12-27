export const TEMPLATES = [
  { id: 'vinyl', name: '復古黑膠轉盤', icon: '💿', accent: '#f59e0b', desc: '旋轉唱片＋光環頻譜＋暖色底片粒子' },
  { id: 'particle3d', name: '3D 聲波粒子海', icon: '🌌', accent: '#38bdf8', desc: '立體透視星塵浪潮隨低音脈動翻湧' },
  { id: 'harbor', name: '海港夕陽倒影', icon: '🌅', accent: '#fb7185', desc: '台灣港灣燈塔光束＋水面波光歌詞' },
  { id: 'cinema', name: '電影寬銀幕歌詞', icon: '🎞️', accent: '#e2e8f0', desc: '2.39:1 電影黑邊＋柔焦光暈極簡字幕' },
  { id: 'synthwave', name: '霓虹落日公路', icon: '🏎️', accent: '#ec4899', desc: '80年代復古落日＋無限奔馳電光網格' },
  { id: 'vox', name: '知識解說卡片', icon: '📊', accent: '#facc15', desc: 'Vox／爆紅短影音動態標題與聲波條' },
  { id: 'strings', name: '星光吉他弦波', icon: '🎸', accent: '#34d399', desc: '六條發光木吉他琴弦隨各頻段真實震動' },
  { id: 'concert', name: 'Live 演唱會舞台', icon: '⚡', accent: '#a855f7', desc: '巨蛋聚光燈掃射＋立體音柱狂歡光效' }
];

export const PALETTES = [
  { id: 'twilight', name: '港灣暮光', bg1: '#151030', bg2: '#2d163c', c1: '#ff5e8e', c2: '#fbbf24', c3: '#38bdf8' },
  { id: 'cyber', name: '台北霓虹', bg1: '#09091f', bg2: '#1b1145', c1: '#22d3ee', c2: '#f43f5e', c3: '#a855f7' },
  { id: 'warm', name: '黑膠暖金', bg1: '#1a110a', bg2: '#331d10', c1: '#f59e0b', c2: '#fde047', c3: '#fb923c' },
  { id: 'ocean', name: '黑潮星藍', bg1: '#051529', bg2: '#0c2c4a', c1: '#38bdf8', c2: '#2dd4bf', c3: '#818cf8' },
  { id: 'sakura', name: '春夜櫻粉', bg1: '#1d0f24', bg2: '#3b1530', c1: '#f472b6', c2: '#fda4af', c3: '#fde68a' }
];

export const ASPECTS = {
  '16:9': { label: '16:9 橫式 YouTube', w: 960, h: 540 },
  '9:16': { label: '9:16 直式 Reels / Shorts', w: 540, h: 960 },
  '1:1': { label: '1:1 方形封面 MV', w: 720, h: 720 }
};

export const DEMO_PRESETS = [
  {
    id: 'harbor_song',
    label: '🌅 示範 1：旅人停泊的港（民謠抒情）',
    title: '旅人停泊的港',
    artist: '倔強的體育老師 • 原創示範',
    templateId: 'harbor',
    paletteId: 'twilight',
    demoAudioId: 'folk',
    lyrics: `[00:00] 夕陽把海港染成溫柔的橘紅
[00:04] 遠方燈塔在暮色中輕輕閃爍
[00:08] 卸下一整週操場上的汗水與喧囂
[00:12] 聽著吉他和弦陪海風慢慢漂流
[00:16] 每一首歌都是旅人寄給自己的信
[00:20] 就算黑夜降臨 港灣永遠亮著燈火`
  },
  {
    id: 'citypop_song',
    label: '🌃 示範 2：深夜台北兜風（City Pop）',
    title: '深夜台北霓虹公路',
    artist: 'Midnight Taipei Groove',
    templateId: 'synthwave',
    paletteId: 'cyber',
    demoAudioId: 'citypop',
    lyrics: `[00:00] 高架橋上的街燈像流星劃過車窗
[00:04] 廣播裡放著九零年代復古合成器節拍
[00:08] 放下白天的煩惱 跟著重低音一起搖擺
[00:12] 整座城市的霓虹都在為此刻閃耀
[00:16] 今晚不設終點 只管享受自由的休假夜`
  },
  {
    id: 'vox_story',
    label: '📊 示範 3：知識短影音解說腳本（Vox 風）',
    title: '為什麼用程式碼算影片只要 $0？',
    artist: 'Code-Driven Video • 2026 黑科技',
    templateId: 'vox',
    paletteId: 'warm',
    demoAudioId: 'rock',
    lyrics: `[00:00] 傳統 AI 生成影片 10 秒就要燒掉高額點數
[00:04] 但其實 90% 的歌詞 MV 與解說動畫都能用程式即時算出來
[00:08] 透過 Web Audio FFT 即時捕捉重低音、人聲與鼓點
[00:12] 畫面 60fps 隨音樂呼吸 零延遲、零浮水印、完全免費
[00:16] 按下錄製按鈕 直接在瀏覽器匯出高清短影音！`
  }
];

// Parse LRC timestamps or plain lines into sorted cue list
export function parseLyrics(raw, totalDurationSec = 24, secPerLine = 4) {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];
  const lrcRe = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/;
  const hasAnyLrc = lines.some((l) => lrcRe.test(l));

  if (hasAnyLrc) {
    const cues = [];
    for (const l of lines) {
      const m = l.match(lrcRe);
      if (m) {
        const min = parseInt(m[1], 10);
        const sec = parseInt(m[2], 10);
        const ms = m[3] ? parseInt(m[3].padEnd(3, '0'), 10) : 0;
        cues.push({ time: min * 60 + sec + ms / 1000, text: m[4] || '' });
      } else {
        const prevT = cues.length ? cues[cues.length - 1].time + secPerLine : 0;
        cues.push({ time: prevT, text: l });
      }
    }
    return cues.sort((a, b) => a.time - b.time);
  }

  const step = totalDurationSec > 0 && lines.length > 0
    ? Math.max(2.2, Math.min(6, totalDurationSec / lines.length))
    : secPerLine;
  return lines.map((text, i) => ({ time: i * step, text }));
}

export function getActiveLyricIndex(cues, currentTime) {
  if (!cues.length) return -1;
  let idx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (currentTime >= cues[i].time) idx = i;
    else break;
  }
  return idx;
}

// Persistent seeded particle pool for smooth 60fps rendering
const STARS = Array.from({ length: 140 }, (_, i) => ({
  x: ((i * 73.13) % 100) / 100,
  y: ((i * 37.71) % 100) / 100,
  s: 0.8 + (i % 5) * 0.45,
  p: i * 0.7
}));

const PARTICLES_3D = [];
for (let gz = 0; gz < 18; gz++) {
  for (let gx = -12; gx <= 12; gx++) {
    PARTICLES_3D.push({ gx, gz });
  }
}

export function renderMVFrame(ctx, W, H, state, audioData, time, coverImg) {
  const pal = PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];
  const tpl = state.templateId;
  const { bass, mid, treble, energy, freq, wave } = audioData;
  const isPortrait = H > W;

  ctx.save();

  // Base atmospheric gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Dispatch specific template visual background + audio-reactive centerpiece
  switch (tpl) {
    case 'vinyl':
      drawVinylTemplate(ctx, W, H, pal, state, audioData, time, coverImg, isPortrait);
      break;
    case 'particle3d':
      drawParticle3DTemplate(ctx, W, H, pal, audioData, time);
      break;
    case 'harbor':
      drawHarborTemplate(ctx, W, H, pal, audioData, time);
      break;
    case 'cinema':
      drawCinemaTemplate(ctx, W, H, pal, audioData, time, coverImg);
      break;
    case 'synthwave':
      drawSynthwaveTemplate(ctx, W, H, pal, audioData, time);
      break;
    case 'vox':
      drawVoxTemplate(ctx, W, H, pal, state, audioData, time);
      break;
    case 'strings':
      drawStringsTemplate(ctx, W, H, pal, audioData, time);
      break;
    case 'concert':
      drawConcertTemplate(ctx, W, H, pal, audioData, time);
      break;
    default:
      drawVinylTemplate(ctx, W, H, pal, state, audioData, time, coverImg, isPortrait);
  }

  // Title + Artist Header & Kinetic Lyrics Overlay (tailored cleanly for each aspect ratio!)
  if (tpl !== 'vox') {
    drawHeaderAndLyrics(ctx, W, H, pal, state, audioData, time, isPortrait, tpl === 'cinema');
  }

  // Bottom playback progress bar (subtle cinema polish)
  if (state.duration > 0) {
    const pct = Math.min(1, Math.max(0, state.currentTime / state.duration));
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, H - 5, W, 5);
    const pg = ctx.createLinearGradient(0, 0, W, 0);
    pg.addColorStop(0, pal.c1);
    pg.addColorStop(1, pal.c2);
    ctx.fillStyle = pg;
    ctx.fillRect(0, H - 5, W * pct, 5);
  }

  // Watermark/badge off -> clean creator export!
  ctx.restore();
}

function drawStarfield(ctx, W, H, time, alpha = 0.55) {
  ctx.save();
  for (const st of STARS) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + st.p));
    ctx.globalAlpha = tw * alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(st.x * W, st.y * H * 0.72, st.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVinylTemplate(ctx, W, H, pal, state, { bass, energy, freq }, time, coverImg, isPortrait) {
  drawStarfield(ctx, W, H, time, 0.35);
  const cx = W / 2;
  const cy = isPortrait ? H * 0.40 : H * 0.45;
  const radius = Math.min(W, H) * (isPortrait ? 0.30 : 0.27);

  // Pulsing radial aura behind vinyl
  const aura = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * (1.55 + bass * 0.45));
  aura.addColorStop(0, pal.c1 + '66');
  aura.addColorStop(0.6, pal.c2 + '22');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2, 0, Math.PI * 2);
  ctx.fill();

  // Circular audio spectrum bars around vinyl!
  const bars = 64;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < bars; i++) {
    const ang = (i / bars) * Math.PI * 2 - Math.PI / 2;
    const bin = freq[i % freq.length] / 255;
    const h = 8 + bin * (radius * 0.46) + bass * 10;
    const r0 = radius + 8;
    ctx.strokeStyle = i % 2 === 0 ? pal.c1 : pal.c2;
    ctx.lineWidth = Math.max(2.5, (W / 960) * 4);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
    ctx.lineTo(Math.cos(ang) * (r0 + h), Math.sin(ang) * (r0 + h));
    ctx.stroke();
  }

  // Spinning glossy vinyl disc
  ctx.rotate(time * 0.9);
  const discGrad = ctx.createRadialGradient(0, 0, radius * 0.25, 0, 0, radius);
  discGrad.addColorStop(0, '#1e1b2e');
  discGrad.addColorStop(0.5, '#0b0a12');
  discGrad.addColorStop(0.72, '#1f1d2b');
  discGrad.addColorStop(1, '#09080f');
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Vinyl microgrooves
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let r = radius * 0.44; r < radius * 0.94; r += 6) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center album label (custom cover image or stylized warm label)
  const lr = radius * 0.38;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, lr, 0, Math.PI * 2);
  ctx.clip();
  if (coverImg) {
    ctx.drawImage(coverImg, -lr, -lr, lr * 2, lr * 2);
  } else {
    const lg = ctx.createLinearGradient(-lr, -lr, lr, lr);
    lg.addColorStop(0, pal.c1);
    lg.addColorStop(1, pal.c2);
    ctx.fillStyle = lg;
    ctx.fillRect(-lr, -lr, lr * 2, lr * 2);
    ctx.fillStyle = '#0f0c1d';
    ctx.font = `900 ${Math.round(lr * 0.34)}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((state.title || 'MV').slice(0, 5), 0, -lr * 0.22);
  }
  ctx.restore();

  // Spindle hole
  ctx.fillStyle = '#09080f';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticle3DTemplate(ctx, W, H, pal, { bass, mid, freq }, time) {
  drawStarfield(ctx, W, H, time, 0.4);
  const horizonY = H * 0.44;
  const fov = Math.min(W, H) * 0.72;

  // Glowing horizon nebula
  const neb = ctx.createRadialGradient(W / 2, horizonY, 10, W / 2, horizonY, W * 0.52);
  neb.addColorStop(0, pal.c1 + '55');
  neb.addColorStop(0.5, pal.c3 + '22');
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, W, H);

  for (const pt of PARTICLES_3D) {
    const zMove = ((pt.gz - ((time * 3.2) % 1)) + 1.5);
    const z = Math.max(0.8, zMove);
    const fIdx = Math.abs(pt.gx * 2 + pt.gz) % freq.length;
    const amp = (freq[fIdx] / 255) * 1.45 + bass * 0.85;
    const waveY = Math.sin(pt.gx * 0.45 + time * 2.4) * 0.55 + Math.cos(pt.gz * 0.5 - time * 2.1) * 0.45;
    const worldY = 2.6 - (waveY + amp * 1.35);
    const worldX = pt.gx * 0.82;

    const sx = W / 2 + (worldX / z) * fov;
    const sy = horizonY + (worldY / z) * fov * 0.65;
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;

    const size = Math.max(1.4, (4.8 / z) * (1 + amp * 0.55));
    const depthAlpha = Math.max(0.12, Math.min(0.95, 1 - z / 19));
    ctx.fillStyle = amp > 0.85 ? pal.c2 : pt.gx % 2 === 0 ? pal.c1 : pal.c3;
    ctx.globalAlpha = depthAlpha;
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHarborTemplate(ctx, W, H, pal, { bass, mid, freq }, time) {
  const seaY = H * 0.58;
  // Sunset twilight sky
  const sky = ctx.createLinearGradient(0, 0, 0, seaY);
  sky.addColorStop(0, pal.bg1);
  sky.addColorStop(0.6, pal.c1 + '77');
  sky.addColorStop(1, pal.c2 + 'aa');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, seaY);
  drawStarfield(ctx, W, H, time, 0.45);

  // Glowing sunset sun pulsing softly with bass
  const sunR = Math.min(W, H) * (0.11 + bass * 0.025);
  const sunY = seaY - sunR * 0.45;
  const sg = ctx.createRadialGradient(W * 0.5, sunY, 6, W * 0.5, sunY, sunR * 2.1);
  sg.addColorStop(0, '#fffbeb');
  sg.addColorStop(0.35, pal.c2);
  sg.addColorStop(1, 'rgba(255,100,100,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(W * 0.5, sunY, sunR * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Taiwan coastal mountains & lighthouse silhouette
  ctx.fillStyle = '#0e0b22';
  ctx.beginPath();
  ctx.moveTo(0, seaY);
  ctx.lineTo(W * 0.16, seaY - H * 0.11);
  ctx.lineTo(W * 0.34, seaY - H * 0.04);
  ctx.lineTo(W * 0.58, seaY - H * 0.08);
  ctx.lineTo(W * 0.78, seaY - H * 0.13);
  ctx.lineTo(W, seaY - H * 0.04);
  ctx.lineTo(W, seaY);
  ctx.closePath();
  ctx.fill();

  // Lighthouse on right headland + rotating warm beam!
  const lhX = W * 0.80;
  const lhY = seaY - H * 0.125;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(lhX - 4, lhY - 28, 8, 28);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(lhX - 5, lhY - 33, 10, 6);
  // Sweeping light cone
  const beamW = Math.sin(time * 1.1) * W * 0.42;
  ctx.save();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
  ctx.beginPath();
  ctx.moveTo(lhX, lhY - 28);
  ctx.lineTo(lhX + beamW - 24, lhY - 65);
  ctx.lineTo(lhX + beamW + 24, lhY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Shimmering ocean & audio-reactive frequency ripples!
  const seaGrad = ctx.createLinearGradient(0, seaY, 0, H);
  seaGrad.addColorStop(0, '#141736');
  seaGrad.addColorStop(1, '#060816');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, seaY, W, H - seaY);

  // Golden sun reflection ribbons rippling with music!
  for (let i = 0; i < 24; i++) {
    const ry = seaY + 8 + i * ((H - seaY) / 24);
    const bin = freq[i % freq.length] / 255;
    const rw = (W * 0.24) * (1 - i / 28) * (0.65 + bin * 0.9);
    const rx = W * 0.5 + Math.sin(time * 2.8 + i * 0.8) * 14 - rw / 2;
    ctx.fillStyle = i % 2 === 0 ? pal.c2 : pal.c1;
    ctx.globalAlpha = 0.22 + bin * 0.45;
    ctx.fillRect(rx, ry, rw, 3);
  }
  ctx.globalAlpha = 1;
}

function drawCinemaTemplate(ctx, W, H, pal, { bass, wave }, time, coverImg) {
  // Subtle dreamy cover backdrop if uploaded, else cinema bokeh
  if (coverImg) {
    ctx.save();
    const scale = 1.08 + Math.sin(time * 0.35) * 0.04 + bass * 0.03;
    ctx.globalAlpha = 0.36;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.drawImage(coverImg, -W / 2, -H / 2, W, H);
    ctx.restore();
  }

  // Soft drifting cinema bokeh spheres
  for (let i = 0; i < 12; i++) {
    const bx = ((i * 173 + time * 18) % (W + 120)) - 60;
    const by = ((i * 97 + Math.sin(time + i) * 35) % H);
    const br = 24 + (i % 4) * 18 + bass * 16;
    ctx.fillStyle = i % 2 === 0 ? pal.c1 + '22' : pal.c2 + '20';
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine horizontal oscilloscope waveform ribbon across center
  ctx.save();
  ctx.strokeStyle = pal.c2;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < wave.length; i++) {
    const x = (i / (wave.length - 1)) * W;
    const v = (wave[i] - 128) / 128;
    const y = H * 0.52 + v * (H * 0.14);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Iconic 2.39:1 cinema letterbox black bars
  const barH = H * 0.11;
  ctx.fillStyle = '#030308';
  ctx.fillRect(0, 0, W, barH);
  ctx.fillRect(0, H - barH, W, barH);
}

function drawSynthwaveTemplate(ctx, W, H, pal, { bass, freq }, time) {
  const hy = H * 0.52;
  drawStarfield(ctx, W, H, time, 0.65);

  // Outrun segmented sun
  const sr = Math.min(W, H) * (0.18 + bass * 0.03);
  const sy = hy - sr * 0.45;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, sy, sr, 0, Math.PI * 2);
  ctx.clip();
  const sg = ctx.createLinearGradient(W / 2, sy - sr, W / 2, sy + sr);
  sg.addColorStop(0, '#fef08a');
  sg.addColorStop(0.5, pal.c1);
  sg.addColorStop(1, '#7c3aed');
  ctx.fillStyle = sg;
  ctx.fillRect(W / 2 - sr, sy - sr, sr * 2, sr * 2);
  // Horizontal retro sun slices
  ctx.fillStyle = pal.bg1;
  for (let k = 0; k < 6; k++) {
    ctx.fillRect(W / 2 - sr, sy + sr * 0.1 + k * (sr * 0.15), sr * 2, 2 + k * 1.6);
  }
  ctx.restore();

  // Perspective glowing neon highway grid
  ctx.fillStyle = '#0a051d';
  ctx.fillRect(0, hy, W, H - hy);
  ctx.strokeStyle = pal.c1;
  ctx.lineWidth = 1.6;
  // Vertical vanishing lines
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + i * 24, hy);
    ctx.lineTo(W / 2 + i * (W * 0.16), H);
    ctx.stroke();
  }
  // Scrolling horizontal speed lines
  const speedOff = (time * 1.8) % 1;
  for (let i = 0; i < 12; i++) {
    const t = Math.pow((i + speedOff) / 12, 1.9);
    const y = hy + t * (H - hy);
    ctx.globalAlpha = 0.25 + t * 0.75;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Horizon equalizer peaks
  const n = 40;
  for (let i = 0; i < n; i++) {
    const bin = freq[i % freq.length] / 255;
    const bw = W / n;
    const bh = 6 + bin * (H * 0.16);
    ctx.fillStyle = pal.c3 + 'aa';
    ctx.fillRect(i * bw + 1, hy - bh, bw - 2, bh);
  }
}

function drawVoxTemplate(ctx, W, H, pal, state, { bass, freq }, time) {
  // Crisp Vox/Editorial dark-grid motion graphics studio!
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  const step = 36;
  for (let x = 0; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Editorial top accent badge
  const pad = W * 0.07;
  ctx.fillStyle = pal.c2;
  ctx.fillRect(pad, H * 0.11, 10, H * 0.13);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(Math.min(W, H) * 0.056)}px "Noto Sans TC", sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(state.title || '程式渲染短影音', pad + 22, H * 0.165);
  ctx.fillStyle = pal.c1;
  ctx.font = `700 ${Math.round(Math.min(W, H) * 0.03)}px "Noto Sans TC", sans-serif`;
  ctx.fillText(state.artist || 'ZERO-COST CODE RENDER', pad + 22, H * 0.215);

  // Kinetic main statement card in center
  const cues = state.parsedLyrics;
  const idx = getActiveLyricIndex(cues, state.currentTime);
  const activeText = idx >= 0 ? cues[idx].text : '輸入你的故事腳本或歌詞，程式自動生成動態短片！';
  const cardY = H * 0.32;
  const cardH = H * 0.34;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(pad, cardY, W - pad * 2, cardH, 18);
  ctx.fill();
  ctx.strokeStyle = pal.c2;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Animated progress pill inside card
  ctx.fillStyle = pal.c2;
  ctx.fillRect(pad + 20, cardY + 20, 64 + bass * 44, 6);

  ctx.fillStyle = '#ffffff';
  const fontSize = Math.round(Math.min(W, H) * 0.052);
  ctx.font = `900 ${fontSize}px "Noto Sans TC", sans-serif`;
  ctx.textAlign = 'left';
  wrapCanvasText(ctx, activeText, pad + 24, cardY + cardH * 0.44, W - pad * 2 - 48, fontSize * 1.45);

  // Live crisp audio bars along bottom
  const bars = 48;
  const barAreaW = W - pad * 2;
  for (let i = 0; i < bars; i++) {
    const v = freq[i % freq.length] / 255;
    const bh = 8 + v * (H * 0.16);
    ctx.fillStyle = i % 3 === 0 ? pal.c2 : pal.c1;
    ctx.fillRect(pad + (i / bars) * barAreaW, H * 0.88 - bh, barAreaW / bars - 3, bh);
  }
}

function drawStringsTemplate(ctx, W, H, pal, { freq, bass }, time) {
  drawStarfield(ctx, W, H, time, 0.35);
  // Warm acoustic soundhole glow
  const cx = W / 2;
  const cy = H * 0.46;
  const sr = Math.min(W, H) * 0.23;
  ctx.strokeStyle = pal.c2 + '55';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, sr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(5, 4, 12, 0.55)';
  ctx.fill();

  // 6 luminous vibrating acoustic guitar strings!
  const colors = [pal.c2, pal.c1, pal.c3, pal.c2, pal.c1, pal.c3];
  for (let s = 0; s < 6; s++) {
    const sy = H * 0.28 + s * (H * 0.072);
    const amp = (freq[(s * 5 + 2) % freq.length] / 255) * 34 + bass * 12;
    ctx.save();
    ctx.strokeStyle = colors[s];
    ctx.shadowColor = colors[s];
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.6 + (5 - s) * 0.4;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const env = Math.sin((x / W) * Math.PI);
      const y = sy + Math.sin(x * 0.04 + time * (16 + s * 3)) * amp * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawConcertTemplate(ctx, W, H, pal, { bass, mid, freq }, time) {
  // Sweeping concert stage spotlights
  for (let i = 0; i < 4; i++) {
    const sx = W * (0.15 + i * 0.23);
    const sway = Math.sin(time * (1.2 + i * 0.3) + i) * W * 0.28;
    const g = ctx.createLinearGradient(sx, 0, sx + sway, H);
    g.addColorStop(0, (i % 2 === 0 ? pal.c1 : pal.c3) + '55');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - 12, 0);
    ctx.lineTo(sx + 12, 0);
    ctx.lineTo(sx + sway + 95, H);
    ctx.lineTo(sx + sway - 95, H);
    ctx.closePath();
    ctx.fill();
  }

  // Towering symmetrical EQ pillars
  const bars = 32;
  const bw = (W * 0.84) / bars;
  const startX = W * 0.08;
  const baseY = H * 0.68;
  for (let i = 0; i < bars; i++) {
    const mir = Math.abs(i - bars / 2);
    const v = freq[Math.floor(mir * 2) % freq.length] / 255;
    const bh = 16 + v * (H * 0.36) + bass * 24;
    const grad = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
    grad.addColorStop(0, pal.c2);
    grad.addColorStop(0.5, pal.c1);
    grad.addColorStop(1, pal.c3);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(startX + i * bw + 2, baseY - bh, bw - 4, bh, 5);
    ctx.fill();
  }
}

function drawHeaderAndLyrics(ctx, W, H, pal, state, { bass }, time, isPortrait, isCinema) {
  const topY = isCinema ? H * 0.165 : isPortrait ? H * 0.085 : H * 0.095;
  ctx.save();
  ctx.textAlign = 'center';

  // Song title & artist
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 12;
  ctx.font = `900 ${Math.round(Math.min(W, H) * 0.048)}px "Noto Sans TC", sans-serif`;
  ctx.fillText(state.title || '未命名單曲', W / 2, topY);

  ctx.fillStyle = pal.c2;
  ctx.font = `700 ${Math.round(Math.min(W, H) * 0.025)}px "Noto Sans TC", sans-serif`;
  ctx.fillText(state.artist || '原創音樂 MV', W / 2, topY + Math.min(W, H) * 0.044);

  // Kinetic Lyrics Box (Current + Next line preview!)
  const cues = state.parsedLyrics;
  const idx = getActiveLyricIndex(cues, state.currentTime);
  if (idx >= 0) {
    const cur = cues[idx].text;
    const next = cues[idx + 1]?.text || '';
    const lyricY = isCinema ? H * 0.81 : isPortrait ? H * 0.77 : H * 0.82;
    const lift = Math.min(1, (state.currentTime - cues[idx].time) / 0.35);
    const yOff = (1 - lift) * 14;

    // Subtle frosted caption plate
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#070612';
    ctx.beginPath();
    ctx.roundRect(W * 0.08, lyricY - 34, W * 0.84, next ? 78 : 54, 14);
    ctx.fill();
    ctx.globalAlpha = Math.max(0.2, lift);

    const fs = Math.round(Math.min(W, H) * (isPortrait ? 0.046 : 0.042));
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${fs}px "Noto Sans TC", sans-serif`;
    ctx.fillText(cur, W / 2, lyricY + yOff, W * 0.78);

    if (next) {
      ctx.globalAlpha = 0.56;
      ctx.fillStyle = pal.c2;
      ctx.font = `700 ${Math.round(fs * 0.62)}px "Noto Sans TC", sans-serif`;
      ctx.fillText(next, W / 2, lyricY + fs * 1.12, W * 0.76);
    }
  }
  ctx.restore();
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  let cy = y;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
