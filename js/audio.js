// Procedural Web Audio API synthesizer — zero external audio dependencies

export class PartyAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.activeTrack = null;
    this.noiseBuffer = null;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.6;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopTrack();
    }
  }

  playLaunch() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340 + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(980 + Math.random() * 280, now + 0.36);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playBurst(intensity = 1) {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Low boom
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = "triangle";
    boom.frequency.setValueAtTime(125 * intensity, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.48);
    boomGain.gain.setValueAtTime(Math.min(0.24, 0.14 * intensity), now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.58);

    // Filtered crackle noise
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900 + Math.random() * 700, now);
    filter.Q.setValueAtTime(0.7, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(Math.min(0.18, 0.11 * intensity), now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.72);
  }

  playPetasanPop() {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(650 + Math.random() * 1400, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.14);

    // Sharp snap
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(220 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
    oGain.gain.setValueAtTime(0.07, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playSizzle() {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(4200, now);
    filter.frequency.linearRampToValueAtTime(6400, now + 0.55);
    filter.Q.setValueAtTime(1.1, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.9);
  }

  playChime(pitch = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25 * pitch, 659.25 * pitch, 783.99 * pitch];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.38);
    });
  }

  playSparkle() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1046.5, 1318.5, 1568, 2093];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + idx * 0.035);
      gain.gain.setValueAtTime(0.04, now + idx * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.035 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.24);
    });
  }

  playShutter() {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1800, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.09);
  }

  playTick(final = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(final ? 1046.5 : 660, now);
    gain.gain.setValueAtTime(final ? 0.14 : 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (final ? 0.55 : 0.14));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (final ? 0.6 : 0.16));
  }

  startTrack(trackId = "pop", bpm = 122) {
    this.stopTrack();
    if (this.muted) {
      this.activeTrack = trackId;
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;
    this.activeTrack = trackId;
    this.musicStep = 0;

    const patterns = {
      pop: {
        bpm: 124,
        bass: [130.8, 0, 130.8, 0, 146.8, 0, 164.8, 0, 110.0, 0, 110.0, 0, 146.8, 0, 123.5, 0],
        lead: [523.3, 0, 659.3, 784.0, 0, 659.3, 587.3, 0, 440.0, 0, 523.3, 659.3, 0, 587.3, 493.9, 523.3]
      },
      bounce: {
        bpm: 132,
        bass: [146.8, 0, 146.8, 174.6, 0, 146.8, 196.0, 0, 130.8, 0, 130.8, 146.8, 0, 164.8, 196.0, 0],
        lead: [587.3, 659.3, 0, 784.0, 659.3, 0, 880.0, 784.0, 523.3, 0, 659.3, 0, 784.0, 659.3, 587.3, 0]
      },
      party: {
        bpm: 128,
        bass: [110.0, 110.0, 0, 130.8, 146.8, 0, 164.8, 0, 110.0, 110.0, 0, 164.8, 146.8, 0, 123.5, 0],
        lead: [659.3, 784.0, 880.0, 0, 784.0, 659.3, 587.3, 0, 659.3, 880.0, 1046.5, 0, 880.0, 784.0, 659.3, 523.3]
      }
    };

    const chosen = patterns[trackId] || patterns.pop;
    const stepMs = (60 / (chosen.bpm || bpm) / 2) * 1000;

    const tick = () => {
      if (this.muted || !this.ctx || !this.activeTrack) return;
      const now = this.ctx.currentTime;
      const step = this.musicStep % 16;

      // Kick on 0, 4, 8, 12
      if (step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.frequency.setValueAtTime(140, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        kGain.gain.setValueAtTime(0.14, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        kick.connect(kGain);
        kGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.19);
      }

      // Hi-hat on off-beats
      if (step % 2 === 1 && this.noiseBuffer) {
        const hh = this.ctx.createBufferSource();
        hh.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = "highpass";
        f.frequency.setValueAtTime(6500, now);
        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(0.025, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        hh.connect(f);
        f.connect(hGain);
        hGain.connect(this.ctx.destination);
        hh.start(now);
        hh.stop(now + 0.05);
      }

      // Clap on 4 & 12
      if ((step === 4 || step === 12) && this.noiseBuffer) {
        const clap = this.ctx.createBufferSource();
        clap.buffer = this.noiseBuffer;
        const cf = this.ctx.createBiquadFilter();
        cf.type = "bandpass";
        cf.frequency.setValueAtTime(1400, now);
        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(0.055, now);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        clap.connect(cf);
        cf.connect(cGain);
        cGain.connect(this.ctx.destination);
        clap.start(now);
        clap.stop(now + 0.1);
      }

      const bassNote = chosen.bass[step];
      if (bassNote) {
        const b = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        b.type = "triangle";
        b.frequency.setValueAtTime(bassNote, now);
        bGain.gain.setValueAtTime(0.06, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        b.connect(bGain);
        bGain.connect(this.ctx.destination);
        b.start(now);
        b.stop(now + 0.18);
      }

      const leadNote = chosen.lead[step];
      if (leadNote) {
        const l = this.ctx.createOscillator();
        const lGain = this.ctx.createGain();
        l.type = "sine";
        l.frequency.setValueAtTime(leadNote, now);
        lGain.gain.setValueAtTime(0.036, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        l.connect(lGain);
        lGain.connect(this.ctx.destination);
        l.start(now);
        l.stop(now + 0.21);
      }

      this.musicStep += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopTrack() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.activeTrack = null;
  }
}
