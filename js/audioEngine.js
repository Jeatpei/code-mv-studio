// Web Audio FFT analyzer + built-in zero-cost procedural demo track generator + MediaRecorder stream hub

export class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.masterGain = null;
    this.streamDest = null;

    this.freqData = new Uint8Array(64);
    this.waveData = new Uint8Array(128);
    this.smoothBass = 0;
    this.smoothMid = 0;
    this.smoothTreble = 0;

    // Audio playback state
    this.mode = 'demo'; // 'demo' | 'file'
    this.demoId = 'folk';
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 24;

    // Uploaded file <audio> element
    this.audioEl = null;
    this.mediaSource = null;
    this.fileUrl = null;

    // Demo loop scheduler
    this.demoTimer = null;
    this.demoStep = 0;
    this.demoStartCtxTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.waveData = new Uint8Array(this.analyser.fftSize);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.82;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      if (typeof this.ctx.createMediaStreamDestination === 'function') {
        this.streamDest = this.ctx.createMediaStreamDestination();
        this.masterGain.connect(this.streamDest);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  loadAudioFile(file) {
    this.stop();
    this.ensureContext();
    if (this.fileUrl) URL.revokeObjectURL(this.fileUrl);
    this.fileUrl = URL.createObjectURL(file);

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);
      this.mediaSource.connect(this.masterGain);
    }
    this.audioEl.src = this.fileUrl;
    this.mode = 'file';
    this.currentTime = 0;

    return new Promise((resolve) => {
      this.audioEl.onloadedmetadata = () => {
        this.duration = Number.isFinite(this.audioEl.duration) ? this.audioEl.duration : 180;
        resolve(this.duration);
      };
      this.audioEl.onerror = () => resolve(60);
    });
  }

  useDemoTrack(demoId) {
    const wasPlaying = this.isPlaying;
    this.stop();
    this.mode = 'demo';
    this.demoId = demoId;
    this.duration = 24;
    this.currentTime = 0;
    if (wasPlaying) this.play();
  }

  play() {
    this.ensureContext();
    if (this.mode === 'file' && this.audioEl) {
      this.audioEl.play().catch(() => {});
      this.isPlaying = true;
      return;
    }

    // Play rich procedural Web Audio demo song!
    this.isPlaying = true;
    this.demoStartCtxTime = this.ctx.currentTime - this.currentTime;
    this.demoStep = Math.floor(this.currentTime / 0.25);
    clearInterval(this.demoTimer);
    this.triggerDemoStep();
    this.demoTimer = setInterval(() => {
      if (!this.isPlaying) return;
      this.demoStep += 1;
      this.triggerDemoStep();
    }, 250);
  }

  pause() {
    this.isPlaying = false;
    clearInterval(this.demoTimer);
    if (this.audioEl) this.audioEl.pause();
  }

  stop() {
    this.pause();
    this.currentTime = 0;
    if (this.audioEl) this.audioEl.currentTime = 0;
  }

  seek(sec) {
    const clamped = Math.max(0, Math.min(this.duration, sec));
    this.currentTime = clamped;
    if (this.mode === 'file' && this.audioEl) {
      this.audioEl.currentTime = clamped;
    } else if (this.ctx) {
      this.demoStartCtxTime = this.ctx.currentTime - clamped;
      this.demoStep = Math.floor(clamped / 0.25);
    }
  }

  triggerDemoStep() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const step = this.demoStep % 32; // 8-second loop (4 chords * 8 eighth-notes)
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    const progressions = {
      folk: [
        [261.63, 329.63, 392.0, 523.25], // C
        [196.0, 246.94, 293.66, 392.0],  // G
        [220.0, 261.63, 329.63, 440.0],  // Am
        [174.61, 220.0, 261.63, 349.23]  // F
      ],
      citypop: [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23], // G7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [220.0, 261.63, 329.63, 392.0]   // Am7
      ],
      rock: [
        [261.63, 392.0, 523.25, 659.25],
        [220.0, 329.63, 440.0, 523.25],
        [174.61, 261.63, 349.23, 440.0],
        [196.0, 293.66, 392.0, 493.88]
      ]
    };

    const chord = (progressions[this.demoId] || progressions.folk)[bar];

    // Kick drum on 0, 4 (and syncopated 6 for citypop/rock)
    if (beatInBar === 0 || beatInBar === 4 || (this.demoId !== 'folk' && beatInBar === 6)) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    // Snare clap on 2, 6
    if (beatInBar === 2 || beatInBar === 6) {
      const len = Math.floor(this.ctx.sampleRate * 0.09);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = 0.14;
      src.connect(g);
      g.connect(this.masterGain);
      src.start(t);
    }

    // Bass root on 0, 3, 4
    if (beatInBar === 0 || beatInBar === 3 || beatInBar === 4) {
      const bOsc = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(chord[0] * 0.5, t);
      bg.gain.setValueAtTime(0.24, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      bOsc.connect(bg);
      bg.connect(this.masterGain);
      bOsc.start(t);
      bOsc.stop(t + 0.36);
    }

    // Arpeggiated chord / synth pluck every 8th note
    const note = chord[beatInBar % chord.length];
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = this.demoId === 'citypop' ? 'sine' : this.demoId === 'rock' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(note, t);
    g.gain.setValueAtTime(this.demoId === 'rock' ? 0.07 : 0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.38);
  }

  sample(dt, time) {
    if (this.isPlaying) {
      if (this.mode === 'file' && this.audioEl) {
        this.currentTime = this.audioEl.currentTime || 0;
        if (this.audioEl.ended) {
          this.isPlaying = false;
        }
      } else if (this.ctx) {
        this.currentTime = this.ctx.currentTime - this.demoStartCtxTime;
        if (this.currentTime >= this.duration) {
          this.currentTime = 0;
          this.demoStartCtxTime = this.ctx.currentTime;
        }
      }
    }

    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.waveData);
    } else {
      // Gentle idle breathing preview curve even before hitting play!
      for (let i = 0; i < this.freqData.length; i++) {
        const v = 32 + Math.sin(time * 2.4 + i * 0.25) * 24 + Math.cos(time * 1.3 - i * 0.12) * 16;
        this.freqData[i] = Math.max(8, Math.min(200, Math.round(v)));
      }
      for (let i = 0; i < this.waveData.length; i++) {
        this.waveData[i] = Math.round(128 + Math.sin(time * 3 + i * 0.18) * 18);
      }
    }

    // Compute normalized bass/mid/treble energy
    let bSum = 0, mSum = 0, tSum = 0;
    const len = this.freqData.length;
    for (let i = 0; i < len; i++) {
      const v = this.freqData[i] / 255;
      if (i < 8) bSum += v;
      else if (i < 28) mSum += v;
      else tSum += v;
    }
    const bass = bSum / 8;
    const mid = mSum / 20;
    const treble = tSum / Math.max(1, len - 28);

    const k = Math.min(1, dt * 12);
    this.smoothBass += (bass - this.smoothBass) * k;
    this.smoothMid += (mid - this.smoothMid) * k;
    this.smoothTreble += (treble - this.smoothTreble) * k;

    return {
      bass: this.smoothBass,
      mid: this.smoothMid,
      treble: this.smoothTreble,
      energy: (this.smoothBass + this.smoothMid + this.smoothTreble) / 3,
      freq: this.freqData,
      wave: this.waveData
    };
  }

  getRecordingAudioStream() {
    this.ensureContext();
    return this.streamDest ? this.streamDest.stream : null;
  }
}
