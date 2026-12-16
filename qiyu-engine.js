/**
 * 奇鱼 (QiYu) Desktop Pet Engine — Faithful Silhouette & Transparent Desktop Edition
 * Exact visual match to Table for Six design sheet (#E25A2B, #FFFFFF, #000000):
 * - Unified continuous silhouette with smooth concave T-head-to-torso fillets
 * - Graceful squid-buoyancy 6 tentacles (gloves on outer 2, socks on all 6 or middle 4)
 * - Natural dual-harmonic talking sausage mouth + silky interpolated eyelids & pupils
 * - Clean pinned mode (no pins/dashed lines; drag head = infinite stretch, drag body = move)
 * - Hover detection callback for auto-showing/hiding minimal icon menu
 */

class QiYuSound {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playPop(pitch = 420) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + 0.075);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playBoing(intensity = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    const baseFreq = 185 + Math.min(180, intensity * 80);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * 0.65, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.42, now + 0.13);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.38);

    lfo.frequency.setValueAtTime(19, now);
    lfoGain.gain.setValueAtTime(28, now);
    lfo.connect(lfoGain).connect(osc.frequency);

    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.42);
    lfo.stop(now + 0.42);
  }

  playBounce() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.17);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playJumpPass(score) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const note = 520 + (score % 8) * 55;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, now);
    osc.frequency.exponentialRampToValueAtTime(note * 1.25, now + 0.08);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playKeyTick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540 + Math.random() * 180, now);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  }

  // Soft, warm, comical bubbly "嘟嘟嘟 / 啵噜啵噜" QiYu voice (never harsh!)
  stopQiYuVoice() {
    if (this._voiceTimers && this._voiceTimers.length) {
      this._voiceTimers.forEach((id) => clearTimeout(id));
    }
    this._voiceTimers = [];
  }

  playQiYuVoice(text, onSyllable) {
    this.stopQiYuVoice();
    const ctx = this.ensureCtx();
    if (!ctx || !text) return;
    const clean = String(text).replace(/\s+/g, '').slice(0, 32);
    const maxNotes = Math.min(18, Math.max(4, Math.ceil(clean.length * 0.68)));
    // Mood-adaptive variation centered on Style B (滑稽弹簧鱼) so it never gets stale!
    const isGentle = /累|辛苦|摸摸|晚安|睡|休息|慢慢|别急|抱抱/.test(clean);
    const isCheeky = /哈哈|嘿嘿|略略|就这|酒|干杯|厉害|冲|耶|！/.test(clean);
    const scale = isGentle
      ? [230, 250, 272, 294, 260, 280]
      : [245, 270, 296, 324, 348, 282, 336, 260];
    this._voiceTimers = [];
    let delayMs = 25;

    for (let i = 0; i < maxNotes; i++) {
      const ch = clean[Math.min(clean.length - 1, Math.floor((i / maxNotes) * clean.length))] || '';
      const isPause = /[，,。\.！!？?、；;…~～]/.test(ch);
      if (isPause) {
        delayMs += 105;
        continue;
      }
      const isLast = i === maxNotes - 1;
      const isQuestion = isLast && /[？?]$/.test(clean);
      const isBubblePop = isCheeky ? (i % 3 === 2) : (i % 4 === 3);
      const stepDelay = delayMs;
      const idx = i;

      const tid = setTimeout(() => {
        const c = this.ensureCtx();
        if (!c) return;
        const now = c.currentTime;

        const lpf = c.createBiquadFilter();
        lpf.type = 'lowpass';
        const gain = c.createGain();
        const osc = c.createOscillator();
        const base = scale[(idx * 3 + ch.charCodeAt(0)) % scale.length] * (0.94 + Math.random() * 0.11);

        if (isBubblePop) {
          // Cute comical underwater bubble "啵噜" glide
          lpf.frequency.setValueAtTime(1180, now);
          lpf.Q.setValueAtTime(3.6, now);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * 0.76, now);
          osc.frequency.exponentialRampToValueAtTime(base * 1.62, now + 0.082);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.095, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(lpf).connect(gain).connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (isGentle) {
          // Softer warm rounded "嘟~" for comforting/sleepy moments
          lpf.frequency.setValueAtTime(820, now);
          lpf.Q.setValueAtTime(1.4, now);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * 0.92, now);
          osc.frequency.exponentialRampToValueAtTime(isQuestion ? base * 1.26 : base * 1.06, now + 0.05);
          osc.frequency.exponentialRampToValueAtTime(isQuestion ? base * 1.32 : base * 0.88, now + 0.125);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.082, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
          osc.connect(lpf).connect(gain).connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.145);
        } else {
          // Signature Style B (滑稽弹簧鱼): goofy elastic spring "嘟哇-呜"
          lpf.frequency.setValueAtTime(980, now);
          lpf.Q.setValueAtTime(2.6, now);
          osc.type = 'triangle';
          const lo = base * (idx % 2 === 0 ? 0.72 : 0.84);
          const hi = base * (isQuestion ? 1.42 : (idx % 2 === 0 ? 1.34 : 1.18));
          osc.frequency.setValueAtTime(lo, now);
          osc.frequency.exponentialRampToValueAtTime(hi, now + 0.055);
          osc.frequency.exponentialRampToValueAtTime(isQuestion ? hi * 1.08 : lo * 1.05, now + 0.13);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.095, now + 0.014);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
          osc.connect(lpf).connect(gain).connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.145);
        }

        if (typeof onSyllable === 'function') onSyllable(isBubblePop);
      }, stepDelay);

      this._voiceTimers.push(tid);
      delayMs += isGentle ? (116 + Math.floor(Math.random() * 28)) : (98 + Math.floor(Math.random() * 34));
    }
  }

  playBreathChime(phase) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = phase === 'inhale' ? 396 : (phase === 'hold' ? 440 : 330);
    osc.frequency.setValueAtTime(f, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  // Zero-dependency Cozy Procedural Lo-Fi & Ambient Music Engine!
  stopAmbient() {
    if (this._ambientNodes) {
      this._ambientNodes.forEach((n) => {
        try { if (n.stop) n.stop(); } catch {}
        try { if (n.disconnect) n.disconnect(); } catch {}
      });
    }
    this._ambientNodes = [];
    if (this._ambientTimer) {
      clearInterval(this._ambientTimer);
      this._ambientTimer = null;
    }
    this._ambientGain = null;
    this.ambientType = null;
  }

  setAmbientVolume(vol) {
    this._ambientVol = Math.max(0, Math.min(1, Number(vol) || 0));
    if (this._ambientGain && this.ctx) {
      this._ambientGain.gain.setTargetAtTime(this._ambientVol * 0.42, this.ctx.currentTime, 0.08);
    }
  }

  startAmbient(type, volume = 0.45) {
    this.stopAmbient();
    if (!type || type === 'off') return;
    const wasEnabled = this.enabled;
    this.enabled = true;
    const ctx = this.ensureCtx();
    this.enabled = wasEnabled;
    if (!ctx) return;

    this.ambientType = type;
    this._ambientVol = Math.max(0, Math.min(1, Number(volume) || 0.45));
    this._ambientNodes = [];

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(this._ambientVol * 0.42, ctx.currentTime + 0.45);
    master.connect(ctx.destination);
    this._ambientGain = master;
    this._ambientNodes.push(master);

    // Helper: warm Fender Rhodes electric piano chord with subtle vinyl detune
    const playRhodesChord = (freqs, dur, vol = 0.14) => {
      const t = ctx.currentTime;
      const chordBus = ctx.createBiquadFilter();
      chordBus.type = 'lowpass';
      chordBus.frequency.setValueAtTime(1150, t);
      chordBus.frequency.exponentialRampToValueAtTime(620, t + dur);
      chordBus.connect(master);

      freqs.forEach((f, idx) => {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        o1.type = 'sine';
        o2.type = 'triangle';
        const det = (Math.random() - 0.5) * 1.4;
        o1.frequency.setValueAtTime(f + det, t);
        o2.frequency.setValueAtTime(f * 2 + det, t);
        const g2 = ctx.createGain();
        g2.gain.value = 0.07;

        const st = t + idx * 0.022;
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(vol / freqs.length, st + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, st + dur);

        o1.connect(g);
        o2.connect(g2).connect(g);
        g.connect(chordBus);
        o1.start(st);
        o2.start(st);
        o1.stop(st + dur + 0.06);
        o2.stop(st + dur + 0.06);
      });
    };

    // Helper: soft muffled Lo-Fi kick & dusty rimshot
    const playSoftKick = () => {
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(112, t);
      o.frequency.exponentialRampToValueAtTime(44, t + 0.13);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.19);
    };

    const playSoftRim = () => {
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(640, t);
      o.frequency.exponentialRampToValueAtTime(280, t + 0.032);
      f.type = 'bandpass';
      f.frequency.value = 920;
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      o.connect(f).connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.05);
    };

    // Helper: subtle gentle rain/vinyl bed
    const addTextureBed = (cutoff, bedGainVal) => {
      const sr = ctx.sampleRate;
      const buf = ctx.createBuffer(2, sr * 3, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let b0 = 0, b1 = 0;
        for (let i = 0; i < d.length; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.992 * b0 + w * 0.04;
          b1 = 0.96 * b1 + w * 0.03;
          d[i] = (b0 + b1) * 0.55;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = cutoff;
      flt.Q.value = 0.6;
      const bg = ctx.createGain();
      bg.gain.value = bedGainVal;
      src.connect(flt).connect(bg).connect(master);
      src.start();
      this._ambientNodes.push(src, flt, bg);
    };

    if (type === 'lofi_rain' || type === 'rain') {
      // Cozy Electric Piano Lo-Fi with 8-bar A/B chord evolution so it never feels repetitive!
      const chords = [
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [164.81, 196.00, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.00, 261.63], // Dm7
        [130.81, 164.81, 196.00, 246.94], // Cmaj7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7 (B-section)
        [196.00, 246.94, 293.66, 329.63], // G6
        [164.81, 196.00, 220.00, 261.63], // Am7
        [130.81, 164.81, 196.00, 293.66], // Cmaj9
      ];
      const motifs = [
        [523.25, 493.88, 440.00, 392.00],
        [329.63, 392.00, 440.00, 523.25],
        [587.33, 523.25, 440.00, 392.00],
        [440.00, 392.00, 329.63, 293.66],
      ];
      let step = 0;
      const tick = () => {
        if (!this.ctx || !this._ambientGain) return;
        const barStep = step % 8;
        const barIdx = Math.floor(step / 8);
        if (barStep === 0) {
          playRhodesChord(chords[barIdx % chords.length], 3.1, 0.28);
        }
        if (barStep === 0 || barStep === 5) playSoftKick();
        if (barStep === 4) playSoftRim();
        if (barStep === 2 || barStep === 6 || (barStep === 7 && barIdx % 2 === 1)) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          const motif = motifs[barIdx % motifs.length];
          const f = motif[(barStep + barIdx) % motif.length];
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.052, t + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.72);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.75);
        }
        step++;
      };
      tick();
      this._ambientTimer = setInterval(tick, 410);
    } else if (type === 'lofi_cafe' || type === 'cafe') {
      // Warm Afternoon Jazz Cafe Lo-Fi with 8-bar turnaround & walking bass
      const chords = [
        { bass: 73.42, notes: [146.83, 174.61, 220.00, 261.63, 329.63] }, // Dm9
        { bass: 98.00, notes: [174.61, 196.00, 246.94, 329.63] },         // G13
        { bass: 65.41, notes: [130.81, 164.81, 196.00, 246.94, 293.66] }, // Cmaj9
        { bass: 110.00, notes: [164.81, 196.00, 220.00, 277.18] },        // A7
        { bass: 73.42, notes: [146.83, 174.61, 220.00, 261.63, 329.63] }, // Dm9
        { bass: 98.00, notes: [174.61, 196.00, 246.94, 329.63] },         // G13
        { bass: 82.41, notes: [164.81, 196.00, 246.94, 293.66] },         // Em7
        { bass: 110.00, notes: [164.81, 196.00, 220.00, 277.18] },        // A7
      ];
      const jazzLick = [329.63, 392.00, 440.00, 493.88, 523.25];
      let step = 0;
      const tick = () => {
        if (!this.ctx || !this._ambientGain) return;
        const barStep = step % 8;
        const barIdx = Math.floor(step / 8);
        const cur = chords[barIdx % chords.length];
        if (barStep === 0 || barStep === 3) {
          playRhodesChord(cur.notes, barStep === 0 ? 1.35 : 1.75, 0.26);
        }
        if (barStep === 0 || barStep === 4) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(barStep === 0 ? cur.bass : cur.bass * 1.5, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.17, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.76);
        }
        if (barStep === 2 || barStep === 6) playSoftRim();
        if (barStep === 5 && barIdx % 2 === 1) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(jazzLick[barIdx % jazzLick.length], t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.045, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.58);
        }
        step++;
      };
      tick();
      this._ambientTimer = setInterval(tick, 375);
    } else if (type === 'lofi_sleep' || type === 'fireplace') {
      // Breezy Tipsy City-Pop Groove (Fmaj9 -> E7 -> Am9 -> Gm7/C9): upbeat, playful, cozy!
      const chords = [
        { bass: 87.31, notes: [174.61, 220.00, 261.63, 329.63, 392.00] }, // Fmaj9
        { bass: 82.41, notes: [164.81, 207.65, 246.94, 293.66] },         // E7
        { bass: 110.00, notes: [220.00, 261.63, 329.63, 392.00, 493.88] },// Am9
        { bass: 98.00, notes: [196.00, 233.08, 293.66, 349.23] },         // Gm7
      ];
      const hook = [523.25, 587.33, 659.25, 523.25, 440.00, 392.00];
      let step = 0;
      const tick = () => {
        if (!this.ctx || !this._ambientGain) return;
        const barStep = step % 8;
        const barIdx = Math.floor(step / 8);
        const cur = chords[barIdx % chords.length];
        if (barStep === 0 || barStep === 3 || barStep === 6) {
          playRhodesChord(cur.notes, barStep === 6 ? 0.65 : 1.1, barStep === 0 ? 0.25 : 0.17);
        }
        if (barStep === 0 || barStep === 4) playSoftKick();
        if (barStep === 2 || barStep === 6) playSoftRim();
        if (barStep === 0 || barStep === 2 || barStep === 5) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle';
          const bf = barStep === 5 ? cur.bass * 1.5 : cur.bass;
          o.frequency.setValueAtTime(bf, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.14, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.48);
        }
        if (barStep === 1 || barStep === 4 || barStep === 7) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(hook[(step + barIdx) % hook.length], t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.042, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.54);
        }
        step++;
      };
      tick();
      this._ambientTimer = setInterval(tick, 325);
    } else {
      // Deep-Sea Floating Bubbles (QiYu's signature underwater cozy chill with 4-chord drift!)
      const pads = [
        [130.81, 164.81, 196.00, 246.94],
        [146.83, 174.61, 220.00, 261.63],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 329.63],
      ];
      let step = 0;
      const tick = () => {
        if (!this.ctx || !this._ambientGain) return;
        if (step % 8 === 0) {
          playRhodesChord(pads[Math.floor(step / 8) % pads.length], 4.6, 0.21);
        }
        if (Math.random() < 0.6) {
          const t = ctx.currentTime;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          const f = 220 + Math.random() * 195;
          o.frequency.setValueAtTime(f, t);
          o.frequency.exponentialRampToValueAtTime(f * 1.95, t + 0.095);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.06, t + 0.018);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 0.11);
          o.connect(g).connect(master);
          o.start(t); o.stop(t + 0.12);
        }
        step++;
      };
      tick();
      this._ambientTimer = setInterval(tick, 540);
    }
  }

  stopBirthdaySong() {
    if (this._bdayTimers && this._bdayTimers.length) {
      this._bdayTimers.forEach((id) => clearTimeout(id));
    }
    this._bdayTimers = [];
  }

  playBirthdaySong(onNote, onEnd) {
    this.stopBirthdaySong();
    const wasEnabled = this.enabled;
    this.enabled = true;
    const ctx = this.ensureCtx();
    this.enabled = wasEnabled;
    if (!ctx) return;

    const melody = [
      [261.63, 0.75, 0], [261.63, 0.25, 0], [293.66, 1.0, 0], [261.63, 1.0, 0], [349.23, 1.0, 0], [329.63, 1.8, 0],
      [261.63, 0.75, 1], [261.63, 0.25, 1], [293.66, 1.0, 1], [261.63, 1.0, 1], [392.00, 1.0, 1], [349.23, 1.8, 1],
      [261.63, 0.75, 2], [261.63, 0.25, 2], [523.25, 1.0, 2], [440.00, 1.0, 2], [349.23, 1.0, 2], [329.63, 1.0, 2], [293.66, 1.6, 2],
      [466.16, 0.75, 3], [466.16, 0.25, 3], [440.00, 1.0, 3], [349.23, 1.0, 3], [392.00, 1.0, 3], [349.23, 2.0, 3],
    ];
    const beatMs = 370;
    let elapsed = 80;
    this._bdayTimers = [];

    melody.forEach(([freq, beats, phraseIdx], idx) => {
      const durSec = (beats * beatMs) / 1000;
      const tid = setTimeout(() => {
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        // 1. Warm music-box celesta
        const o1 = c.createOscillator(), g1 = c.createGain();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(freq * 2, now);
        g1.gain.setValueAtTime(0.001, now);
        g1.gain.linearRampToValueAtTime(0.055, now + 0.015);
        g1.gain.exponentialRampToValueAtTime(0.0008, now + durSec * 1.15);
        o1.connect(g1).connect(c.destination);
        o1.start(now); o1.stop(now + durSec * 1.2);

        // 2. QiYu's cute warm comical singing voice following exact melody pitch
        const lpf = c.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 1020;
        lpf.Q.value = 2.2;
        const o2 = c.createOscillator(), g2 = c.createGain();
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(freq * 0.94, now);
        o2.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
        g2.gain.setValueAtTime(0.001, now);
        g2.gain.linearRampToValueAtTime(0.105, now + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.16, durSec * 0.85));
        o2.connect(lpf).connect(g2).connect(c.destination);
        o2.start(now); o2.stop(now + durSec * 0.92);

        if (typeof onNote === 'function') onNote(idx, phraseIdx);
      }, elapsed);
      this._bdayTimers.push(tid);
      elapsed += beats * beatMs;
    });

    this._bdayTimers.push(setTimeout(() => {
      if (typeof onEnd === 'function') onEnd();
    }, elapsed + 160));
  }

  playBlowCandle() {
    const wasEnabled = this.enabled;
    this.enabled = true;
    const ctx = this.ensureCtx();
    this.enabled = wasEnabled;
    if (!ctx) return;
    const now = ctx.currentTime;
    // Cheerful sparkle chime after blowing out candle
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const t = now + i * 0.07;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.45);
    });
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

class QiYuPet {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.sound = new QiYuSound();

    this.rainbowBody = false;
    this.ssrAction = { type: null, timer: 0, maxTimer: 0 };
    // Official Table for Six palette (supports dye potions & rainbowBody!)
    this.DEFAULT_BODY_COLORS = {
      orange: '#E25A2B',
      orangeDark: '#C5461B',
      orangeLight: '#EF7347',
    };
    this.COLORS = {
      orange: '#E25A2B',
      orangeDark: '#C5461B',
      orangeLight: '#EF7347',
      white: '#FFFFFF',
      black: '#000000',
    };

    // Proportions tuned directly from 奇鱼设计图.jpg (scale = 1.0)
    this.SCALE = 1.0;
    this.HIP_HEIGHT = 72;    // graceful long slender legs (~42% of total height)
    this.REST_NECK = 66;     // torso column height from hip to head center
    this.TORSO_W = 56;       // torso width
    this.HEAD_W = 106;       // T-head width (~1.89x torso)
    this.HEAD_H = 48;        // T-head height (cushion box)

    // World position (leave clean room below feet for Tamagotchi circular icons!)
    this.x = window.innerWidth * 0.5;
    this.y = window.innerHeight - 64;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.moveVelX = 0;

    // Edge-only patrol
    this.patrolMode = 'bottom'; // 'bottom' | 'edges' | 'stay'
    this.currentEdge = 'bottom';
    this.walkTargetX = null;
    this.walkTargetY = null;
    this.walkTimer = 2.0;
    this.walkPhase = 0;
    this.isWalking = false;

    // Fling & Bounce
    this.isAirborne = false;
    this.pointerHistory = [];
    this.dizzyTimer = 0;
    this.bounceCount = 0;

    // Elastic T-head spring
    this.headOffX = 0;
    this.headOffY = -this.REST_NECK;
    this.headVx = 0;
    this.headVy = 0;
    this.headAngle = 0;
    this.headAngleVel = 0;

    // Jelly squash & stretch
    this.squash = 1.0;
    this.squashVel = 0;

    // Silky continuous expression parameters
    this.expr = {
      lidLeft: 0,
      lidRight: 0,
      lidTilt: 0,
      pupilX: 0,
      pupilY: 0,
      pupilScale: 1,
      mouthOpen: 0,
      mouthSmile: 0,
      mouthPuff: 0,
      eyeScale: 1,
    };

    this.typingBlend = 0;
    this.hoverFloat = 0;
    this.isHovered = false;

    // State
    this.mode = 'walk';
    this.clingSide = null; // 'left' | 'right' | null (stays clinging to bezel until user drags it out!)
    this.clingWaveTimer = 0; // waves briefly to say hi when clinging, then puts arm down!
    this.fileDragHover = false; // opens mouth wide when user drags a file over QiYu!
    this.foodDragHover = false; // opens mouth wide when user drags food over QiYu!
    this.eatReaction = { kind: null, timer: 0, maxTimer: 2.2 };
    this.chatState = 'none'; // 'none' | 'listening' | 'thinking'
    this.mysticAura = false;
    this.mysticFade = 0; // smooth 0..1 transition for witch hat, crystal ball & magic circle!
    this.lieBlend = 0; // smooth 0..1 transition for lying flat
    this.boxBlend = 0; // smooth 0..1 transition for box mode
    this.danceBlend = 0; // smooth 0..1 transition for dancing sway
    this.legPhase = 0; // monotonic leg wave phase (prevents frequency spike during danceBlend transition!)
    this.poseBlend = 1; // smooth 0..1 fade/scale-in for foreground pose overlays
    this.sticksMonkOverride = false; // temporary monk robe + dots during Fortune Sticks tab!
    this.sideAction = 'idle'; // 'idle' | 'wave' | 'drink' | 'scratch' | 'face' | 'yawn' | 'sleep'
    this.sideActionTimer = 0;
    this.sideNextActionTimer = 7.0;
    this.sideGreetedOnce = false;
    this.wasHoveredSide = false;
    this.sideFaceType = 'blep';
    this.windowPerch = false;
    this.perchAttached = false; // only peeks on window when attached; dragging away frees QiYu!
    this.perchSide = 'top'; // 'top' | 'left' | 'right'
    this.perchRatio = 0.72; // relative position along the attached window edge
    this.perchMovedTimer = 0; // keeps 60fps briefly when active window moves
    this.perchBounds = null; // { x, y, width, height, appName } from desktop active window tracker
    this.perchWaveTimer = 0;
    this.perchIdleWaveCooldown = 9;
    this.lastPerchKey = '';
    this.expressionOverride = null;
    this.expressionTimer = 0;

    this.isPinned = false;
    this.uiPaused = false; // pauses patrol & spontaneous movement while wardrobe/context menu is open!
    this.isDragging = false;
    this.dragType = null;
    this.dragGrabX = 0;
    this.dragGrabY = 0;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.hasMovedDuringDrag = false;
    this.rapidPokeCount = 0;
    this.lastPokeTime = 0;
    this.recentFlingCount = 0;
    this.lastFlingTime = 0;
    this.recentSnapCount = 0;
    this.lastSnapTime = 0;
    this.inkBlots = [];
    this.inkSprayTimer = 0;
    this.eatAnimTimer = 0;
    this.fileDragHover = false;

    // Typing
    this.typingReact = true;
    this.typingTimer = 0;
    this.typingIntensity = 0;
    this.keySparks = [];
    this.previousModeBeforeTyping = 'walk';

    // Timers
    this.time = 0;
    this.blinkTimer = 2.6;
    this.blinkDuration = 0.16;
    this.isTalking = false;
    this.talkPhase = 0;
    this.mouthBubbles = [];
    this.mouthBubbleCd = 0;
    this.confetti = [];
    this.birthdayNotes = [];
    this.candleSmoke = [];
    this.birthdayHatOverride = false;
    this.birthdayCakeActive = false;
    this.birthdayCandlesLit = true;
    this.breathActive = false;
    this.breathScale = 1.0;
    this.breathTargetScale = 1.0;
    this.crossEyeBlend = 0;
    this.lastHoverProcessX = null;
    this.lastHoverProcessY = null;
    this.jumpOffset = 0;
    this.jumpVel = 0;
    this.stretchWarned = false;

    this.mouseX = this.x + 100;
    this.mouseY = this.y - 120;

    this.customOutfits = {
      head: null,
      face: null,
      clothes: null,
      socks: null,
      hand: null,
    };
    this._customImgCache = {};
    this.accessories = {
      santaHat: false,
      santaBeard: false,
      santaOutfit: false,
      elfHat: false,
      elfOutfit: false,
      reindeerAntlers: false,
      reindeerNose: false,
      reindeerOnesie: false,
      cnyHat: false,
      chefHat: false,
      bucketHat: false,
      crown: false,
      headBow: false,
      doubleBuns: false,
      twintails: false,
      doraBob: false,
      braids: false,
      mermaidTail: false,
      headphones: false,
      earrings: false,
      diamondEarrings: false,
      glasses: false,
      sunglasses: false,
      yellowEyes: false,
      eyelashes: false,
      blush: false,
      mustache: false,
      scarf: false,
      tie: false,
      bowTie: false,
      monkRobe: false,
      cnyTangzhuang: false,
      maidOutfit: false,
      maidHeadband: false,
      witchHat: false,
      monkDots: false,
      cocktail: false,
      glovesOnFeet: false,
      whiteSocks: false,
      yellowSocks: false,
      fishnetSocks: false,
      pinkNails: false,
      // ---- Achievement Milestone Reward Outfits (29 brand-new unlockables!) ----
      starCape: false,
      starHalo: false,
      astroRobe: false,
      luckyKnot: false,
      darumaHat: false,
      koiHaori: false,
      devilHorns: false,
      bandaid: false,
      baristaApron: false,
      beretHat: false,
      micHeadset: false,
      sportHeadband: false,
      trackJacket: false,
      goldMedal: false,
      tailorTape: false,
      roundGoldGlasses: false,
      tweedJacket: false,
      sprout: false,
      starBlush: false,
      bearHoodie: false,
      vipBadge: false,
      bossSuit: false,
      angelHalo: false,
      piratePatch: false,
      sailorSuit: false,
      captainHat: false,
      sleepCap: false,
      cloudPajamas: false,
      cakeHat: false,
      // ---- SSR Super Collector Flapping Wings (3 items) & Special Hairstyles (3 items) ----
      angelWings: false,
      demonWings: false,
      butterflyWings: false,
      wolfCut: false,
      princessCurls: false,
      afroHair: false,
      vendorApron: false,
      royalCape: false,
      astroHelmet: false,
      floatRing: false,
    };

    // QQ-pet style Jump Rope mini-game state
    this.jr = {
      active: false,
      state: 'idle', // 'countdown' | 'playing' | 'tripped'
      countdown: 0,
      lastCountdownInt: 0,
      phase: Math.PI * 0.5, // rests calmly behind/near ground during 3-2-1
      speed: 4.5,
      score: 0,
      jumpBuffer: 0,
      passedThisCycle: false,
      popups: [],
    };

    // Spontaneous random micro-behavior & head-patting (摸摸头) state
    this.spontaneousTimer = 18 + Math.random() * 18;
    this.autoDanceTimer = 0;
    this.poseAutoReturnTimer = 0;
    this.patAccum = 0;
    this.lastPatX = null;
    this.happyPatTimer = 0;
    this.patHearts = [];

    if (!callbacks || !callbacks.headless) {
      this.resize();
      this.snapToEdge('bottom');
      window.addEventListener('resize', () => this.resize());
      this.bindPointerEvents();
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    // Keep 2D canvas within lean macOS Metal GPU budget (~2.2MP) so 120Hz ProMotion MacBook Pros never stutter or flicker!
    const rawDpr = window.devicePixelRatio || 1;
    const isSafariWebKit = /AppleWebKit/i.test(navigator.userAgent) && !/Chrome|Chromium|Edg/i.test(navigator.userAgent);
    const maxDprByArea = Math.sqrt(2200000 / Math.max(1, this.width * this.height));
    const dpr = isSafariWebKit ? Math.min(rawDpr, 1.35, maxDprByArea) : Math.min(rawDpr, 2);

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padX = 76 * this.SCALE;
    this.x = Math.max(padX, Math.min(this.width - padX, this.x));
    this.y = Math.max(180 * this.SCALE, Math.min(this.height - 10, this.y));
  }

  triggerSkyDrop() {
    this.clingSide = null;
    this.mode = 'walk';
    this.isWalking = false;
    this.x = this.width * 0.5;
    this.y = -95 * this.SCALE;
    this.vx = (Math.random() - 0.5) * 40;
    this.vy = 140;
    this.isAirborne = true;
    this.bounceCount = 0;
    this.headOffX = 0;
    this.headOffY = -this.REST_NECK - 18;
    this.headVy = -40;
    this.squash = 0.86;
  }

  snapToEdge(edge = 'bottom') {
    const padX = 88 * this.SCALE;
    this.currentEdge = edge;
    if (edge === 'bottom') {
      this.y = this.height - 10;
      this.x = Math.max(padX, Math.min(this.width - padX, this.x));
    } else if (edge === 'left') {
      this.x = padX;
      this.y = Math.max(220, Math.min(this.height - 20, this.y));
    } else if (edge === 'right') {
      this.x = this.width - padX;
      this.y = Math.max(220, Math.min(this.height - 20, this.y));
    }
    this.walkTargetX = null;
    this.walkTargetY = null;
  }

  setPatrolMode(mode) {
    this.patrolMode = mode;
    this.walkTargetX = null;
    this.walkTargetY = null;
    this.isWalking = false;
    if (mode === 'bottom') this.snapToEdge('bottom');
    else if (mode === 'edges') this.snapToEdge(this.currentEdge || 'bottom');
  }

  setScale(scale) {
    this.SCALE = scale;
  }

  setExpression(expr, duration = 2.4) {
    this.expressionOverride = expr;
    this.expressionTimer = duration;
  }

  setMode(newMode) {
    if (this.mode !== newMode) {
      this.poseBlend = 0;
    }
    this.mode = newMode;
    this.isWalking = false;
    this.isAirborne = false;
    if (newMode === 'typing') {
      this.typingTimer = 8.0;
      this.typingIntensity = 0.45;
    } else {
      this.typingTimer = 0;
      this.typingIntensity = 0;
    }
    // Auto-return to normal floating/patrol after a few seconds for ALL action poses!
    const durations = {
      typing: 8.0,
      dance: 6.0,
      cocktail: 6.5,
      wangzai: 6.5,
      blep: 5.5,
      heart: 6.0,
      offwork: 6.5,
      skeptical: 6.0,
      cry: 6.5,
      zen: 8.5,
      lie: 10.0,
      box: 10.0,
      sleep: 12.0,
    };
    this.poseAutoReturnTimer = durations[newMode] || 0;
    this.jiggle(0.11);
  }

  togglePin() {
    this.isPinned = !this.isPinned;
    if (this.isPinned) {
      this.isWalking = false;
      this.isAirborne = false;
      this.walkTargetX = null;
      if (this.mode === 'lie' || this.mode === 'box') this.mode = 'idle';
      this.sound.playPop(480);
    } else {
      this.sound.playPop(340);
    }
    return this.isPinned;
  }

  jiggle(strength = 0.24, dirX = 0) {
    this.squashVel += strength * 11;
    this.headVx += dirX * 210 + (Math.random() - 0.5) * 100;
    this.headVy -= Math.abs(strength) * 140;
    this.headAngleVel += (dirX || (Math.random() - 0.5)) * 6;
  }

  triggerJump() {
    this.jumpVel = -360;
    this.squash = 0.84;
    this.squashVel = 3.8;
    this.sound.playPop(460);
  }

  // ---- QQ-Pet Jump Rope Mini-Game API ----
  enterJumpRope() {
    this.isPinned = false;
    this.clingSide = null;
    this.isAirborne = false;
    this.isWalking = false;
    this.mode = 'jumprope';
    this.x = Math.max(170, Math.min(this.width - 170, this.x));
    this.y = this.height - 72; // leave clean stage room below feet & rope for the score bar!
    this.jr.active = true;
    this.jr.state = 'ready'; // waits for user to click Start / Space!
    this.jr.countdown = 0;
    this.jr.phase = Math.PI * 0.45; // rope rests calmly behind feet
    this.jr.speed = 4.4;
    this.jr.score = 0;
    this.jr.jumpBuffer = 0;
    this.jr.passedThisCycle = false;
    this.jr.popups = [];
    this.dizzyTimer = 0;
    if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(0, 'ready');
  }

  startJumpRope() {
    if (!this.jr.active) this.enterJumpRope();
    this.jr.state = 'countdown';
    this.jr.countdown = 2.4; // crisp 3 -> 2 -> 1 countdown!
    this.jr.lastCountdownInt = 4;
    this.jr.phase = -Math.PI * 0.5;
    this.jr.speed = 4.4;
    this.jr.score = 0;
    this.jr.jumpBuffer = 0;
    this.jr.passedThisCycle = false;
    this.jr.popups = [];
    this.dizzyTimer = 0;
    if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(0, 'countdown');
  }

  jumpInRope() {
    if (!this.jr.active || this.jr.state !== 'playing') return;
    // Tight, responsive 50ms jump buffer (requires real rhythmic timing!)
    this.jr.jumpBuffer = 0.05;
  }

  triggerInkSplash() {
    const head = this.getHeadWorldPos();
    const ox = head.x;
    const oy = head.y + 10 * this.SCALE;
    const count = 8;
    for (let i = 0; i < count; i++) {
      const isBig = i < 3;
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.75;
      const dist = isBig ? (35 + Math.random() * 125) : (105 + Math.random() * 230);
      const bx = Math.max(76, Math.min(this.width - 76, ox + Math.cos(ang) * dist));
      const by = Math.max(76, Math.min(this.height - 90, oy + Math.sin(ang) * dist * 0.8));
      const baseR = isBig ? (40 + Math.random() * 24) : (18 + Math.random() * 16);

      // 16-point high-pressure explosive splash contour with sharp radial arms
      const lobes = [];
      const lobeCount = 16;
      for (let k = 0; k < lobeCount; k++) {
        const la = (Math.PI * 2 * k) / lobeCount + (Math.random() - 0.5) * 0.14;
        const spike = (k % 2 === 0) ? (1.28 + Math.random() * 0.58) : (0.58 + Math.random() * 0.30);
        lobes.push({ a: la, r: baseR * spike });
      }

      // High-velocity radial spray droplets & elongated impact streaks
      const drops = [];
      const dropCount = isBig ? 18 : 8;
      for (let d = 0; d < dropCount; d++) {
        const da = Math.random() * Math.PI * 2;
        const dd = baseR * (1.15 + Math.random() * 1.9);
        const streak = Math.random() < 0.45;
        drops.push({
          x: Math.cos(da) * dd,
          y: Math.sin(da) * dd,
          rx: streak ? (5.5 + Math.random() * 9.5) : (2.2 + Math.random() * 5.2),
          ry: streak ? (1.4 + Math.random() * 2.2) : (1.8 + Math.random() * 3.8),
          ang: da,
        });
      }

      // Thick glossy gravity ink drips slowly running down the glass
      const drips = [];
      const dripCount = isBig ? 3 : 1;
      for (let dr = 0; dr < dripCount; dr++) {
        drips.push({
          ox: (Math.random() - 0.5) * baseR * 1.1,
          w: 3.0 + Math.random() * 3.4,
          y: 0,
          speed: 14 + Math.random() * 24,
          maxLen: isBig ? (65 + Math.random() * 75) : (32 + Math.random() * 48),
        });
      }

      this.inkBlots.push({
        ox,
        oy,
        x: bx,
        y: by,
        r: baseR,
        lobes,
        drops,
        drips,
        age: 0,
        life: 6.2,
        maxLife: 6.2,
      });
    }
    this.inkSprayTimer = 0.75;
    this.setExpression('angryInk', 3.0);
    this.headAngleVel += (Math.random() > 0.5 ? 1 : -1) * 8.5;
    this.jiggle(0.45, 1);
    this.sound.playBounce();
    if (this.callbacks.onInkSplash) this.callbacks.onInkSplash();
  }

  triggerEatReaction() {
    this.eatAnimTimer = 2.4;
    this.setExpression('happy', 2.8);
    this.triggerJump();
    this.sound.playBoing(0.8);
    const head = this.getHeadWorldPos();
    for (let i = 0; i < 6; i++) {
      this.patHearts.push({
        x: head.x + (Math.random() - 0.5) * 58 * this.SCALE,
        y: head.y - 24 * this.SCALE - Math.random() * 18,
        vy: -36 - Math.random() * 24,
        vx: (Math.random() - 0.5) * 26,
        size: (8 + Math.random() * 5) * this.SCALE,
        life: 1.15,
        maxLife: 1.15,
      });
    }
  }

  stopJumpRope() {
    this.jr.active = false;
    this.jr.state = 'idle';
    this.jr.popups = [];
    this.mode = 'walk';
    this.snapToEdge('bottom');
    if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(this.jr.score, 'idle');
  }

  triggerKeystroke(rate) {
    if (!this.typingReact || this.isDragging || this.isAirborne) return;
    // When peeking on a window edge or clinging to screen bezel, stay tucked in place and wiggle a mini laptop!
    if (this.isWindowPeeking() || this.clingSide) {
      this.typingTimer = 2.2;
      this.typingIntensity = Math.min(1.25, Math.max(0.35, rate / 7.5));
      this.squashVel += 0.55;
      this.sound.playKeyTick();
      return;
    }
    if (this.mode !== 'typing') {
      this.previousModeBeforeTyping = (this.mode === 'lie' || this.mode === 'box' || this.mode === 'dance') ? 'walk' : this.mode;
      this.mode = 'typing';
    }
    this.typingTimer = 2.4;
    this.typingIntensity = Math.min(1.25, Math.max(0.32, rate / 7.5));
    this.squashVel += 0.9;
    this.sound.playKeyTick();

    const s = this.SCALE;
    const lx = this.x + this.facing * 18 * s;
    const ly = this.y - 46 * s + this.hoverFloat;
    this.keySparks.push({
      x: lx + (Math.random() - 0.5) * 28 * s,
      y: ly - Math.random() * 10 * s,
      vx: (Math.random() - 0.5) * 60,
      vy: -42 - Math.random() * 48,
      life: 0.4,
      maxLife: 0.4,
      size: 2.2 + Math.random() * 2.2,
    });
  }

  isWindowPeeking() {
    const allowedModes = ['walk', 'idle', 'cocktail', 'wangzai', 'sleep', 'blep', 'typing', 'skeptical'];
    return !!(this.windowPerch && this.perchAttached && this.perchBounds && allowedModes.includes(this.mode) && !this.clingSide && !this.isPinned && !this.isDragging && !this.isAirborne);
  }

  getEffectiveSideAction() {
    if (this.typingTimer > 0) return 'typing';
    if (this.patTimer > 0) return 'petted';
    if (this.mode === 'cocktail' || this.mode === 'wangzai') return 'drink';
    if (this.mode === 'sleep') return 'sleep';
    if (this.mode === 'blep') return 'blep';
    if (this.mode === 'skeptical') return 'skeptical';
    if (this.sideActionTimer > 0 && this.sideAction !== 'idle') {
      if (this.sideAction === 'face') return this.sideFaceType === 'smug' ? 'smug' : 'blep';
      return this.sideAction;
    }
    if (this.clingWaveTimer > 0 || this.perchWaveTimer > 0) return 'wave';
    return 'idle';
  }

  updateSidePeekBehavior(dt) {
    if (this.clingWaveTimer > 0) this.clingWaveTimer = Math.max(0, this.clingWaveTimer - dt);
    if (this.perchWaveTimer > 0) this.perchWaveTimer = Math.max(0, this.perchWaveTimer - dt);

    // Wave hello ONCE on first hover (never loops endlessly while mouse stays hovered!)
    if (this.isHovered && !this.wasHoveredSide) {
      if (!this.sideGreetedOnce && this.typingTimer <= 0 && this.patTimer <= 0) {
        this.sideGreetedOnce = true;
        this.sideAction = 'wave';
        this.sideActionTimer = 1.9;
      }
    }
    this.wasHoveredSide = this.isHovered;

    if (this.chatState !== 'none') {
      if (this.sideAction === 'sleep' || this.sideAction === 'yawn') this.sideAction = 'idle';
      return;
    }
    if (this.sideActionTimer > 0) {
      this.sideActionTimer = Math.max(0, this.sideActionTimer - dt);
      if (this.sideActionTimer <= 0) {
        this.sideAction = 'idle';
        this.sideNextActionTimer = 11 + Math.random() * 11;
      }
    } else if (this.typingTimer <= 0 && this.patTimer <= 0 && this.mode === 'walk') {
      this.sideNextActionTimer -= dt;
      if (this.sideNextActionTimer <= 0) {
        const pool = ['wave', 'drink', 'scratch', 'face', 'yawn', 'sleep'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        this.sideAction = chosen;
        if (chosen === 'face') {
          this.sideFaceType = Math.random() < 0.55 ? 'blep' : 'smug';
          this.sideActionTimer = 3.2;
        } else if (chosen === 'wave') {
          this.sideActionTimer = 1.9;
        } else if (chosen === 'yawn') {
          this.sideActionTimer = 2.6;
        } else if (chosen === 'scratch') {
          this.sideActionTimer = 2.8;
        } else if (chosen === 'drink') {
          this.sideActionTimer = 4.6;
        } else if (chosen === 'sleep') {
          this.sideActionTimer = 6.5;
        }
      }
    }
  }

  getHeadWorldPos() {
    const s = this.SCALE;
    const hipX = this.x;
    const hipY = this.y - this.HIP_HEIGHT * s + this.jumpOffset + this.hoverFloat;
    if (this.clingSide) {
      const isLeft = this.clingSide === 'left';
      return { x: isLeft ? 34 * s : this.width - 34 * s, y: this.y - 62 * s };
    }
    if (this.isWindowPeeking()) {
      if (this.perchSide === 'left') return { x: this.x - 28 * s, y: this.y - 44 * s };
      if (this.perchSide === 'right') return { x: this.x + 28 * s, y: this.y - 44 * s };
      return { x: this.x, y: this.y - 24 * s };
    }
    if (this.mode === 'lie') return { x: this.x - 45 * s, y: this.y - 36 * s };
    if (this.mode === 'box') return { x: this.x, y: this.y - 78 * s };
    return {
      x: hipX + this.headOffX * s,
      y: hipY + this.headOffY * s,
    };
  }

  hitTest(px, py) {
    const s = this.SCALE;
    if (this.clingSide) {
      const isLeft = this.clingSide === 'left';
      const hx = isLeft ? 32 * s : this.width - 32 * s;
      const hy = this.y - 64 * s;
      if (Math.abs(px - hx) <= 64 * s && Math.abs(py - hy) <= 44 * s) return 'head';
      const cx = isLeft ? 42 * s : this.width - 42 * s;
      return (Math.abs(px - cx) <= 68 * s && Math.abs(py - (this.y - 14 * s)) <= 70 * s) ? 'body' : null;
    }
    if (this.isWindowPeeking()) {
      // Strictly OUTSIDE the active window border so QiYu NEVER blocks window titlebar/buttons/resize edges!
      if (this.perchSide === 'left') {
        return (px >= this.x - 72 * s && px <= this.x - 2 && Math.abs(py - (this.y - 24 * s)) <= 56 * s) ? 'head' : null;
      }
      if (this.perchSide === 'right') {
        return (px >= this.x + 2 && px <= this.x + 72 * s && Math.abs(py - (this.y - 24 * s)) <= 56 * s) ? 'head' : null;
      }
      return (Math.abs(px - this.x) <= 58 * s && py >= this.y - 68 * s && py <= this.y - 2) ? 'head' : null;
    }
    const head = this.getHeadWorldPos();
    if (Math.abs(px - head.x) <= 56 * s && Math.abs(py - head.y) <= 34 * s) return 'head';

    if (this.mode === 'lie') {
      return (px >= this.x - 90 * s && px <= this.x + 90 * s && py >= this.y - 60 * s && py <= this.y + 12 * s) ? 'body' : null;
    }

    if (this.mode === 'box') {
      return (px >= this.x - 62 * s && px <= this.x + 62 * s && py >= this.y - 115 * s && py <= this.y + 8 * s) ? 'body' : null;
    }
    return (px >= this.x - 54 * s && px <= this.x + 54 * s && py >= this.y - 160 * s && py <= this.y + 14 * s) ? 'body' : null;
  }

  bindPointerEvents() {
    this.canvas.addEventListener('pointermove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      if (this.isDragging) {
        const now = performance.now();
        this.pointerHistory.push({ x: e.clientX, y: e.clientY, t: now });
        while (this.pointerHistory.length > 6) this.pointerHistory.shift();

        if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 4) {
          this.hasMovedDuringDrag = true;
          // Dragging out of box/lie mode immediately reveals QiYu's full body & tentacles!
          if (this.mode === 'box' || this.boxBlend > 0) {
            this.mode = 'walk';
            this.boxBlend = 0;
            this.poseAutoReturnTimer = 0;
          }
          if (this.mode === 'lie' || this.lieBlend > 0) {
            this.mode = 'walk';
            this.lieBlend = 0;
            this.poseAutoReturnTimer = 0;
          }
        }

        if (this.dragType === 'stretch') {
          const s = this.SCALE;
          const hipX = this.x;
          const hipY = this.y - this.HIP_HEIGHT * s + this.hoverFloat;
          const rawX = (e.clientX - hipX) / s;
          const rawY = Math.min(-36, (e.clientY - hipY) / s);
          // Clamp stretch cone to ±60° from vertical so horizontal/flat dragging stays silky & kink-free (length stays infinite!)
          const maxAngle = 1.05; // ~60 degrees
          const angleFromUp = Math.atan2(rawX, -rawY);
          const clampedAngle = Math.max(-maxAngle, Math.min(maxAngle, angleFromUp));
          const dist = Math.max(36, Math.hypot(rawX, rawY));
          this.headOffX = Math.sin(clampedAngle) * dist;
          this.headOffY = -Math.cos(clampedAngle) * dist;
          this.headVx = 0;
          this.headVy = 0;

          const stretchDist = Math.hypot(this.headOffX, this.headOffY + this.REST_NECK);
          if (stretchDist > 160 && !this.stretchWarned) {
            this.stretchWarned = true;
            if (this.callbacks.onStretchFar) this.callbacks.onStretchFar(stretchDist);
          }
        } else if (this.dragType === 'body') {
          const prevX = this.x;
          this.x = Math.max(24, Math.min(this.width - 24, e.clientX - this.dragGrabX));
          this.y = Math.max(120, Math.min(this.height - 20, e.clientY - this.dragGrabY));
          // If dragged away from screen edge while clinging, detach cleanly!
          if (this.clingSide === 'left' && this.x > 105) {
            this.clingSide = null;
            this.mode = 'walk';
          } else if (this.clingSide === 'right' && this.x < this.width - 105) {
            this.clingSide = null;
            this.mode = 'walk';
          }
          const moveDx = this.x - prevX;
          this.headOffX = Math.max(-40, Math.min(40, this.headOffX - moveDx * 0.4));
          this.moveVelX = lerp(this.moveVelX, moveDx * 12, 0.35);

          // Continuous vigorous shaking > 3 seconds -> spray squid ink!
          const nowShake = performance.now();
          const dtShake = Math.min(0.1, Math.max(0.008, (nowShake - (this._lastShakeTs || nowShake)) / 1000));
          this._lastShakeTs = nowShake;
          const moveDist = Math.hypot(moveDx, e.movementY || 0);
          if (moveDist > 6) {
            this.shakeAccumSec = (this.shakeAccumSec || 0) + dtShake;
            if (this.shakeAccumSec >= 3.0) {
              this.shakeAccumSec = 0;
              this.triggerInkSplash();
            }
          } else {
            this.shakeAccumSec = Math.max(0, (this.shakeAccumSec || 0) - dtShake * 1.4);
          }
        }
        return;
      }

      this.processHoverPoint(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      // During Jump Rope mini-game, left-clicking anywhere jumps cleanly without dragging!
      if (this.jr.active) return;
      const hit = this.hitTest(e.clientX, e.clientY);
      if (!hit) return;

      // Dragging wakes QiYu up if it was napping or lying down!
      if (this.mode === 'sleep' || this.mode === 'lie') {
        this.mode = 'walk';
        this.poseAutoReturnTimer = 0;
        if (this.callbacks.onWakeUp) this.callbacks.onWakeUp();
      }

      this.canvas.setPointerCapture(e.pointerId);
      this.isDragging = true;
      this.isAirborne = false;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.hasMovedDuringDrag = false;
      this.stretchWarned = false;
      this.pointerHistory = [{ x: e.clientX, y: e.clientY, t: performance.now() }];

      if (this.isPinned && hit === 'head') {
        this.dragType = 'stretch';
        this.canvas.style.cursor = 'grabbing';
        this.sound.playPop(380);
      } else {
        this.dragType = 'body';
        this.dragGrabX = e.clientX - this.x;
        this.dragGrabY = e.clientY - this.y;
        this.isWalking = false;
        this.canvas.style.cursor = 'grabbing';
      }
    });

    const endDrag = (e) => {
      if (!this.isDragging) return;
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }

      const wasStretch = this.dragType === 'stretch';
      const wasBody = this.dragType === 'body';
      const moved = this.hasMovedDuringDrag;
      const stretchDist = Math.hypot(this.headOffX, this.headOffY + this.REST_NECK);

      this.isDragging = false;
      this.dragType = null;
      this.shakeAccumSec = 0;
      this.canvas.style.cursor = 'pointer';

      if (wasStretch && stretchDist > 60) {
        this.sound.playBoing(stretchDist / 160);
        const now = performance.now();
        this.recentSnapCount = (now - this.lastSnapTime < 25000) ? this.recentSnapCount + 1 : 1;
        this.lastSnapTime = now;
        if (this.recentSnapCount >= 4) {
          this.recentSnapCount = 0;
          this.triggerInkSplash();
        } else {
          this.setExpression('smug', 1.6);
          if (stretchDist > 90 && this.callbacks.onSnapBack) {
            this.callbacks.onSnapBack(Math.round(stretchDist * 0.45));
          }
        }
      } else if (wasBody && moved && this.pointerHistory.length >= 2) {
        const first = this.pointerHistory[0];
        const last = this.pointerHistory[this.pointerHistory.length - 1];
        const dtMs = Math.max(16, last.t - first.t);
        const fvx = ((last.x - first.x) / dtMs) * 1000;
        const fvy = ((last.y - first.y) / dtMs) * 1000;
        const speed = Math.hypot(fvx, fvy);

        if (speed > 440 && this.mode !== 'box' && !this.isPinned) {
          this.vx = Math.max(-1300, Math.min(1300, fvx * 0.7));
          this.vy = Math.max(-1200, Math.min(850, fvy * 0.7));
          this.isAirborne = true;
          this.bounceCount = 0;
          this.dizzyTimer = 1.9;
          this.sound.playPop(560);
          const now = performance.now();
          this.recentFlingCount = (now - this.lastFlingTime < 22000) ? this.recentFlingCount + 1 : 1;
          this.lastFlingTime = now;
          if (this.recentFlingCount >= 5) {
            this.recentFlingCount = 0;
            this.triggerInkSplash();
          } else if (this.callbacks.onFling) {
            this.callbacks.onFling();
          }
        } else {
          // Dropped close to left/right screen edge -> cling/peek onto the bezel and stay until dragged out!
          if (!this.isPinned && this.x <= 72) {
            this.perchAttached = false;
            this.clingSide = 'left';
            this.clingWaveTimer = 2.6;
            this.x = 34;
            this.mode = 'cling';
            this.isWalking = false;
            this.walkTargetX = null;
            if (this.callbacks.onClingEdge) this.callbacks.onClingEdge('left');
          } else if (!this.isPinned && this.x >= this.width - 72) {
            this.perchAttached = false;
            this.clingSide = 'right';
            this.clingWaveTimer = 2.6;
            this.x = this.width - 34;
            this.mode = 'cling';
            this.isWalking = false;
            this.walkTargetX = null;
            if (this.callbacks.onClingEdge) this.callbacks.onClingEdge('right');
          } else if (this.windowPerch && this.perchBounds && !this.isPinned) {
            const wb = this.perchBounds;
            const nearTop = Math.abs(this.y - wb.y) <= 64 && this.x >= wb.x - 20 && this.x <= wb.x + wb.width + 20;
            const nearLeft = Math.abs(this.x - wb.x) <= 64 && this.y >= wb.y && this.y <= wb.y + wb.height;
            const nearRight = Math.abs(this.x - (wb.x + wb.width)) <= 64 && this.y >= wb.y && this.y <= wb.y + wb.height;

            if (nearTop) {
              this.perchAttached = true;
              this.perchSide = 'top';
              this.perchRatio = Math.max(0.12, Math.min(0.88, (this.x - wb.x) / Math.max(1, wb.width)));
              this.perchWaveTimer = 2.2;
              this.isWalking = false;
              this.walkTargetX = null;
            } else if (nearLeft) {
              this.perchAttached = true;
              this.perchSide = 'left';
              this.perchRatio = Math.max(0.15, Math.min(0.85, (this.y - wb.y) / Math.max(1, wb.height)));
              this.perchWaveTimer = 2.2;
              this.isWalking = false;
              this.walkTargetX = null;
            } else if (nearRight) {
              this.perchAttached = true;
              this.perchSide = 'right';
              this.perchRatio = Math.max(0.15, Math.min(0.85, (this.y - wb.y) / Math.max(1, wb.height)));
              this.perchWaveTimer = 2.2;
              this.isWalking = false;
              this.walkTargetX = null;
            } else {
              // Dragged away from all window edges -> stay free without forcing snap-back!
              this.perchAttached = false;
              this.jiggle(0.18);
              if (this.patrolMode !== 'stay' && !this.isPinned) {
                this.walkTargetX = null;
                this.walkTimer = 1.4;
              }
            }
          } else {
            // Stay free without forcing snap-back!
            this.perchAttached = false;
            this.jiggle(0.18);
            if (this.patrolMode !== 'stay' && !this.isPinned) {
              this.walkTargetX = null;
              this.walkTimer = 1.4;
            }
          }
        }
      } else if (!moved) {
        const now = performance.now();
        this.rapidPokeCount = (now - this.lastPokeTime < 1800) ? this.rapidPokeCount + 1 : 1;
        this.lastPokeTime = now;

        const dir = e.clientX < this.x ? 1 : -1;
        this.jiggle(0.32, dir);
        this.triggerJump();

        if (this.rapidPokeCount >= 10) {
          this.rapidPokeCount = 0;
          this.triggerInkSplash();
        } else {
          if (Math.random() < 0.45) this.setExpression('smug', 1.8);
          if (this.callbacks.onClickPet) this.callbacks.onClickPet();
        }
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    this.canvas.addEventListener('contextmenu', (e) => {
      const hit = this.hitTest(e.clientX, e.clientY);
      if (hit) {
        e.preventDefault();
        if (this.callbacks.onContextMenu) {
          this.callbacks.onContextMenu(e.clientX, e.clientY);
        }
      }
    });
  }

  updateExpressions(dt) {
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.6 + Math.random() * 3.8;
    }
    let blinkClose = 0;
    if (this.blinkTimer < this.blinkDuration) {
      const u = this.blinkTimer / this.blinkDuration;
      blinkClose = Math.pow(Math.sin(u * Math.PI), 1.4);
    }

    const stretchDist = Math.hypot(this.headOffX, this.headOffY + this.REST_NECK);
    const isStretchedFar = stretchDist > 72;
    const sideAct = (this.clingSide || this.isWindowPeeking()) ? this.getEffectiveSideAction() : null;
    const isBlep = this.mode === 'blep' || sideAct === 'blep';
    const isSmug = !isBlep && (this.expressionOverride === 'smug' || this.mode === 'dance' || sideAct === 'smug');
    const isAngryInk = this.expressionOverride === 'angryInk';
    const isSkeptical = !isBlep && (this.mode === 'skeptical' || sideAct === 'skeptical');
    const isSleeping = this.mode === 'sleep' || sideAct === 'sleep';
    const isYawning = sideAct === 'yawn';
    const isTurboTyping = this.mode === 'typing' && this.typingIntensity > 0.65;

    let targetLidL = blinkClose;
    let targetLidR = blinkClose;
    let targetLidTilt = 0;
    let targetEyeScale = 1.0;

    if (this.fileDragHover) {
      targetLidL = 0;
      targetLidR = 0;
      targetEyeScale = 1.12;
    } else if (this.chatState === 'thinking') {
      targetLidL = Math.max(blinkClose, 0.22);
      targetLidR = Math.max(blinkClose, 0.26);
      targetLidTilt = -0.05;
      targetEyeScale = 0.98;
    } else if (this.chatState === 'listening') {
      targetLidL = blinkClose;
      targetLidR = blinkClose;
      targetEyeScale = 1.05;
    } else if (isSleeping) {
      // Keep white eyes visible with gentle droopy sleep lids (not covering whole eye!)
      targetLidL = 0;
      targetLidR = 0;
    } else if (isYawning) {
      targetLidL = 0.56;
      targetLidR = 0.56;
      targetEyeScale = 0.94;
    } else if (this.mode === 'cry') {
      // Classic 😭 draws its own clean closed drooping eyes directly (no lid crease leak!)
      targetLidL = 0;
      targetLidR = 0;
      targetLidTilt = 0;
    } else if (isAngryInk) {
      // Fierce angry ink-spitting glare!
      targetLidL = Math.max(blinkClose, 0.36);
      targetLidR = Math.max(blinkClose, 0.36);
      targetLidTilt = 0.28;
      targetEyeScale = 0.94;
    } else if (this.mode === 'zen') {
      // Serene half-lidded zen gaze (lowered lids + visible calm pupils below!)
      targetLidL = Math.max(blinkClose, 0.40);
      targetLidR = Math.max(blinkClose, 0.40);
    } else if (isSkeptical) {
      targetLidL = Math.max(blinkClose, 0.44);
      targetLidR = Math.max(blinkClose, 0.24);
      targetLidTilt = -0.09;
    } else if (isSmug) {
      targetLidL = Math.max(blinkClose, 0.36);
      targetLidR = Math.max(blinkClose, 0.36);
      targetLidTilt = 0.08;
    } else if (isTurboTyping) {
      // Clean focused slight squint (no tilted eyelid clipping bug!)
      targetLidL = Math.max(blinkClose, 0.14);
      targetLidR = Math.max(blinkClose, 0.14);
      targetLidTilt = 0;
    } else if (isStretchedFar) {
      targetLidL = 0;
      targetLidR = 0;
      targetEyeScale = 1.1;
    }

    const lidSpeed = Math.min(1, dt * 18);
    this.expr.lidLeft = lerp(this.expr.lidLeft, targetLidL, lidSpeed);
    this.expr.lidRight = lerp(this.expr.lidRight, targetLidR, lidSpeed);
    this.expr.lidTilt = lerp(this.expr.lidTilt, targetLidTilt, Math.min(1, dt * 12));
    this.expr.eyeScale = lerp(this.expr.eyeScale, targetEyeScale, Math.min(1, dt * 12));

    const head = this.getHeadWorldPos();
    let lookX = this.mouseX - head.x;
    let lookY = this.mouseY - head.y;
    if (isStretchedFar) {
      lookX = this.x - head.x;
      lookY = this.y - head.y;
    }
    const lookAngle = Math.atan2(lookY, lookX) - this.headAngle;
    const lookDist = Math.min(4.8, Math.hypot(lookX, lookY) * 0.032);
    let targetPx = Math.cos(lookAngle) * lookDist;
    let targetPy = Math.sin(lookAngle) * lookDist;

    if ((this.isWindowPeeking() || this.clingSide) && this.typingTimer > 0 && !this.isDragging) {
      // Clearly look DOWN into the laptop right in front of her chin/chest!
      const isSide = (this.isWindowPeeking() && (this.perchSide === 'left' || this.perchSide === 'right')) || !!this.clingSide;
      if (isSide) {
        const side = this.clingSide ? (this.clingSide === 'left' ? 1 : -1) : (this.perchSide === 'left' ? -1 : 1);
        targetPx = side * 2.4;
        targetPy = 8.2;
      } else {
        targetPx = Math.sin(this.time * 5.2) * 1.6;
        targetPy = 8.4;
      }
    } else if (this.mode === 'typing' && !this.isDragging && !this.isAirborne) {
      // Clearly look DOWN at the laptop screen right in front!
      targetPx = Math.sin(this.time * 5.2) * 1.8;
      targetPy = 8.2;
    } else if (this.chatState === 'thinking') {
      // Classic thoughtful upward-right gaze while thinking!
      targetPx = 3.8 + Math.sin(this.time * 1.8) * 0.8;
      targetPy = -5.6;
    } else if (this.mode === 'zen') {
      targetPx = 0;
      targetPy = 4.2;
    } else if (isSmug) {
      targetPx = 5.0 * this.facing;
      targetPy = 2.2;
    }

    // Never allow pupils to hide completely behind lowered upper eyelids when mouse is above QiYu!
    const maxLid = Math.max(targetLidL, targetLidR);
    if (maxLid > 0.22 && blinkClose < 0.5) {
      targetPy = Math.max(targetPy, (maxLid - 0.16) * 11);
    }

    const eyeFollow = Math.min(1, dt * 14);
    this.expr.pupilX = lerp(this.expr.pupilX, targetPx, eyeFollow);
    this.expr.pupilY = lerp(this.expr.pupilY, targetPy, eyeFollow);
    this.expr.pupilScale = lerp(this.expr.pupilScale, isStretchedFar ? 0.84 : 1.0, Math.min(1, dt * 12));

    // Natural organic speech cadence (dual-harmonic wave so it doesn't look robotic!)
    let targetMouthOpen = 0;
    let targetMouthSmile = 0;
    let targetMouthPuff = 0;

    if (this.fileDragHover || this.foodDragHover) {
      // Open mouth wide eagerly waiting for the dragged file or food!
      targetMouthOpen = 0.96;
      targetMouthSmile = 0.48;
      targetMouthPuff = 0.35;
    } else if (this.eatReaction && this.eatReaction.timer > 0) {
      const elapsed = this.eatReaction.maxTimer - this.eatReaction.timer;
      if (elapsed < 0.55) {
        // Rhythmic chomp-chomp-chomp!
        targetMouthOpen = 0.20 + 0.58 * Math.abs(Math.sin(this.time * 18));
        targetMouthSmile = this.eatReaction.kind === 'fav' ? 0.8 : 0.4;
      } else if (this.eatReaction.kind === 'spicy') {
        targetMouthOpen = 0.78 + 0.16 * Math.sin(this.time * 22);
        targetMouthPuff = 0.55;
      } else if (this.eatReaction.kind === 'fav' || this.eatReaction.kind === 'ok') {
        targetMouthSmile = 0.9;
      } else if (this.eatReaction.kind === 'sour') {
        targetMouthOpen = 0.08;
      } else if (this.eatReaction.kind === 'weird') {
        targetMouthOpen = 0.04;
      }
    } else if (isYawning) {
      targetMouthOpen = 0.88;
      targetMouthPuff = 0.55;
    } else if (this.eatAnimTimer > 0) {
      // Rhythmic happy chomping! Opens wide to swallow file, then chomp-chomp-chomp!
      const elapsed = 2.4 - this.eatAnimTimer;
      if (elapsed < 0.45) {
        targetMouthOpen = 0.95;
      } else {
        targetMouthOpen = 0.22 + 0.52 * Math.abs(Math.sin(this.time * 16));
        targetMouthSmile = 0.65;
      }
    } else if (this.isTalking) {
      this.talkPhase += dt * 13.5;
      const syllable = Math.max(0, Math.sin(this.talkPhase) * 0.65 + Math.sin(this.talkPhase * 2.3 + 0.7) * 0.35);
      targetMouthOpen = 0.12 + syllable * 0.72;
      targetMouthPuff = syllable * 0.9;
    } else if (isStretchedFar || this.mode === 'cry') {
      targetMouthOpen = 0.82;
      targetMouthPuff = 0.6;
    } else if (isSmug) {
      targetMouthSmile = 1.0;
    }

    this.expr.mouthOpen = lerp(this.expr.mouthOpen, targetMouthOpen, Math.min(1, dt * 14));
    this.expr.mouthSmile = lerp(this.expr.mouthSmile, targetMouthSmile, Math.min(1, dt * 10));
    this.expr.mouthPuff = lerp(this.expr.mouthPuff, targetMouthPuff, Math.min(1, dt * 12));
  }

  update(dt) {
    this.time += dt;
    if (this.ssrAction && this.ssrAction.timer > 0) {
      this.ssrAction.timer = Math.max(0, this.ssrAction.timer - dt);
      if (this.ssrAction.timer === 0) this.ssrAction.type = null;
    }
    if (this.eatReaction && this.eatReaction.timer > 0) {
      this.eatReaction.timer = Math.max(0, this.eatReaction.timer - dt);
      if (this.eatReaction.timer === 0) this.eatReaction.kind = null;
    }

    if (this.dizzyTimer > 0) {
      this.dizzyTimer = Math.max(0, this.dizzyTimer - dt);
      if (this.dizzyTimer === 0) {
        this.headAngleVel += 12;
        this.walkTargetX = null;
        this.walkTimer = 0.8;
      }
    }
    if (this.expressionTimer > 0) {
      this.expressionTimer -= dt;
      if (this.expressionTimer <= 0) this.expressionOverride = null;
    }

    // Autonomous random micro-behaviors (brief smug glance, curious tilt, spontaneous 3s dance!)
    if (this.autoDanceTimer > 0) {
      this.autoDanceTimer -= dt;
      if (this.autoDanceTimer <= 0 && this.mode === 'dance') {
        this.mode = 'walk';
      }
    }
    if (this.poseAutoReturnTimer > 0 && !this.jr.active) {
      this.poseAutoReturnTimer -= dt;
      if (this.poseAutoReturnTimer <= 0 && this.mode !== 'walk') {
        this.mode = 'walk';
        this.typingTimer = 0;
        this.typingIntensity = 0;
      }
    }
    // Head-pat happiness timer & floating hearts decay
    if (this.patAccum > 0) this.patAccum = Math.max(0, this.patAccum - dt * 65);
    if (this.happyPatTimer > 0) this.happyPatTimer = Math.max(0, this.happyPatTimer - dt);
    for (let i = this.patHearts.length - 1; i >= 0; i--) {
      const h = this.patHearts[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.life -= dt;
      if (h.life <= 0) this.patHearts.splice(i, 1);
    }

    // Smooth breathing guide scale interpolation & cross-eye (斗鸡眼) convergence when cursor is between eyes!
    const targetB = this.breathActive ? this.breathTargetScale : 1.0;
    this.breathScale = lerp(this.breathScale, targetB, Math.min(1, dt * 3.2));

    const headPos = this.getHeadWorldPos();
    const sNow = this.SCALE;
    const isBetweenEyes = !this.isDragging && !this.isAirborne && this.mode !== 'sleep' && this.happyPatTimer <= 0 && this.dizzyTimer <= 0
      && Math.abs(this.mouseX - headPos.x) < 14 * sNow
      && Math.abs(this.mouseY - (headPos.y - 3 * sNow)) < 14 * sNow;
    if (isBetweenEyes) {
      this.crossEyeHoldTimer = (this.crossEyeHoldTimer || 0) + dt;
    } else {
      this.crossEyeHoldTimer = 0;
    }
    const wantCross = isBetweenEyes && this.crossEyeHoldTimer >= 1.1;
    this.crossEyeBlend = lerp(this.crossEyeBlend || 0, wantCross ? 1 : 0, Math.min(1, dt * 8));
    // Stay cross-eyed too long (~3.6s after crossing) -> gets dizzy with spiral eyes & stars!
    if (wantCross && this.crossEyeHoldTimer >= 4.7) {
      this.crossEyeHoldTimer = 0;
      this.crossEyeBlend = 0;
      this.dizzyTimer = 3.2;
      this.headAngleVel += (Math.random() < 0.5 ? -1 : 1) * 14;
      this.sound.playBoing(0.65);
    }

    // Cute mouth bubbles while talking!
    if (this.isTalking && !this.isDragging && this.mode !== 'sleep') {
      this.mouthBubbleCd -= dt;
      if (this.mouthBubbleCd <= 0) {
        this.mouthBubbleCd = 0.24 + Math.random() * 0.22;
        this.spawnMouthBubble(false);
      }
    }
    for (let i = this.mouthBubbles.length - 1; i >= 0; i--) {
      const b = this.mouthBubbles[i];
      b.x += (b.vx + Math.sin(this.time * 4.5 + b.seed) * 14) * dt;
      b.y += b.vy * dt;
      b.r += b.grow * dt;
      b.life -= dt;
      if (b.life <= 0) this.mouthBubbles.splice(i, 1);
    }

    // Festive birthday confetti, music notes & candle smoke particles
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += (c.vx + Math.sin(this.time * 3.5 + c.seed) * 18) * dt;
      c.y += c.vy * dt;
      c.vy += 45 * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) this.confetti.splice(i, 1);
    }
    for (let i = this.birthdayNotes.length - 1; i >= 0; i--) {
      const n = this.birthdayNotes[i];
      n.x += (n.vx + Math.sin(this.time * 4 + n.seed) * 10) * dt;
      n.y += n.vy * dt;
      n.life -= dt;
      if (n.life <= 0) this.birthdayNotes.splice(i, 1);
    }
    for (let i = this.candleSmoke.length - 1; i >= 0; i--) {
      const sm = this.candleSmoke[i];
      sm.x += (sm.vx + Math.sin(this.time * 3 + sm.seed) * 9) * dt;
      sm.y += sm.vy * dt;
      sm.r += 5 * dt;
      sm.life -= dt;
      if (sm.life <= 0) this.candleSmoke.splice(i, 1);
    }

    if (this.mode === 'walk' && !this.isDragging && !this.isAirborne && !this.uiPaused && !this.jr.active && this.chatState === 'none' && this.typingTimer <= 0 && !this.birthdayCakeActive && !this.breathActive) {
      this.spontaneousTimer -= dt;
      if (this.spontaneousTimer <= 0) {
        this.spontaneousTimer = 24 + Math.random() * 24;
        const now = new Date();
        const mins = now.getHours() * 60 + now.getMinutes();
        const isLunchBreak = mins >= 12 * 60 + 30 && mins <= 13 * 60 + 30;
        if (isLunchBreak && Math.random() < 0.45 && !this.isPinned) {
          this.setMode(Math.random() < 0.6 ? 'sleep' : 'lie');
        } else {
          if (!Array.isArray(this.spontaneousBag) || this.spontaneousBag.length === 0) {
            const pool = this.isPinned
              ? ['wangzai', 'cocktail', 'blep', 'heart', 'skeptical', 'sleep', 'dance']
              : ['wangzai', 'cocktail', 'blep', 'dance', 'heart', 'lie', 'box', 'skeptical', 'sleep'];
            if (this.accessories && this.accessories.monkRobe) pool.push('zen');
            for (let i = pool.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            this.spontaneousBag = pool;
          }
          const nextPose = this.spontaneousBag.pop();
          this.setMode(nextPose);
        }
      }
    }

    // Squid buoyancy floating (disabled during jump rope so ground timing is 100% crisp!)
    const targetFloat = (this.isPinned || this.mode === 'lie' || this.mode === 'box' || this.jr.active)
      ? 0
      : Math.sin(this.time * 2.1) * 7.5 * this.SCALE - 6 * this.SCALE;
    this.hoverFloat = lerp(this.hoverFloat, targetFloat, Math.min(1, dt * 6));

    // Suppress typing pose cleanly during drag or airborne fling!
    const activeTyping = this.mode === 'typing' && !this.isDragging && !this.isAirborne;
    this.typingBlend = lerp(this.typingBlend, activeTyping ? 1 : 0, Math.min(1, dt * 10));

    // Smooth pose transition blends (eliminates abrupt 1-frame snaps between poses!)
    const wantLie = this.mode === 'lie' && !this.isDragging && !this.isAirborne;
    const wantBox = this.mode === 'box' && !this.isDragging && !this.isAirborne;
    const wantDance = this.mode === 'dance' && !this.isDragging && !this.isAirborne;
    this.lieBlend = lerp(this.lieBlend, wantLie ? 1 : 0, Math.min(1, dt * 7.5));
    if (Math.abs(this.lieBlend - (wantLie ? 1 : 0)) < 0.008) this.lieBlend = wantLie ? 1 : 0;
    this.boxBlend = lerp(this.boxBlend, wantBox ? 1 : 0, Math.min(1, dt * 8.5));
    if (Math.abs(this.boxBlend - (wantBox ? 1 : 0)) < 0.008) this.boxBlend = wantBox ? 1 : 0;
    this.danceBlend = lerp(this.danceBlend, wantDance ? 1 : 0, Math.min(1, dt * 7.0));
    if (Math.abs(this.danceBlend - (wantDance ? 1 : 0)) < 0.008) this.danceBlend = wantDance ? 1 : 0;
    this.legPhase = (this.legPhase + dt * lerp(3.0, 9.5, this.danceBlend)) % (Math.PI * 200);
    this.poseBlend = Math.min(1, this.poseBlend + dt * 4.2);

    this.updateExpressions(dt);

    // Fling & Bounce
    if (this.isAirborne && !this.isDragging) {
      const gravity = 1480;
      this.vy += gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.moveVelX = lerp(this.moveVelX, this.vx * 0.15, Math.min(1, dt * 8));

      const marginX = 56 * this.SCALE;
      const floorY = this.height - 10;
      const ceilY = 140 * this.SCALE;

      if (this.x < marginX) {
        this.x = marginX;
        this.vx = Math.abs(this.vx) * 0.72;
        this.squash = 0.74;
        this.squashVel = 7;
        this.headVx += 240;
        this.sound.playBounce();
      } else if (this.x > this.width - marginX) {
        this.x = this.width - marginX;
        this.vx = -Math.abs(this.vx) * 0.72;
        this.squash = 0.74;
        this.squashVel = 7;
        this.headVx -= 240;
        this.sound.playBounce();
      }

      if (this.y < ceilY) {
        this.y = ceilY;
        this.vy = Math.abs(this.vy) * 0.62;
        this.squash = 1.24;
        this.sound.playBounce();
      }

      if (this.y >= floorY) {
        this.y = floorY;
        this.bounceCount += 1;
        if (Math.abs(this.vy) > 160 && this.bounceCount < 4) {
          this.vy = -Math.abs(this.vy) * 0.54;
          this.vx *= 0.82;
          this.squash = 1.28;
          this.squashVel = -6.5;
          this.headVy += 220;
          this.sound.playBounce();
        } else {
          this.vy = 0;
          this.vx = 0;
          this.isAirborne = false;
          this.squash = 1.18;
          this.squashVel = -4.5;
        }
      }
    }

    // Jump Rope 3-2-1 countdown before swinging!
    if (this.jr.active && this.jr.state === 'countdown') {
      this.jr.countdown -= dt;
      const curNum = Math.ceil(this.jr.countdown / 0.8);
      if (curNum < this.jr.lastCountdownInt && curNum >= 1) {
        this.jr.lastCountdownInt = curNum;
        this.sound.playPop(380 + (3 - curNum) * 70);
      }
      if (this.jr.countdown <= 0) {
        this.jr.state = 'playing';
        this.jr.phase = -Math.PI * 0.5;
        this.sound.playPop(640);
        if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(0, 'playing');
      }
    }

    // Jump physics (silky, fair, responsive QQ-pet jump rope timing!)
    if (this.jr.active && this.jr.state === 'playing') {
      if (this.jr.jumpBuffer > 0) {
        this.jr.jumpBuffer -= dt;
        // Execute buffered jump as soon as feet touch ground
        if (this.jumpOffset >= -3) {
          this.jumpVel = -435;
          this.squash = 0.82;
          this.squashVel = 4.6;
          this.jr.jumpBuffer = 0;
          this.sound.playPop(490);
        }
      }

      // Advance rope swing
      const prevCos = Math.cos(this.jr.phase);
      this.jr.phase += this.jr.speed * dt;
      const curCos = Math.cos(this.jr.phase);
      const curSin = Math.sin(this.jr.phase);

      // Reset cycle flag when rope swings overhead (sin < 0)
      if (curSin < 0) {
        this.jr.passedThisCycle = false;
      }

      // Crisp true-bottom sweep check (feet must clearly lift >= 26px above the rope!)
      if (!this.jr.passedThisCycle && curSin > 0.5 && prevCos >= 0 && curCos < 0) {
        this.jr.passedThisCycle = true;
        if (this.jumpOffset < -26) {
          this.jr.score += 1;
          // Lively progressive speed ramp
          this.jr.speed = Math.min(9.0, 4.9 + this.jr.score * 0.16);
          this.sound.playJumpPass(this.jr.score);
          this.jr.popups.push({
            x: this.x + (Math.random() - 0.5) * 24,
            y: this.y - 145 * this.SCALE,
            text: this.jr.score % 5 === 0 ? `${this.jr.score}!` : '+1',
            life: 0.65,
            maxLife: 0.65,
          });
          if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(this.jr.score, 'playing');
        } else {
          // Tripped on rope!
          this.jr.state = 'tripped';
          this.dizzyTimer = 2.0;
          this.jiggle(0.42, 1);
          this.sound.playBounce();
          if (this.callbacks.onJumpRopeUpdate) this.callbacks.onJumpRopeUpdate(this.jr.score, 'tripped');
        }
      }

      // Update floating +1 popups
      for (let i = this.jr.popups.length - 1; i >= 0; i--) {
        const p = this.jr.popups[i];
        p.y -= 48 * dt;
        p.life -= dt;
        if (p.life <= 0) this.jr.popups.splice(i, 1);
      }
    }

    if (this.jumpOffset < 0 || this.jumpVel < 0) {
      const grav = this.jr.active ? 1420 : 1300;
      this.jumpVel += grav * dt;
      this.jumpOffset += this.jumpVel * dt;
      if (this.jumpOffset >= 0) {
        this.jumpOffset = 0;
        this.jumpVel = 0;
        this.squash = 1.22;
        this.squashVel = -5.2;
      }
    }

    // Squash spring
    const sqForce = (1.0 - this.squash) * 230 - this.squashVel * 11;
    this.squashVel += sqForce * dt;
    this.squash += this.squashVel * dt;
    this.squash = Math.max(0.7, Math.min(1.38, this.squash));

    // Smooth 0.38s fade in/out for limited mystic outfit (witch hat, crystal ball & magic circle)!
    const wantMystic = (this.mysticAura || this.mode === 'fortuneBox') ? 1 : 0;
    const mysticStep = dt / 0.36;
    if (this.mysticFade < wantMystic) this.mysticFade = Math.min(1, this.mysticFade + mysticStep);
    else if (this.mysticFade > wantMystic) this.mysticFade = Math.max(0, this.mysticFade - mysticStep);

    // Typing decay (works for BOTH full-body typing AND window-peek / screen-cling mini laptop!)
    if (this.typingTimer > 0 && this.typingTimer < 500) {
      this.typingTimer = Math.max(0, this.typingTimer - dt);
      this.typingIntensity = Math.max(0.22, this.typingIntensity - dt * 0.25);
      if (this.typingTimer <= 0) {
        if (this.mode === 'typing') {
          this.mode = this.previousModeBeforeTyping || 'walk';
        }
        this.typingIntensity = 0;
      }
    }

    if (this.eatAnimTimer > 0) {
      this.eatAnimTimer = Math.max(0, this.eatAnimTimer - dt);
    }
    if (this.inkSprayTimer > 0) {
      this.inkSprayTimer = Math.max(0, this.inkSprayTimer - dt);
    }

    for (let i = this.inkBlots.length - 1; i >= 0; i--) {
      const b = this.inkBlots[i];
      b.age += dt;
      b.life -= dt;
      if (b.age > 0.16) {
        for (const dr of b.drips) {
          dr.y = Math.min(dr.maxLen, dr.y + dr.speed * dt);
        }
      }
      if (b.life <= 0) this.inkBlots.splice(i, 1);
    }

    for (let i = this.keySparks.length - 1; i >= 0; i--) {
      const sp = this.keySparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 110 * dt;
      sp.life -= dt;
      if (sp.life <= 0) this.keySparks.splice(i, 1);
    }

    // T-Head spring (stay calm & steady when listening to voice/chat or typing along!)
    const stayCalmSteady = this.chatState !== 'none' || this.typingTimer > 0 || this.typingBlend > 0.1;
    if (!(this.isDragging && this.dragType === 'stretch')) {
      const danceX = (!stayCalmSteady && this.mode === 'dance') ? Math.sin(this.time * 10) * 16 : 0;
      const danceY = (!stayCalmSteady && this.mode === 'dance') ? Math.abs(Math.cos(this.time * 10)) * -7 : 0;
      const swayX = stayCalmSteady ? 0 : (this.isWalking ? Math.sin(this.time * 3.2) * 3 : Math.sin(this.time * 1.4) * 2);
      const targetX = danceX + swayX;
      const targetY = -this.REST_NECK + danceY;
      const stiffness = 280;
      const damping = 10.8;

      const ax = (targetX - this.headOffX) * stiffness - this.headVx * damping;
      const ay = (targetY - this.headOffY) * stiffness - this.headVy * damping;

      this.headVx += ax * dt;
      this.headVy += ay * dt;
      this.headOffX += this.headVx * dt;
      this.headOffY += this.headVy * dt;

      const speed = Math.hypot(this.headVx, this.headVy);
      if (speed > 260) {
        this.squashVel += Math.min(2.2, speed * 0.0016);
      }
    }

    // Head tilt spring (shortest-angle wrap so dragging downward NEVER spins 360°!)
    const stretchLen = Math.hypot(this.headOffX, this.headOffY);
    let targetAngle = 0;
    if (stretchLen > this.REST_NECK + 18) {
      targetAngle = Math.atan2(this.headOffY, this.headOffX) + Math.PI / 2;
    } else if (stayCalmSteady) {
      targetAngle = 0;
    } else if (this.mode === 'dance') {
      targetAngle = Math.sin(this.time * 10) * 0.24;
    } else if (this.isWalking) {
      targetAngle = (this.moveVelX * 0.0022) + Math.sin(this.time * 3.2) * 0.04;
    } else {
      targetAngle = Math.sin(this.time * 1.5) * 0.032;
    }
    let angleDiff = targetAngle - this.headAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    const angAcc = angleDiff * 170 - this.headAngleVel * 11;
    this.headAngleVel += angAcc * dt;
    this.headAngle += this.headAngleVel * dt;

    // Active Window Perch OR Screen-edge patrol (pauses when clinging, pinned, dragging, or menu open!)
    if (this.clingSide) {
      // Stay quietly clinging on the screen bezel until user drags QiYu back out!
      this.isWalking = false;
      this.moveVelX = 0;
      this.updateSidePeekBehavior(dt);
    } else if (this.isWindowPeeking()) {
      const wb = this.perchBounds;
      if (this.perchMovedTimer > 0) this.perchMovedTimer = Math.max(0, this.perchMovedTimer - dt);

      const perchKey = `${wb.appName || ''}`;
      if (perchKey !== this.lastPerchKey) {
        this.lastPerchKey = perchKey;
        this.sideGreetedOnce = false;
        this.perchWaveTimer = 1.8; // wave hello ONCE briefly when appearing on a new window!
      }

      // Tight 1:1 tracking glued directly to the active window's top, left, or right edge!
      if (this.perchSide === 'left') {
        this.x = Math.max(46 * this.SCALE, Math.min(this.width - 46 * this.SCALE, wb.x));
        this.y = Math.max(90 * this.SCALE, Math.min(this.height - 24, wb.y + wb.height * this.perchRatio));
      } else if (this.perchSide === 'right') {
        this.x = Math.max(46 * this.SCALE, Math.min(this.width - 46 * this.SCALE, wb.x + wb.width));
        this.y = Math.max(90 * this.SCALE, Math.min(this.height - 24, wb.y + wb.height * this.perchRatio));
      } else {
        const minX = Math.max(60, wb.x + 68 * this.SCALE);
        const maxX = Math.min(this.width - 60, wb.x + wb.width - 68 * this.SCALE);
        const desiredX = wb.x + wb.width * this.perchRatio;
        this.x = maxX > minX ? Math.max(minX, Math.min(maxX, desiredX)) : wb.x + wb.width * 0.5;
        this.y = Math.max(52 * this.SCALE, Math.min(this.height - 10, wb.y + 2));
      }

      this.isWalking = false;
      this.moveVelX = 0;
      this.updateSidePeekBehavior(dt);
    } else if (this.mode === 'walk' && this.patrolMode !== 'stay' && !this.isPinned && !this.isDragging && !this.isAirborne && !this.uiPaused && !stayCalmSteady) {
      this.sideGreetedOnce = false;
      this.wasHoveredSide = false;
      const padX = 88 * this.SCALE;
      const bottomY = this.height - 10;

      if (this.walkTargetX === null) {
        this.walkTimer -= dt;
        if (this.walkTimer <= 0) {
          if (this.patrolMode === 'bottom') {
            this.walkTargetX = padX + Math.random() * Math.max(120, this.width - padX * 2);
            this.walkTargetY = bottomY;
          } else {
            const edgePick = Math.random();
            if (edgePick < 0.55) {
              this.currentEdge = 'bottom';
              this.walkTargetX = padX + Math.random() * Math.max(120, this.width - padX * 2);
              this.walkTargetY = bottomY;
            } else if (edgePick < 0.78) {
              this.currentEdge = 'left';
              this.walkTargetX = padX;
              this.walkTargetY = 220 + Math.random() * Math.max(100, bottomY - 240);
            } else {
              this.currentEdge = 'right';
              this.walkTargetX = this.width - padX;
              this.walkTargetY = 220 + Math.random() * Math.max(100, bottomY - 240);
            }
          }
          this.isWalking = true;
        }
        this.moveVelX = lerp(this.moveVelX, 0, Math.min(1, dt * 6));
      } else {
        const dx = this.walkTargetX - this.x;
        const dy = this.walkTargetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          this.walkTargetX = null;
          this.walkTargetY = null;
          this.isWalking = false;
          this.walkTimer = 2.6 + Math.random() * 4.2;
          // If QiYu strolled to the left/right screen edge in 'edges' mode, cling and stay quietly!
          if (this.patrolMode === 'edges' && (this.currentEdge === 'left' || this.currentEdge === 'right')) {
            this.clingSide = this.currentEdge;
            this.x = this.clingSide === 'left' ? 34 : this.width - 34;
            this.mode = 'cling';
            if (this.callbacks.onClingEdge) this.callbacks.onClingEdge(this.clingSide);
          }
        } else {
          const speed = 72;
          const stepX = (dx / dist) * speed;
          const stepY = (dy / dist) * speed;
          this.x += stepX * dt;
          this.y += stepY * dt;
          this.moveVelX = lerp(this.moveVelX, stepX, Math.min(1, dt * 7));
          if (Math.abs(dx) > 4) this.facing = dx > 0 ? 1 : -1;
          this.walkPhase += dt * 7.5;
        }
      }
    } else {
      this.isWalking = false;
      if (!this.isDragging && !this.isAirborne) {
        this.moveVelX = lerp(this.moveVelX, 0, Math.min(1, dt * 6));
      }
    }
  }

  // ==================== RENDERING ====================
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const s = this.SCALE;
    ctx.save();

    if (this.clingSide) {
      this.drawClingEdgeMode(ctx, s);
      ctx.restore();
      return;
    }

    if (this.isWindowPeeking()) {
      this.drawWindowPeekMode(ctx, s);
      ctx.restore();
      return;
    }

    if (this.boxBlend > 0.01) {
      this.drawBoxMode(ctx, s, this.boxBlend);
      ctx.restore();
      return;
    }

    if (this.lieBlend > 0.01) {
      this.drawLieFlatMode(ctx, s, this.lieBlend);
      ctx.restore();
      return;
    }

    // Subtle floating shadow
    const floatFactor = Math.max(0.55, 1 + (this.jumpOffset + this.hoverFloat) / 140);
    ctx.save();
    ctx.fillStyle = `rgba(29, 26, 23, ${(0.08 * floatFactor).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 6 * s, 38 * s * floatFactor * this.squash, 6 * s * floatFactor, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Live Glowing Rainbow Body shimmer (when SSR Rainbow Glow Potion is active!)
    if (this.rainbowBody) {
      const hue = (this.time * 72) % 360;
      this.COLORS.orange = `hsl(${hue.toFixed(1)}, 88%, 62%)`;
      this.COLORS.orangeDark = `hsl(${((hue + 18) % 360).toFixed(1)}, 84%, 48%)`;
      this.COLORS.orangeLight = `hsl(${((hue + 342) % 360).toFixed(1)}, 92%, 74%)`;
      ctx.shadowColor = `hsla(${hue.toFixed(1)}, 95%, 65%, 0.72)`;
      ctx.shadowBlur = 22 * s;
    }

    // SSR Action animations (disco / levitate / superhero)
    let ssrFloatY = 0;
    let ssrSwayX = 0;
    if (this.ssrAction && this.ssrAction.timer > 0) {
      const t = this.time || 0;
      if (this.ssrAction.type === 'disco') {
        ssrSwayX = Math.sin(t * 14) * 10 * s;
        this.headAngle = Math.sin(t * 14) * 0.16;
      } else if (this.ssrAction.type === 'levitate') {
        ssrFloatY = -28 * s + Math.sin(t * 3.6) * 6 * s;
      } else if (this.ssrAction.type === 'superhero') {
        ssrFloatY = -18 * s + Math.sin(t * 9) * 3 * s;
        ssrSwayX = Math.sin(t * 6) * 5 * s;
      }
    }

    const hipX = this.x + ssrSwayX + (this.danceBlend > 0.01 ? Math.sin(this.time * 10) * 7 * s * this.danceBlend : 0);
    const hipY = this.y - this.HIP_HEIGHT * s + this.jumpOffset + this.hoverFloat + ssrFloatY;
    const headX = hipX + this.headOffX * s;
    const headY = hipY + this.headOffY * s;

    // Mystic Spell Aura BACK layer (smoothly fades in/out when entering/leaving Fortune or Book of Answers!)
    const mysticAlpha = this.mysticFade;
    if (mysticAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = mysticAlpha;
      this.drawMysticSpellAura(ctx, hipX, hipY, headX, headY, s, 'back');
      ctx.restore();
    }

    // Jump Rope BACK half (when rope swings behind QiYu overhead!)
    if (this.jr.active && Math.cos(this.jr.phase) < 0) {
      this.drawJumpRopeArc(ctx, hipX, hipY, s, false);
    }

    // 1. Elastic torso first (computes exact spine curve & hip width so legs & scarf align 100% flush!)
    const spine = this.computeElasticSpine(hipX, hipY, headX, headY, s);
    const tempRole = this.isTempRoleActive();

    // 1.5 SSR Flapping Wings & SSR Action Back FX (drawn BEHIND torso & tentacles!)
    if (!tempRole) {
      this.drawSsrWingsBehind(ctx, spine, s);
      if (this.ssrAction && this.ssrAction.timer > 0) {
        this.drawSsrActionFx(ctx, hipX, hipY, headX, headY, s);
      }
    }

    // 2. Six smooth squid tentacles + raised 6th leg for custom handheld at the VERY BOTTOM layer (behind torso & ALL outfits!)
    this.drawSquidTentacles(ctx, hipX, hipY, s, spine.halfBase, (this.accessories.maidOutfit && !tempRole) ? 'inner' : 'all');
    if (!tempRole) {
      this.drawCustomHandArm(ctx, spine, s);
    }

    // 3. Draw elastic torso ribbon
    this.drawElasticTorso(ctx, spine, hipX, hipY, s);

    // 4. Monk Robe / Chinese New Year Tangzhuang / Maid Outfit
    if (this.sticksMonkOverride || (!tempRole && this.accessories.monkRobe)) {
      this.drawMonkRobe(ctx, hipX, hipY, headX, headY, s);
    }
    if (this.accessories.cnyTangzhuang && !tempRole) {
      this.drawCnyTangzhuang(ctx, spine, s);
    }
    if (this.accessories.santaOutfit && !tempRole) {
      this.drawSantaOutfit(ctx, spine, s);
    }
    if (this.accessories.elfOutfit && !tempRole) {
      this.drawElfOutfit(ctx, spine, s);
    }
    if (this.accessories.reindeerOnesie && !tempRole) {
      this.drawReindeerOnesie(ctx, spine, s);
    }
    if (!tempRole || this.accessories.vendorApron) {
      this.drawRewardTorsoOutfits(ctx, spine, s);
    }
    if (!tempRole) {
      this.drawCustomTorso(ctx, spine, s);
    }
    if (this.accessories.maidOutfit && !tempRole) {
      this.drawMaidOutfit(ctx, hipX, hipY, s, spine.halfBase);
      // Draw the outer 2 tentacles (arms) ON TOP of the maid skirt, emerging cleanly!
      this.drawSquidTentacles(ctx, hipX, hipY, s, spine.halfBase, 'outer');
    }

    // 5. Body neckwear anchored directly onto the actual curved spine (never detaches on stretch!)
    if (!tempRole && this.accessories.tie) {
      this.drawTie(ctx, spine, s);
    }
    if (!tempRole && this.accessories.bowTie) {
      this.drawBowTie(ctx, spine, s);
    }
    if (!tempRole && this.accessories.scarf) {
      this.drawScarf(ctx, spine, s);
    }

    // 5. Faithful T-Head (with smooth concave neck fillets!) + Face + Accessories
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(this.headAngle);
    const bSc = this.breathScale || 1.0;
    const sqX = this.squash * bSc;
    const sqY = (1 / Math.max(0.72, this.squash)) * (0.98 + (bSc - 1) * 0.85);
    ctx.scale(sqX, sqY);
    this.drawTHeadAndFace(ctx, s);
    ctx.restore();

    // Custom handheld prop rendered IN FRONT of the head (arm already drawn cleanly under clothes!)
    if (!tempRole) {
      this.drawCustomHandProp(ctx, spine, s);
    }

    // 6. Foreground poses — NEVER lift arms while dragging or airborne! Smooth alpha-in via poseBlend!
    const inMotion = this.isDragging || this.isAirborne;
    const poseAlpha = this.poseBlend * this.poseBlend * (3 - 2 * this.poseBlend);
    if (!inMotion) {
      if (this.mode === 'skeptical') {
        ctx.save(); ctx.globalAlpha = poseAlpha;
        this.drawCrossedLegs(ctx, hipX, hipY, headX, headY, s);
        ctx.restore();
      }
      if (this.typingBlend > 0.02) {
        this.drawLaptopAndTypingLegs(ctx, hipX, hipY, s, this.typingBlend);
      }
      if (this.mode === 'cocktail' && this.typingBlend < 0.2) {
        ctx.save(); ctx.globalAlpha = poseAlpha;
        this.drawCocktailLeg(ctx, hipX, hipY, headX, headY, s);
        ctx.restore();
      }
      if (this.mode === 'wangzai' && this.typingBlend < 0.2) {
        ctx.save(); ctx.globalAlpha = poseAlpha;
        this.drawWangzaiLeg(ctx, hipX, hipY, headX, headY, s);
        ctx.restore();
      }
      if ((this.mode === 'fortuneBox' || this.mysticFade > 0.01) && this.typingBlend < 0.2 && this.chatState !== 'thinking') {
        if (this.mode === 'fortuneBox' || (this.mysticFade > 0.01 && this.mysticAura === false)) {
          ctx.save();
          ctx.globalAlpha = this.mysticFade;
          this.drawFortuneBoxHold(ctx, hipX, hipY, headX, headY, s);
          ctx.restore();
        }
      }
      if (this.sticksMonkOverride && this.typingBlend < 0.2) {
        this.drawMonkWoodenFish(ctx, hipX, hipY, headX, headY, s);
      }
      if (this.birthdayCakeActive && this.typingBlend < 0.2) {
        this.drawBirthdayCakeHold(ctx, hipX, hipY, headX, headY, s);
      }
      if (this.chatState === 'thinking' && this.typingBlend < 0.2 && this.mode !== 'fortuneBox' && !this.sticksMonkOverride && !this.birthdayCakeActive) {
        this.drawThinkingChinPose(ctx, hipX, hipY, headX, headY, s);
      }
      if (this.mode === 'zen') {
        ctx.save(); ctx.globalAlpha = poseAlpha;
        this.drawZenTeacups(ctx, s);
        ctx.restore();
      }
      if (this.mode === 'heart') {
        ctx.save(); ctx.globalAlpha = poseAlpha;
        this.drawHeartTentacles(ctx, hipX, hipY, headX, headY, s);
        ctx.restore();
      }
      if (this.mode === 'offwork') {
        this.drawOffworkWaveLeg(ctx, hipX, hipY, s);
      }
    }

    // Jump Rope handles + FRONT half + 3-2-1 countdown overlay!
    if (this.jr.active) {
      this.drawJumpRopeHandles(ctx, hipX, hipY, s);
      if (Math.cos(this.jr.phase) >= 0) {
        this.drawJumpRopeArc(ctx, hipX, hipY, s, true);
      }
      this.drawJumpRopePopups(ctx);
      if (this.jr.state === 'countdown') {
        this.drawJumpRopeCountdown(ctx, headX, headY, s);
      }
    }

    if (this.mode === 'sleep') {
      this.drawSleepZZZ(ctx, headX, headY, s);
    }
    if (this.dizzyTimer > 0) {
      this.drawDizzyStars(ctx, headX, headY, s);
    }
    this.drawKeySparks(ctx);
    this.drawPatHearts(ctx);
    this.drawMouthBubbles(ctx);
    this.drawConfetti(ctx);
    if (this.breathActive) {
      ctx.save();
      const ringR = (54 + (this.breathScale - 1) * 140) * s;
      ctx.strokeStyle = 'rgba(226, 90, 43, 0.22)';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.arc(headX, headY + 12 * s, Math.max(24 * s, ringR), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    this.drawEatAnimation(ctx, headX, headY, s);
    if (mysticAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = mysticAlpha;
      this.drawMysticSpellAura(ctx, hipX, hipY, headX, headY, s, 'front');
      ctx.restore();
    }
    this.drawInkBlots(ctx);

    ctx.restore();
  }

  drawMonkWoodenFish(ctx, hipX, hipY, headX, headY, s) {
    // Clean flat-vector Monk QiYu: calm slow rhythm (~1 tap every 1.35s), clear two arms, cute iconic wooden fish, NO text clutter!
    const t = this.time;
    const cycle = (t * 0.74) % 1;
    const hitImpulse = cycle < 0.14 ? Math.sin((cycle / 0.14) * Math.PI) : 0;
    const malletSwing = cycle < 0.14
      ? lerp(-0.62, 0.14, cycle / 0.14)
      : lerp(0.14, -0.62, Math.min(1, (cycle - 0.14) / 0.55));

    const fx = lerp(hipX, headX, 0.24) - 6 * s;
    const fy = lerp(hipY, headY, 0.18) + 14 * s;
    const fishSquashX = 1 + hitImpulse * 0.07;
    const fishSquashY = 1 - hitImpulse * 0.06;

    ctx.save();

    // 1. Left Arm (exact same 7.2*s thickness as QiYu's 6 tentacles!) cradling the wooden fish
    ctx.lineCap = 'round';
    const lStartX = hipX - 24 * s;
    const lStartY = hipY - 10 * s;
    const lEndX = fx - 12 * s;
    const lEndY = fy + 10 * s;
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 7.2 * s;
    ctx.beginPath();
    ctx.moveTo(lStartX, lStartY);
    ctx.quadraticCurveTo(hipX - 46 * s, fy + 6 * s, lEndX, lEndY);
    ctx.stroke();

    // 2. Clean Flat-Vector Cute Wooden Fish (木鱼)
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(fishSquashX, fishSquashY);

    // Subtle soft crimson round mat under the wooden fish
    ctx.fillStyle = '#B83A28';
    ctx.beginPath();
    ctx.ellipse(0, 12.5 * s, 16 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rounded iconic wooden-fish silhouette (clean warm walnut flat color + crisp outline)
    ctx.fillStyle = '#D48B4B';
    ctx.strokeStyle = '#7C441B';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(-17 * s, 3 * s);
    ctx.bezierCurveTo(-18 * s, -12 * s, -8 * s, -15 * s, 0, -14.5 * s);
    ctx.bezierCurveTo(10 * s, -14.5 * s, 18 * s, -9 * s, 17.5 * s, 3 * s);
    ctx.bezierCurveTo(17 * s, 11 * s, 9 * s, 13 * s, 0, 13 * s);
    ctx.bezierCurveTo(-10 * s, 13 * s, -16.5 * s, 10 * s, -17 * s, 3 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft lighter top highlight dome
    ctx.fillStyle = '#E6A868';
    ctx.beginPath();
    ctx.ellipse(-2 * s, -6.5 * s, 10.5 * s, 4.5 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Classic wooden-fish horizontal resonance slit + eye hole
    ctx.strokeStyle = '#5E3010';
    ctx.lineWidth = 2.4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14.5 * s, 3 * s);
    ctx.quadraticCurveTo(-2 * s, 5.5 * s, 8.5 * s, 2.5 * s);
    ctx.stroke();
    ctx.fillStyle = '#5E3010';
    ctx.beginPath();
    ctx.arc(9.5 * s, 2.5 * s, 2.7 * s, 0, Math.PI * 2);
    ctx.fill();

    // Two tiny decorative scale arcs on side
    ctx.strokeStyle = 'rgba(124, 68, 27, 0.45)';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.arc(-6 * s, -1 * s, 4 * s, -0.6, 0.6);
    ctx.arc(0, -1.5 * s, 4 * s, -0.6, 0.6);
    ctx.stroke();
    ctx.restore();

    // 3. Right Arm (exact same 7.2*s thickness as QiYu's 6 tentacles!) holding the wooden mallet
    const rStartX = hipX + 24 * s;
    const rStartY = hipY - 10 * s;
    const handX = fx + 32 * s;
    const handY = fy - 4 * s - hitImpulse * 2 * s;
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 7.2 * s;
    ctx.beginPath();
    ctx.moveTo(rStartX, rStartY);
    ctx.quadraticCurveTo(hipX + 50 * s, fy - 2 * s, handX, handY);
    ctx.stroke();

    // Clean flat mallet stick + cream round striker head
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(malletSwing);
    ctx.strokeStyle = '#7C441B';
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.moveTo(3 * s, 1 * s);
    ctx.lineTo(-24 * s, -9 * s);
    ctx.stroke();
    ctx.fillStyle = '#FAF0DA';
    ctx.strokeStyle = '#8C5223';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.arc(-25.5 * s, -9.5 * s, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle minimal acoustic ripple arc above the wooden fish on tap (no text clutter!)
    if (cycle > 0.05 && cycle < 0.42) {
      const p = (cycle - 0.05) / 0.37;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.65;
      ctx.strokeStyle = '#D99B38';
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(fx, fy - 12 * s, (9 + p * 14) * s, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawThinkingChinPose(ctx, hipX, hipY, headX, headY, s) {
    // Classic thinking pose: lifts one outer tentacle to tap/rest under its chin + 3 soft floating thought dots above T-head!
    const tap = Math.sin(this.time * 5.2) * 1.8 * s;
    const sx = hipX + 24 * s;
    const sy = hipY - 4 * s;
    const ex = headX + 10 * s;
    const ey = headY + 22 * s + tap;
    const cpx = hipX + 46 * s;
    const cpy = lerp(sy, ey, 0.45) + 6 * s;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 7.2 * s;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cpx, cpy, ex, ey);
    ctx.stroke();
    this.drawRaisedTipAccessory(ctx, ex, ey, -0.4, s);

    // 3 soft animated thinking bubbles rising above right side of head
    for (let i = 0; i < 3; i++) {
      const pulse = 0.45 + 0.55 * Math.sin(this.time * 4.2 - i * 0.9);
      const bx = headX + (30 + i * 11) * s;
      const by = headY - (34 + i * 10) * s + Math.sin(this.time * 2.5 + i) * 1.8 * s;
      const r = (2.6 + i * 1.15) * s;
      ctx.globalAlpha = pulse * 0.88;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(29, 26, 23, 0.20)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMysticSpellAura(ctx, hipX, hipY, headX, headY, s, layer) {
    const cx = lerp(hipX, headX, 0.42);
    const cy = lerp(hipY, headY, 0.35);
    const t = this.time;
    ctx.save();

    if (layer === 'back') {
      // Soft mystical violet-lavender ambient glow behind QiYu
      const pulse = 0.78 + Math.sin(t * 3.1) * 0.18;
      const halo = ctx.createRadialGradient(cx, cy, 12 * s, cx, cy, 102 * s);
      halo.addColorStop(0, `rgba(147, 51, 234, ${(0.22 * pulse).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(168, 85, 247, ${(0.11 * pulse).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(147, 51, 234, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 102 * s, 0, Math.PI * 2);
      ctx.fill();

      // Detailed glowing perspective Magic Circle (脚下魔法阵) beneath QiYu's feet!
      ctx.save();
      ctx.translate(this.x, this.y + 4 * s);
      ctx.scale(1, 0.30);

      // Floor radiance under magic circle
      const floorGlow = ctx.createRadialGradient(0, 0, 10 * s, 0, 0, 74 * s);
      floorGlow.addColorStop(0, `rgba(192, 132, 252, ${(0.34 * pulse).toFixed(3)})`);
      floorGlow.addColorStop(0.65, `rgba(139, 92, 246, ${(0.16 * pulse).toFixed(3)})`);
      floorGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = floorGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 74 * s, 0, Math.PI * 2);
      ctx.fill();

      // Outer rotating double ring + rune ticks
      ctx.save();
      ctx.rotate(t * 0.45);
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.arc(0, 0, 64 * s, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.arc(0, 0, 56 * s, 0, Math.PI * 2);
      ctx.stroke();

      // 12 mystic rune ticks between outer rings
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
      ctx.lineWidth = 1.5 * s;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 57 * s, Math.sin(a) * 57 * s);
        ctx.lineTo(Math.cos(a) * 63 * s, Math.sin(a) * 63 * s);
        ctx.stroke();
      }
      ctx.restore();

      // Inner counter-rotating hexagram star (六芒星阵) + orbiting nodes!
      ctx.save();
      ctx.rotate(-t * 0.62);
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.78)';
      ctx.lineWidth = 1.6 * s;
      const drawTri = (offsetA) => {
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = offsetA + (i * Math.PI * 2) / 3;
          const px = Math.cos(a) * 54 * s;
          const py = Math.sin(a) * 54 * s;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      };
      drawTri(0);
      drawTri(Math.PI);

      // Inner core circle + 6 glowing star nodes
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.arc(0, 0, 28 * s, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FEF08A';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 54 * s, Math.sin(a) * 54 * s, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    } else {
      // Front orbiting stardust motes & tiny magic stars rising around QiYu!
      const drawStar4 = (sx, sy, r, fill, alpha) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 === 0 ? r : r * 0.34;
          const px = sx + Math.cos(a) * rad;
          const py = sy + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      for (let i = 0; i < 8; i++) {
        const orbitA = t * 1.35 + (i * Math.PI * 2) / 8;
        const depth = Math.sin(orbitA);
        if (depth < -0.15) continue; // only draw front half of orbit
        const rx = (56 + (i % 3) * 9) * s;
        const ry = (18 + (i % 2) * 8) * s;
        const rise = ((t * 0.45 + i * 0.17) % 1);
        const sx = cx + Math.cos(orbitA) * rx;
        const sy = hipY + 14 * s - rise * 125 * s + Math.sin(orbitA) * ry * 0.35;
        const fade = Math.sin(rise * Math.PI) * (0.55 + 0.45 * Math.max(0, depth));
        const col = i % 3 === 0 ? '#FDE68A' : (i % 3 === 1 ? '#D8B4FE' : '#A855F7');
        if (i % 2 === 0) {
          drawStar4(sx, sy, (3.6 + (i % 3) * 1.1) * s, col, fade);
        } else {
          ctx.save();
          ctx.globalAlpha = fade * 0.85;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.3 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

  drawFortuneBoxHold(ctx, hipX, hipY, headX, headY, s) {
    // Luminous Mystic Crystal Ball (占卜水晶球) cradled by QiYu's two outer tentacles!
    const bob = Math.sin(this.time * 3.8) * 3.0 * s;
    const bx = lerp(hipX, headX, 0.34);
    const by = lerp(hipY, headY, 0.26) + 5 * s + bob;
    const r = 22 * s;
    const t = this.time;

    ctx.save();

    // Soft violet-gold radiant aura behind the crystal ball
    const pulse = 0.76 + Math.sin(t * 3.4) * 0.22;
    const glow = ctx.createRadialGradient(bx, by, 4 * s, bx, by, 44 * s);
    glow.addColorStop(0, `rgba(216, 180, 254, ${(0.52 * pulse).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(147, 51, 234, ${(0.22 * pulse).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, 44 * s, 0, Math.PI * 2);
    ctx.fill();

    // Ornate antique-gold pedestal base beneath the crystal ball
    ctx.save();
    ctx.translate(bx, by);
    const baseGrad = ctx.createLinearGradient(-16 * s, r - 2 * s, 16 * s, r + 9 * s);
    baseGrad.addColorStop(0, '#FDE68A');
    baseGrad.addColorStop(0.5, '#D97706');
    baseGrad.addColorStop(1, '#92400E');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath();
    ctx.moveTo(-14 * s, r - 3 * s);
    ctx.quadraticCurveTo(0, r + 3 * s, 14 * s, r - 3 * s);
    ctx.lineTo(18 * s, r + 6 * s);
    ctx.quadraticCurveTo(0, r + 10 * s, -18 * s, r + 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Translucent mystic crystal sphere body
    const orbGrad = ctx.createRadialGradient(-6 * s, -7 * s, 2 * s, 0, 0, r);
    orbGrad.addColorStop(0, '#FAF5FF');
    orbGrad.addColorStop(0.28, '#D8B4FE');
    orbGrad.addColorStop(0.68, '#7E22CE');
    orbGrad.addColorStop(1, '#3B0764');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Swirling inner nebula mist & twinkling stars clipped inside the orb
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 1 * s, 0, Math.PI * 2);
    ctx.clip();

    const mistX = Math.cos(t * 1.4) * 6 * s;
    const mistY = Math.sin(t * 1.1) * 5 * s;
    const mistGrad = ctx.createRadialGradient(mistX, mistY, 1 * s, mistX, mistY, 16 * s);
    mistGrad.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
    mistGrad.addColorStop(0.5, 'rgba(232, 121, 249, 0.34)');
    mistGrad.addColorStop(1, 'rgba(126, 34, 206, 0)');
    ctx.fillStyle = mistGrad;
    ctx.beginPath();
    ctx.arc(mistX, mistY, 16 * s, 0, Math.PI * 2);
    ctx.fill();

    // 3 tiny golden sparkles swirling inside the crystal ball
    const drawInnerStar = (sx, sy, sr, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rad = k % 2 === 0 ? sr : sr * 0.34;
        const px = sx + Math.cos(a) * rad;
        const py = sy + Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawInnerStar(Math.sin(t * 1.9) * 8 * s, Math.cos(t * 1.5) * 6 * s, 4.4 * s, 0.9);
    drawInnerStar(Math.cos(t * 2.3 + 2) * 10 * s, Math.sin(t * 1.8 + 1) * 8 * s, 2.8 * s, 0.75);
    drawInnerStar(Math.sin(t * 1.5 + 4) * 7 * s, Math.cos(t * 2.1 + 3) * 9 * s, 2.4 * s, 0.7);
    ctx.restore();

    // Crisp glass rim & glossy upper-left specular reflection arc
    ctx.strokeStyle = 'rgba(243, 232, 255, 0.85)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, -Math.PI * 0.82, -Math.PI * 0.48);
    ctx.stroke();
    ctx.restore();

    // QiYu's two outer tentacles cradling the left & right sides of the crystal ball (matching 7.2*s tentacle width!)
    const drawHugArm = (side) => {
      const sx = hipX + side * 24 * s;
      const sy = hipY - 4 * s;
      const ex = bx + side * (r * 0.92);
      const ey = by + 6 * s;
      const cpx = hipX + side * 42 * s;
      const cpy = lerp(sy, ey, 0.58) + 5 * s;

      ctx.lineCap = 'round';
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 7.2 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();

      this.drawRaisedTipAccessory(ctx, ex, ey, side * 0.25, s);
    };
    drawHugArm(-1);
    drawHugArm(1);

    ctx.restore();
  }

  drawEatAnimation(ctx, headX, headY, s) {
    if (this.eatAnimTimer <= 0) return;
    const elapsed = 2.4 - this.eatAnimTimer;
    ctx.save();
    if (elapsed < 0.48) {
      // Cute mini paper document flying straight into QiYu's wide-open mouth!
      const t = elapsed / 0.48;
      const ease = t * t;
      const px = lerp(headX + 52 * s, headX, ease);
      const py = lerp(headY - 26 * s, headY + 11 * s, ease);
      const sc = lerp(1.0, 0.25, ease) * s;
      ctx.translate(px, py);
      ctx.rotate(t * 1.2);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#766E66';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, -15, 24, 30, 3);
      ctx.fill();
      ctx.stroke();
      // Little text lines on paper
      ctx.strokeStyle = '#C8C2BA';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, -6); ctx.lineTo(7, -6);
      ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
      ctx.moveTo(-7, 6); ctx.lineTo(3, 6);
      ctx.stroke();
    } else if (elapsed < 1.35) {
      // Happy paper-crumb sparkles popping out while chomping!
      const ct = (elapsed - 0.48) / 0.87;
      ctx.globalAlpha = Math.max(0, 1 - ct);
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI * 0.8 + i * 0.4;
        const dist = (14 + ct * 38) * s;
        const cx = headX + Math.cos(ang) * dist;
        const cy = headY + 12 * s + Math.sin(ang) * dist * 0.7 + ct * ct * 24 * s;
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#FFD166';
        ctx.fillRect(cx - 2.5 * s, cy - 2.5 * s, 5 * s, 5 * s);
      }
    }
    ctx.restore();
  }

  drawInkBlots(ctx) {
    if (!this.inkBlots.length) return;
    ctx.save();
    for (const b of this.inkBlots) {
      // Smooth elastic spray-out from QiYu's mouth onto the screen in first 0.16s!
      const tFly = Math.min(1, b.age / 0.16);
      const easeOut = 1 - Math.pow(1 - tFly, 3);
      const cx = lerp(b.ox, b.x, easeOut);
      const cy = lerp(b.oy, b.y, easeOut);
      const popScale = tFly < 1 ? (0.25 + 0.82 * easeOut) : 1.0;
      const alpha = Math.min(0.92, (b.life / b.maxLife) * 1.65);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(popScale, popScale);

      // Deep glossy wet squid-ink gradient (pitch black core with midnight indigo sheen)
      const inkGrad = ctx.createRadialGradient(-b.r * 0.22, -b.r * 0.22, b.r * 0.08, 0, 0, b.r * 1.5);
      inkGrad.addColorStop(0, '#1C2238');
      inkGrad.addColorStop(0.45, '#0B0D17');
      inkGrad.addColorStop(0.85, '#05060B');
      inkGrad.addColorStop(1, '#020205');
      ctx.fillStyle = inkGrad;

      ctx.beginPath();
      for (let i = 0; i < b.lobes.length; i++) {
        const cur = b.lobes[i];
        const next = b.lobes[(i + 1) % b.lobes.length];
        const x1 = Math.cos(cur.a) * cur.r;
        const y1 = Math.sin(cur.a) * cur.r;
        const x2 = Math.cos(next.a) * next.r;
        const y2 = Math.sin(next.a) * next.r;
        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5;
        if (i === 0) ctx.moveTo(midX, midY);
        ctx.quadraticCurveTo(x1, y1, midX, midY);
      }
      ctx.closePath();
      ctx.fill();

      // Thick glossy gravity ink drips sliding down the glass with teardrop tips
      for (const dr of b.drips) {
        if (dr.y > 3) {
          ctx.fillStyle = '#07080F';
          ctx.beginPath();
          ctx.moveTo(dr.ox - dr.w * 0.72, b.r * 0.35);
          ctx.lineTo(dr.ox + dr.w * 0.72, b.r * 0.35);
          ctx.lineTo(dr.ox + dr.w * 0.48, b.r * 0.35 + dr.y);
          ctx.arc(dr.ox, b.r * 0.35 + dr.y, dr.w * 0.88, 0, Math.PI);
          ctx.closePath();
          ctx.fill();

          // Wet teardrop highlight
          ctx.fillStyle = 'rgba(210, 228, 255, 0.28)';
          ctx.beginPath();
          ctx.arc(dr.ox - dr.w * 0.24, b.r * 0.35 + dr.y + dr.w * 0.12, dr.w * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Directional fine spray droplets & impact streaks
      ctx.fillStyle = '#090B14';
      for (const d of b.drops) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, d.rx, d.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Crisp glossy wet specular highlights on main ink pool
      ctx.fillStyle = 'rgba(220, 234, 255, 0.24)';
      ctx.beginPath();
      ctx.ellipse(-b.r * 0.28, -b.r * 0.26, b.r * 0.28, b.r * 0.11, -0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(240, 246, 255, 0.36)';
      ctx.beginPath();
      ctx.arc(-b.r * 0.42, -b.r * 0.16, Math.max(1.8, b.r * 0.065), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  drawMermaidTail(ctx, hipX, hipY, s) {
    // Shimmering iridescent turquoise-to-lavender mermaid tail replacing middle 4 legs!
    const sway = Math.sin(this.time * 3.4) * 8.5 * s;
    const finWave = Math.sin(this.time * 4.6) * 5 * s;
    const tailLen = (this.HIP_HEIGHT + 4) * s;

    ctx.save();
    ctx.translate(hipX, hipY - 5 * s);

    // Iridescent ocean gradient body
    const grad = ctx.createLinearGradient(-20 * s, 0, 22 * s, tailLen);
    grad.addColorStop(0, '#2AD4C2');
    grad.addColorStop(0.55, '#3AA8E8');
    grad.addColorStop(1, '#7D6DF2');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-21 * s, 0);
    ctx.bezierCurveTo(-22 * s, tailLen * 0.42, -13 * s + sway * 0.55, tailLen * 0.78, -4.5 * s + sway, tailLen * 0.94);
    ctx.lineTo(4.5 * s + sway, tailLen * 0.94);
    ctx.bezierCurveTo(13 * s + sway * 0.55, tailLen * 0.78, 22 * s, tailLen * 0.42, 21 * s, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle pearlescent mermaid scale arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1.25 * s;
    for (let row = 0; row < 4; row++) {
      const ry = (11 + row * 11) * s;
      const rowShift = sway * (row / 5);
      const count = 4 - Math.floor(row / 2);
      const spacing = 8.2 * s;
      for (let c = 0; c < count; c++) {
        const rx = rowShift + (c - (count - 1) * 0.5) * spacing;
        ctx.beginPath();
        ctx.arc(rx, ry, 4.2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }

    // Translucent fluttering forked tail fin
    const tipX = sway;
    const tipY = tailLen * 0.92;
    const finGrad = ctx.createLinearGradient(tipX - 24 * s, tipY, tipX + 24 * s, tipY + 24 * s);
    finGrad.addColorStop(0, 'rgba(98, 228, 216, 0.88)');
    finGrad.addColorStop(1, 'rgba(155, 126, 255, 0.88)');
    ctx.fillStyle = finGrad;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY - 2 * s);
    ctx.bezierCurveTo(tipX - 18 * s, tipY + 2 * s, tipX - 30 * s, tipY + 14 * s + finWave * 0.5, tipX - 22 * s, tipY + 23 * s + finWave * 0.4);
    ctx.quadraticCurveTo(tipX - 8 * s, tipY + 15 * s, tipX, tipY + 8 * s);
    ctx.quadraticCurveTo(tipX + 8 * s, tipY + 15 * s, tipX + 22 * s, tipY + 23 * s - finWave * 0.4);
    ctx.bezierCurveTo(tipX + 30 * s, tipY + 14 * s - finWave * 0.5, tipX + 18 * s, tipY + 2 * s, tipX, tipY - 2 * s);
    ctx.closePath();
    ctx.fill();

    // Cute pearl waist trim
    ctx.fillStyle = '#FFF7EA';
    for (let p = -2; p <= 2; p++) {
      ctx.beginPath();
      ctx.arc(p * 8.2 * s, 1 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawSquidTentacles(ctx, hipX, hipY, s, halfBase, layerFilter = 'all') {
    const halfTorso = halfBase || (this.TORSO_W * 0.5) * s;
    const legWidth = 5.6 * s;
    const outerInset = legWidth * 0.5;
    const spanW = (halfTorso - outerInset) * 2;
    const step = spanW / 5;
    const startX = hipX - halfTorso + outerInset;

    // NEVER lift legs during drag or airborne fling!
    const liftedLegs = new Set();
    if (!this.isDragging && !this.isAirborne) {
      if (this.typingBlend > 0.35) {
        // Always use ONLY the 2 outer legs for typing, leaving 4 legs standing cleanly below!
        liftedLegs.add(0);
        liftedLegs.add(5);
      } else if (this.mode === 'skeptical' || this.mode === 'heart' || this.mode === 'fortuneBox' || this.sticksMonkOverride || this.jr.active || this.carryingParcel) {
        liftedLegs.add(0);
        liftedLegs.add(5);
      } else if (this.mode === 'offwork' || this.chatState === 'thinking') {
        liftedLegs.add(5);
      } else if (this.mode === 'cocktail' || this.mode === 'wangzai') {
        liftedLegs.add(0);
      }
    }
    if (this.customOutfits && this.customOutfits.hand && !this.isRightHandBusy()) {
      liftedLegs.add(5);
    }

    const dragLag = Math.max(-20, Math.min(20, -this.moveVelX * 0.16)) * s;

    // Mermaid Tail: middle 4 tentacles become a shimmering turquoise/lavender mermaid tail, leaving outer 2 as cute arms!
    if (this.accessories.mermaidTail && layerFilter !== 'outer') {
      this.drawMermaidTail(ctx, hipX, hipY, s);
    }

    for (let i = 0; i < 6; i++) {
      if (liftedLegs.has(i)) continue;

      const baseX = startX + i * step;
      const baseY = hipY - 3 * s;
      const norm = (i - 2.5) / 2.5;
      const isOuter = (i === 0 || i === 5);
      if (layerFilter === 'inner' && isOuter) continue;
      if (layerFilter === 'outer' && !isOuter) continue;
      if (this.accessories.mermaidTail && !isOuter) continue;

      let tipX, tipY, cp1X, cp1Y, cp2X, cp2Y;

      if (this.isPinned) {
        const splay = norm * 7.5 * s;
        tipX = baseX + splay;
        tipY = this.y;
        cp1X = baseX + splay * 0.25;
        cp1Y = baseY + (tipY - baseY) * 0.38;
        cp2X = tipX - splay * 0.12;
        cp2Y = baseY + (tipY - baseY) * 0.78;
      } else {
        const phase = this.legPhase + i * 0.72;
        const baseAmp = this.isWalking ? 4.6 : 2.6;
        const amp = lerp(baseAmp, 8.5, this.danceBlend) * s;
        const waveMid = Math.sin(phase) * amp;
        const waveTip = Math.sin(phase - 1.1) * amp * 1.15;
        const length = (this.HIP_HEIGHT - 2 + Math.sin(phase * 0.8) * 2.2) * s;

        // Smooth graceful outward curve matching 奇鱼设计图.jpg
        const gentleFlare = norm * 5.2 * s + (isOuter ? Math.sign(norm) * 4.5 * s : 0);

        tipX = baseX + gentleFlare + dragLag + waveTip;
        tipY = baseY + length;

        cp1X = baseX + dragLag * 0.25 + waveMid * 0.5;
        cp1Y = baseY + length * 0.36;
        cp2X = baseX + gentleFlare * 0.68 + dragLag * 0.7 + waveMid;
        cp2Y = baseY + length * 0.76;
      }

      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = legWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, tipX, tipY);
      ctx.stroke();

      // Socks (White / Yellow / Fishnet): all 6 feet, OR middle 4 (1..4) when gloves are worn on outer 2!
      const allowSock = !this.isTempRoleActive() && !(this.accessories.glovesOnFeet && isOuter);
      const tSock = 0.48;
      const mtS = 1 - tSock;
      const mx = mtS * mtS * mtS * baseX + 3 * mtS * mtS * tSock * cp1X + 3 * mtS * tSock * tSock * cp2X + tSock * tSock * tSock * tipX;
      const my = mtS * mtS * mtS * baseY + 3 * mtS * mtS * tSock * cp1Y + 3 * mtS * tSock * tSock * cp2Y + tSock * tSock * tSock * tipY;
      const ctrlMidX = (mx + tipX) * 0.5 + (cp2X - mx) * 0.22;
      const ctrlMidY = (my + tipY) * 0.5;
      const sockAng = Math.atan2(ctrlMidY - my, ctrlMidX - mx) - Math.PI * 0.5;
      const sockHalfW = (legWidth + 1.4 * s) * 0.5;

      if (allowSock && this.accessories.whiteSocks) {
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = legWidth + 1.4 * s;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.quadraticCurveTo(ctrlMidX, ctrlMidY, tipX, tipY);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(tipX, tipY, sockHalfW, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(mx, my);
        ctx.rotate(sockAng);
        ctx.fillStyle = '#1D1A17';
        ctx.fillRect(-sockHalfW, 2.2 * s, sockHalfW * 2, 1.3 * s);
        ctx.fillStyle = '#E25A2B';
        ctx.fillRect(-sockHalfW, 4.4 * s, sockHalfW * 2, 1.3 * s);
        ctx.restore();
      }

      if (allowSock && this.accessories.yellowSocks) {
        // Iconic bright yellow flat-top sock (#F7E359) with cute green-rimmed black dot eyes (no tongue!)
        ctx.save();
        ctx.strokeStyle = '#F7E359';
        ctx.lineWidth = legWidth + 1.6 * s;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.quadraticCurveTo(ctrlMidX, ctrlMidY, tipX, tipY);
        ctx.stroke();

        ctx.fillStyle = '#F7E359';
        ctx.beginPath();
        ctx.arc(tipX, tipY, sockHalfW + 0.1 * s, 0, Math.PI * 2);
        ctx.fill();

        // Cute green-rimmed frog eyes near top of yellow sock!
        ctx.translate(mx, my);
        ctx.rotate(sockAng);
        [-2.0 * s, 2.0 * s].forEach((ex) => {
          ctx.fillStyle = '#6BBF4E';
          ctx.beginPath();
          ctx.arc(ex, 6.2 * s, 1.75 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(ex, 6.2 * s, 0.95 * s, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      if (allowSock && this.customOutfits && this.customOutfits.socks) {
        const sockImg = this.getCustomOutfitImage('socks');
        if (sockImg) {
          ctx.save();
          // Map exact safeRect (60, 24, 40, 162) 1:1 from hip/body junction (baseX, baseY) to rounded toe (tip + sockHalfW)!
          const dxLeg = tipX - baseX;
          const dyLeg = tipY - baseY;
          const legLen = Math.hypot(dxLeg, dyLeg) + sockHalfW;
          const legAng = Math.atan2(dyLeg, dxLeg) - Math.PI * 0.5;
          ctx.translate(baseX, baseY);
          ctx.rotate(legAng);
          ctx.drawImage(sockImg, 60, 24, 40, 162, -sockHalfW, 0, sockHalfW * 2, legLen);
          ctx.restore();
        }
      }

      if (allowSock && this.accessories.fishnetSocks) {
        // Sheer dark fishnet stockings with criss-cross diamond mesh + flat black top band!
        ctx.save();
        ctx.strokeStyle = 'rgba(20, 18, 22, 0.24)';
        ctx.lineWidth = legWidth + 1.0 * s;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.quadraticCurveTo(ctrlMidX, ctrlMidY, tipX, tipY);
        ctx.stroke();

        // Criss-cross diamond net lines down the shaft
        ctx.strokeStyle = 'rgba(20, 18, 22, 0.78)';
        ctx.lineWidth = 0.85 * s;
        const segs = 6;
        for (let k = 0; k < segs; k++) {
          const u1 = k / segs;
          const u2 = (k + 1) / segs;
          const x1 = (1 - u1) * (1 - u1) * mx + 2 * (1 - u1) * u1 * ctrlMidX + u1 * u1 * tipX;
          const y1 = (1 - u1) * (1 - u1) * my + 2 * (1 - u1) * u1 * ctrlMidY + u1 * u1 * tipY;
          const x2 = (1 - u2) * (1 - u2) * mx + 2 * (1 - u2) * u2 * ctrlMidX + u2 * u2 * tipX;
          const y2 = (1 - u2) * (1 - u2) * my + 2 * (1 - u2) * u2 * ctrlMidY + u2 * u2 * tipY;
          const hw = legWidth * 0.52;
          ctx.beginPath();
          ctx.moveTo(x1 - hw, y1);
          ctx.lineTo(x2 + hw, y2);
          ctx.moveTo(x1 + hw, y1);
          ctx.lineTo(x2 - hw, y2);
          ctx.stroke();
        }
        // Flat black lace top band
        ctx.translate(mx, my);
        ctx.rotate(sockAng);
        ctx.fillStyle = '#18161A';
        ctx.fillRect(-sockHalfW, 0, sockHalfW * 2, 2.2 * s);
        ctx.restore();
      }

      // Pink Ombre Manicure Nails (clean gradient almond nail on each foot tip, NO round halo!)
      if (this.accessories.pinkNails && !(this.accessories.glovesOnFeet && isOuter)) {
        ctx.save();
        const ng = ctx.createLinearGradient(tipX, tipY - 1 * s, tipX, tipY + 6 * s);
        ng.addColorStop(0, '#FFE0EC');
        ng.addColorStop(0.5, '#FF8FB8');
        ng.addColorStop(1, '#FF4D8A');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.ellipse(tipX, tipY + 2.6 * s, 2.7 * s, 4.0 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // Crisp glossy highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.ellipse(tipX - 0.7 * s, tipY + 1.8 * s, 0.65 * s, 1.5 * s, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Hand-shaped gloves (cute 4-finger + thumb cartoon hand!) ONLY on outer left (0) & right (5)
      if (this.accessories.glovesOnFeet && isOuter) {
        const side = i === 0 ? -1 : 1;
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.scale(side, 1);

        // Wrist cuff
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#1D1A17';
        ctx.lineWidth = 1.4 * s;
        ctx.beginPath();
        ctx.roundRect(-4.2 * s, -4.5 * s, 8.4 * s, 3.6 * s, 1.5 * s);
        ctx.fill();
        ctx.stroke();

        // Hand palm + thumb + 4 distinct fingers
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        // Palm base
        ctx.roundRect(-4.8 * s, -1.5 * s, 9.6 * s, 7.2 * s, 3.5 * s);
        ctx.fill();
        ctx.stroke();

        // Thumb sticking inward/upward
        ctx.beginPath();
        ctx.ellipse(-5.4 * s, 1.2 * s, 3.0 * s, 1.8 * s, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4 little rounded fingers fanning out
        const fingers = [
          { x: -3.2, y: 6.4, r: 1.55, h: 3.4, a: 0.22 },
          { x: -0.9, y: 7.4, r: 1.6, h: 4.0, a: 0.06 },
          { x: 1.6, y: 7.2, r: 1.55, h: 3.8, a: -0.08 },
          { x: 3.8, y: 6.0, r: 1.4, h: 3.0, a: -0.24 },
        ];
        fingers.forEach((f) => {
          ctx.save();
          ctx.translate(f.x * s, f.y * s);
          ctx.rotate(f.a);
          ctx.beginPath();
          ctx.roundRect(-f.r * s, -f.h * 0.5 * s, f.r * 2 * s, f.h * s, f.r * s);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Clean inner palm fill to blend finger joints smoothly
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(-4.0 * s, -0.8 * s, 8.0 * s, 6.2 * s, 2.8 * s);
        ctx.fill();

        // Subtle cartoon back-of-hand stitch lines
        ctx.strokeStyle = 'rgba(29, 26, 23, 0.35)';
        ctx.lineWidth = 1.0 * s;
        ctx.beginPath();
        ctx.moveTo(-1.8 * s, 0.8 * s);
        ctx.lineTo(-1.8 * s, 3.2 * s);
        ctx.moveTo(0.4 * s, 0.8 * s);
        ctx.lineTo(0.4 * s, 3.4 * s);
        ctx.moveTo(2.4 * s, 0.8 * s);
        ctx.lineTo(2.4 * s, 3.0 * s);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  computeElasticSpine(hipX, hipY, headX, headY, s) {
    const dx = headX - hipX;
    const dy = headY - hipY;
    const dist = Math.hypot(dx, dy) || 1;
    const restDist = this.REST_NECK * s;
    const stretchRatio = Math.max(1, dist / restDist);

    const halfBase = (this.TORSO_W * 0.5) * s * (0.82 + 0.18 * this.squash);
    const halfMid = halfBase * Math.max(0.42, 1 / Math.pow(stretchRatio, 0.32));
    const halfTop = halfBase * Math.max(0.74, 1 / Math.pow(stretchRatio, 0.14));

    const p0x = hipX;
    const p0y = hipY;
    const p3x = headX;
    const p3y = headY;

    // Strictly vertical exit straight up from hip -> 100% flush horizontal seam with all 6 legs!
    const exitLen = Math.min(dist * 0.45, Math.max(26 * s, (dy > 0 ? 54 * s : 32 * s)));
    const p1x = hipX;
    const p1y = hipY - exitLen;

    const headDownX = -Math.sin(this.headAngle);
    const headDownY = Math.cos(this.headAngle);
    const enterLen = Math.min(dist * 0.38, 42 * s);
    const p2x = headX + headDownX * enterLen;
    const p2y = headY + headDownY * enterLen;

    const steps = 20;
    const samples = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x;
      const y = mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y;

      let tx = 3 * mt * mt * (p1x - p0x) + 6 * mt * t * (p2x - p1x) + 3 * t * t * (p3x - p2x);
      let ty = 3 * mt * mt * (p1y - p0y) + 6 * mt * t * (p2y - p1y) + 3 * t * t * (p3y - p2y);
      const tLen = Math.hypot(tx, ty) || 1;
      tx /= tLen;
      ty /= tLen;

      // Right-hand normal (at t=0, tx=0, ty=-1 -> nx=1, ny=0, strictly horizontal!)
      const nx = -ty;
      const ny = tx;
      const angle = Math.atan2(ty, tx) + Math.PI * 0.5;

      const w = (t < 0.5)
        ? lerp(halfBase, halfMid, Math.sin(t * Math.PI))
        : lerp(halfTop, halfMid, Math.sin(t * Math.PI));

      samples.push({ t, x, y, nx, ny, angle, w });
    }

    return { halfBase, samples };
  }

  drawElasticTorso(ctx, spine, hipX, hipY, s) {
    const { samples } = spine;
    const n = samples.length - 1;

    ctx.save();
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.moveTo(samples[0].x - samples[0].nx * samples[0].w, samples[0].y - samples[0].ny * samples[0].w);
    for (let i = 1; i <= n; i++) {
      ctx.lineTo(samples[i].x - samples[i].nx * samples[i].w, samples[i].y - samples[i].ny * samples[i].w);
    }
    for (let i = n; i >= 0; i--) {
      ctx.lineTo(samples[i].x + samples[i].nx * samples[i].w, samples[i].y + samples[i].ny * samples[i].w);
    }
    ctx.quadraticCurveTo(hipX, hipY + 3 * s, samples[0].x - samples[0].nx * samples[0].w, samples[0].y - samples[0].ny * samples[0].w);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMonkRobe(ctx, hipX, hipY, headX, headY, s) {
    const midX = (hipX + headX) * 0.5;
    const midY = (hipY + headY) * 0.5 + 6 * s;
    const hw = (this.TORSO_W * 0.54) * s;

    ctx.save();
    ctx.fillStyle = '#F39221';
    ctx.beginPath();
    ctx.moveTo(midX - hw, midY - 4 * s);
    ctx.lineTo(midX + hw, midY - 14 * s);
    ctx.lineTo(hipX + hw * 1.1, hipY + 12 * s);
    ctx.lineTo(hipX - hw * 1.1, hipY + 12 * s);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#C96A0A';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(midX + hw * 0.7, midY - 8 * s);
    ctx.quadraticCurveTo(midX, midY + 8 * s, hipX - hw * 0.8, hipY + 8 * s);
    ctx.stroke();
    ctx.restore();
  }

  drawScarf(ctx, spine, s) {
    // Solid deep burgundy/wine-red knitted scarf (no stripes, high contrast vs #E25A2B!)
    // Anchored directly to the Bezier spine sample so it hugs the neck cleanly even while stretching!
    const pt = spine.samples[8]; // t = 0.40 along actual curved torso
    const w = pt.w + 4.5 * s;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);

    const sway = Math.sin(this.time * 3.0) * 3.5 * s - this.moveVelX * 0.04 * s;

    // 1. Subtle shadow under scarf
    ctx.fillStyle = 'rgba(29, 26, 23, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 7 * s, w * 0.92, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Back hanging tail (deeper wine red)
    ctx.fillStyle = '#7A1124';
    ctx.beginPath();
    ctx.moveTo(w * 0.02, 5 * s);
    ctx.quadraticCurveTo(w * 0.24 + sway * 0.5, 16 * s, w * 0.16 + sway * 0.85, 26 * s);
    ctx.lineTo(-w * 0.14 + sway * 0.85, 24.5 * s);
    ctx.quadraticCurveTo(-w * 0.08 + sway * 0.35, 15 * s, -w * 0.2, 5 * s);
    ctx.closePath();
    ctx.fill();

    // 3. Front hanging tail (solid rich crimson/wine red, no stripes!)
    const tailGrad = ctx.createLinearGradient(0, 4 * s, 0, 34 * s);
    tailGrad.addColorStop(0, '#A81830');
    tailGrad.addColorStop(1, '#8A1226');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, 4 * s);
    ctx.quadraticCurveTo(w * 0.56 + sway, 17 * s, w * 0.44 + sway * 1.1, 32 * s);
    ctx.lineTo(w * 0.05 + sway * 1.1, 30.5 * s);
    ctx.quadraticCurveTo(w * 0.12 + sway * 0.45, 16 * s, -w * 0.1, 4 * s);
    ctx.closePath();
    ctx.fill();

    // Soft matching wine-red fringe
    ctx.strokeStyle = '#99152B';
    ctx.lineWidth = 1.6 * s;
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const fx = (w * 0.08 + k * 3.6 * s) + sway * 1.1;
      ctx.beginPath();
      ctx.moveTo(fx, 31.5 * s);
      ctx.lineTo(fx + sway * 0.1, 36.5 * s);
      ctx.stroke();
    }

    // 4. Curved 3D solid wine-red collar wrapping snugly around the neck
    const collarGrad = ctx.createLinearGradient(-w, -5 * s, w, 8 * s);
    collarGrad.addColorStop(0, '#8E1328');
    collarGrad.addColorStop(0.5, '#BA1D38');
    collarGrad.addColorStop(1, '#851125');
    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.moveTo(-w, -4.5 * s);
    ctx.quadraticCurveTo(0, -1 * s, w, -4.5 * s);
    ctx.quadraticCurveTo(w + 2.5 * s, 2 * s, w - 1 * s, 7 * s);
    ctx.quadraticCurveTo(0, 11 * s, -w + 1 * s, 7 * s);
    ctx.quadraticCurveTo(-w - 2.5 * s, 2 * s, -w, -4.5 * s);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawMaidOutfit(ctx, hipX, hipY, s, halfBase) {
    // Wraps 100% flush around QiYu's exact torso width (zero orange slivers, zero stiff flat boards!)
    const hw = (halfBase || (this.TORSO_W * 0.5) * s) + 0.8 * s;
    const topY = hipY - 23 * s;
    const waistY = hipY - 6 * s;
    const skirtBotY = hipY + 19 * s;
    const sway = Math.sin(this.time * 3.0) * 1.5 * s;

    ctx.save();

    // 1. Soft white petticoat trim peeking cleanly below the skirt hem
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(29,26,23,0.12)';
    ctx.lineWidth = 0.85 * s;
    ctx.beginPath();
    ctx.moveTo(hipX - hw, waistY);
    ctx.quadraticCurveTo(hipX - hw - 8 * s + sway * 0.4, hipY + 7 * s, hipX - hw - 9 * s + sway, skirtBotY + 2.5 * s);
    ctx.quadraticCurveTo(hipX + sway, skirtBotY + 8.5 * s, hipX + hw + 9 * s + sway, skirtBotY + 2.5 * s);
    ctx.quadraticCurveTo(hipX + hw + 8 * s + sway * 0.4, hipY + 7 * s, hipX + hw, waistY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Seamless flush black maid dress with gentle curved scoop neckline (wraps body naturally!)
    ctx.fillStyle = '#1C1A1B';
    ctx.beginPath();
    ctx.moveTo(hipX - hw, topY);
    ctx.quadraticCurveTo(hipX, topY + 6.5 * s, hipX + hw, topY);
    ctx.lineTo(hipX + hw, waistY);
    ctx.quadraticCurveTo(hipX + hw + 6.5 * s + sway * 0.4, hipY + 6 * s, hipX + hw + 7 * s + sway, skirtBotY - 0.5 * s);
    ctx.quadraticCurveTo(hipX + sway, skirtBotY + 5 * s, hipX - hw - 7 * s + sway, skirtBotY - 0.5 * s);
    ctx.quadraticCurveTo(hipX - hw - 6.5 * s + sway * 0.4, hipY + 6 * s, hipX - hw, waistY);
    ctx.closePath();
    ctx.fill();

    // 3. Soft curved white half-apron (gentle curved top seam, no stiff flat rectangle!)
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(29,26,23,0.11)';
    ctx.lineWidth = 0.85 * s;
    ctx.beginPath();
    ctx.moveTo(hipX - 15 * s, waistY + 1 * s);
    ctx.quadraticCurveTo(hipX, waistY + 4 * s, hipX + 15 * s, waistY + 1 * s);
    ctx.quadraticCurveTo(hipX + 19 * s + sway * 0.4, hipY + 6 * s, hipX + 17.5 * s + sway * 0.7, skirtBotY - 3.5 * s);
    ctx.quadraticCurveTo(hipX + sway * 0.7, skirtBotY + 2 * s, hipX - 17.5 * s + sway * 0.7, skirtBotY - 3.5 * s);
    ctx.quadraticCurveTo(hipX - 19 * s + sway * 0.4, hipY + 6 * s, hipX - 15 * s, waistY + 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Single tiny cute white bow nestled right in the curved neckline!
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(29,26,23,0.16)';
    ctx.lineWidth = 0.9 * s;
    ctx.beginPath();
    ctx.ellipse(hipX - 5.5 * s, topY + 4.5 * s, 5.5 * s, 3.2 * s, -0.22, 0, Math.PI * 2);
    ctx.ellipse(hipX + 5.5 * s, topY + 4.5 * s, 5.5 * s, 3.2 * s, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hipX, topY + 4.5 * s, 2.1 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawTHeadAndFace(ctx, s) {
    // Faithful cushion-T silhouette from 奇鱼设计图.jpg with smooth concave neck fillets!
    const hw = this.HEAD_W * s;
    const hh = this.HEAD_H * s;
    const halfW = hw * 0.5;
    const topY = -hh * 0.62;
    const botY = topY + hh;
    const neckHalf = (this.TORSO_W * 0.5) * s;

    // Bouncy Twin-Tails (clamped sway so stretching head NEVER stretches hair!)
    if (this.accessories.twintails) {
      const velSway = Math.max(-9 * s, Math.min(9 * s, -this.headVx * 0.01));
      const sway = Math.sin(this.time * 4.2) * 4.5 * s + velSway;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * (halfW - 4 * s), topY + 6 * s);
        // Glossy dark-brown bouncy pigtail
        ctx.fillStyle = '#2B211E';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          side * 24 * s, -6 * s,
          side * 34 * s + sway * 0.6, 22 * s,
          side * 22 * s + sway, 46 * s
        );
        ctx.bezierCurveTo(
          side * 12 * s + sway * 0.7, 36 * s,
          side * 8 * s, 18 * s,
          0, 8 * s
        );
        ctx.closePath();
        ctx.fill();

        // Cute coral-pink hair tie bow
        ctx.fillStyle = '#FF7096';
        ctx.beginPath();
        ctx.ellipse(side * 2 * s, 3 * s, 5.5 * s, 4 * s, side * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Classic Braids (麻花辫 — clamped sway, NEVER stretches!)
    if (this.accessories.braids) {
      const velSway = Math.max(-7 * s, Math.min(7 * s, -this.headVx * 0.008));
      const sway = Math.sin(this.time * 3.8) * 3.6 * s + velSway;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * (halfW - 5 * s), topY + 12 * s);
        for (let seg = 0; seg < 5; seg++) {
          const t = seg / 4;
          const sx = side * (6 + seg * 1.4) * s + sway * t;
          const sy = seg * 8.5 * s;
          const rx = (6.8 - seg * 0.55) * s;
          const ry = 5.4 * s;
          ctx.fillStyle = seg % 2 === 0 ? '#2C211D' : '#3A2B25';
          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, side * (seg % 2 === 0 ? 0.35 : -0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        // Little coral hair tie + fluffy brush tip
        const endX = side * 12 * s + sway;
        const endY = 40 * s;
        ctx.fillStyle = '#FF5D7A';
        ctx.beginPath();
        ctx.roundRect(endX - 4.5 * s, endY - 2 * s, 9 * s, 3.6 * s, 1.8 * s);
        ctx.fill();
        ctx.fillStyle = '#2C211D';
        ctx.beginPath();
        ctx.moveTo(endX - 3.5 * s, endY + 1.5 * s);
        ctx.quadraticCurveTo(endX + sway * 0.15, endY + 11 * s, endX, endY + 13 * s);
        ctx.quadraticCurveTo(endX + 4 * s, endY + 8 * s, endX + 3.5 * s, endY + 1.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    // 100% C1-smooth continuous top arch -> rounded corners -> concave neck fillets (zero kinks!)
    ctx.moveTo(-halfW, topY + 15 * s);
    ctx.bezierCurveTo(
      -halfW, topY + 2 * s,
      -halfW + 10 * s, topY - 1.5 * s,
      0, topY - 1.5 * s
    );
    ctx.bezierCurveTo(
      halfW - 10 * s, topY - 1.5 * s,
      halfW, topY + 2 * s,
      halfW, topY + 15 * s
    );
    // Right side tapering gently inward
    ctx.lineTo(halfW - 2 * s, botY - 11 * s);
    // Bottom-right corner curving smoothly into concave fillet tucked cleanly into torso (no sharp notch on tilt!)
    ctx.quadraticCurveTo(halfW - 2 * s, botY, halfW - 14 * s, botY + 1 * s);
    ctx.lineTo(neckHalf + 6 * s, botY + 1 * s);
    ctx.quadraticCurveTo(neckHalf - 1 * s, botY + 1.5 * s, neckHalf - 4 * s, botY + 9 * s);
    ctx.lineTo(-neckHalf + 4 * s, botY + 9 * s);
    ctx.quadraticCurveTo(-neckHalf + 1 * s, botY + 1.5 * s, -neckHalf - 6 * s, botY + 1 * s);
    ctx.lineTo(-halfW + 14 * s, botY + 1 * s);
    ctx.quadraticCurveTo(-halfW + 2 * s, botY, -halfW + 2 * s, botY - 11 * s);
    ctx.closePath();
    ctx.fill();

    // Earrings
    if (this.accessories.earrings) {
      const swing = Math.max(-0.45, Math.min(0.45, Math.sin(this.time * 4.2) * 0.14 - this.headVx * 0.0006));
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * (halfW - 6 * s), botY);
        ctx.rotate(swing);
        ctx.strokeStyle = '#F5B82E';
        ctx.lineWidth = 2.4 * s;
        ctx.beginPath();
        ctx.arc(0, 7 * s, 5.5 * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(0, 13.5 * s, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Dora Mushroom Bob (朵拉头: sleek dark-brown bob dome + crisp straight 齐刘海 bangs!)
    if (this.accessories.doraBob) {
      ctx.save();
      ctx.fillStyle = '#33221A';
      // Rounded mushroom bob silhouette hugging top & curling inward around cheeks
      ctx.beginPath();
      ctx.moveTo(-halfW - 7 * s, topY + 26 * s);
      ctx.bezierCurveTo(-halfW - 9 * s, topY - 8 * s, -halfW * 0.55, topY - 14 * s, 0, topY - 14 * s);
      ctx.bezierCurveTo(halfW * 0.55, topY - 14 * s, halfW + 9 * s, topY - 8 * s, halfW + 7 * s, topY + 26 * s);
      ctx.quadraticCurveTo(halfW + 4 * s, botY + 8 * s, halfW - 9 * s, botY + 4 * s);
      ctx.quadraticCurveTo(halfW - 2 * s, topY + 18 * s, halfW - 14 * s, topY + 14 * s);
      // Straight blunt 齐刘海 across the forehead right above eyes!
      ctx.lineTo(-halfW + 14 * s, topY + 14 * s);
      ctx.quadraticCurveTo(-halfW + 2 * s, topY + 18 * s, -halfW + 9 * s, botY + 4 * s);
      ctx.quadraticCurveTo(-halfW - 4 * s, botY + 8 * s, -halfW - 7 * s, topY + 26 * s);
      ctx.closePath();
      ctx.fill();

      // Subtle hair sheen highlight arc on top
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.45, topY - 5 * s);
      ctx.quadraticCurveTo(0, topY - 9 * s, halfW * 0.45, topY - 5 * s);
      ctx.stroke();

      // Tiny crisp notches along the 齐刘海 bangs
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 1.4 * s;
      [-12, 2, 15].forEach((bx) => {
        ctx.beginPath();
        ctx.moveTo(bx * s, topY + 14.5 * s);
        ctx.lineTo((bx - 1) * s, topY + 9.5 * s);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Classic 6-dot Monk Forehead Incense Marks (戒疤: 3x2 neat dots on upper forehead!)
    if (this.accessories.monkDots || this.sticksMonkOverride) {
      ctx.save();
      for (let row = 0; row < 2; row++) {
        for (let col = -1; col <= 1; col++) {
          const dx = col * 7.2 * s;
          const dy = topY + (7.5 + row * 5.2) * s;
          ctx.fillStyle = 'rgba(255, 224, 178, 0.45)';
          ctx.beginPath();
          ctx.arc(dx, dy, 2.6 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#5C2A14';
          ctx.beginPath();
          ctx.arc(dx, dy, 1.75 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Frilly White Lace Maid Headband (bold iconic silhouette with crisp dark outline + twin black satin bows so it pops on white backgrounds!)
    const isMysticHead = this.mysticAura || this.mode === 'fortuneBox' || this.sticksMonkOverride;
    if (this.accessories.maidHeadband && !isMysticHead) {
      ctx.save();
      ctx.translate(0, topY - 1 * s);

      // Tall scalloped white lace frill arch with crisp outline
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(29, 26, 23, 0.42)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-34 * s, 2 * s);
      const scallops = 7;
      for (let i = 0; i < scallops; i++) {
        const t0 = i / scallops;
        const t1 = (i + 1) / scallops;
        const tm = (t0 + t1) * 0.5;
        const x1 = lerp(-34 * s, 34 * s, t1);
        const xm = lerp(-34 * s, 34 * s, tm);
        const archM = -14 * s * Math.sin(tm * Math.PI) - 4 * s;
        const arch1 = -7 * s * Math.sin(t1 * Math.PI);
        ctx.quadraticCurveTo(xm, archM, x1, arch1);
      }
      ctx.lineTo(34 * s, 2 * s);
      ctx.quadraticCurveTo(0, -6 * s, -34 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate lace pleat stitch lines
      ctx.strokeStyle = 'rgba(29, 26, 23, 0.16)';
      ctx.lineWidth = 0.9 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 10 * s, -2 * s);
        ctx.lineTo(i * 11.5 * s, -9.5 * s + Math.abs(i) * 1.6 * s);
        ctx.stroke();
      }

      // Bold jet-black satin headband base
      ctx.strokeStyle = '#181617';
      ctx.lineWidth = 5.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-33 * s, 2.5 * s);
      ctx.quadraticCurveTo(0, -5.5 * s, 33 * s, 2.5 * s);
      ctx.stroke();

      // Twin cute black satin ribbon bows on left & right ends!
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 27 * s, -0.5 * s);
        ctx.rotate(side * 0.25);
        ctx.fillStyle = '#181617';
        ctx.beginPath();
        ctx.ellipse(-4.5 * s, 0, 4.5 * s, 2.8 * s, -0.2, 0, Math.PI * 2);
        ctx.ellipse(4.5 * s, 0, 4.5 * s, 2.8 * s, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, 1.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();
    }

    // Angry Ink-Spitting V-Eyebrows + comic anger vein mark + spitting ink puff!
    if (this.expressionOverride === 'angryInk') {
      ctx.save();
      ctx.strokeStyle = '#1D1A17';
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-25 * s, topY + 7 * s);
      ctx.lineTo(-4 * s, topY + 14 * s);
      ctx.moveTo(25 * s, topY + 7 * s);
      ctx.lineTo(4 * s, topY + 14 * s);
      ctx.stroke();

      // Pulsing comic red anger mark on upper-right forehead
      const pulse = 1 + Math.sin(this.time * 18) * 0.14;
      ctx.translate(halfW - 14 * s, topY + 12 * s);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-4 * s, -4 * s); ctx.quadraticCurveTo(-1 * s, -1 * s, -4 * s, 2 * s);
      ctx.moveTo(4 * s, -4 * s); ctx.quadraticCurveTo(1 * s, -1 * s, 4 * s, 2 * s);
      ctx.moveTo(-2 * s, -5 * s); ctx.quadraticCurveTo(0, -2 * s, 2 * s, -5 * s);
      ctx.moveTo(-2 * s, 3 * s); ctx.quadraticCurveTo(0, 0, 2 * s, 3 * s);
      ctx.stroke();
      ctx.restore();
    }

    // Diamond Earrings (sparkling faceted crystal drops!)
    if (this.accessories.diamondEarrings) {
      const swing = Math.max(-0.45, Math.min(0.45, Math.sin(this.time * 4.2) * 0.14 - this.headVx * 0.0006));
      const glint = 0.5 + 0.5 * Math.sin(this.time * 7);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * (halfW - 6 * s), botY);
        ctx.rotate(swing);
        // Silver post
        ctx.strokeStyle = '#DCE4EC';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 5 * s);
        ctx.stroke();
        // Faceted diamond shape
        ctx.fillStyle = '#E8F7FF';
        ctx.strokeStyle = '#7CC5E8';
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(0, 4 * s);
        ctx.lineTo(6.2 * s, 10 * s);
        ctx.lineTo(0, 18.5 * s);
        ctx.lineTo(-6.2 * s, 10 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Inner diamond facet lines
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.moveTo(-6 * s, 10 * s);
        ctx.lineTo(6 * s, 10 * s);
        ctx.moveTo(0, 4 * s);
        ctx.lineTo(0, 18 * s);
        ctx.stroke();
        // Animated 4-point sparkle glint
        ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + glint * 0.55})`;
        const r = (2.2 + glint * 2.2) * s;
        ctx.beginPath();
        ctx.moveTo(3 * s, 8 * s - r);
        ctx.lineTo(3 * s + r * 0.28, 8 * s - r * 0.28);
        ctx.lineTo(3 * s + r, 8 * s);
        ctx.lineTo(3 * s + r * 0.28, 8 * s + r * 0.28);
        ctx.lineTo(3 * s, 8 * s + r);
        ctx.lineTo(3 * s - r * 0.28, 8 * s + r * 0.28);
        ctx.lineTo(3 * s - r, 8 * s);
        ctx.lineTo(3 * s - r * 0.28, 8 * s - r * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    // ---- FAITHFUL BIG CONNECTED WHITE EYES ----
    const eyeY = topY + hh * 0.56;
    const eyeSep = 12 * s;
    const eyeRx = 14.5 * s * this.expr.eyeScale;
    const eyeRy = 18.2 * s * this.expr.eyeScale; // tall vertical ovals matching design sheet!

    const stretchDist = Math.hypot(this.headOffX, this.headOffY + this.REST_NECK);
    const isStretchedFar = stretchDist > 75;
    const isDizzy = this.dizzyTimer > 0;
    const isCrying = this.mode === 'cry';

    // Big tapered cartoon eyelashes (graceful pointed crescents on upper-outer eye rim!)
    if (this.accessories.eyelashes) {
      ctx.save();
      ctx.fillStyle = '#141210';
      [-1, 1].forEach((side) => {
        // 3 gracefully fanned tapered lashes from outer upper arc
        const specs = [
          { ang: -0.95, len: 12.5, bend: -0.45, baseW: 2.3 },
          { ang: -0.52, len: 14.0, bend: -0.35, baseW: 2.5 },
          { ang: -0.10, len: 11.5, bend: -0.25, baseW: 2.1 },
        ];
        specs.forEach((sp) => {
          const theta = side === 1 ? sp.ang : (Math.PI - sp.ang);
          const rx = eyeRx * 0.96;
          const ry = eyeRy * 0.96;
          const bx = side * eyeSep + Math.cos(theta) * rx;
          const by = eyeY + Math.sin(theta) * ry;
          const nx = -Math.sin(theta) * sp.baseW * 0.5 * s;
          const ny = Math.cos(theta) * sp.baseW * 0.5 * s;
          const tipTheta = theta + side * sp.bend;
          const tipX = bx + Math.cos(tipTheta) * sp.len * s;
          const tipY = by + Math.sin(tipTheta) * sp.len * s;
          const ctrlX = bx + Math.cos(theta) * sp.len * 0.55 * s;
          const ctrlY = by + Math.sin(theta) * sp.len * 0.55 * s;

          ctx.beginPath();
          ctx.moveTo(bx - nx, by - ny);
          ctx.quadraticCurveTo(ctrlX - nx * 0.4, ctrlY - ny * 0.4, tipX, tipY);
          ctx.quadraticCurveTo(ctrlX + nx * 0.4, ctrlY + ny * 0.4, bx + nx, by + ny);
          ctx.closePath();
          ctx.fill();
        });
      });
      ctx.restore();
    }

    // Clipped sclera mask (hidden during 😭 waterfall cry so no stray eye artifacts appear!)
    if (!isCrying) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(-eyeSep, eyeY, eyeRx, eyeRy, -0.05, 0, Math.PI * 2);
      ctx.ellipse(eyeSep, eyeY, eyeRx, eyeRy, 0.05, 0, Math.PI * 2);
      ctx.fillStyle = this.accessories.yellowEyes ? '#8CD658' : this.COLORS.white;
      ctx.fill();
      ctx.clip();

      const px = this.expr.pupilX * s;
      const py = this.expr.pupilY * s;
      const eatKind = (this.eatReaction && this.eatReaction.timer > 0) ? this.eatReaction.kind : null;

      if (this.happyPatTimer > 0 || eatKind === 'fav' || eatKind === 'ok') {
        // Blissful happy ^ ^ eyes while being head-patted or eating yummy food!
        ctx.strokeStyle = this.COLORS.black;
        ctx.lineWidth = 2.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-eyeSep, eyeY + 3 * s, 6.5 * s, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(eyeSep, eyeY + 3 * s, 6.5 * s, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (eatKind === 'sour') {
        // Tight > < cartoon squint eyes for super sour food!
        ctx.strokeStyle = this.COLORS.black;
        ctx.lineWidth = 2.8 * s;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeSep - 5.5 * s, eyeY - 4.5 * s);
        ctx.lineTo(-eyeSep + 4 * s, eyeY);
        ctx.lineTo(-eyeSep - 5.5 * s, eyeY + 4.5 * s);
        ctx.moveTo(eyeSep + 5.5 * s, eyeY - 4.5 * s);
        ctx.lineTo(eyeSep - 4 * s, eyeY);
        ctx.lineTo(eyeSep + 5.5 * s, eyeY + 4.5 * s);
        ctx.stroke();
      } else if (eatKind === 'weird') {
        // Blank deadpan - - eyes for dark cuisine!
        ctx.strokeStyle = this.COLORS.black;
        ctx.lineWidth = 2.8 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeSep - 5.5 * s, eyeY);
        ctx.lineTo(-eyeSep + 5.5 * s, eyeY);
        ctx.moveTo(eyeSep - 5.5 * s, eyeY);
        ctx.lineTo(eyeSep + 5.5 * s, eyeY);
        ctx.stroke();
      } else if (eatKind === 'spicy') {
        // Wide trembling pupils + teary shine for fiery spicy food!
        const jitX = Math.sin(this.time * 42) * 1.1 * s;
        const jitY = Math.cos(this.time * 37) * 0.9 * s;
        ctx.fillStyle = this.COLORS.black;
        ctx.beginPath();
        ctx.arc(-eyeSep + jitX, eyeY + jitY, 4.0 * s, 0, Math.PI * 2);
        ctx.arc(eyeSep + jitX, eyeY + jitY, 4.0 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-eyeSep - 1.5 * s + jitX, eyeY - 1.8 * s + jitY, 1.5 * s, 0, Math.PI * 2);
        ctx.arc(eyeSep - 1.5 * s + jitX, eyeY - 1.8 * s + jitY, 1.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(116, 192, 252, 0.92)';
        ctx.beginPath();
        ctx.ellipse(-eyeSep - 3 * s, eyeY + 6.5 * s, 4.2 * s, 2.2 * s, 0.2, 0, Math.PI * 2);
        ctx.ellipse(eyeSep + 3 * s, eyeY + 6.5 * s, 4.2 * s, 2.2 * s, -0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.mode === 'sleep') {
        ctx.strokeStyle = this.COLORS.black;
        ctx.lineWidth = 2.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-eyeSep, eyeY - 1 * s, 7 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(eyeSep, eyeY - 1 * s, 7 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else if (isDizzy) {
        ctx.strokeStyle = this.COLORS.black;
        ctx.lineWidth = 2.1 * s;
        [-eyeSep, eyeSep].forEach((cx) => {
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 3.5; a += 0.25) {
            const r = a * 0.82 * s;
            const x = cx + Math.cos(a + this.time * 12) * r;
            const y = eyeY + Math.sin(a + this.time * 12) * r;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      } else {
        const pRx = 3.2 * s * this.expr.pupilScale;
        const pRy = 5.6 * s * this.expr.pupilScale;
        const cross = this.crossEyeBlend || 0;
        const crossInward = cross * 6.4 * s;
        // While cross-eyed, keep subtle up/down/left/right tracking toward cursor!
        const gx = px * (1 - cross * 0.45);
        const gy = py * (1 - cross * 0.3);
        ctx.fillStyle = this.COLORS.black;
        ctx.beginPath();
        ctx.ellipse(-eyeSep + 1.5 * s + gx + crossInward, eyeY + gy, pRx, pRy, 0, 0, Math.PI * 2);
        ctx.ellipse(eyeSep - 1.5 * s + gx - crossInward, eyeY + gy, pRx, pRy, 0, 0, Math.PI * 2);
        ctx.fill();
        if (this.foodDragHover) {
          // Sparkly expectant highlight dots when food is hovering!
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-eyeSep + 0.5 * s + gx, eyeY - 2.2 * s + gy, 1.9 * s, 0, Math.PI * 2);
          ctx.arc(eyeSep - 2.5 * s + gx, eyeY - 2.2 * s + gy, 1.9 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const drawLid = (cx, closeAmt, tiltDir) => {
        if (closeAmt <= 0.01) return;
        ctx.save();
        // Clip strictly to this eye's own half so asymmetric/tilted eyelids (e.g. skeptical) NEVER bleed into the other eye!
        ctx.beginPath();
        if (cx < 0) ctx.rect(-eyeSep - eyeRx * 1.8, eyeY - eyeRy * 1.6, eyeSep + eyeRx * 1.8, eyeRy * 3.2);
        else ctx.rect(0, eyeY - eyeRy * 1.6, eyeSep + eyeRx * 1.8, eyeRy * 3.2);
        ctx.clip();

        ctx.translate(cx, eyeY - eyeRy);
        ctx.rotate(this.expr.lidTilt * tiltDir);
        const lidH = closeAmt * (eyeRy * 2.06);
        const topPad = eyeRy * 0.9;
        ctx.fillStyle = this.COLORS.orange;
        ctx.fillRect(-eyeRx * 1.6, -topPad, eyeRx * 3.2, lidH + topPad);
        if (closeAmt > 0.22) {
          ctx.strokeStyle = this.COLORS.black;
          ctx.lineWidth = Math.min(2.1, Math.max(1.3, closeAmt * 2.3)) * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-eyeRx * 1.1, lidH);
          ctx.lineTo(eyeRx * 1.1, lidH);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawLid(-eyeSep, this.expr.lidLeft, 1);
      drawLid(eyeSep, this.expr.lidRight, -1);

      ctx.restore();
    }

    if (isCrying) {
      // Iconic 😭 wide flaring sky-blue waterfall streams with animated flowing foam streaks!
      ctx.save();
      const flow = (this.time * 48) % 16;
      [-1, 1].forEach((side) => {
        const startX = side * (eyeSep + 1 * s);
        const startY = eyeY + 2 * s;
        const grad = ctx.createLinearGradient(startX, startY, startX, startY + 64 * s);
        grad.addColorStop(0, 'rgba(130, 224, 255, 0.92)');
        grad.addColorStop(0.6, 'rgba(42, 178, 255, 0.88)');
        grad.addColorStop(1, 'rgba(42, 178, 255, 0.15)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(startX - 5 * s, startY);
        ctx.lineTo(startX + 5 * s, startY);
        ctx.quadraticCurveTo(startX + side * 9 * s, startY + 32 * s, startX + side * 12 * s + 6 * s, startY + 66 * s);
        ctx.lineTo(startX + side * 12 * s - 8 * s, startY + 66 * s);
        ctx.quadraticCurveTo(startX + side * 5 * s - 4 * s, startY + 32 * s, startX - 5 * s, startY);
        ctx.closePath();
        ctx.fill();

        // Flowing white waterfall highlight streaks
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.6 * s;
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const fy = startY + ((flow + k * 18) % 52) * s;
          const fx = startX + side * ((fy - startY) * 0.15);
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + side * 1.4 * s, fy + 8 * s);
          ctx.stroke();
        }
      });

      // Thick sad drooping closed-eye arcs on top of the waterfalls (just like 😭!)
      ctx.strokeStyle = '#1D1A17';
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-eyeSep - 11 * s, eyeY + 3 * s);
      ctx.quadraticCurveTo(-eyeSep, eyeY - 3 * s, -eyeSep + 8 * s, eyeY - 2 * s);
      ctx.moveTo(eyeSep + 11 * s, eyeY + 3 * s);
      ctx.quadraticCurveTo(eyeSep, eyeY - 3 * s, eyeSep - 8 * s, eyeY - 2 * s);
      ctx.stroke();
      ctx.restore();
    }

    if (isStretchedFar || (this.mode === 'typing' && this.typingIntensity > 0.65 && !this.isDragging)) {
      ctx.fillStyle = '#5CC8FF';
      ctx.beginPath();
      const sx = halfW * 0.68;
      const sy = topY + 12 * s + Math.sin(this.time * 8) * 2 * s;
      ctx.moveTo(sx, sy - 5.5 * s);
      ctx.quadraticCurveTo(sx + 4.5 * s, sy + 2 * s, sx, sy + 5.5 * s);
      ctx.quadraticCurveTo(sx - 4.5 * s, sy + 2 * s, sx, sy - 5.5 * s);
      ctx.fill();
    }

    // Soft rosy cartoon blush cheeks (or fiery spicy red / anime gloom lines!)
    const eatKindFace = (this.eatReaction && this.eatReaction.timer > 0) ? this.eatReaction.kind : null;
    if (eatKindFace === 'weird') {
      // Classic anime blue gloom lines on top of forehead!
      ctx.save();
      ctx.strokeStyle = 'rgba(72, 108, 178, 0.72)';
      ctx.lineWidth = 2.0 * s;
      ctx.lineCap = 'round';
      for (let g = -2; g <= 2; g++) {
        ctx.beginPath();
        ctx.moveTo(g * 6.5 * s, topY + 3 * s);
        ctx.lineTo(g * 6.5 * s, topY + 15 * s);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (this.accessories.blush || this.happyPatTimer > 0 || eatKindFace === 'fav' || eatKindFace === 'ok' || eatKindFace === 'spicy') {
      ctx.save();
      ctx.fillStyle = eatKindFace === 'spicy' ? 'rgba(235, 52, 42, 0.76)' : 'rgba(255, 132, 152, 0.58)';
      ctx.beginPath();
      ctx.ellipse(-eyeSep - 16 * s, eyeY + 13 * s, 7.5 * s, 4.2 * s, -0.1, 0, Math.PI * 2);
      ctx.ellipse(eyeSep + 16 * s, eyeY + 13 * s, 7.5 * s, 4.2 * s, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---- ANIMATED WHITE SAUSAGE LIPS (香肠嘴：笑/哭/说话时白色外嘴唇都跟着嘴形弯动！) ----
    const open = this.expr.mouthOpen;
    const puff = this.expr.mouthPuff;
    const lipBob = this.isTalking ? Math.sin(this.talkPhase * 1.1) * 1.4 * s : 0;
    const mouthY = eyeY + 25.5 * s + lipBob;
    const mRx = (15.8 - open * 2.4 + Math.sin(this.talkPhase * 0.6) * (this.isTalking ? 1.2 : 0)) * s;
    const mRy = (6.3 + open * 4.4 + puff * 1.2) * s;

    const eatSmileReady = eatKindFace === 'fav' && (this.eatReaction.maxTimer - this.eatReaction.timer) >= 0.52;
    const isBigSmile = (this.mode === 'offwork' || this.mode === 'heart' || this.happyPatTimer > 0 || eatSmileReady) && !this.isTalking;

    if (isBigSmile) {
      // Plump curved smiling white sausage lips matching the curved smile!
      ctx.save();
      ctx.strokeStyle = this.COLORS.white;
      ctx.lineWidth = 11.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, mouthY - 4.2 * s, 9.2 * s, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
      ctx.restore();
    } else if (isCrying) {
      // Plump downturned frowning white sausage lips!
      ctx.save();
      ctx.strokeStyle = this.COLORS.white;
      ctx.lineWidth = 11.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, mouthY + 5.8 * s, 8.8 * s, 1.18 * Math.PI, 1.82 * Math.PI);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = this.COLORS.white;
      ctx.beginPath();
      ctx.ellipse(0, mouthY, mRx, mRy, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dapper curled gentleman mustache right above the sausage lips!
    if (this.accessories.mustache) {
      const my = mouthY - mRy - 0.5 * s;
      ctx.save();
      ctx.fillStyle = '#1D1816';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(0, my + 1.5 * s);
        ctx.bezierCurveTo(side * 5 * s, my - 5 * s, side * 15 * s, my - 3 * s, side * 20 * s, my - 5.5 * s);
        ctx.bezierCurveTo(side * 22 * s, my - 6.5 * s, side * 20 * s, my + 2.5 * s, side * 12 * s, my + 3.8 * s);
        ctx.bezierCurveTo(side * 6 * s, my + 4.5 * s, side * 2 * s, my + 2.5 * s, 0, my + 1.5 * s);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    if (this.mode === 'blep') {
      // Cheeky pink tongue sticking out of the sausage mouth ("准备使坏 / 是时候忘本了" meme!)
      ctx.fillStyle = this.COLORS.black;
      ctx.beginPath();
      ctx.roundRect(-7.5 * s, mouthY - 1.5 * s, 15 * s, 3 * s, 1.5 * s);
      ctx.fill();
      const wag = Math.sin(this.time * 9) * 1.4 * s;
      ctx.fillStyle = '#F28B9F';
      ctx.strokeStyle = '#C95E74';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(-4.8 * s, mouthY + 0.5 * s);
      ctx.quadraticCurveTo(-5.2 * s + wag, mouthY + 13 * s, wag, mouthY + 13.5 * s);
      ctx.quadraticCurveTo(5.2 * s + wag, mouthY + 13 * s, 4.8 * s, mouthY + 0.5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Center tongue crease
      ctx.beginPath();
      ctx.moveTo(wag * 0.4, mouthY + 3 * s);
      ctx.lineTo(wag * 0.85, mouthY + 10 * s);
      ctx.stroke();
    } else if (isCrying) {
      // Sad downturned frown arc aligned cleanly inside the curved white lips!
      ctx.strokeStyle = this.COLORS.black;
      ctx.lineWidth = 2.5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, mouthY + 5.8 * s, 8.8 * s, 1.22 * Math.PI, 1.78 * Math.PI);
      ctx.stroke();
    } else if (isBigSmile) {
      // Cheerful curved smile aligned cleanly inside the curved white lips!
      ctx.strokeStyle = this.COLORS.black;
      ctx.lineWidth = 2.5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, mouthY - 4.2 * s, 9.2 * s, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (this.expr.mouthSmile > 0.25 && this.expr.mouthOpen < 0.2) {
      const sm = this.expr.mouthSmile;
      ctx.strokeStyle = this.COLORS.black;
      ctx.lineWidth = 2.4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.2 * s, mouthY + 0.8 * sm * s);
      ctx.quadraticCurveTo(1.5 * s, mouthY + 1.8 * sm * s, 7.6 * s, mouthY - 2.6 * sm * s);
      ctx.stroke();
    } else {
      const open = this.expr.mouthOpen;
      const innerRx = (7.8 - open * 2.0) * s;
      const innerRy = (1.35 + open * 3.6) * s;
      ctx.fillStyle = this.COLORS.black;
      ctx.beginPath();
      ctx.roundRect(-innerRx, mouthY - innerRy, innerRx * 2, innerRy * 2, innerRy);
      ctx.fill();
    }

    const tempRole = this.isTempRoleActive();

    // ---- OVERSIZED STYLISH GLASSES (generously frames QiYu's big white eyes!) ----
    if (!tempRole && this.accessories.glasses) {
      const lensX = 20.5 * s;
      const lensRx = 18.0 * s;
      const lensRy = 19.2 * s;
      ctx.save();
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 2.8 * s;
      ctx.lineCap = 'round';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';

      // Left & right oversized oval lenses (cleanly separated!)
      ctx.beginPath();
      ctx.ellipse(-lensX, eyeY, lensRx, lensRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(lensX, eyeY, lensRx, lensRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle glass lens sheen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(-lensX, eyeY, lensRx * 0.72, -Math.PI * 0.78, -Math.PI * 0.52);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lensX, eyeY, lensRx * 0.72, -Math.PI * 0.78, -Math.PI * 0.52);
      ctx.stroke();

      // Arched bridge & temples
      ctx.strokeStyle = '#1A1816';
      ctx.lineWidth = 2.8 * s;
      ctx.beginPath();
      ctx.moveTo(-lensX + lensRx, eyeY - 2 * s);
      ctx.quadraticCurveTo(0, eyeY - 6 * s, lensX - lensRx, eyeY - 2 * s);
      ctx.moveTo(-lensX - lensRx, eyeY - 2 * s);
      ctx.lineTo(-halfW + 1 * s, eyeY - 3 * s);
      ctx.moveTo(lensX + lensRx, eyeY - 2 * s);
      ctx.lineTo(halfW - 1 * s, eyeY - 3 * s);
      ctx.stroke();
      ctx.restore();
    }

    // ---- OVERSIZED COOL SUNGLASSES (bold statement shades covering the giant eyes!) ----
    if (!tempRole && this.accessories.sunglasses) {
      const shadeW = 35 * s;
      const shadeH = 28 * s;
      const gap = 3.5 * s;
      const topBarY = eyeY - 14.5 * s;
      ctx.save();

      // Sleek full-width top brow bar
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.roundRect(-gap - shadeW - 3 * s, topBarY, (gap + shadeW + 3 * s) * 2, 5.5 * s, 2.8 * s);
      ctx.fill();

      // Left & right large dark wayfarer lenses with subtle gradient
      const lensGrad = ctx.createLinearGradient(0, topBarY, 0, topBarY + shadeH);
      lensGrad.addColorStop(0, '#1D1D20');
      lensGrad.addColorStop(1, '#08080A');
      ctx.fillStyle = lensGrad;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.8 * s;

      // Left lens
      ctx.beginPath();
      ctx.roundRect(-gap - shadeW, topBarY + 1.5 * s, shadeW, shadeH, [5 * s, 5 * s, 12 * s, 11 * s]);
      ctx.fill();
      ctx.stroke();

      // Right lens
      ctx.beginPath();
      ctx.roundRect(gap, topBarY + 1.5 * s, shadeW, shadeH, [5 * s, 5 * s, 11 * s, 12 * s]);
      ctx.fill();
      ctx.stroke();

      // Temples reaching head sides
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.moveTo(-gap - shadeW - 2 * s, topBarY + 3 * s);
      ctx.lineTo(-halfW + 1 * s, topBarY + 2 * s);
      ctx.moveTo(gap + shadeW + 2 * s, topBarY + 3 * s);
      ctx.lineTo(halfW - 1 * s, topBarY + 2 * s);
      ctx.stroke();

      // Crisp diagonal reflection stripes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 3.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-gap - shadeW + 8 * s, topBarY + 20 * s);
      ctx.lineTo(-gap - shadeW + 19 * s, topBarY + 7 * s);
      ctx.moveTo(gap + 8 * s, topBarY + 20 * s);
      ctx.lineTo(gap + 19 * s, topBarY + 7 * s);
      ctx.stroke();
      ctx.restore();
    }

    // ---- REFINED HATS ----
    if (!tempRole && this.accessories.bucketHat && !(this.mysticAura || this.mode === 'fortuneBox')) {
      // Refined structured beige/sage bucket hat with stitching, ribbon band & mini brand tag!
      ctx.save();
      ctx.translate(0, topY + 3 * s);

      // Soft cast shadow on top of head
      ctx.fillStyle = 'rgba(29, 26, 23, 0.12)';
      ctx.beginPath();
      ctx.ellipse(0, 2 * s, 38 * s, 5 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sloped curved brim (back & front layered)
      const brimGrad = ctx.createLinearGradient(0, -4 * s, 0, 10 * s);
      brimGrad.addColorStop(0, '#E9DFC9');
      brimGrad.addColorStop(1, '#D7C8A9');
      ctx.fillStyle = brimGrad;
      ctx.strokeStyle = '#A89674';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-30 * s, -4 * s);
      ctx.quadraticCurveTo(-46 * s, 2 * s, -42 * s, 8 * s);
      ctx.quadraticCurveTo(0, 13 * s, 42 * s, 8 * s);
      ctx.quadraticCurveTo(46 * s, 2 * s, 30 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle brim stitch curve
      ctx.strokeStyle = 'rgba(130, 112, 82, 0.35)';
      ctx.lineWidth = 1 * s;
      ctx.setLineDash([2.5 * s, 2.5 * s]);
      ctx.beginPath();
      ctx.moveTo(-37 * s, 5 * s);
      ctx.quadraticCurveTo(0, 10 * s, 37 * s, 5 * s);
      ctx.stroke();
      ctx.setLineDash([]);

      // Structured tapered crown
      const crownGrad = ctx.createLinearGradient(-24 * s, -28 * s, 24 * s, 0);
      crownGrad.addColorStop(0, '#F5EFE0');
      crownGrad.addColorStop(0.55, '#EBE2CC');
      crownGrad.addColorStop(1, '#D7C9AC');
      ctx.fillStyle = crownGrad;
      ctx.strokeStyle = '#A89674';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-29 * s, -2 * s);
      ctx.lineTo(-22 * s, -24 * s);
      ctx.quadraticCurveTo(0, -29 * s, 22 * s, -24 * s);
      ctx.lineTo(29 * s, -2 * s);
      ctx.quadraticCurveTo(0, 2 * s, -29 * s, -2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Deep olive ribbon band around crown base
      ctx.fillStyle = '#2E473B';
      ctx.beginPath();
      ctx.moveTo(-27.5 * s, -7 * s);
      ctx.quadraticCurveTo(0, -3.5 * s, 27.5 * s, -7 * s);
      ctx.lineTo(29 * s, -1.8 * s);
      ctx.quadraticCurveTo(0, 2 * s, -29 * s, -1.8 * s);
      ctx.closePath();
      ctx.fill();

      // Tiny terracotta woven label on left side of band
      ctx.fillStyle = '#E25A2B';
      ctx.beginPath();
      ctx.roundRect(-17 * s, -6.2 * s, 8 * s, 4.4 * s, 1 * s);
      ctx.fill();
      ctx.restore();
    }

    if (!tempRole && this.accessories.chefHat && !(this.mysticAura || this.mode === 'fortuneBox')) {
      // Sculptural French chef toque with soft volumetric pleats & structured band!
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      ctx.rotate(-0.08);

      // Soft shadow on head
      ctx.fillStyle = 'rgba(29, 26, 23, 0.1)';
      ctx.beginPath();
      ctx.ellipse(0, 1.5 * s, 26 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric pleated toque puff
      const puffGrad = ctx.createRadialGradient(-6 * s, -32 * s, 4 * s, 0, -24 * s, 32 * s);
      puffGrad.addColorStop(0, '#FFFFFF');
      puffGrad.addColorStop(0.75, '#F5F2EC');
      puffGrad.addColorStop(1, '#E2DDD4');
      ctx.fillStyle = puffGrad;
      ctx.strokeStyle = '#CFC9BF';
      ctx.lineWidth = 1.4 * s;

      ctx.beginPath();
      ctx.moveTo(-23 * s, -14 * s);
      ctx.bezierCurveTo(-36 * s, -20 * s, -32 * s, -38 * s, -15 * s, -36 * s);
      ctx.bezierCurveTo(-12 * s, -48 * s, 12 * s, -48 * s, 15 * s, -36 * s);
      ctx.bezierCurveTo(32 * s, -38 * s, 36 * s, -20 * s, 23 * s, -14 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate vertical pleat folds inside the toque
      ctx.strokeStyle = 'rgba(180, 172, 160, 0.65)';
      ctx.lineWidth = 1.3 * s;
      ctx.lineCap = 'round';
      [-11, -3.5, 4, 11.5].forEach((px) => {
        ctx.beginPath();
        ctx.moveTo(px * s, -15 * s);
        ctx.quadraticCurveTo(px * 1.15 * s, -24 * s, px * 0.9 * s, -32 * s);
        ctx.stroke();
      });

      // Structured crisp headband
      const bandGrad = ctx.createLinearGradient(-23 * s, 0, 23 * s, 0);
      bandGrad.addColorStop(0, '#EFECE6');
      bandGrad.addColorStop(0.45, '#FFFFFF');
      bandGrad.addColorStop(1, '#E6E1D8');
      ctx.fillStyle = bandGrad;
      ctx.strokeStyle = '#CFC9BF';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-23 * s, -15 * s);
      ctx.quadraticCurveTo(0, -13 * s, 23 * s, -15 * s);
      ctx.lineTo(24.5 * s, 0);
      ctx.quadraticCurveTo(0, 3 * s, -24.5 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle double stitch trim on band
      ctx.strokeStyle = 'rgba(180, 172, 160, 0.5)';
      ctx.lineWidth = 1.0 * s;
      ctx.beginPath();
      ctx.moveTo(-23.5 * s, -3.5 * s);
      ctx.quadraticCurveTo(0, -1 * s, 23.5 * s, -3.5 * s);
      ctx.stroke();
      ctx.restore();
    }

    // ---- CHRISTMAS HEAD ACCESSORIES (Elf Hat, Reindeer Antlers, Rudolph Nose, Santa Beard) ----
    if (this.accessories.elfHat && !tempRole) {
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      // Pointy emerald green elf cone
      ctx.fillStyle = '#2A8F4A';
      ctx.beginPath();
      ctx.moveTo(-26 * s, 2 * s);
      ctx.quadraticCurveTo(-8 * s, -36 * s, 26 * s, -30 * s);
      ctx.quadraticCurveTo(18 * s, -10 * s, 26 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      // Red jagged cuff trim
      ctx.fillStyle = '#D9382E';
      ctx.beginPath();
      ctx.moveTo(-28 * s, 4 * s);
      ctx.lineTo(-20 * s, -6 * s);
      ctx.lineTo(-10 * s, 4 * s);
      ctx.lineTo(0, -6 * s);
      ctx.lineTo(10 * s, 4 * s);
      ctx.lineTo(20 * s, -6 * s);
      ctx.lineTo(28 * s, 4 * s);
      ctx.lineTo(26 * s, 8 * s);
      ctx.lineTo(-26 * s, 8 * s);
      ctx.closePath();
      ctx.fill();
      // Tiny gold jingle bell at tip
      ctx.fillStyle = '#F7C948';
      ctx.beginPath();
      ctx.arc(27 * s, -29 * s, 4.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.accessories.reindeerAntlers && !tempRole) {
      ctx.save();
      ctx.translate(0, topY + 3 * s);
      ctx.strokeStyle = '#7A4A28';
      ctx.lineWidth = 4.6 * s;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 16 * s, 0);
        ctx.quadraticCurveTo(side * 26 * s, -16 * s, side * 30 * s, -34 * s);
        ctx.moveTo(side * 23 * s, -15 * s);
        ctx.lineTo(side * 14 * s, -25 * s);
        ctx.moveTo(side * 27 * s, -24 * s);
        ctx.lineTo(side * 38 * s, -27 * s);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (this.accessories.reindeerNose && !tempRole) {
      // Glowing shiny red Rudolph nose right between eyes & mouth!
      const ny = topY + hh * 0.72;
      ctx.save();
      ctx.fillStyle = '#E62E2D';
      ctx.shadowColor = 'rgba(230, 46, 45, 0.55)';
      ctx.shadowBlur = 8 * s;
      ctx.beginPath();
      ctx.arc(0, ny, 6.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(-2 * s, ny - 2 * s, 1.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.accessories.santaBeard && !tempRole) {
      // Compact, fluffy Santa beard tucked cleanly below the mouth so clothes underneath stay clearly visible!
      const beardTop = mouthY + 6.5 * s;
      ctx.save();
      ctx.translate(0, beardTop);
      ctx.rotate(Math.sin(this.time * 2.1) * 0.022);
      ctx.scale(0.66, 0.52);

      // Soft drop shadow
      ctx.fillStyle = 'rgba(130, 48, 22, 0.14)';
      ctx.beginPath();
      ctx.moveTo(-27 * s, 2 * s);
      ctx.bezierCurveTo(-34 * s, 16 * s, -26 * s, 36 * s, 0, 48 * s);
      ctx.bezierCurveTo(26 * s, 36 * s, 34 * s, 16 * s, 27 * s, 2 * s);
      ctx.closePath();
      ctx.fill();

      // Scalloped fluffy Santa beard silhouette
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E6DFD3';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.moveTo(-26 * s, -3 * s);
      ctx.quadraticCurveTo(-12 * s, 3 * s, 0, 1.5 * s);
      ctx.quadraticCurveTo(12 * s, 3 * s, 26 * s, -3 * s);
      ctx.bezierCurveTo(35 * s, 2 * s, 35 * s, 14 * s, 27 * s, 19 * s);
      ctx.bezierCurveTo(31 * s, 28 * s, 23 * s, 38 * s, 13 * s, 38 * s);
      ctx.bezierCurveTo(10 * s, 46 * s, -10 * s, 46 * s, -13 * s, 38 * s);
      ctx.bezierCurveTo(-23 * s, 38 * s, -31 * s, 28 * s, -27 * s, 19 * s);
      ctx.bezierCurveTo(-35 * s, 14 * s, -35 * s, 2 * s, -26 * s, -3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle curly plush texture arcs
      ctx.strokeStyle = 'rgba(220, 212, 198, 0.65)';
      ctx.lineWidth = 1.8 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-11 * s, 17 * s, 6.2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11 * s, 17 * s, 6.2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 28 * s, 7.0 * s, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();

      ctx.restore();
    }

    // Custom player-drawn Face & Head accessories (auto-compatible with BOTH legacy 220px & new 280px studio canvases!)
    if (!tempRole && this.customOutfits) {
      const faceImg = this.getCustomOutfitImage('face');
      if (faceImg) {
        ctx.save();
        ctx.translate(0, eyeY);
        const isLegacyFace = faceImg.naturalWidth > 0 && faceImg.naturalWidth <= 230;
        const fw = (isLegacyFace ? 114 : 136) * s;
        const fh = fw * (isLegacyFace ? (140 / 220) : (180 / 260));
        ctx.drawImage(faceImg, -fw * 0.5, -fh * 0.5, fw, fh);
        ctx.restore();
      }
      const headImg = this.getCustomOutfitImage('head');
      if (headImg) {
        ctx.save();
        ctx.translate(0, topY + 2 * s);
        const isLegacyHead = headImg.naturalWidth > 0 && headImg.naturalWidth <= 240;
        const hw2 = (isLegacyHead ? 142 : 180) * s;
        const hh2 = hw2 * (isLegacyHead ? (200 / 220) : (240 / 280));
        const anchorY = isLegacyHead ? 0.66 : (148 / 240);
        ctx.drawImage(headImg, -hw2 * 0.5, -hh2 * anchorY, hw2, hh2);
        ctx.restore();
      }
    }

    // Detailed Sculpted Purple Mystic Witch Hat (during Fortune/Oracle OR worn from wardrobe!)
    const showWitchHat = !this.sticksMonkOverride && !this.accessories.vendorApron && (this.mysticFade > 0.01 || (!tempRole && !!this.accessories.witchHat));
    const hatFade = (this.accessories.witchHat && !tempRole) ? 1.0 : this.mysticFade;

    // Festive Birthday Party Hat (auto-worn on user's birthday or Dec 2 QiYu birthday!)
    if (this.birthdayHatOverride && !showWitchHat && !tempRole) {
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      ctx.rotate(-0.08 + Math.sin(this.time * 3.0) * 0.04);
      // Cone body
      ctx.fillStyle = '#FF7A59';
      ctx.beginPath();
      ctx.moveTo(-22 * s, 0);
      ctx.lineTo(0, -44 * s);
      ctx.lineTo(22 * s, 0);
      ctx.closePath();
      ctx.fill();
      // Diagonal festive cream stripes
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#FFF5D6';
      ctx.lineWidth = 5.2 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo((-28 + i * 14) * s, 4 * s);
        ctx.lineTo((10 + i * 14) * s, -46 * s);
        ctx.stroke();
      }
      ctx.restore();
      // Ruffled rim dots
      ctx.fillStyle = '#FBBF24';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * 6.5 * s, 0, 3.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Fluffy pom-pom on top
      ctx.fillStyle = '#FFE484';
      ctx.beginPath();
      ctx.arc(0, -45 * s, 6.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (showWitchHat) {
      ctx.save();
      ctx.globalAlpha = hatFade;
      ctx.translate(0, topY + 3 * s - (1 - hatFade) * 14 * s);
      const hatScale = 0.85 + 0.15 * hatFade;
      ctx.scale(hatScale, hatScale);
      ctx.rotate(-0.07 + Math.sin(this.time * 2.4) * 0.022);

      // Sweeping wavy velvet brim with deep shadow underside & delicate gold rim
      const brimGrad = ctx.createLinearGradient(-52 * s, -4 * s, 52 * s, 8 * s);
      brimGrad.addColorStop(0, '#2E1065');
      brimGrad.addColorStop(0.35, '#5B21B6');
      brimGrad.addColorStop(0.65, '#6D28D9');
      brimGrad.addColorStop(1, '#2E1065');
      ctx.fillStyle = brimGrad;
      ctx.strokeStyle = '#1E0A3C';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-50 * s, 2 * s);
      ctx.bezierCurveTo(-34 * s, -12 * s, 34 * s, -12 * s, 52 * s, 0);
      ctx.bezierCurveTo(38 * s, 14 * s, -36 * s, 14 * s, -50 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate golden thread trim along front edge of brim
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.moveTo(-46 * s, 3 * s);
      ctx.bezierCurveTo(-24 * s, 12 * s, 26 * s, 12 * s, 48 * s, 1 * s);
      ctx.stroke();

      // Tall sculpted S-curve wizard spire with authentic soft cloth folds
      const coneGrad = ctx.createLinearGradient(-24 * s, -62 * s, 28 * s, 0);
      coneGrad.addColorStop(0, '#8B5CF6');
      coneGrad.addColorStop(0.45, '#5B21B6');
      coneGrad.addColorStop(1, '#2E1065');
      ctx.fillStyle = coneGrad;
      ctx.strokeStyle = '#1E0A3C';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-27 * s, 0);
      ctx.bezierCurveTo(-24 * s, -22 * s, -14 * s, -46 * s, 8 * s, -62 * s);
      ctx.quadraticCurveTo(22 * s, -58 * s, 35 * s, -38 * s);
      ctx.quadraticCurveTo(21 * s, -42 * s, 12 * s, -34 * s);
      ctx.bezierCurveTo(22 * s, -22 * s, 25 * s, -10 * s, 27 * s, 0);
      ctx.quadraticCurveTo(0, 6 * s, -27 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft purple cloth fold highlight crease on crown
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.42)';
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14 * s, -18 * s);
      ctx.quadraticCurveTo(-2 * s, -26 * s, 11 * s, -22 * s);
      ctx.moveTo(-9 * s, -34 * s);
      ctx.quadraticCurveTo(2 * s, -40 * s, 13 * s, -37 * s);
      ctx.stroke();

      // Plush plum satin ribbon band + golden ornate buckle
      ctx.strokeStyle = '#3B0764';
      ctx.lineWidth = 7.4 * s;
      ctx.beginPath();
      ctx.moveTo(-25.5 * s, -2 * s);
      ctx.quadraticCurveTo(0, 4.5 * s, 25.5 * s, -2 * s);
      ctx.stroke();

      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-25.5 * s, -5.2 * s);
      ctx.quadraticCurveTo(0, 1.2 * s, 25.5 * s, -5.2 * s);
      ctx.moveTo(-25.5 * s, 1.2 * s);
      ctx.quadraticCurveTo(0, 7.6 * s, 25.5 * s, 1.2 * s);
      ctx.stroke();

      // Golden square buckle in center of hatband
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.roundRect(-6 * s, -3.5 * s, 12 * s, 9 * s, 2 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3B0764';
      ctx.fillRect(-2.6 * s, -0.8 * s, 5.2 * s, 3.6 * s);

      // Tiny golden constellation stars on crown
      ctx.fillStyle = '#FEF08A';
      const starPts = [[-8, -28, 2.2], [5, -42, 1.9], [-2, -16, 1.5], [16, -45, 1.6]];
      for (const [sx, sy, sr] of starPts) {
        ctx.beginPath();
        ctx.arc(sx * s, sy * s, sr * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Little dangling golden 4-point star charm swinging from the crooked hat tip!
      const tipSwing = Math.sin(this.time * 3.2) * 2.2 * s;
      const charmX = 35 * s + tipSwing;
      const charmY = -27 * s;
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath();
      ctx.moveTo(35 * s, -38 * s);
      ctx.lineTo(charmX, charmY);
      ctx.stroke();

      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rad = k % 2 === 0 ? 4.4 * s : 1.7 * s;
        const px = charmX + Math.cos(a) * rad;
        const py = charmY + Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    } else if (!tempRole && this.accessories.santaHat) {
      ctx.save();
      ctx.translate(0, topY + 1 * s);
      ctx.rotate(0.08);
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.moveTo(-28 * s, 0);
      ctx.quadraticCurveTo(-8 * s, -44 * s, 32 * s, -24 * s);
      ctx.quadraticCurveTo(18 * s, -12 * s, 26 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-32 * s, -6 * s, 64 * s, 11 * s, 5.5 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(34 * s, -22 * s, 7.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (!tempRole && this.accessories.doubleBuns) {
      // Refined cute Chinese-style double space buns (双丸子头) nestled snugly on T-head corners!
      const sway = Math.sin(this.time * 3.6) * 2.4 * s;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * (halfW - 18 * s), topY + 1 * s);
        ctx.rotate(side * 0.22);

        // Twin delicate fluttering crimson ribbons behind the bun
        ctx.strokeStyle = '#D91E2A';
        ctx.lineWidth = 2.0 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side * 6 * s, -2 * s);
        ctx.quadraticCurveTo(side * 15 * s + sway, 6 * s, side * 12 * s + sway * 1.2, 16 * s);
        ctx.moveTo(side * 4 * s, -1 * s);
        ctx.quadraticCurveTo(side * 11 * s + sway * 0.8, 8 * s, side * 7 * s + sway, 18 * s);
        ctx.stroke();

        // Soft plump espresso-brown hair bun nestled directly onto head
        const bg = ctx.createRadialGradient(-3 * s, -12 * s, 2 * s, 0, -9 * s, 13 * s);
        bg.addColorStop(0, '#4A3933');
        bg.addColorStop(0.65, '#2C211E');
        bg.addColorStop(1, '#1A1311');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(0, -9 * s, 11.5 * s, 10.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        // Delicate glossy hair sheen
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.arc(-1 * s, -10 * s, 6.5 * s, -Math.PI * 0.78, -Math.PI * 0.35);
        ctx.stroke();

        // Neat crimson-and-gold silk hairband collar hugging the base of the bun
        ctx.fillStyle = '#C81927';
        ctx.strokeStyle = '#F5C451';
        ctx.lineWidth = 1.1 * s;
        ctx.beginPath();
        ctx.roundRect(-10.5 * s, -4.5 * s, 21 * s, 4.8 * s, 2.4 * s);
        ctx.fill();
        ctx.stroke();

        // Tiny golden pearl accent in center of band
        ctx.fillStyle = '#FFF2B2';
        ctx.beginPath();
        ctx.arc(0, -2.1 * s, 1.9 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    }

    if (!tempRole && this.accessories.cnyHat && !(this.mysticAura || this.mode === 'fortuneBox')) {
      // Upgraded Festive Chinese New Year Velvet Cap with plush cream fur trim & gold ingot medallion!
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      // Rich crimson velvet dome
      const hg = ctx.createLinearGradient(-28 * s, -30 * s, 28 * s, 0);
      hg.addColorStop(0, '#E02431');
      hg.addColorStop(0.5, '#BA1320');
      hg.addColorStop(1, '#8A0C16');
      ctx.fillStyle = hg;
      ctx.strokeStyle = '#F2C14E';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-30 * s, -2 * s);
      ctx.bezierCurveTo(-30 * s, -32 * s, 30 * s, -32 * s, 30 * s, -2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plush warm-white fur brim (super cozy New Year vibe!)
      ctx.fillStyle = '#FFF9F0';
      ctx.strokeStyle = '#E6DAC8';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.roundRect(-34 * s, -7 * s, 68 * s, 10 * s, 5 * s);
      ctx.fill();
      ctx.stroke();

      // Gold embroidered medallion on front
      ctx.fillStyle = '#F7C948';
      ctx.strokeStyle = '#B87D14';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.arc(0, -14 * s, 6.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C81927';
      ctx.beginPath();
      ctx.roundRect(-2.2 * s, -16.2 * s, 4.4 * s, 4.4 * s, 0.8 * s);
      ctx.fill();

      // Gold top knot + swaying red silk tassel
      const tSway = Math.sin(this.time * 3.8) * 3 * s;
      ctx.fillStyle = '#F7C948';
      ctx.beginPath();
      ctx.arc(0, -26 * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D91E2A';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -26 * s);
      ctx.quadraticCurveTo(13 * s, -23 * s, 16 * s + tSway, -12 * s);
      ctx.stroke();
      ctx.restore();
    }

    if (!tempRole && this.accessories.headBow && !(this.mysticAura || this.mode === 'fortuneBox')) {
      // Oversized cute satin ribbon bow on top of the T-head!
      ctx.save();
      ctx.translate(0, topY - 1 * s);
      ctx.fillStyle = '#FF5D8F';
      ctx.strokeStyle = '#C93664';
      ctx.lineWidth = 1.4 * s;
      // Left & right plump loops
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(side * 10 * s, -22 * s, side * 32 * s, -16 * s, side * 26 * s, 0);
        ctx.bezierCurveTo(side * 22 * s, 10 * s, side * 8 * s, 6 * s, 0, 2 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Inner crease
        ctx.beginPath();
        ctx.moveTo(side * 6 * s, -1 * s);
        ctx.lineTo(side * 16 * s, -4 * s);
        ctx.stroke();
      });
      // Center satin knot
      ctx.fillStyle = '#FF7AA2';
      ctx.beginPath();
      ctx.roundRect(-6 * s, -6 * s, 12 * s, 11 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!tempRole && this.accessories.crown && !(this.mysticAura || this.mode === 'fortuneBox')) {
      // Crisp royal gold crown perched cleanly on top of the T-head (100% visible on both light & dark desktops!)
      ctx.save();
      ctx.translate(0, topY - 1 * s);
      const cg = ctx.createLinearGradient(-20 * s, -26 * s, 20 * s, 0);
      cg.addColorStop(0, '#FFE484');
      cg.addColorStop(0.5, '#F5B82E');
      cg.addColorStop(1, '#D48C0E');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#9C6106';
      ctx.lineWidth = 1.6 * s;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-20 * s, 0);
      ctx.lineTo(-23 * s, -20 * s);
      ctx.lineTo(-10 * s, -10 * s);
      ctx.lineTo(0, -26 * s);
      ctx.lineTo(10 * s, -10 * s);
      ctx.lineTo(23 * s, -20 * s);
      ctx.lineTo(20 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Structured gold crown base band
      ctx.fillStyle = '#F7C948';
      ctx.beginPath();
      ctx.roundRect(-21 * s, -4.5 * s, 42 * s, 5.5 * s, 2.5 * s);
      ctx.fill();
      ctx.stroke();

      // Jewels on crown band
      ctx.fillStyle = '#E25A2B';
      ctx.beginPath();
      ctx.arc(0, -1.8 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38B6FF';
      ctx.beginPath();
      ctx.arc(-10 * s, -1.8 * s, 1.7 * s, 0, Math.PI * 2);
      ctx.arc(10 * s, -1.8 * s, 1.7 * s, 0, Math.PI * 2);
      ctx.fill();

      // Outlined gold-pearl tips (crisp & visible even on white background!)
      ctx.fillStyle = '#FFF2B2';
      ctx.strokeStyle = '#9C6106';
      ctx.lineWidth = 1.4 * s;
      [[-23, -20], [0, -26], [23, -20]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px * s, py * s, 3.0 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    if (!tempRole && this.accessories.headphones) {
      // Sleek matte-charcoal & cream over-ear headphones straddling the T-head!
      ctx.save();
      // Headband arch
      ctx.strokeStyle = '#252320';
      ctx.lineWidth = 5.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW - 2 * s, topY + hh * 0.48);
      ctx.bezierCurveTo(-halfW - 4 * s, topY - 22 * s, halfW + 4 * s, topY - 22 * s, halfW + 2 * s, topY + hh * 0.48);
      ctx.stroke();
      // Soft top cushion highlight
      ctx.strokeStyle = '#E8E2D6';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-24 * s, topY - 11.5 * s);
      ctx.quadraticCurveTo(0, topY - 16 * s, 24 * s, topY - 11.5 * s);
      ctx.stroke();
      // Left & right ear cups
      [-1, 1].forEach((side) => {
        ctx.fillStyle = '#252320';
        ctx.beginPath();
        ctx.roundRect(side * (halfW - 2 * s) - (side === 1 ? 2 : 9) * s, topY + hh * 0.24, 11 * s, 24 * s, 5 * s);
        ctx.fill();
        ctx.fillStyle = '#E8E2D6';
        ctx.beginPath();
        ctx.roundRect(side * (halfW - 3 * s) - (side === 1 ? 3 : 2) * s, topY + hh * 0.28, 5 * s, 20 * s, 2.5 * s);
        ctx.fill();
      });
      ctx.restore();
    }

    if (!tempRole || this.accessories.vendorApron) {
      this.drawRewardHeadAndFace(ctx, topY, eyeY, halfW, hh, s);
    }
  }

  isTempRoleActive() {
    return !!(this.sticksMonkOverride || this.mysticAura || this.mysticFade > 0.05 || (this.accessories && this.accessories.vendorApron));
  }

  // =========================================================================
  // Achievement Milestone Reward Outfits — Head & Face (15 items)
  // =========================================================================
  drawRewardHeadAndFace(ctx, topY, eyeY, halfW, hh, s) {
    const a = this.isTempRoleActive() ? { vendorApron: !!(this.accessories && this.accessories.vendorApron) } : this.accessories;
    const t = this.time || 0;

    // 1. 酷酷创可贴 (bandaid)
    if (a.bandaid) {
      ctx.save();
      ctx.translate(22 * s, eyeY + 12 * s);
      ctx.rotate(-0.24);
      ctx.fillStyle = '#F3CFA4';
      ctx.strokeStyle = '#C79663';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.roundRect(-10 * s, -4 * s, 20 * s, 8 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FAECD8';
      ctx.fillRect(-3.6 * s, -3.2 * s, 7.2 * s, 6.4 * s);
      ctx.fillStyle = '#C79663';
      [-6.5, -5.2, 5.2, 6.5].forEach((bx) => {
        ctx.beginPath();
        ctx.arc(bx * s, -1.2 * s, 0.7 * s, 0, Math.PI * 2);
        ctx.arc(bx * s, 1.2 * s, 0.7 * s, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 2. 星星贴纸腮红 (starBlush)
    if (a.starBlush) {
      ctx.save();
      [-1, 1].forEach((side) => {
        const cx = side * 28 * s, cy = eyeY + 14 * s;
        ctx.fillStyle = 'rgba(255, 118, 152, 0.36)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 8.5 * s, 5 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(cx + side * 3 * s, cy - 1 * s);
        ctx.rotate(side * 0.25);
        ctx.fillStyle = '#FFE066';
        ctx.strokeStyle = '#E09F1F';
        ctx.lineWidth = 0.8 * s;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const rOut = 4.2 * s, rIn = 1.8 * s;
          ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
          ctx.lineTo(Math.cos(ang + Math.PI / 5) * rIn, Math.sin(ang + Math.PI / 5) * rIn);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // 3. 设计师圆框金丝眼镜 (roundGoldGlasses)
    if (a.roundGoldGlasses) {
      ctx.save();
      const r = 13.5 * s, gap = 14.5 * s;
      ctx.strokeStyle = '#D4A143';
      ctx.lineWidth = 1.9 * s;
      ctx.fillStyle = 'rgba(255, 250, 232, 0.16)';
      [-gap, gap].forEach((gx) => {
        ctx.beginPath();
        ctx.arc(gx, eyeY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, eyeY - 1 * s, 3.2 * s, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-gap - r, eyeY - 1 * s); ctx.lineTo(-halfW + 1 * s, eyeY - 2 * s);
      ctx.moveTo(gap + r, eyeY - 1 * s); ctx.lineTo(halfW - 1 * s, eyeY - 2 * s);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.4 * s;
      ctx.lineCap = 'round';
      [-gap, gap].forEach((gx) => {
        ctx.beginPath();
        ctx.arc(gx, eyeY, r * 0.72, -Math.PI * 0.78, -Math.PI * 0.5);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 4. 小海盗眼罩 (piratePatch)
    if (a.piratePatch) {
      ctx.save();
      ctx.strokeStyle = '#1D1A17';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(-halfW + 1 * s, eyeY - 14 * s);
      ctx.lineTo(halfW - 1 * s, eyeY + 8 * s);
      ctx.stroke();
      ctx.fillStyle = '#1D1A17';
      ctx.strokeStyle = '#3C3632';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.ellipse(14 * s, eyeY, 13.5 * s, 12.5 * s, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.arc(14 * s, eyeY, 4 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. 悬浮星月光环 (starHalo — smooth crescent moon + twinkling 4-pt stars)
    if (a.starHalo) {
      ctx.save();
      const bob = Math.sin(t * 2.8) * 2.4 * s;
      ctx.translate(0, topY - 17 * s + bob);
      // Soft glowing orbital ring
      ctx.strokeStyle = 'rgba(255, 217, 102, 0.32)';
      ctx.lineWidth = 5.5 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFD859';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Crisp smooth crescent moon on left
      ctx.save();
      ctx.translate(-25 * s, -4 * s);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#FFE066';
      ctx.strokeStyle = '#E09F1F';
      ctx.lineWidth = 0.9 * s;
      ctx.beginPath();
      ctx.arc(0, 0, 7.2 * s, 0.38 * Math.PI, 1.62 * Math.PI, false);
      ctx.arc(3.8 * s, 0, 5.8 * s, 1.45 * Math.PI, 0.55 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const drawStar = (sx, sy, sr) => {
        ctx.fillStyle = '#FFE885';
        ctx.strokeStyle = '#E09F1F';
        ctx.lineWidth = 0.7 * s;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
        ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      drawStar(25 * s, -4 * s, (6.0 + Math.sin(t * 5) * 1.1) * s);
      drawStar(7 * s, -12 * s, (4.2 + Math.cos(t * 4) * 0.9) * s);
      ctx.restore();
    }

    // 6. 金色天使光环 (angelHalo)
    if (a.angelHalo) {
      ctx.save();
      const bob = Math.sin(t * 3.2) * 2.2 * s;
      ctx.translate(0, topY - 17 * s + bob);
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.38)';
      ctx.lineWidth = 7.5 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24 * s, 6.5 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFD94A';
      ctx.lineWidth = 3.2 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24 * s, 6.5 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FFFBE0';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.ellipse(0, -1 * s, 21 * s, 5 * s, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    }

    // 7. 头顶小嫩芽 (sprout)
    if (a.sprout) {
      ctx.save();
      const sway = Math.sin(t * 3.8) * 0.14;
      ctx.translate(0, topY + 2 * s);
      ctx.rotate(sway);
      ctx.strokeStyle = '#4E9A44';
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(2 * s, -11 * s, 0, -19 * s);
      ctx.stroke();
      ctx.fillStyle = '#74C655';
      ctx.strokeStyle = '#4E9A44';
      ctx.lineWidth = 1.2 * s;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(0, -17 * s);
        ctx.rotate(side * 0.55);
        ctx.beginPath();
        ctx.ellipse(side * 8 * s, -2 * s, 9 * s, 4.8 * s, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // 8. 叛逆小恶魔角 (devilHorns — cute plump curved chibi horns seated flush on head top!)
    if (a.devilHorns) {
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        const hg = ctx.createLinearGradient(12 * s, 0, 26 * s, -18 * s);
        hg.addColorStop(0, '#5A1024');
        hg.addColorStop(0.55, '#9E1938');
        hg.addColorStop(1, '#D62849');
        ctx.fillStyle = hg;
        ctx.beginPath();
        // Smooth plump curved teardrop-horn emerging cleanly from top edge of head
        ctx.moveTo(11 * s, 0.5 * s);
        ctx.bezierCurveTo(10 * s, -9 * s, 16 * s, -16 * s, 24 * s, -18 * s);
        ctx.bezierCurveTo(26 * s, -18.5 * s, 27 * s, -16.5 * s, 25.5 * s, -13 * s);
        ctx.bezierCurveTo(23 * s, -6 * s, 22 * s, -1 * s, 21.5 * s, 1.5 * s);
        ctx.quadraticCurveTo(16 * s, 2.5 * s, 11 * s, 0.5 * s);
        ctx.closePath();
        ctx.fill();
        // Cute soft glossy highlight along outer curve
        ctx.strokeStyle = 'rgba(255, 196, 206, 0.55)';
        ctx.lineWidth = 1.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(14.5 * s, -4 * s);
        ctx.quadraticCurveTo(17 * s, -10.5 * s, 21.5 * s, -14 * s);
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // 9. 画家贝雷帽 (beretHat)
    if (a.beretHat) {
      ctx.save();
      ctx.translate(4 * s, topY + 3 * s);
      ctx.rotate(0.10);
      const bg = ctx.createLinearGradient(-34 * s, -22 * s, 34 * s, 4 * s);
      bg.addColorStop(0, '#E9C49B');
      bg.addColorStop(1, '#C48F5C');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#8F6037';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-34 * s, 2 * s);
      ctx.bezierCurveTo(-40 * s, -16 * s, -10 * s, -28 * s, 20 * s, -22 * s);
      ctx.bezierCurveTo(42 * s, -17 * s, 40 * s, 2 * s, 28 * s, 4 * s);
      ctx.quadraticCurveTo(0, -1 * s, -34 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8F6037';
      ctx.lineWidth = 3 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4 * s, -22 * s);
      ctx.quadraticCurveTo(7 * s, -28 * s, 11 * s, -27 * s);
      ctx.stroke();
      ctx.restore();
    }

    // 10. 开运达摩头套 (darumaHat)
    if (a.darumaHat) {
      ctx.save();
      ctx.translate(0, topY + 2 * s);
      ctx.fillStyle = '#D92626';
      ctx.strokeStyle = '#8C1414';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(0, -12 * s, 27 * s, 20 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF5E1';
      ctx.beginPath();
      ctx.ellipse(0, -13 * s, 15 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1D1A17';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10 * s, -17 * s); ctx.lineTo(-3 * s, -15 * s);
      ctx.moveTo(10 * s, -17 * s); ctx.lineTo(3 * s, -15 * s);
      ctx.stroke();
      ctx.fillStyle = '#1D1A17';
      ctx.beginPath();
      ctx.arc(-6 * s, -12 * s, 2.3 * s, 0, Math.PI * 2);
      ctx.arc(6 * s, -12 * s, 2.3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F5C451';
      ctx.beginPath();
      ctx.roundRect(-24 * s, -3 * s, 48 * s, 5 * s, 2.5 * s);
      ctx.fill();
      ctx.restore();
    }

    // 11. 高定珍珠小礼帽 (micHeadset slot -> chic Parisian designer pillbox hat with pearl & ribbon!)
    if (a.micHeadset) {
      ctx.save();
      ctx.translate(10 * s, topY + 2 * s);
      ctx.rotate(0.14);
      // Chic mini slanted cream-and-black designer brim
      ctx.fillStyle = '#241F1C';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22 * s, 5.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cream tweed crown
      ctx.fillStyle = '#FAF2E6';
      ctx.strokeStyle = '#241F1C';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.roundRect(-14 * s, -15 * s, 28 * s, 15 * s, [8 * s, 8 * s, 2 * s, 2 * s]);
      ctx.fill();
      ctx.stroke();
      // Black silk ribbon band + white pearl & mini gold brooch
      ctx.fillStyle = '#241F1C';
      ctx.fillRect(-14 * s, -5.5 * s, 28 * s, 4.5 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E5B94E';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.arc(-6 * s, -3.5 * s, 3.6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 12. 元气运动发带 (sportHeadband)
    if (a.sportHeadband) {
      ctx.save();
      ctx.translate(0, topY + 7 * s);
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = '#D9D2C7';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.roundRect(-halfW + 2 * s, -5 * s, (halfW - 2 * s) * 2, 10 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E63946';
      ctx.fillRect(-halfW + 4 * s, -1.8 * s, (halfW - 4 * s) * 2, 3.6 * s);
      ctx.restore();
    }

    // 13. 海洋船长帽 (captainHat)
    if (a.captainHat) {
      ctx.save();
      ctx.translate(0, topY + 3 * s);
      ctx.fillStyle = '#1C222D';
      ctx.beginPath();
      ctx.ellipse(0, 1 * s, 32 * s, 7 * s, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-26 * s, -4 * s);
      ctx.lineTo(-34 * s, -22 * s);
      ctx.quadraticCurveTo(0, -30 * s, 34 * s, -22 * s);
      ctx.lineTo(26 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E3A5F';
      ctx.fillRect(-26 * s, -8 * s, 52 * s, 8 * s);
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-26 * s, -1 * s); ctx.lineTo(26 * s, -1 * s);
      ctx.stroke();
      ctx.fillStyle = '#F5C451';
      ctx.beginPath();
      ctx.arc(0, -15 * s, 5.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 14. 慵懒睡帽 (sleepCap)
    if (a.sleepCap) {
      ctx.save();
      ctx.translate(0, topY + 4 * s);
      ctx.fillStyle = '#7FB5E8';
      ctx.strokeStyle = '#568AC0';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-30 * s, 0);
      ctx.bezierCurveTo(-24 * s, -28 * s, 16 * s, -34 * s, 44 * s, -6 * s);
      ctx.quadraticCurveTo(32 * s, -12 * s, 26 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      [[-10, -12], [6, -18], [20, -12], [32, -9]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.roundRect(-32 * s, -4 * s, 60 * s, 9 * s, 4.5 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(45 * s, -4 * s, 6.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 15. 草莓小蛋糕帽 (cakeHat)
    if (a.cakeHat) {
      ctx.save();
      ctx.translate(0, topY + 3 * s);
      ctx.fillStyle = '#FFE8B6';
      ctx.strokeStyle = '#D9A760';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.roundRect(-24 * s, -22 * s, 48 * s, 23 * s, 6 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF758F';
      ctx.fillRect(-23 * s, -12 * s, 46 * s, 4.2 * s);
      ctx.fillStyle = '#FFFFFF';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(i * 9.5 * s, -21 * s, 6.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(0, -37 * s);
      ctx.quadraticCurveTo(8 * s, -34 * s, 6 * s, -24 * s);
      ctx.quadraticCurveTo(0, -21 * s, -6 * s, -24 * s);
      ctx.quadraticCurveTo(-8 * s, -34 * s, 0, -37 * s);
      ctx.fill();
      ctx.fillStyle = '#52B788';
      ctx.beginPath();
      ctx.ellipse(-3 * s, -36 * s, 4.2 * s, 2 * s, -0.4, 0, Math.PI * 2);
      ctx.ellipse(3 * s, -36 * s, 4.2 * s, 2 * s, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 16. 甜酷蓬松狼尾短发 (wolfCut — airy layered bangs + flicked cheek locks + soft hair sheen!)
    if (a.wolfCut) {
      ctx.save();
      const hg = ctx.createLinearGradient(0, topY - 16 * s, 0, topY + 26 * s);
      hg.addColorStop(0, '#3C3744');
      hg.addColorStop(1, '#1F1C24');
      ctx.fillStyle = hg;
      // Soft voluminous crown sitting naturally above head with gentle side-swept wispy locks
      ctx.beginPath();
      ctx.moveTo(-halfW - 3 * s, topY + 18 * s);
      ctx.bezierCurveTo(-halfW - 10 * s, topY - 2 * s, -34 * s, topY - 17 * s, 0, topY - 15 * s);
      ctx.bezierCurveTo(34 * s, topY - 17 * s, halfW + 10 * s, topY - 2 * s, halfW + 3 * s, topY + 18 * s);
      // Airy feathered bangs framing eyes cleanly
      ctx.quadraticCurveTo(halfW - 2 * s, topY + 2 * s, 26 * s, topY + 4 * s);
      ctx.quadraticCurveTo(14 * s, topY + 12 * s, 8 * s, topY + 2 * s);
      ctx.quadraticCurveTo(0, topY + 13 * s, -6 * s, topY + 2 * s);
      ctx.quadraticCurveTo(-16 * s, topY + 12 * s, -26 * s, topY + 4 * s);
      ctx.quadraticCurveTo(-halfW + 2 * s, topY + 2 * s, -halfW - 3 * s, topY + 18 * s);
      ctx.closePath();
      ctx.fill();
      // Cute outward-flicked wolf-cut tips on left & right cheeks
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * (halfW - 2 * s), topY + 14 * s);
        ctx.quadraticCurveTo(side * (halfW + 12 * s), topY + 24 * s, side * (halfW + 14 * s), topY + 32 * s);
        ctx.quadraticCurveTo(side * (halfW + 3 * s), topY + 30 * s, side * (halfW - 4 * s), topY + 22 * s);
        ctx.closePath();
        ctx.fill();
      });
      // Soft glossy hair highlight arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2.4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, topY + 2 * s, 26 * s, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
      ctx.restore();
    }

    // 17. 丝滑公主长卷发 (princessCurls — flowing silky honey-blonde long waves, zero judge-wig balls!)
    if (a.princessCurls) {
      ctx.save();
      const pg = ctx.createLinearGradient(0, topY - 14 * s, 0, topY + 62 * s);
      pg.addColorStop(0, '#F7D08A');
      pg.addColorStop(0.55, '#E5A852');
      pg.addColorStop(1, '#C98432');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#B06E22';
      ctx.lineWidth = 1.2 * s;
      // Graceful long flowing S-wave ribbons cascading down both sides past the cheeks!
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * (halfW - 8 * s), topY + 4 * s);
        ctx.bezierCurveTo(side * (halfW + 12 * s), topY + 12 * s, side * (halfW + 14 * s), topY + 32 * s, side * (halfW + 4 * s), topY + 46 * s);
        ctx.bezierCurveTo(side * (halfW + 12 * s), topY + 56 * s, side * (halfW + 8 * s), topY + 68 * s, side * (halfW - 4 * s), topY + 72 * s);
        ctx.bezierCurveTo(side * (halfW - 10 * s), topY + 58 * s, side * (halfW - 2 * s), topY + 44 * s, side * (halfW - 8 * s), topY + 26 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Soft parted princess bangs sweeping smoothly across top of head
      ctx.beginPath();
      ctx.moveTo(-halfW - 2 * s, topY + 14 * s);
      ctx.bezierCurveTo(-halfW - 4 * s, topY - 12 * s, -12 * s, topY - 18 * s, 0, topY - 11 * s);
      ctx.bezierCurveTo(12 * s, topY - 18 * s, halfW + 4 * s, topY - 12 * s, halfW + 2 * s, topY + 14 * s);
      ctx.quadraticCurveTo(22 * s, topY - 2 * s, 0, topY + 4 * s);
      ctx.quadraticCurveTo(-22 * s, topY - 2 * s, -halfW - 2 * s, topY + 14 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glossy hair highlight
      ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24 * s, topY - 7 * s); ctx.quadraticCurveTo(-12 * s, topY - 11 * s, -4 * s, topY - 6 * s);
      ctx.moveTo(4 * s, topY - 6 * s); ctx.quadraticCurveTo(12 * s, topY - 11 * s, 24 * s, topY - 7 * s);
      ctx.stroke();
      ctx.restore();
    }

    // 18. 蓬松爆炸头 (afroHair — Fun Special Counter hairstyle!)
    if (a.afroHair) {
      ctx.save();
      ctx.fillStyle = '#2B211E';
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 1.4 * s;
      const puffs = [[-38, -2, 16], [-22, -14, 18], [0, -18, 20], [22, -14, 18], [38, -2, 16], [-44, 12, 13], [44, 12, 13]];
      puffs.forEach(([px, py, pr]) => {
        ctx.beginPath(); ctx.arc(px * s, topY + py * s, pr * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 19. 13:30 限时小摊贩头巾 (vendorApron — auto-worn during 13:30-14:00 daily event!)
    if (a.vendorApron) {
      ctx.save();
      ctx.translate(0, topY + 6 * s);
      ctx.fillStyle = '#E25A2B';
      ctx.beginPath();
      ctx.roundRect(-halfW + 1 * s, -4.5 * s, (halfW - 1 * s) * 2, 9 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(-halfW + 5 * s, -1.5 * s, (halfW - 5 * s) * 2, 3 * s);
      // Cute knot bow on side
      ctx.fillStyle = '#E25A2B';
      ctx.beginPath();
      ctx.ellipse(halfW - 2 * s, -6 * s, 6 * s, 3.5 * s, -0.4, 0, Math.PI * 2);
      ctx.ellipse(halfW + 2 * s, -2 * s, 6 * s, 3.5 * s, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 20. 典藏 · 宇航员透明头盔 (astroHelmet — Shop-exclusive glossy glass space bubble!)
    if (a.astroHelmet) {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.ellipse(0, eyeY - 2 * s, halfW + 10 * s, hh * 0.72 + 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glossy glass reflection arc + mini golden space antenna
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-halfW * 0.35, eyeY - 12 * s, 18 * s, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(halfW + 4 * s, topY - 4 * s);
      ctx.lineTo(halfW + 12 * s, topY - 18 * s);
      ctx.stroke();
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath(); ctx.arc(halfW + 12 * s, topY - 19 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // Achievement Milestone Reward Outfits — Torso & Neckwear (14 spine-tailored items!)
  // Every outfit hugs QiYu's exact elastic spine (topPt / midPt / botPt) with custom silhouettes!
  // =========================================================================
  drawRewardTorsoOutfits(ctx, spine, s) {
    const a = this.isTempRoleActive() ? { vendorApron: !!(this.accessories && this.accessories.vendorApron) } : this.accessories;
    if (!spine || !spine.samples) return;
    const topPt = spine.samples[10] || spine.samples[spine.samples.length - 1];
    const midPt = spine.samples[5] || spine.samples[Math.floor(spine.samples.length / 2)];
    const botPt = spine.samples[1] || spine.samples[0];
    if (!topPt || !midPt || !botPt) return;

    const hwTop = topPt.w + 2.6 * s;
    const hwMid = midPt.w + 3.0 * s;
    const hwBot = botPt.w + 3.6 * s;
    const bodyH = Math.max(20 * s, botPt.y - topPt.y);

    // Helper: trace exact spine-hugging torso silhouette (with optional bottom flare!)
    const traceBody = (topPad = 0, botFlare = 0, topYOff = 0, botYOff = 3 * s) => {
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - topPad, topPt.y + topYOff);
      ctx.lineTo(topPt.x + hwTop + topPad, topPt.y + topYOff);
      ctx.quadraticCurveTo(
        midPt.x + hwMid + botFlare * 0.45, midPt.y,
        botPt.x + hwBot + botFlare, botPt.y + botYOff
      );
      ctx.lineTo(botPt.x - hwBot - botFlare, botPt.y + botYOff);
      ctx.quadraticCurveTo(
        midPt.x - hwMid - botFlare * 0.45, midPt.y,
        topPt.x - hwTop - topPad, topPt.y + topYOff
      );
      ctx.closePath();
    };

    // 1. 星月占卜披风 (starCape — flowing shoulder-draped scalloped cloak + gold chain clasp!)
    if (a.starCape) {
      ctx.save();
      const g = ctx.createLinearGradient(topPt.x, topPt.y, botPt.x, botPt.y + 10 * s);
      g.addColorStop(0, '#2B1B5E');
      g.addColorStop(0.6, '#3F2782');
      g.addColorStop(1, '#5835A8');
      ctx.fillStyle = g;
      // Wide billowing cape flaring gracefully past QiYu's sides with scalloped bottom hem
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - 2 * s, topPt.y + 1 * s);
      ctx.quadraticCurveTo(topPt.x, topPt.y + 5 * s, topPt.x + hwTop + 2 * s, topPt.y + 1 * s);
      ctx.bezierCurveTo(
        midPt.x + hwMid + 11 * s, midPt.y + 2 * s,
        botPt.x + hwBot + 15 * s, botPt.y - 4 * s,
        botPt.x + hwBot + 13 * s, botPt.y + 5 * s
      );
      // 4 soft scalloped bottom waves
      const leftHem = botPt.x - hwBot - 13 * s;
      const rightHem = botPt.x + hwBot + 13 * s;
      const segW = (rightHem - leftHem) / 4;
      for (let i = 3; i >= 0; i--) {
        const sx = leftHem + i * segW;
        ctx.quadraticCurveTo(sx + segW * 0.5, botPt.y + 10.5 * s, sx, botPt.y + 5 * s);
      }
      ctx.bezierCurveTo(
        botPt.x - hwBot - 15 * s, botPt.y - 4 * s,
        midPt.x - hwMid - 11 * s, midPt.y + 2 * s,
        topPt.x - hwTop - 2 * s, topPt.y + 1 * s
      );
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#F7C948';
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // Gold collar chain & moon clasp at neck
      ctx.strokeStyle = '#FFE066';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop * 0.7, topPt.y + 2 * s);
      ctx.quadraticCurveTo(topPt.x, topPt.y + 9 * s, topPt.x + hwTop * 0.7, topPt.y + 2 * s);
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(topPt.x, topPt.y + 6.5 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
      // Embroidered constellation stars
      [[-14, 14, 2.8], [13, 18, 2.2], [-8, 30, 2.0], [16, 32, 3.0], [2, 24, 1.8]].forEach(([dx, dy, r]) => {
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath(); ctx.arc(topPt.x + dx * s, topPt.y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 2. 典藏 · 极光水母纱裙 (astroRobe — translucent iridescent aurora jellyfish layered ruffle dress!)
    if (a.astroRobe) {
      ctx.save();
      const t = this.time || 0;
      // Shimmering pastel aurora bodice hugging spine
      const bg = ctx.createLinearGradient(topPt.x - hwTop, topPt.y, botPt.x + hwBot, botPt.y + 16 * s);
      bg.addColorStop(0, 'rgba(180, 232, 255, 0.92)');
      bg.addColorStop(0.45, 'rgba(214, 186, 255, 0.90)');
      bg.addColorStop(0.8, 'rgba(255, 198, 234, 0.88)');
      bg.addColorStop(1, 'rgba(174, 245, 235, 0.85)');
      ctx.fillStyle = bg;
      traceBody(1.5 * s, 9 * s, 0, 8 * s);
      ctx.fill();

      // Translucent iridescent jellyfish ruffle bells along the bottom hem!
      const hemY = botPt.y + 7 * s;
      const hemW = hwBot + 11 * s;
      for (let i = -2; i <= 2; i++) {
        const rx = botPt.x + i * (hemW * 0.42);
        const sway = Math.sin(t * 3.2 + i * 0.9) * 1.6 * s;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.56)' : 'rgba(206, 232, 255, 0.52)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.ellipse(rx, hemY + sway, 9.5 * s, 6.2 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Pearl collar & delicate sparkling aurora ribbons
      for (let i = -3; i <= 3; i++) {
        const px = topPt.x + i * 5.0 * s;
        const py = topPt.y + 3 * s + (9 - i * i) * 0.32 * s;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(px, py, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      [[-10, 14, 2.4], [12, 20, 2.0], [-4, 28, 1.8], [8, 10, 1.6]].forEach(([dx, dy, r]) => {
        ctx.beginPath(); ctx.arc(topPt.x + dx * s, topPt.y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 3. 锦鲤祈福羽织 (koiHaori — sleek sleeveless open-front Japanese Jinbaori vest, zero awkward sleeves!)
    if (a.koiHaori) {
      ctx.save();
      // Inner crisp white kimono juban hugging spine
      ctx.fillStyle = '#FFFDF8';
      traceBody(0.5 * s, 2 * s, 0, 3 * s);
      ctx.fill();
      // Open crimson sleeveless haori panels hugging left & right torso cleanly
      ctx.fillStyle = '#D92B2B';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(topPt.x + side * 4.5 * s, topPt.y);
        ctx.lineTo(topPt.x + side * (hwTop + 1.5 * s), topPt.y);
        ctx.lineTo(botPt.x + side * (hwBot + 3 * s), botPt.y + 4 * s);
        ctx.lineTo(botPt.x + side * 5 * s, botPt.y + 4 * s);
        ctx.closePath();
        ctx.fill();
      });
      // Delicate golden wave trim along bottom hem
      ctx.strokeStyle = '#F7C948';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(botPt.x - hwBot - 2 * s, botPt.y + 2 * s);
      ctx.lineTo(botPt.x - 5.5 * s, botPt.y + 2 * s);
      ctx.moveTo(botPt.x + 5.5 * s, botPt.y + 2 * s);
      ctx.lineTo(botPt.x + hwBot + 2 * s, botPt.y + 2 * s);
      ctx.stroke();
      // Gold haori-himo tie cord & knot across chest
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 2.4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(midPt.x - 8 * s, midPt.y - 3 * s);
      ctx.quadraticCurveTo(midPt.x, midPt.y + 1.5 * s, midPt.x + 8 * s, midPt.y - 3 * s);
      ctx.stroke();
      ctx.fillStyle = '#F5C451';
      ctx.beginPath(); ctx.arc(midPt.x, midPt.y - 0.5 * s, 2.8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 4. 咖啡师半身围裙 (baristaApron — sleek waist-tied café bistro apron, zero awkward shoulder straps!)
    if (a.baristaApron) {
      ctx.save();
      // Crisp white café shirt underneath upper torso
      ctx.fillStyle = '#FFFDF8';
      traceBody(0.5 * s, 1 * s, 0, 3 * s);
      ctx.fill();
      // Cute side waist tie ribbons
      ctx.strokeStyle = '#4A3222';
      ctx.lineWidth = 2.4 * s;
      ctx.lineCap = 'round';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(midPt.x + side * (hwMid - 1 * s), midPt.y - 3 * s);
        ctx.quadraticCurveTo(midPt.x + side * (hwMid + 8 * s), midPt.y - 1 * s, midPt.x + side * (hwMid + 6 * s), midPt.y + 6 * s);
        ctx.stroke();
      });
      // Rich espresso-brown half waist apron wrapping cleanly from waist to hem
      ctx.fillStyle = '#6F4E37';
      ctx.beginPath();
      ctx.moveTo(midPt.x - hwMid - 1.5 * s, midPt.y - 5 * s);
      ctx.lineTo(midPt.x + hwMid + 1.5 * s, midPt.y - 5 * s);
      ctx.lineTo(botPt.x + hwBot + 2.5 * s, botPt.y + 4 * s);
      ctx.lineTo(botPt.x - hwBot - 2.5 * s, botPt.y + 4 * s);
      ctx.closePath();
      ctx.fill();
      // Waistband + stitched cream café pocket
      ctx.fillStyle = '#4A3222';
      ctx.fillRect(midPt.x - hwMid - 1.5 * s, midPt.y - 5.5 * s, (hwMid + 1.5 * s) * 2, 4.2 * s);
      ctx.fillStyle = '#F5E6D3';
      ctx.beginPath();
      ctx.roundRect(midPt.x - hwMid * 0.56, midPt.y + 3 * s, hwMid * 1.12, 11 * s, 3 * s);
      ctx.fill();
      // Tiny coffee bean emblem on pocket
      ctx.fillStyle = '#6F4E37';
      ctx.beginPath();
      ctx.ellipse(midPt.x, midPt.y + 8.5 * s, 3.2 * s, 2.2 * s, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. 复古运动外套 (trackJacket — tailored zip-up varsity/track jacket with raglan stripes & ribbed hem!)
    if (a.trackJacket) {
      ctx.save();
      ctx.fillStyle = '#1D5E8A';
      traceBody(1 * s, 1 * s, 0, 3 * s);
      ctx.fill();
      // White double side stripes along the exact curved body edges
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.0 * s;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(topPt.x + side * (hwTop - 3 * s), topPt.y + 4 * s);
        ctx.lineTo(botPt.x + side * (hwBot - 3 * s), botPt.y - 1 * s);
        ctx.stroke();
      });
      // High red-white varsity ribbed collar + ribbed bottom band
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.roundRect(topPt.x - hwTop - 1 * s, topPt.y - 1 * s, (hwTop + 1 * s) * 2, 6.5 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(midPt.x - 1.4 * s, topPt.y + 5 * s, 2.8 * s, bodyH - 2 * s);
      ctx.fillStyle = '#133C59';
      ctx.beginPath();
      ctx.roundRect(botPt.x - hwBot - 1 * s, botPt.y - 2 * s, (hwBot + 1 * s) * 2, 5.5 * s, 2.5 * s);
      ctx.fill();
      ctx.restore();
    }

    // 6. 高定珍珠小香风外套 (tweedJacket — tailored cream tweed jacket + pearl strand necklace + gold chain pockets!)
    if (a.tweedJacket) {
      ctx.save();
      ctx.fillStyle = '#FAF2E6';
      traceBody(1 * s, 2 * s, 0, 3 * s);
      ctx.fill();
      ctx.strokeStyle = '#241F1C';
      ctx.lineWidth = 2.0 * s;
      ctx.stroke();
      // Center placket & tweed stitch dots
      ctx.beginPath();
      ctx.moveTo(topPt.x, topPt.y); ctx.lineTo(botPt.x, botPt.y + 3 * s);
      ctx.stroke();
      // Pearl necklace draping gracefully across the top collar!
      for (let i = -3; i <= 3; i++) {
        const px = topPt.x + i * 5.2 * s;
        const py = topPt.y + 4 * s + (9 - i * i) * 0.35 * s;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#D5C7B6';
        ctx.lineWidth = 0.8 * s;
        ctx.beginPath(); ctx.arc(px, py, 2.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Gold buttons & mini Chanel flap pockets
      ctx.fillStyle = '#F5C451';
      [0.32, 0.56, 0.80].forEach((f) => {
        ctx.beginPath(); ctx.arc(midPt.x + 4.5 * s, topPt.y + bodyH * f, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = '#241F1C';
      ctx.lineWidth = 1.4 * s;
      ctx.strokeRect(midPt.x - hwMid * 0.78, midPt.y + 4 * s, hwMid * 0.55, 8.5 * s);
      ctx.strokeRect(midPt.x + hwMid * 0.23, midPt.y + 4 * s, hwMid * 0.55, 8.5 * s);
      ctx.restore();
    }

    // 7. 软萌小熊连帽卫衣 (bearHoodie — cozy caramel fleece hoodie with fluffy ears on hood collar + bear pouch!)
    if (a.bearHoodie) {
      ctx.save();
      // Plush bear hood resting around the neck with two cute little ears peeking out behind!
      ctx.fillStyle = '#C88D55';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.arc(topPt.x + side * (hwTop + 2 * s), topPt.y + 3 * s, 6.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F2D0A9';
        ctx.beginPath();
        ctx.arc(topPt.x + side * (hwTop + 2 * s), topPt.y + 3 * s, 3.3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#C88D55';
      });
      // Main plush hoodie body hugging spine
      ctx.fillStyle = '#D9A066';
      traceBody(1.5 * s, 3 * s, 0, 4 * s);
      ctx.fill();
      // Fluffy ribbed bottom hem
      ctx.fillStyle = '#B87A40';
      ctx.beginPath();
      ctx.roundRect(botPt.x - hwBot - 3 * s, botPt.y - 1.5 * s, (hwBot + 3 * s) * 2, 6 * s, 3 * s);
      ctx.fill();
      // Rounded kangaroo pocket + cream bear snout emblem
      ctx.fillStyle = '#C4864D';
      ctx.beginPath();
      ctx.roundRect(midPt.x - hwMid * 0.65, midPt.y + 3 * s, hwMid * 1.3, 12 * s, 6 * s);
      ctx.fill();
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 1.9 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(topPt.x - 5 * s, topPt.y + 2 * s); ctx.lineTo(topPt.x - 6 * s, topPt.y + 15 * s);
      ctx.moveTo(topPt.x + 5 * s, topPt.y + 2 * s); ctx.lineTo(topPt.x + 6 * s, topPt.y + 15 * s);
      ctx.stroke();
      ctx.restore();
    }

    // 8. 霸总双排扣小西装 (bossSuit — crisp tailored tuxedo hugging spine + notched lapels + V-cut hem!)
    if (a.bossSuit) {
      ctx.save();
      ctx.fillStyle = '#1E2229';
      // Tailored suit silhouette with sharp V-notch at bottom hem!
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - 1 * s, topPt.y);
      ctx.lineTo(topPt.x + hwTop + 1 * s, topPt.y);
      ctx.lineTo(botPt.x + hwBot + 2 * s, botPt.y + 4 * s);
      ctx.lineTo(botPt.x + 3 * s, botPt.y + 4 * s);
      ctx.lineTo(botPt.x, botPt.y - 1 * s);
      ctx.lineTo(botPt.x - 3 * s, botPt.y + 4 * s);
      ctx.lineTo(botPt.x - hwBot - 2 * s, botPt.y + 4 * s);
      ctx.closePath();
      ctx.fill();
      // Crisp white shirt V + silk red tie
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(topPt.x - 10 * s, topPt.y);
      ctx.lineTo(midPt.x, midPt.y + 1 * s);
      ctx.lineTo(topPt.x + 10 * s, topPt.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#D93829';
      ctx.beginPath();
      ctx.moveTo(topPt.x - 2.4 * s, topPt.y + 1 * s);
      ctx.lineTo(topPt.x + 2.4 * s, topPt.y + 1 * s);
      ctx.lineTo(midPt.x, midPt.y - 1 * s);
      ctx.closePath();
      ctx.fill();
      // Satin lapels & gold double-breasted buttons + pocket square
      ctx.strokeStyle = '#383F4C';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - 11 * s, topPt.y); ctx.lineTo(midPt.x - 3 * s, midPt.y + 2 * s);
      ctx.moveTo(topPt.x + 11 * s, topPt.y); ctx.lineTo(midPt.x + 3 * s, midPt.y + 2 * s);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(midPt.x + hwMid * 0.35, midPt.y - 8 * s, 7 * s, 2.5 * s);
      ctx.fillStyle = '#E5B94E';
      [[-4.5, 6], [4.5, 6], [-4.5, 14], [4.5, 14]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.arc(midPt.x + bx * s, midPt.y + by * s, 1.9 * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 9. 蓝白水手服 (sailorSuit — fitted white middy blouse + wide draping navy sailor collar + red bow!)
    if (a.sailorSuit) {
      ctx.save();
      // Fitted crisp white blouse
      ctx.fillStyle = '#FFFFFF';
      traceBody(1 * s, 2 * s, 0, 3 * s);
      ctx.fill();
      ctx.strokeStyle = '#DCE3EC';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();
      // Wide navy sailor collar draping gracefully past both shoulders!
      ctx.fillStyle = '#1D3557';
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - 5 * s, topPt.y + 1 * s);
      ctx.lineTo(topPt.x + hwTop + 5 * s, topPt.y + 1 * s);
      ctx.lineTo(topPt.x + hwTop + 7 * s, topPt.y + 13 * s);
      ctx.lineTo(midPt.x, midPt.y + 2 * s);
      ctx.lineTo(topPt.x - hwTop - 7 * s, topPt.y + 13 * s);
      ctx.closePath();
      ctx.fill();
      // White double stripe trim along sailor collar
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - 5 * s, topPt.y + 10.5 * s);
      ctx.lineTo(midPt.x, midPt.y - 1 * s);
      ctx.lineTo(topPt.x + hwTop + 5 * s, topPt.y + 10.5 * s);
      ctx.stroke();
      // Bright crimson sailor bow tie at center
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(midPt.x, midPt.y - 3 * s);
      ctx.lineTo(midPt.x - 8 * s, midPt.y + 8 * s);
      ctx.lineTo(midPt.x - 2.5 * s, midPt.y + 10 * s);
      ctx.closePath();
      ctx.moveTo(midPt.x, midPt.y - 3 * s);
      ctx.lineTo(midPt.x + 8 * s, midPt.y + 8 * s);
      ctx.lineTo(midPt.x + 2.5 * s, midPt.y + 10 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(midPt.x, midPt.y - 2 * s, 3.0 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 10. 软乎乎云朵睡衣 (cloudPajamas — cozy sky-blue buttoned pajama top hugging spine with notched collar!)
    if (a.cloudPajamas) {
      ctx.save();
      ctx.fillStyle = '#B8DCFA';
      traceBody(1 * s, 3 * s, 0, 3 * s);
      ctx.fill();
      // White piping + open pajama collar flaps
      ctx.fillStyle = '#D9EEFF';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5 * s;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(topPt.x, topPt.y + 4 * s);
        ctx.lineTo(topPt.x + side * (hwTop * 0.72), topPt.y);
        ctx.lineTo(topPt.x + side * (hwTop * 0.85), topPt.y + 11 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(topPt.x, topPt.y + 4 * s); ctx.lineTo(botPt.x, botPt.y + 3 * s); ctx.stroke();
      // Cute fluffy white clouds
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      [[-11, 14], [11, 24], [-9, 34]].forEach(([cx, cy]) => {
        const px = topPt.x + cx * s, py = topPt.y + cy * s;
        ctx.beginPath();
        ctx.arc(px, py, 3.8 * s, 0, Math.PI * 2);
        ctx.arc(px + 3.5 * s, py + 0.8 * s, 2.8 * s, 0, Math.PI * 2);
        ctx.arc(px - 3.5 * s, py + 0.8 * s, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 11. 招财小红福结 (luckyKnot — draped crimson silk cord hugging neck + Chinese knot + gold bell!)
    if (a.luckyKnot) {
      ctx.save();
      ctx.strokeStyle = '#D92626';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop * 0.88, topPt.y + 1 * s);
      ctx.quadraticCurveTo(topPt.x, topPt.y + 11 * s, topPt.x + hwTop * 0.88, topPt.y + 1 * s);
      ctx.stroke();
      ctx.fillStyle = '#D92626';
      ctx.save();
      ctx.translate(topPt.x, topPt.y + 10 * s);
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.roundRect(-4.5 * s, -4.5 * s, 9 * s, 9 * s, 2 * s);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#F7C948';
      ctx.beginPath(); ctx.arc(topPt.x, topPt.y + 18 * s, 4.0 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 12. 冠军闪亮金牌 (goldMedal — red ribbon V hugging neck + gleaming gold medal!)
    if (a.goldMedal) {
      ctx.save();
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 4.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop * 0.65, topPt.y);
      ctx.lineTo(midPt.x, midPt.y - 2 * s);
      ctx.lineTo(topPt.x + hwTop * 0.65, topPt.y);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#D48C00';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.arc(midPt.x, midPt.y + 5 * s, 9.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF5B8';
      ctx.beginPath(); ctx.arc(midPt.x, midPt.y + 5 * s, 5.2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 13. 裁缝卷尺围脖 (tailorTape — draped yellow tailor measuring tape hanging naturally over shoulders!)
    if (a.tailorTape) {
      ctx.save();
      ctx.fillStyle = '#FFD43B';
      ctx.strokeStyle = '#C99700';
      ctx.lineWidth = 1.1 * s;
      [-1, 1].forEach((side, idx) => {
        const lx = topPt.x + side * (hwTop * 0.55) - 3.5 * s;
        const len = (idx === 0 ? 34 : 28) * s;
        ctx.beginPath();
        ctx.roundRect(lx, topPt.y + 1 * s, 7 * s, len, 2.5 * s);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#1D1A17';
        for (let y = 5; y < len / s - 3; y += 5) {
          ctx.beginPath();
          ctx.moveTo(lx + (side < 0 ? 0 : 4 * s), topPt.y + (1 + y) * s);
          ctx.lineTo(lx + (side < 0 ? 3 * s : 7 * s), topPt.y + (1 + y) * s);
          ctx.stroke();
        }
        ctx.strokeStyle = '#C99700';
      });
      ctx.restore();
    }

    // 14. T46 精英金边工牌 (vipBadge — orange lanyard hugging neck + gold-rimmed ID badge!)
    if (a.vipBadge) {
      ctx.save();
      ctx.strokeStyle = '#E25A2B';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop * 0.58, topPt.y);
      ctx.lineTo(midPt.x, midPt.y - 4 * s);
      ctx.lineTo(topPt.x + hwTop * 0.58, topPt.y);
      ctx.stroke();
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = '#D4A143';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.roundRect(midPt.x - 10.5 * s, midPt.y - 3 * s, 21 * s, 15 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E25A2B';
      ctx.fillRect(midPt.x - 9.5 * s, midPt.y - 2 * s, 19 * s, 4 * s);
      ctx.fillStyle = '#1D1A17';
      ctx.fillRect(midPt.x - 5.5 * s, midPt.y + 4.5 * s, 11 * s, 1.8 * s);
      ctx.fillRect(midPt.x - 5.5 * s, midPt.y + 7.8 * s, 7.5 * s, 1.6 * s);
      ctx.restore();
    }

    // 15. 13:30 限时小摊贩红白条纹围裙 (vendorApron — auto-worn during daily 13:30 popup stall!)
    if (a.vendorApron) {
      ctx.save();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.moveTo(midPt.x - hwMid - 1.5 * s, midPt.y - 4 * s);
      ctx.lineTo(midPt.x + hwMid + 1.5 * s, midPt.y - 4 * s);
      ctx.lineTo(botPt.x + hwBot + 2.5 * s, botPt.y + 4 * s);
      ctx.lineTo(botPt.x - hwBot - 2.5 * s, botPt.y + 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E25A2B';
      ctx.fillRect(midPt.x - hwMid - 1.5 * s, midPt.y - 4.5 * s, (hwMid + 1.5 * s) * 2, 4.5 * s);
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath(); ctx.roundRect(midPt.x - 8 * s, midPt.y + 3 * s, 16 * s, 9 * s, 2.5 * s); ctx.fill();
      ctx.restore();
    }

    // 16. 典藏 · 皇家丝绒披风 (royalCape — Shop-exclusive burgundy velvet cloak with spotted ermine collar!)
    if (a.royalCape) {
      ctx.save();
      ctx.fillStyle = '#8C1428';
      ctx.strokeStyle = '#F5C451';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(topPt.x - hwTop - 3 * s, topPt.y + 1 * s);
      ctx.lineTo(topPt.x + hwTop + 3 * s, topPt.y + 1 * s);
      ctx.quadraticCurveTo(midPt.x + hwMid + 12 * s, midPt.y + 4 * s, botPt.x + hwBot + 15 * s, botPt.y + 7 * s);
      ctx.quadraticCurveTo(botPt.x, botPt.y + 12 * s, botPt.x - hwBot - 15 * s, botPt.y + 7 * s);
      ctx.quadraticCurveTo(midPt.x - hwMid - 12 * s, midPt.y + 4 * s, topPt.x - hwTop - 3 * s, topPt.y + 1 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Plush white ermine collar + black spots + gold ruby clasp
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.roundRect(topPt.x - hwTop - 4 * s, topPt.y - 1 * s, (hwTop + 4 * s) * 2, 10 * s, 5 * s);
      ctx.fill();
      ctx.fillStyle = '#1D1A17';
      [-14, -6, 6, 14].forEach((dx) => {
        ctx.beginPath(); ctx.arc(topPt.x + dx * s, topPt.y + 4 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath(); ctx.arc(topPt.x, topPt.y + 9 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 17. 典藏 · 草莓甜甜圈游泳圈 FRONT half (true 3D wrap around QiYu's waist — back half drawn behind torso!)
    if (a.floatRing) {
      ctx.save();
      const ry = midPt.y + 10 * s;
      const rx = hwMid + 18 * s;
      // Front thick 3D torus band curving around QiYu's waist
      ctx.fillStyle = '#F4B860';
      ctx.strokeStyle = '#C98A32';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(midPt.x, ry, rx, 13.5 * s, 0, 0, Math.PI);
      ctx.lineTo(midPt.x - rx, ry - 4 * s);
      ctx.ellipse(midPt.x, ry - 4 * s, rx, 9.5 * s, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Strawberry frosted upper curved rim wrapping front of waist
      ctx.fillStyle = '#FF8FA3';
      ctx.beginPath();
      ctx.ellipse(midPt.x, ry - 2 * s, rx - 1 * s, 10.5 * s, 0, 0.05, Math.PI - 0.05);
      ctx.ellipse(midPt.x, ry - 4 * s, rx - 1 * s, 7.5 * s, 0, Math.PI - 0.05, 0.05, true);
      ctx.closePath();
      ctx.fill();
      // Colorful sprinkles along the curved front arc
      [[-22, 2, '#FFE066'], [-10, 6, '#FFFDF8'], [4, 7, '#74C0FC'], [16, 4, '#FFE066'], [-2, 4, '#80ED99']].forEach(([dx, dy, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.roundRect(midPt.x + dx * s, ry + dy * s, 4.5 * s, 2.2 * s, 1 * s); ctx.fill();
      });
      ctx.restore();
    }
  }

  setBodyColor(hex, darkHex, lightHex) {
    this.rainbowBody = false;
    if (!hex) {
      this.COLORS.orange = this.DEFAULT_BODY_COLORS.orange;
      this.COLORS.orangeDark = this.DEFAULT_BODY_COLORS.orangeDark;
      this.COLORS.orangeLight = this.DEFAULT_BODY_COLORS.orangeLight;
      return;
    }
    this.COLORS.orange = hex;
    this.COLORS.orangeDark = darkHex || hex;
    this.COLORS.orangeLight = lightHex || hex;
  }

  setRainbowBody(enabled) {
    this.rainbowBody = !!enabled;
    if (!this.rainbowBody) this.setBodyColor(null);
  }

  triggerSsrAction(type, durationSec = 5.5) {
    this.ssrAction = { type, timer: durationSec, maxTimer: durationSec };
    this.triggerJump();
  }

  setFoodDragHover(flag) {
    this.foodDragHover = !!flag;
  }

  setEatReaction(kind, durationSec = 2.2) {
    this.eatReaction = { kind: kind || null, timer: kind ? durationSec : 0, maxTimer: durationSec };
  }

  drawSsrWingsBehind(ctx, spine, s) {
    const a = this.accessories;
    const midPt = spine.samples[6] || spine.samples[5];
    if (!midPt) return;

    // 3D Donut Swim Ring BACK half (drawn BEHIND torso so QiYu sits INSIDE the ring!)
    if (a.floatRing) {
      ctx.save();
      const ry = midPt.y + 10 * s;
      const rx = (midPt.w + 3 * s) + 18 * s;
      ctx.fillStyle = '#E09A42';
      ctx.strokeStyle = '#B87624';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(midPt.x, ry - 1 * s, rx, 11 * s, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(midPt.x + rx - 11 * s, ry - 1 * s);
      ctx.ellipse(midPt.x, ry - 1 * s, Math.max(8 * s, rx - 11 * s), 5.5 * s, 0, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!a.angelWings && !a.demonWings && !a.butterflyWings) return;
    const t = this.time || 0;
    const flap = Math.sin(t * 4.8) * 0.20;

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(midPt.x + side * (midPt.w * 0.72), midPt.y - 4 * s);
      ctx.scale(side, 1);
      ctx.rotate(-0.14 + flap);

      if (a.angelWings) {
        // Real 3-tier lush feathered angel wings (distinct layered rounded primary/secondary feathers, zero fly-wing look!)
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = '#DFC68A';
        ctx.lineWidth = 1.5 * s;
        // 5 splayed primary outer feathers fanning upward & outward
        const feathers = [
          { x: 42, y: -22, rx: 14, ry: 5.5, rot: -0.52 },
          { x: 46, y: -11, rx: 14.5, ry: 5.5, rot: -0.26 },
          { x: 44, y: 0, rx: 13.5, ry: 5.2, rot: 0.02 },
          { x: 37, y: 10, rx: 12, ry: 4.8, rot: 0.28 },
          { x: 26, y: 17, rx: 10, ry: 4.5, rot: 0.52 },
        ];
        feathers.forEach((f) => {
          ctx.save();
          ctx.translate(f.x * s, f.y * s);
          ctx.rotate(f.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, f.rx * s, f.ry * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        // Soft creamy upper wing covert bridging shoulder to feathers
        ctx.beginPath();
        ctx.moveTo(0, 2 * s);
        ctx.bezierCurveTo(10 * s, -22 * s, 32 * s, -28 * s, 44 * s, -16 * s);
        ctx.bezierCurveTo(36 * s, 4 * s, 18 * s, 18 * s, 0, 10 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Warm golden inner feather highlight scallops
        ctx.strokeStyle = 'rgba(235, 206, 134, 0.78)';
        ctx.lineWidth = 1.3 * s;
        ctx.beginPath();
        ctx.arc(16 * s, -4 * s, 11 * s, -0.7, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(24 * s, -2 * s, 12 * s, -0.6, 0.85);
        ctx.stroke();
      } else if (a.demonWings) {
        // Cheeky crimson-black scalloped bat wings!
        const dg = ctx.createLinearGradient(0, -16 * s, 42 * s, 14 * s);
        dg.addColorStop(0, '#3D1020');
        dg.addColorStop(1, '#9E1938');
        ctx.fillStyle = dg;
        ctx.strokeStyle = '#240812';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(18 * s, -22 * s, 42 * s, -16 * s);
        ctx.quadraticCurveTo(34 * s, -4 * s, 38 * s, 6 * s);
        ctx.quadraticCurveTo(26 * s, 2 * s, 22 * s, 12 * s);
        ctx.quadraticCurveTo(12 * s, 5 * s, 0, 8 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (a.butterflyWings) {
        // Dreamy translucent iridescent pastel butterfly fairy wings!
        const bg = ctx.createLinearGradient(0, -24 * s, 44 * s, 24 * s);
        bg.addColorStop(0, 'rgba(255, 168, 214, 0.86)');
        bg.addColorStop(0.5, 'rgba(180, 168, 255, 0.84)');
        bg.addColorStop(1, 'rgba(148, 232, 255, 0.84)');
        ctx.fillStyle = bg;
        ctx.strokeStyle = 'rgba(255, 232, 148, 0.92)';
        ctx.lineWidth = 1.5 * s;
        // Upper wing
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(14 * s, -32 * s, 52 * s, -28 * s, 46 * s, -2 * s);
        ctx.bezierCurveTo(42 * s, 8 * s, 16 * s, 8 * s, 0, 2 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lower wing
        ctx.beginPath();
        ctx.moveTo(0, 2 * s);
        ctx.bezierCurveTo(18 * s, 6 * s, 36 * s, 14 * s, 30 * s, 26 * s);
        ctx.bezierCurveTo(22 * s, 32 * s, 6 * s, 22 * s, 0, 8 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing wing spots
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath(); ctx.arc(28 * s, -10 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(18 * s, 16 * s, 3.0 * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  }

  drawSsrActionFx(ctx, hipX, hipY, headX, headY, s) {
    const t = this.time || 0;
    const type = this.ssrAction.type;
    ctx.save();
    if (type === 'disco') {
      // Spinning disco ball overhead + colorful spotlight beams!
      const bx = headX, by = headY - 68 * s;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath(); ctx.moveTo(bx, by - 24 * s); ctx.lineTo(bx, by); ctx.stroke();
      // Beams
      const colors = ['rgba(255,107,157,0.22)', 'rgba(81,207,102,0.20)', 'rgba(51,154,240,0.22)', 'rgba(255,212,59,0.22)'];
      for (let i = 0; i < 4; i++) {
        const ang = Math.sin(t * 4.2 + i * 1.6) * 0.75 + Math.PI * 0.5;
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ang - 0.16) * 160 * s, by + Math.sin(ang - 0.16) * 160 * s);
        ctx.lineTo(bx + Math.cos(ang + 0.16) * 160 * s, by + Math.sin(ang + 0.16) * 160 * s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath(); ctx.arc(bx, by, 13 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(bx - 4 * s, by - 4 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'levitate') {
      // Rotating golden arcane levitation circle under feet + rising stars!
      const cy = this.y + 2 * s;
      ctx.strokeStyle = 'rgba(255, 212, 59, 0.85)';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.ellipse(hipX, cy, 44 * s, 10 * s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 232, 130, 0.55)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath(); ctx.ellipse(hipX, cy, 32 * s, 7 * s, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = t * 2.4 + (i * Math.PI * 2) / 6;
        const sx = hipX + Math.cos(ang) * 40 * s;
        const sy = cy - ((t * 45 + i * 24) % 95) * s;
        ctx.fillStyle = '#FFE066';
        ctx.beginPath(); ctx.arc(sx, sy, 2.5 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (type === 'superhero') {
      // Dynamic hero red fluttering cape + golden speed streaks!
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(hipX - 18 * s, hipY - 40 * s);
      ctx.quadraticCurveTo(hipX - 58 * s, hipY - 12 * s + Math.sin(t * 16) * 7 * s, hipX - 66 * s, hipY + 18 * s);
      ctx.lineTo(hipX - 24 * s, hipY + 12 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFD43B';
      ctx.lineWidth = 2.4 * s;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const ly = headY - 10 * s + i * 26 * s;
        const lx = hipX - 48 * s - ((t * 180 + i * 25) % 45) * s;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 26 * s, ly); ctx.stroke();
      }
    }
    ctx.restore();
  }

  getCustomOutfitImage(slot) {
    const item = this.customOutfits && this.customOutfits[slot];
    if (!item || !item.imageData) return null;
    let cached = this._customImgCache[item.imageData];
    if (!cached) {
      const img = new Image();
      img.src = item.imageData;
      this._customImgCache[item.imageData] = img;
      cached = img;
    }
    return (cached.complete && cached.naturalWidth > 0) ? cached : null;
  }

  setCustomOutfit(slot, item) {
    if (!this.customOutfits || !(slot in this.customOutfits)) return;
    this.customOutfits[slot] = item || null;
    if (item && item.imageData) this.getCustomOutfitImage(slot);
  }

  clearCustomOutfits() {
    if (!this.customOutfits) return;
    Object.keys(this.customOutfits).forEach((k) => { this.customOutfits[k] = null; });
  }

  drawCustomTorso(ctx, spine, s) {
    if (!this.customOutfits || !spine || !spine.samples) return;
    const topPt = spine.samples[10] || spine.samples[spine.samples.length - 1];
    const midPt = spine.samples[5] || spine.samples[Math.floor(spine.samples.length / 2)];
    const botPt = spine.samples[1] || spine.samples[0];
    if (!topPt || !midPt || !botPt) return;
    const angle = Math.atan2(topPt.x - botPt.x, -(topPt.y - botPt.y));

    const clothesImg = this.getCustomOutfitImage('clothes');
    if (clothesImg) {
      ctx.save();
      ctx.translate(midPt.x, midPt.y + 12 * s);
      ctx.rotate(angle);
      // Full torso coverage seated cleanly below QiYu's mouth!
      const cw = 112 * s;
      const ch = 112 * s;
      ctx.drawImage(clothesImg, -cw * 0.5, -ch * 0.5, cw, ch);
      ctx.restore();
    }
  }

  isRightHandBusy() {
    return !!(
      this.sticksMonkOverride ||
      this.typingBlend > 0.05 ||
      this.mode === 'skeptical' ||
      this.mode === 'heart' ||
      this.carryingParcel ||
      this.mode === 'fortuneBox' ||
      this.mode === 'offwork' ||
      this.mode === 'cocktail' ||
      this.mode === 'wangzai' ||
      this.chatState === 'thinking' ||
      (this.jr && this.jr.active) ||
      this.mysticFade > 0.05 ||
      this.boxBlend > 0.05 ||
      this.lieBlend > 0.05
    );
  }

  _getCustomHandLayout(spine, s) {
    const topPt = spine.samples[10] || spine.samples[spine.samples.length - 1];
    const midPt = spine.samples[5] || spine.samples[Math.floor(spine.samples.length / 2)];
    const botPt = spine.samples[1] || spine.samples[0];
    if (!topPt || !midPt || !botPt) return null;
    const angle = Math.atan2(topPt.x - botPt.x, -(topPt.y - botPt.y));
    const sway = Math.sin(this.time * 4.2) * 0.07;
    const bob = Math.sin(this.time * 4.2) * 2.4 * s;
    const gripX = midPt.x + 50 * s;
    const gripY = midPt.y - 6 * s + bob;
    const startX = botPt.x + (botPt.w || 22 * s) * 0.80;
    const startY = botPt.y - 1 * s;
    return { angle, sway, gripX, gripY, startX, startY };
  }

  drawCustomHandArm(ctx, spine, s) {
    if (!this.customOutfits || !spine || !spine.samples || this.isRightHandBusy()) return;
    const handImg = this.getCustomOutfitImage('hand');
    if (!handImg) return;
    const L = this._getCustomHandLayout(spine, s);
    if (!L) return;

    // Graceful deep U-curve drawn UNDER clothes so the leg emerges cleanly from beneath sleeves/hoodies!
    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(L.startX, L.startY);
    ctx.bezierCurveTo(
      L.startX + 4 * s, L.startY + 38 * s,
      L.gripX + 2 * s, L.startY + 36 * s,
      L.gripX, L.gripY + 6 * s
    );
    ctx.stroke();
    ctx.restore();
  }

  drawCustomHandProp(ctx, spine, s) {
    if (!this.customOutfits || !spine || !spine.samples || this.isRightHandBusy()) return;
    const handImg = this.getCustomOutfitImage('hand');
    if (!handImg) return;
    const L = this._getCustomHandLayout(spine, s);
    if (!L) return;

    // Draw custom handheld prop cleanly IN FRONT of the head! Auto-compatible with legacy 200x200 & new 240x240
    ctx.save();
    ctx.translate(L.gripX, L.gripY);
    ctx.rotate(L.angle * 0.4 + L.sway);
    const isLegacyHand = handImg.naturalWidth > 0 && handImg.naturalWidth <= 210;
    const pw = (isLegacyHand ? 84 : 108) * s;
    const ph = pw;
    ctx.drawImage(handImg, -pw * 0.5, -ph * 0.62, pw, ph);
    ctx.restore();
  }

  drawCustomHand(ctx, spine, s) {
    this.drawCustomHandArm(ctx, spine, s);
    this.drawCustomHandProp(ctx, spine, s);
  }

  drawCustomTorsoAndHand(ctx, spine, s) {
    this.drawCustomTorso(ctx, spine, s);
    this.drawCustomHand(ctx, spine, s);
  }

  getFriendsChristmasMode() {
    const a = this.accessories || {};
    if (a.santaOutfit && a.santaHat && a.santaBeard) return 'antlers';
    if (a.elfHat || a.elfOutfit || a.reindeerAntlers || a.reindeerOnesie || a.reindeerNose || a.santaHat || a.santaOutfit) return 'hat';
    return 'none';
  }

  drawSantaOutfit(ctx, spine, s) {
    const topPt = spine.samples[10];
    const midPt = spine.samples[5];
    const botPt = spine.samples[1];
    const hwTop = topPt.w + 2.8 * s;
    const hwBot = botPt.w + 3.8 * s;

    ctx.save();
    // Bright crimson velvet Santa coat
    ctx.fillStyle = '#D92B2B';
    ctx.beginPath();
    ctx.moveTo(topPt.x - hwTop, topPt.y);
    ctx.lineTo(topPt.x + hwTop, topPt.y);
    ctx.lineTo(botPt.x + hwBot, botPt.y + 3 * s);
    ctx.lineTo(botPt.x - hwBot, botPt.y + 3 * s);
    ctx.closePath();
    ctx.fill();

    // Vertical white fur placket down the center
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(midPt.x - 4.5 * s, topPt.y, 9 * s, (botPt.y - topPt.y) + 2 * s, 3 * s);
    ctx.fill();

    // Fluffy white fur hem along bottom
    ctx.beginPath();
    ctx.roundRect(botPt.x - hwBot - 1.5 * s, botPt.y - 1.5 * s, (hwBot + 1.5 * s) * 2, 6.5 * s, 3.2 * s);
    ctx.fill();

    // Black leather belt + gold buckle
    const beltW = midPt.w + 3.6 * s;
    ctx.fillStyle = '#1D1A17';
    ctx.fillRect(midPt.x - beltW, midPt.y - 3.2 * s, beltW * 2, 6.4 * s);
    ctx.strokeStyle = '#F7C948';
    ctx.lineWidth = 2.0 * s;
    ctx.strokeRect(midPt.x - 5.2 * s, midPt.y - 4.0 * s, 10.4 * s, 8.0 * s);
    ctx.restore();
  }

  drawElfOutfit(ctx, spine, s) {
    const topPt = spine.samples[10];
    const midPt = spine.samples[5];
    const botPt = spine.samples[1];
    const hwTop = topPt.w + 2.8 * s;
    const hwBot = botPt.w + 3.8 * s;

    ctx.save();
    // Forest-green Christmas elf tunic
    ctx.fillStyle = '#2A8F4A';
    ctx.beginPath();
    ctx.moveTo(topPt.x - hwTop, topPt.y);
    ctx.lineTo(topPt.x + hwTop, topPt.y);
    ctx.lineTo(botPt.x + hwBot, botPt.y + 3 * s);
    ctx.lineTo(botPt.x - hwBot, botPt.y + 3 * s);
    ctx.closePath();
    ctx.fill();

    // Red jagged elf collar along top
    ctx.fillStyle = '#D9382E';
    ctx.beginPath();
    ctx.moveTo(topPt.x - hwTop - 1 * s, topPt.y);
    ctx.lineTo(topPt.x - hwTop * 0.55, topPt.y + 11 * s);
    ctx.lineTo(topPt.x, topPt.y + 3 * s);
    ctx.lineTo(topPt.x + hwTop * 0.55, topPt.y + 11 * s);
    ctx.lineTo(topPt.x + hwTop + 1 * s, topPt.y);
    ctx.closePath();
    ctx.fill();

    // Belt + gold buckle + little gold bell buttons
    const beltW = midPt.w + 3.4 * s;
    ctx.fillStyle = '#3B2314';
    ctx.fillRect(midPt.x - beltW, midPt.y - 2.6 * s, beltW * 2, 5.2 * s);
    ctx.fillStyle = '#F7C948';
    ctx.fillRect(midPt.x - 4 * s, midPt.y - 3.4 * s, 8 * s, 6.8 * s);
    ctx.beginPath();
    ctx.arc(midPt.x, topPt.y + 13 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.arc(midPt.x, botPt.y - 6 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawReindeerOnesie(ctx, spine, s) {
    const topPt = spine.samples[10];
    const midPt = spine.samples[5];
    const botPt = spine.samples[1];
    const hwTop = topPt.w + 2.6 * s;
    const hwBot = botPt.w + 3.4 * s;

    ctx.save();
    // Cozy warm cocoa-brown reindeer onesie
    ctx.fillStyle = '#8B5A34';
    ctx.beginPath();
    ctx.moveTo(topPt.x - hwTop, topPt.y);
    ctx.lineTo(topPt.x + hwTop, topPt.y);
    ctx.lineTo(botPt.x + hwBot, botPt.y + 3 * s);
    ctx.lineTo(botPt.x - hwBot, botPt.y + 3 * s);
    ctx.closePath();
    ctx.fill();

    // Soft cream oval reindeer belly patch
    ctx.fillStyle = '#F6E7CF';
    ctx.beginPath();
    ctx.ellipse(midPt.x, midPt.y + 2 * s, midPt.w * 0.64, Math.max(8 * s, (botPt.y - topPt.y) * 0.34), 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute festive red ribbon collar + gold jingle bell at neck!
    ctx.fillStyle = '#D9382E';
    ctx.beginPath();
    ctx.roundRect(topPt.x - hwTop, topPt.y, hwTop * 2, 5.2 * s, 2.5 * s);
    ctx.fill();
    ctx.fillStyle = '#F7C948';
    ctx.beginPath();
    ctx.arc(topPt.x, topPt.y + 6.5 * s, 3.6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCnyTangzhuang(ctx, spine, s) {
    // Upgraded Festive Chinese New Year Brocade Tangzhuang with plush cream fur trim & gold frog buttons!
    const topPt = spine.samples[10];
    const botPt = spine.samples[1];
    const hwTop = topPt.w + 2.8 * s;
    const hwBot = botPt.w + 3.8 * s;

    ctx.save();
    // Deep crimson brocade vest body
    const vg = ctx.createLinearGradient(topPt.x - hwTop, topPt.y, topPt.x + hwTop, botPt.y);
    vg.addColorStop(0, '#C81927');
    vg.addColorStop(0.5, '#A6111D');
    vg.addColorStop(1, '#850B14');
    ctx.fillStyle = vg;
    ctx.strokeStyle = '#F5C451';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(topPt.x - hwTop, topPt.y);
    ctx.lineTo(topPt.x + hwTop, topPt.y);
    ctx.lineTo(botPt.x + hwBot, botPt.y + 3 * s);
    ctx.lineTo(botPt.x - hwBot, botPt.y + 3 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plush cream fur bottom hem trim only (clean crimson neckline on top, no white horizontal collar!)
    ctx.fillStyle = '#FFF9F0';
    ctx.strokeStyle = '#E6DAC8';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.roundRect(botPt.x - hwBot - 1 * s, botPt.y - 1 * s, (hwBot + 1 * s) * 2, 6 * s, 3 * s);
    ctx.fill();
    ctx.stroke();

    // Center gold placket + 3 traditional frog buttons (盘扣)
    const cx = (topPt.x + botPt.x) * 0.5;
    ctx.strokeStyle = '#F7C948';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(topPt.x, topPt.y + 2 * s);
    ctx.lineTo(botPt.x, botPt.y - 1 * s);
    ctx.stroke();

    for (let k = 0; k < 3; k++) {
      const f = 0.26 + k * 0.24;
      const by = lerp(topPt.y, botPt.y, f);
      ctx.beginPath();
      ctx.moveTo(cx - 8 * s, by);
      ctx.lineTo(cx + 8 * s, by);
      ctx.stroke();
      ctx.fillStyle = '#F7C948';
      ctx.beginPath();
      ctx.arc(cx, by, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawJumpRopeHandles(ctx, hipX, hipY, s) {
    // Wide outstretched tentacles holding the jump rope handles with smooth circular wrist motion!
    const isMoving = this.jr.state === 'playing';
    const swingX = isMoving ? Math.cos(this.jr.phase) * 7 * s : 0;
    const swingY = isMoving ? Math.sin(this.jr.phase) * 7 * s : 0;
    const lx = hipX - 64 * s + swingX;
    const rx = hipX + 64 * s - swingX;
    const hy = hipY + 2 * s + swingY;

    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 5.6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 24 * s, hipY - 6 * s);
    ctx.quadraticCurveTo(hipX - 50 * s, hipY + 12 * s, lx, hy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX + 24 * s, hipY - 6 * s);
    ctx.quadraticCurveTo(hipX + 50 * s, hipY + 12 * s, rx, hy);
    ctx.stroke();

    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.arc(lx, hy, 3.4 * s, 0, Math.PI * 2);
    ctx.arc(rx, hy, 3.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawJumpRopeArc(ctx, hipX, hipY, s, isFront) {
    const isMoving = this.jr.state === 'playing';
    const swingX = isMoving ? Math.cos(this.jr.phase) * 7 * s : 0;
    const swingY = isMoving ? Math.sin(this.jr.phase) * 7 * s : 0;
    const lx = hipX - 64 * s + swingX;
    const rx = hipX + 64 * s - swingX;
    const hy = hipY + 2 * s + swingY;

    // Long, generous full-length rope arc: sweeps WAY overhead (-255*s) down under feet (+18*s)!
    const sinP = Math.sin(this.jr.phase);
    const arcY = lerp(this.y - 255 * s, this.y + 18 * s, (sinP + 1) * 0.5);
    const spreadX = 88 * s; // wide graceful cubic loop!

    ctx.save();
    if (sinP > 0.3) {
      ctx.strokeStyle = `rgba(29, 26, 23, ${(sinP - 0.3) * 0.2})`;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(lx + 6 * s, this.y + 5 * s);
      ctx.quadraticCurveTo(hipX, this.y + 12 * s, rx - 6 * s, this.y + 5 * s);
      ctx.stroke();
    }

    ctx.strokeStyle = isFront ? '#1D1A17' : 'rgba(29, 26, 23, 0.32)';
    ctx.lineWidth = (isFront ? 3.2 : 2.4) * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, hy);
    ctx.bezierCurveTo(hipX - spreadX, arcY, hipX + spreadX, arcY, rx, hy);
    ctx.stroke();
    ctx.restore();
  }

  drawJumpRopeCountdown(ctx, headX, headY, s) {
    const num = Math.max(1, Math.min(3, Math.ceil(this.jr.countdown / 0.8)));
    const frac = (this.jr.countdown % 0.8) / 0.8;
    const scalePop = 0.85 + Math.sin(frac * Math.PI) * 0.32;

    ctx.save();
    ctx.translate(headX, headY - 68 * s);
    ctx.scale(scalePop, scalePop);
    ctx.font = '800 36px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(String(num), 0, 0);
    ctx.fillStyle = this.COLORS.orange;
    ctx.fillText(String(num), 0, 0);
    ctx.restore();
  }

  drawJumpRopePopups(ctx) {
    for (const p of this.jr.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.font = '800 15px -apple-system, sans-serif';
      ctx.fillStyle = this.COLORS.orange;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  drawMuscleArms(ctx, spine, s) {
    // Hilarious flexing buff orange bicep arms sprouting from both sides of the torso!
    const pt = spine.samples[11]; // upper-mid torso
    const flex = Math.sin(this.time * 5.2) * 0.08;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side, 1);
      ctx.translate(pt.w - 2 * s, 0);
      ctx.rotate(flex);

      ctx.fillStyle = this.COLORS.orange;
      ctx.strokeStyle = this.COLORS.orangeDark;
      ctx.lineWidth = 1.8 * s;

      // Upper arm + massive bulging bicep + forearm curled up!
      ctx.beginPath();
      ctx.moveTo(0, -6 * s);
      // Huge bicep peak
      ctx.bezierCurveTo(10 * s, -22 * s, 26 * s, -20 * s, 30 * s, -6 * s);
      // Forearm curling up to clenched fist
      ctx.quadraticCurveTo(40 * s, -12 * s, 38 * s, -28 * s);
      ctx.lineTo(27 * s, -28 * s);
      ctx.quadraticCurveTo(28 * s, -16 * s, 21 * s, -8 * s);
      // Elbow & underside of upper arm
      ctx.quadraticCurveTo(36 * s, 8 * s, 22 * s, 14 * s);
      ctx.quadraticCurveTo(10 * s, 14 * s, 0, 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clenched fist
      ctx.beginPath();
      ctx.arc(32.5 * s, -30 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy bicep shine highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(16 * s, -9 * s, 7 * s, -Math.PI * 0.78, -Math.PI * 0.25);
      ctx.stroke();

      ctx.restore();
    });
    ctx.restore();
  }

  drawTie(ctx, spine, s) {
    const pt = spine.samples[7];
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    // Tie blade
    ctx.fillStyle = '#1E3454';
    ctx.beginPath();
    ctx.moveTo(-3.5 * s, 3 * s);
    ctx.lineTo(3.5 * s, 3 * s);
    ctx.lineTo(6.5 * s, 28 * s);
    ctx.lineTo(0, 35 * s);
    ctx.lineTo(-6.5 * s, 28 * s);
    ctx.closePath();
    ctx.fill();
    // Diagonal stripes
    ctx.strokeStyle = '#F6EFE4';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-3.5 * s, 12 * s);
    ctx.lineTo(4.2 * s, 9 * s);
    ctx.moveTo(-4.8 * s, 21 * s);
    ctx.lineTo(5.2 * s, 17 * s);
    ctx.stroke();
    // Knot
    ctx.fillStyle = '#16263D';
    ctx.beginPath();
    ctx.roundRect(-5 * s, -2 * s, 10 * s, 7 * s, 2.5 * s);
    ctx.fill();
    ctx.restore();
  }

  drawBowTie(ctx, spine, s) {
    const pt = spine.samples[8];
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14 * s, -7 * s);
    ctx.quadraticCurveTo(-16 * s, 0, -14 * s, 7 * s);
    ctx.closePath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14 * s, -7 * s);
    ctx.quadraticCurveTo(16 * s, 0, 14 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#332E2A';
    ctx.beginPath();
    ctx.roundRect(-3.6 * s, -3.6 * s, 7.2 * s, 7.2 * s, 2.5 * s);
    ctx.fill();
    ctx.restore();
  }

  drawLaptopAndTypingLegs(ctx, hipX, hipY, s, blend) {
    // Realistic sleek aluminum MacBook + clearly visible wide-arching typing arms on both sides!
    const turbo = this.typingIntensity > 0.65;
    const speed = turbo ? 32 : 16;
    const lx = hipX;
    const ly = hipY + 18 * s + (1 - blend) * 20 * s;

    ctx.save();
    ctx.globalAlpha = blend;

    // 1. Wide, prominent typing tentacles curving visibly OUT around both sides of the MacBook!
    const tapL = Math.sin(this.time * speed) * 5.2 * s;
    const tapR = Math.sin(this.time * speed + Math.PI) * 5.2 * s;

    const drawTentacleArm = (startX, elbowX, elbowY, endX, endY) => {
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 6.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, hipY - 12 * s);
      ctx.bezierCurveTo(
        elbowX, hipY - 8 * s,
        elbowX, elbowY,
        endX, endY
      );
      ctx.stroke();
      ctx.restore();
    };

    // Arms arch generously outside the MacBook width (±52*s) so typing motion is unmistakable!
    drawTentacleArm(hipX - 24 * s, hipX - 54 * s, ly - 8 * s + tapL * 0.5, lx - 22 * s, ly - 2 * s + tapL);
    drawTentacleArm(hipX + 24 * s, hipX + 54 * s, ly - 8 * s + tapR * 0.5, lx + 22 * s, ly - 2 * s + tapR);

    // 2. Realistic sleek MacBook Pro/Air aluminum chassis
    ctx.save();
    ctx.translate(lx, ly);

    // Soft screen glow illuminating QiYu's face
    const grad = ctx.createRadialGradient(0, -16 * s, 2, 0, -20 * s, 44 * s);
    grad.addColorStop(0, 'rgba(155, 215, 255, 0.24)');
    grad.addColorStop(1, 'rgba(155, 215, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -18 * s, 44 * s, 0, Math.PI * 2);
    ctx.fill();

    // Slim aluminum lower base deck + subtle shadow & rubber feet
    ctx.fillStyle = 'rgba(29, 26, 23, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 7.5 * s, 36 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const baseGrad = ctx.createLinearGradient(-34 * s, 0, 34 * s, 0);
    baseGrad.addColorStop(0, '#9DA4AD');
    baseGrad.addColorStop(0.5, '#D8DEE6');
    baseGrad.addColorStop(1, '#9DA4AD');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#7A828C';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.roundRect(-34 * s, 0.5 * s, 68 * s, 5.2 * s, [1.5 * s, 1.5 * s, 3.5 * s, 3.5 * s]);
    ctx.fill();
    ctx.stroke();

    // Dark rubber feet under base
    ctx.fillStyle = '#2B2E33';
    ctx.fillRect(-26 * s, 5.4 * s, 6 * s, 1.4 * s);
    ctx.fillRect(20 * s, 5.4 * s, 6 * s, 1.4 * s);

    // Dark recessed MacBook hinge bar
    ctx.fillStyle = '#2C3036';
    ctx.beginPath();
    ctx.roundRect(-22 * s, -1.2 * s, 44 * s, 2.6 * s, 1 * s);
    ctx.fill();

    // Brushed aluminum angled MacBook lid with metallic gradient & crisp top chamfer highlight
    const lidGrad = ctx.createLinearGradient(-30 * s, -34 * s, 30 * s, 2 * s);
    lidGrad.addColorStop(0, '#D4DAE2');
    lidGrad.addColorStop(0.45, '#BCC4CE');
    lidGrad.addColorStop(1, '#9AA3AF');
    ctx.fillStyle = lidGrad;
    ctx.strokeStyle = '#78808B';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.moveTo(-27 * s, 0.5 * s);
    ctx.lineTo(-31 * s, -32 * s);
    ctx.quadraticCurveTo(-31 * s, -35 * s, -27 * s, -35 * s);
    ctx.lineTo(27 * s, -35 * s);
    ctx.quadraticCurveTo(31 * s, -35 * s, 31 * s, -32 * s);
    ctx.lineTo(27 * s, 0.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp specular top-edge aluminum highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.0 * s;
    ctx.beginPath();
    ctx.moveTo(-26 * s, -33.8 * s);
    ctx.lineTo(26 * s, -33.8 * s);
    ctx.stroke();

    // Official Table for Six company logo in glowing white (Apple MacBook style!)
    if (!this._t46LogoPaths && typeof Path2D !== 'undefined') {
      this._t46LogoPaths = [
        new Path2D('M 430.96875 300.96875 C 430.917969 300.96875 430.863281 300.96875 430.808594 300.972656 C 430.125 301 429.328125 301.277344 428.445312 301.785156 C 427.449219 302.355469 426.550781 303.0625 425.777344 303.875 C 425.007812 304.6875 424.398438 305.539062 423.964844 306.402344 C 423.546875 307.242188 423.335938 308.03125 423.335938 308.746094 C 423.335938 309.449219 423.503906 309.945312 423.851562 310.261719 C 424.203125 310.585938 424.695312 310.714844 425.359375 310.664062 C 426.078125 310.609375 426.933594 310.296875 427.910156 309.734375 C 428.851562 309.191406 429.707031 308.515625 430.449219 307.730469 C 431.191406 306.945312 431.777344 306.105469 432.191406 305.230469 C 432.597656 304.375 432.804688 303.53125 432.804688 302.726562 C 432.804688 302.121094 432.636719 301.683594 432.296875 301.386719 C 431.96875 301.105469 431.535156 300.96875 430.96875 300.96875'),
        new Path2D('M 457.214844 242.742188 L 464.269531 238.683594 L 450.128906 238.648438 Z'),
        new Path2D('M 465.730469 247.128906 L 461.6875 249.449219 L 457.726562 247.160156 L 453.019531 249.863281 L 447.886719 246.898438 L 452.589844 244.195312 L 443.949219 239.203125 L 445.230469 235.839844 L 468.785156 235.914062 L 473.039062 238.367188 L 461.769531 244.839844 Z M 436.761719 304.972656 C 435.941406 306.679688 434.785156 308.328125 433.328125 309.882812 C 431.871094 311.433594 430.195312 312.761719 428.351562 313.828125 C 426.960938 314.632812 425.644531 315.1875 424.441406 315.476562 C 423.722656 315.648438 423.046875 315.738281 422.425781 315.738281 C 421.984375 315.738281 421.570312 315.691406 421.1875 315.605469 C 420.214844 315.382812 419.441406 314.894531 418.890625 314.15625 C 418.34375 313.429688 418.066406 312.441406 418.066406 311.222656 C 418.070312 310.566406 418.171875 309.808594 418.375 308.96875 C 418.570312 308.136719 418.875 307.191406 419.277344 306.15625 C 419.679688 305.132812 420.15625 304.015625 420.695312 302.835938 C 421.234375 301.664062 421.871094 300.378906 422.589844 299.015625 L 426.222656 291.976562 L 432.132812 289.207031 L 427.683594 298.097656 C 428.132812 297.777344 428.59375 297.480469 429.058594 297.210938 C 430.597656 296.324219 432.050781 295.839844 433.371094 295.761719 C 434.742188 295.683594 435.867188 296.003906 436.714844 296.71875 C 437.578125 297.449219 438.015625 298.535156 438.015625 299.953125 C 438.015625 301.5625 437.59375 303.25 436.761719 304.972656 M 380.898438 222.402344 L 373.449219 218.097656 L 373.449219 214.164062 L 380.898438 218.332031 Z M 371.246094 235.3125 L 367.25 232.800781 L 367.25 218.3125 C 367.25 216.371094 365.621094 213.789062 363.691406 212.671875 L 359.671875 210.351562 L 359.671875 206.273438 L 371.246094 213.128906 Z M 443.050781 214.957031 L 443.050781 214.945312 L 413.785156 198.050781 L 413.785156 198.035156 L 384.410156 181.078125 L 355.035156 198.035156 L 355.035156 231.953125 L 384.300781 248.851562 L 384.300781 314.742188 L 413.675781 331.703125 L 443.050781 314.742188 L 443.050781 282.800781 L 457.578125 291.1875 L 486.949219 274.226562 L 486.949219 240.3125 Z'),
      ];
    }
    if (this._t46LogoPaths) {
      ctx.save();
      ctx.translate(0, -17.5 * s);
      const logoScale = 0.1 * s;
      ctx.scale(logoScale, logoScale);
      ctx.translate(-421, -256);
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#FFFFFF';
      this._t46LogoPaths.forEach((p) => ctx.fill(p, 'nonzero'));
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  drawCrossedLegs(ctx, hipX, hipY, headX, headY, s) {
    const cy = (hipY + headY) * 0.5 + 14 * s;
    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 7 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 24 * s, hipY - 2 * s);
    ctx.quadraticCurveTo(hipX - 34 * s, cy, hipX + 16 * s, cy - 2 * s);
    ctx.stroke();

    ctx.strokeStyle = this.COLORS.orangeDark;
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(hipX - 18 * s, cy - 1 * s);
    ctx.lineTo(hipX + 14 * s, cy - 1 * s);
    ctx.stroke();

    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 7 * s;
    ctx.beginPath();
    ctx.moveTo(hipX + 24 * s, hipY - 2 * s);
    ctx.quadraticCurveTo(hipX + 34 * s, cy + 2 * s, hipX - 16 * s, cy + 3 * s);
    ctx.stroke();
    ctx.restore();
  }

  drawWangzaiLeg(ctx, hipX, hipY, headX, headY, s) {
    // Iconic red canned 旺仔牛奶 held up with a cute sipping animation!
    const cycle = (this.time * 0.44) % 1;
    let sip = 0;
    if (cycle > 0.26 && cycle < 0.68) {
      sip = Math.sin(((cycle - 0.26) / 0.42) * Math.PI);
    }

    const startX = hipX - 24 * s;
    const startY = hipY - 2 * s;
    const restX = hipX - 44 * s;
    const restY = hipY - 22 * s + Math.sin(this.time * 2.8) * 2.5 * s;
    const sipX = headX - 9 * s;
    const sipY = headY + 34 * s;
    const gx = lerp(restX, sipX, sip);
    const gy = lerp(restY, sipY, sip);
    if (sip > 0.5 && this.expressionOverride !== 'happy') {
      this.setExpression('happy', 0.55);
    }

    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(lerp(hipX - 42 * s, hipX - 48 * s, sip), lerp(hipY - 4 * s, hipY - 14 * s, sip), gx, gy);
    ctx.stroke();

    // Draw the classic red Wangzai Milk can (faithful to reference: black spiky hair, big outlined face, red blush, laughing heart-tongue mouth, yellow straps!)
    ctx.translate(gx, gy - 13 * s);
    ctx.rotate(lerp(-0.08, 0.44, sip));

    const cw = 21 * s;
    const ch = 29 * s;

    // Metallic silver top & bottom rims
    ctx.fillStyle = '#D9DEE5';
    ctx.beginPath();
    ctx.ellipse(0, -ch * 0.5, cw * 0.48, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(0, ch * 0.5, cw * 0.48, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright Wangzai red aluminum body
    const canGrad = ctx.createLinearGradient(-cw * 0.5, 0, cw * 0.5, 0);
    canGrad.addColorStop(0, '#C4161A');
    canGrad.addColorStop(0.35, '#F02226');
    canGrad.addColorStop(0.75, '#DE1B20');
    canGrad.addColorStop(1, '#A61116');
    ctx.fillStyle = canGrad;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 3 * s);
    ctx.fill();

    // Clip mascot face cleanly inside the can
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 3 * s);
    ctx.clip();

    // Yellow/blue overalls shoulder straps at bottom
    ctx.fillStyle = '#F9DE32';
    ctx.strokeStyle = '#181414';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.moveTo(-6 * s, 14.5 * s);
    ctx.lineTo(-4.5 * s, 8 * s);
    ctx.lineTo(4.5 * s, 8 * s);
    ctx.lineTo(6 * s, 14.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B8CD6';
    ctx.fillRect(-3.8 * s, 11.2 * s, 7.6 * s, 3.6 * s);

    // Cream Wangzai head + ears with bold black outline
    ctx.fillStyle = '#F7E7C8';
    ctx.strokeStyle = '#181414';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.arc(-7.6 * s, 0.2 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.arc(7.6 * s, 0.2 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -0.2 * s, 7.4 * s, 8.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic black spiky Wangzai hair on top
    ctx.fillStyle = '#181414';
    ctx.beginPath();
    ctx.moveTo(-7.8 * s, -4.5 * s);
    ctx.lineTo(-5.5 * s, -9.2 * s);
    ctx.lineTo(0, -10.4 * s);
    ctx.lineTo(5.5 * s, -9.2 * s);
    ctx.lineTo(7.8 * s, -4.5 * s);
    ctx.lineTo(4.2 * s, -6.2 * s);
    ctx.lineTo(0, -7.2 * s);
    ctx.lineTo(-4.2 * s, -6.2 * s);
    ctx.closePath();
    ctx.fill();

    // Big bold-outlined white eyes with sideways black pupils
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#181414';
    ctx.lineWidth = 1.0 * s;
    ctx.beginPath();
    ctx.ellipse(-2.5 * s, -2.2 * s, 2.1 * s, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(2.5 * s, -2.2 * s, 2.1 * s, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#181414';
    ctx.beginPath();
    ctx.ellipse(-1.8 * s, -2.2 * s, 1.0 * s, 1.4 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(3.2 * s, -2.2 * s, 1.0 * s, 1.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy red cheeks
    ctx.fillStyle = '#EA3223';
    ctx.beginPath();
    ctx.arc(-5.1 * s, 1.8 * s, 1.35 * s, 0, Math.PI * 2);
    ctx.arc(5.1 * s, 1.8 * s, 1.35 * s, 0, Math.PI * 2);
    ctx.fill();

    // Big laughing open mouth + red tongue!
    ctx.fillStyle = '#181414';
    ctx.beginPath();
    ctx.moveTo(-4.0 * s, 2.2 * s);
    ctx.quadraticCurveTo(0, 4.2 * s, 4.0 * s, 2.2 * s);
    ctx.quadraticCurveTo(3.2 * s, 7.2 * s, 0, 7.2 * s);
    ctx.quadraticCurveTo(-3.2 * s, 7.2 * s, -4.0 * s, 2.2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EB2820';
    ctx.beginPath();
    ctx.arc(0, 5.4 * s, 1.9 * s, 0, Math.PI * 2);
    ctx.fill();

    // Specular aluminum sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(-cw * 0.38, -ch * 0.5, 2.2 * s, ch);
    ctx.restore();

    ctx.restore();
  }

  drawCocktailLeg(ctx, hipX, hipY, headX, headY, s) {
    // Animated "举杯时刻" action: holds up the martini glass and periodically takes a smooth cozy sip!
    const cycle = (this.time * 0.55) % 2.4; // every ~4.3s takes a sip
    let sip = 0;
    if (cycle > 1.3 && cycle < 2.2) {
      sip = Math.sin(((cycle - 1.3) / 0.9) * Math.PI);
    }

    const sway = Math.sin(this.time * 2.4) * 2.2 * s;
    const restX = hipX - 54 * s;
    const restY = hipY - 16 * s + sway;
    const sipX = headX - 10 * s;
    const sipY = headY + 33 * s;

    const gx = lerp(restX, sipX, sip);
    const gy = lerp(restY, sipY, sip);
    if (sip > 0.5 && this.expressionOverride !== 'happy') {
      this.setExpression('happy', 0.55);
    }

    ctx.save();
    // Graceful U-curved raised tentacle lifting the glass to mouth when sipping!
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 5.8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 23 * s, hipY - 8 * s);
    ctx.bezierCurveTo(hipX - 44 * s, hipY + 12 * s, gx - 8 * s, gy + 14 * s, gx, gy + 4 * s);
    ctx.stroke();

    // Martini glass (tilts smoothly toward mouth while sipping!)
    ctx.translate(gx, gy);
    ctx.rotate(-0.06 + sip * 0.42 + Math.sin(this.time * 2.4) * 0.025);

    // Stem & elegant flat base
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 2.0 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8.5 * s, 13 * s);
    ctx.lineTo(8.5 * s, 13 * s);
    ctx.moveTo(0, 13 * s);
    ctx.lineTo(0, -3 * s);
    ctx.stroke();

    // Crisp V-shaped crystal bowl
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.moveTo(0, -3 * s);
    ctx.lineTo(-15.5 * s, -24 * s);
    ctx.lineTo(15.5 * s, -24 * s);
    ctx.closePath();
    ctx.fill();

    // Vibrant orange cocktail liquid with curved surface meniscus
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.moveTo(0, -4.5 * s);
    ctx.lineTo(-10.5 * s, -17.5 * s);
    ctx.quadraticCurveTo(0, -16 * s, 10.5 * s, -17.5 * s);
    ctx.closePath();
    ctx.fill();

    // Tiny rising champagne/cocktail bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    const b1 = ((this.time * 0.9) % 1);
    ctx.beginPath();
    ctx.arc(-2 * s, (-6 - b1 * 9) * s, 1.1 * s, 0, Math.PI * 2);
    ctx.arc(3 * s, (-8 - ((b1 + 0.5) % 1) * 8) * s, 0.9 * s, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glass outline & specular edge highlight
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 2.0 * s;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -3 * s);
    ctx.lineTo(-15.5 * s, -24 * s);
    ctx.lineTo(15.5 * s, -24 * s);
    ctx.closePath();
    ctx.stroke();

    // Cocktail pick + glossy olive
    ctx.strokeStyle = this.COLORS.orangeDark;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-2 * s, -12 * s);
    ctx.lineTo(-11 * s, -31 * s);
    ctx.stroke();
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.arc(-8.5 * s, -26 * s, 3.8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(-9.6 * s, -27.2 * s, 1.1 * s, 0, Math.PI * 2);
    ctx.fill();

    // Full round citrus lemon wheel perched cleanly on the right rim (matching 奇鱼设计图.jpg!)
    ctx.save();
    ctx.translate(15.2 * s, -24.2 * s);
    ctx.fillStyle = '#FFFDF8';
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 5.8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  drawZenTeacups(ctx, s) {
    // Two steaming ceramic teacups beside QiYu (from the "我开悟了...共进一杯茶" meme!)
    const drawCup = (cx, cy, phaseOffset) => {
      ctx.save();
      ctx.translate(cx, cy);
      // Cup body
      ctx.fillStyle = '#F5F2EC';
      ctx.strokeStyle = '#C9C2B8';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.roundRect(-7 * s, -14 * s, 14 * s, 15 * s, [2 * s, 2 * s, 5 * s, 5 * s]);
      ctx.fill();
      ctx.stroke();
      // Dark ceramic rim band
      ctx.fillStyle = '#2B2724';
      ctx.fillRect(-7 * s, -10.5 * s, 14 * s, 3.2 * s);
      // Rising steam wisps
      ctx.strokeStyle = 'rgba(130, 124, 118, 0.45)';
      ctx.lineWidth = 1.4 * s;
      ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k += 2) {
        const w = Math.sin(this.time * 2.6 + phaseOffset + k) * 2.5 * s;
        ctx.beginPath();
        ctx.moveTo(k * 2.5 * s, -17 * s);
        ctx.quadraticCurveTo(k * 2.5 * s + w, -23 * s, k * 2.5 * s - w * 0.6, -29 * s);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawCup(this.x - 56 * s, this.y + 1 * s, 0);
    drawCup(this.x - 76 * s, this.y + 1 * s, 1.4);
  }

  drawHeartTentacles(ctx, hipX, hipY, headX, headY, s) {
    // Both outer tentacles arch gracefully above QiYu's T-head to form a big heart!
    const pulse = Math.sin(this.time * 5) * 2.5 * s;
    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 6 * s;
    ctx.lineCap = 'round';
    // Left tentacle curving up & in to top-center dip
    ctx.beginPath();
    ctx.moveTo(hipX - 24 * s, hipY - 4 * s);
    ctx.bezierCurveTo(
      hipX - 78 * s - pulse, headY + 12 * s,
      headX - 66 * s - pulse, headY - 76 * s,
      headX, headY - 48 * s - pulse * 0.5
    );
    ctx.stroke();
    // Right tentacle curving up & in to meet it
    ctx.beginPath();
    ctx.moveTo(hipX + 24 * s, hipY - 4 * s);
    ctx.bezierCurveTo(
      hipX + 78 * s + pulse, headY + 12 * s,
      headX + 66 * s + pulse, headY - 76 * s,
      headX, headY - 48 * s - pulse * 0.5
    );
    ctx.stroke();
    ctx.restore();
  }

  drawRaisedTipAccessory(ctx, tipX, tipY, angle, s) {
    // Raised hands only show gloves or pink nails (never socks on raised hands!)
    const a = this.accessories;
    if (!a.glovesOnFeet && !a.pinkNails) return;
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);
    if (a.glovesOnFeet) {
      // Cute white puffy glove on raised hand/paw
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(29,26,23,0.16)';
      ctx.lineWidth = 1.0 * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2 * s, 6.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-4.2 * s, 1.2 * s, 2.3 * s, 3.0 * s, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (a.pinkNails) {
      const ng = ctx.createLinearGradient(0, -5 * s, 0, 0);
      ng.addColorStop(0, '#FF6B9A');
      ng.addColorStop(1, '#FFD1DF');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.ellipse(0, -3.5 * s, 2.6 * s, 4.0 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawOffworkWaveLeg(ctx, hipX, hipY, s) {
    // "下班喽，美哉！" happy waving outer right tentacle!
    const wave = Math.sin(this.time * 11) * 10 * s;
    const tx = hipX + 56 * s + wave * 0.4;
    const ty = hipY - 38 * s + wave * 0.3;
    ctx.save();
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX + 24 * s, hipY - 6 * s);
    ctx.quadraticCurveTo(hipX + 54 * s, hipY + 4 * s, tx, ty);
    ctx.stroke();
    this.drawRaisedTipAccessory(ctx, tx, ty, 0.12 + wave * 0.012, s);
    ctx.restore();
  }

  drawStretchBadge(ctx, hipX, hipY, headX, headY, stretchDist) {
    const cm = Math.round(stretchDist * 0.45);
    const mx = (hipX + headX) * 0.5 + 24;
    const my = (hipY + headY) * 0.5;
    const label = `${cm} cm`;

    ctx.save();
    ctx.font = '700 12px -apple-system, sans-serif';
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = '#1D1A17';
    ctx.beginPath();
    ctx.roundRect(mx - w * 0.5, my - 12, w, 24, 999);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, my);
    ctx.restore();
  }

  drawDizzyStars(ctx, headX, headY, s) {
    ctx.save();
    ctx.fillStyle = '#F5B82E';
    ctx.font = `bold ${Math.round(14 * s)}px sans-serif`;
    for (let i = 0; i < 3; i++) {
      const a = this.time * 5.5 + (i * Math.PI * 2) / 3;
      const sx = headX + Math.cos(a) * 32 * s;
      const sy = headY - 40 * s + Math.sin(a) * 9 * s;
      ctx.fillText('★', sx - 5 * s, sy);
    }
    ctx.restore();
  }

  drawSidePeekActionArmAndProps(ctx, side, s, act) {
    // Renders all 8 side-peeking actions WITHOUT QiYu's body ever popping out of the screen/window edge!
    // 1. wave | 2. drink | 3. scratch | 4. face (handled on head) | 5. typing | 6. yawn | 7. sleep (Zzz) | 8. petted (hearts)
    if (act === 'wave') {
      const tLeft = Math.max(this.clingWaveTimer, this.perchWaveTimer, this.sideAction === 'wave' ? this.sideActionTimer : 0);
      const waveAmt = Math.min(1, tLeft / 0.45);
      if (waveAmt > 0.02) {
        const waveOsc = Math.sin(this.time * 10.5) * 6 * s * waveAmt;
        const tipX = lerp(side * 6 * s, side * 42 * s, waveAmt) + waveOsc * 0.35;
        const tipY = lerp(12 * s, -2 * s, waveAmt) + waveOsc;
        ctx.save();
        ctx.strokeStyle = this.COLORS.orange;
        ctx.lineWidth = 7.2 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side * 6 * s, 2 * s);
        ctx.bezierCurveTo(side * 4 * s, 28 * s * waveAmt, side * 32 * s * waveAmt, 30 * s * waveAmt, tipX, tipY);
        ctx.stroke();
        this.drawRaisedTipAccessory(ctx, tipX, tipY, side * 0.35, s);
        ctx.restore();
      }
    } else if (act === 'drink') {
      // Side-peeking raised tentacle holding a sparkling cocktail glass up to mouth!
      const sip = Math.sin(this.time * 4.2) * 3.0 * s;
      const tipX = side * 26 * s;
      const tipY = -30 * s + sip;
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 7.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * 8 * s, 4 * s);
      ctx.quadraticCurveTo(side * 34 * s, 6 * s, tipX, tipY);
      ctx.stroke();
      this.drawRaisedTipAccessory(ctx, tipX, tipY, side * 0.2, s);

      // Cute mini martini cocktail glass in raised paw!
      ctx.translate(tipX + side * 4 * s, tipY - 8 * s);
      ctx.rotate(-side * 0.15);
      // Stem & base
      ctx.strokeStyle = 'rgba(235, 245, 255, 0.92)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(0, 2 * s); ctx.lineTo(0, 12 * s);
      ctx.moveTo(-6 * s, 12 * s); ctx.lineTo(6 * s, 12 * s);
      ctx.stroke();
      // Glass triangle bowl
      ctx.fillStyle = 'rgba(255, 198, 108, 0.88)';
      ctx.beginPath();
      ctx.moveTo(-10 * s, -9 * s);
      ctx.lineTo(10 * s, -9 * s);
      ctx.lineTo(0, 3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-11.5 * s, -11 * s);
      ctx.lineTo(11.5 * s, -11 * s);
      ctx.lineTo(0, 3 * s);
      ctx.closePath();
      ctx.stroke();
      // Little lime slice on rim
      ctx.fillStyle = '#7ED957';
      ctx.beginPath();
      ctx.arc(side * 9 * s, -11 * s, 3.6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (act === 'scratch') {
      // Side-peeking raised tentacle reaching up to scratch the top of its T-head!
      const scr = Math.sin(this.time * 14) * 4.5 * s;
      const tipX = side * 10 * s + scr;
      const tipY = -88 * s + Math.abs(scr) * 0.3;
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 7.0 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * 10 * s, -4 * s);
      ctx.bezierCurveTo(side * 42 * s, -14 * s, side * 44 * s, -72 * s, tipX, tipY);
      ctx.stroke();
      this.drawRaisedTipAccessory(ctx, tipX, tipY, -side * 0.6, s);
      ctx.restore();
    } else if (act === 'yawn') {
      // Cute paw gently covering yawning mouth!
      const bob = Math.sin(this.time * 5) * 1.8 * s;
      const tipX = side * 6 * s;
      const tipY = -44 * s + bob;
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 6.8 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * 10 * s, 4 * s);
      ctx.quadraticCurveTo(side * 30 * s, -12 * s, tipX, tipY);
      ctx.stroke();
      this.drawRaisedTipAccessory(ctx, tipX, tipY, 0, s);
      ctx.restore();
    } else if (act === 'sleep') {
      this.drawSleepZZZ(ctx, side * 12 * s, -84 * s, s * 0.85);
    } else if (act === 'typing') {
      const tap = Math.sin(this.time * 18) * 1.4 * s;
      ctx.save();
      ctx.translate(side * 16 * s, 14 * s + tap * 0.4);
      ctx.rotate(-side * 0.08);
      this.drawMiniPeekLaptop(ctx, s * 1.15);
      ctx.restore();
    }
  }

  drawClingEdgeMode(ctx, s) {
    // Faithful to user's hand-drawn sketch:
    // Seamless neck-to-body silhouette tucked against screen edge; performs all 8 side actions without ever popping out!
    const isLeft = this.clingSide === 'left';
    const side = isLeft ? 1 : -1;
    const edgeX = isLeft ? 0 : this.width;
    const act = this.getEffectiveSideAction();
    const breathSpeed = act === 'sleep' ? 1.2 : 2.0;
    const breath = Math.sin(this.time * breathSpeed) * 1.5 * s;
    const bodyX = edgeX + side * (16 * s + breath * 0.4);
    const hipY = this.y + breath;

    // Temporarily map side action expressions cleanly without changing this.mode!
    const prevExpr = this.expressionOverride;
    const prevMode = this.mode;
    if (act === 'drink' || act === 'petted') this.expressionOverride = 'happy';
    else if (act === 'blep') this.mode = 'blep';
    else if (act === 'smug') this.expressionOverride = 'smug';
    else if (act === 'skeptical') this.mode = 'skeptical';
    else if (act === 'sleep') this.mode = 'sleep';

    ctx.save();
    ctx.translate(bodyX, hipY);
    const tilt = act === 'scratch' ? (side * 0.24) : (side * 0.16);
    ctx.rotate(tilt);

    // Smooth lower body aligning 100% flush with T-head's concave neck fillet (zero notch!)
    ctx.save();
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.moveTo(-side * 24 * s, -48 * s);
    ctx.lineTo(side * 24 * s, -48 * s);
    ctx.lineTo(side * 24 * s, -36 * s);
    ctx.quadraticCurveTo(side * 21 * s, -12 * s, side * 8 * s, 10 * s);
    ctx.quadraticCurveTo(-side * 4 * s, 26 * s, -side * 26 * s, 32 * s);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    this.drawPeekTorsoOutfits(ctx, 0, 12 * s, 0, -64 * s, s);
    ctx.restore();

    // T-Head peeking out cleanly!
    ctx.save();
    ctx.translate(0, -64 * s);
    this.drawTHeadAndFace(ctx, s);
    ctx.restore();

    // Side action foreground arm / cocktail / scratch / yawn / laptop / sleep Zzz!
    this.drawSidePeekActionArmAndProps(ctx, side, s, act);

    ctx.restore();

    // Restore transient expression/mode
    this.expressionOverride = prevExpr;
    this.mode = prevMode;

    // Also render petting hearts & file-eat animation when clinging on the side!
    this.drawPatHearts(ctx);
    this.drawEatAnimation(ctx, bodyX, hipY - 64 * s, s);
  }

  drawWindowPeekMode(ctx, s) {
    // Peeks cleanly from behind the active window's top, left, or right edge; performs all 8 actions tucked on the edge!
    const act = this.getEffectiveSideAction();
    const breathSpeed = act === 'sleep' ? 1.2 : 2.1;
    const breath = Math.sin(this.time * breathSpeed) * 1.4 * s;
    const tWave = Math.max(this.perchWaveTimer, this.sideAction === 'wave' ? this.sideActionTimer : 0);
    const waveAmt = act === 'wave' ? Math.min(1, tWave / 0.45) : 0;

    const prevExpr = this.expressionOverride;
    const prevMode = this.mode;
    if (act === 'drink' || act === 'petted') this.expressionOverride = 'happy';
    else if (act === 'blep') this.mode = 'blep';
    else if (act === 'smug') this.expressionOverride = 'smug';
    else if (act === 'skeptical') this.mode = 'skeptical';
    else if (act === 'sleep') this.mode = 'sleep';

    if (this.perchSide === 'left' || this.perchSide === 'right') {
      const isLeft = this.perchSide === 'left';
      const side = isLeft ? -1 : 1; // sticks OUT to the left (-1) or right (+1) of the window
      const edgeX = this.x;
      const bodyX = edgeX + side * (16 * s + breath * 0.4);
      const hipY = this.y + breath;

      ctx.save();
      ctx.beginPath();
      if (isLeft) ctx.rect(0, 0, edgeX, this.height);
      else ctx.rect(edgeX, 0, this.width - edgeX, this.height);
      ctx.clip();

      ctx.translate(bodyX, hipY);
      const tilt = act === 'scratch' ? (side * 0.24) : (side * 0.16);
      ctx.rotate(tilt);

      ctx.save();
      ctx.fillStyle = this.COLORS.orange;
      ctx.beginPath();
      ctx.moveTo(-side * 24 * s, -48 * s);
      ctx.lineTo(side * 24 * s, -48 * s);
      ctx.lineTo(side * 24 * s, -36 * s);
      ctx.quadraticCurveTo(side * 21 * s, -12 * s, side * 8 * s, 10 * s);
      ctx.quadraticCurveTo(-side * 4 * s, 26 * s, -side * 26 * s, 32 * s);
      ctx.closePath();
      ctx.fill();
      ctx.clip();
      this.drawPeekTorsoOutfits(ctx, 0, 12 * s, 0, -64 * s, s);
      ctx.restore();

      ctx.save();
      ctx.translate(0, -64 * s);
      this.drawTHeadAndFace(ctx, s);
      ctx.restore();

      this.drawSidePeekActionArmAndProps(ctx, side, s, act);

      ctx.restore();

      this.expressionOverride = prevExpr;
      this.mode = prevMode;
      this.drawPatHearts(ctx);
      this.drawEatAnimation(ctx, bodyX, hipY - 64 * s, s);
      return;
    }

    // Top peek: matches Sketch 2 when typing (centered MacBook right in front of chin + two cute tapping paws on both sides!)
    const edgeY = this.y;
    const isTyping = act === 'typing';
    const popLift = isTyping ? 12 * s : waveAmt * 5 * s;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.width, edgeY);
    ctx.clip();

    ctx.translate(this.x, edgeY);

    ctx.save();
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.roundRect(-24 * s, -22 * s - popLift + breath, 48 * s, 38 * s, 4 * s);
    ctx.fill();
    ctx.clip();
    this.drawPeekTorsoOutfits(ctx, 0, 22 * s - popLift + breath, 0, -24 * s - popLift + breath, s);
    ctx.restore();

    if (!isTyping && waveAmt > 0.02) {
      const waveOsc = Math.sin(this.time * 11) * 6.5 * s * waveAmt;
      const tipX = lerp(24 * s, 46 * s, waveAmt) + waveOsc;
      const tipY = lerp(6 * s, -28 * s, waveAmt) - Math.abs(waveOsc) * 0.25;
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 7.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22 * s, 4 * s);
      ctx.quadraticCurveTo(38 * s * waveAmt + 14 * s, -8 * s * waveAmt, tipX, tipY);
      ctx.stroke();
      this.drawRaisedTipAccessory(ctx, tipX, tipY, 0.35, s);
      ctx.restore();
    }

    // T-Head peeking right over the top of the laptop!
    ctx.save();
    ctx.translate(0, -24 * s - popLift + breath);
    this.drawTHeadAndFace(ctx, s);
    ctx.restore();

    if (act === 'sleep') {
      this.drawSleepZZZ(ctx, 16 * s, -48 * s, s * 0.85);
    }

    if (isTyping) {
      const tapL = Math.sin(this.time * 22) * 3.0 * s;
      const tapR = Math.sin(this.time * 22 + Math.PI) * 3.0 * s;
      const laptopBob = Math.sin(this.time * 16) * 1.2 * s;

      // Two symmetrical little orange paws bracing/tapping on left & right sides of the laptop (matches Sketch 2!)
      ctx.save();
      ctx.strokeStyle = this.COLORS.orange;
      ctx.lineWidth = 6.2 * s;
      ctx.lineCap = 'round';
      // Left paw
      ctx.beginPath();
      ctx.moveTo(-28 * s, -12 * s + tapL * 0.35);
      ctx.lineTo(-42 * s, 1 * s + tapL * 0.25);
      ctx.stroke();
      // Right paw
      ctx.beginPath();
      ctx.moveTo(28 * s, -12 * s + tapR * 0.35);
      ctx.lineTo(42 * s, 1 * s + tapR * 0.25);
      ctx.stroke();
      ctx.restore();

      // Centered brushed-aluminum MacBook lid right in front of chin/mouth (flush with window edge!)
      ctx.save();
      ctx.translate(0, 2 * s + laptopBob);
      this.drawMiniPeekLaptop(ctx, s * 0.96);
      ctx.restore();
    }

    ctx.restore();

    this.expressionOverride = prevExpr;
    this.mode = prevMode;
    this.drawPatHearts(ctx);
    this.drawEatAnimation(ctx, this.x, edgeY - 24 * s, s);
  }

  drawMiniPeekLaptop(ctx, s) {
    // Same sleek brushed-aluminum MacBook lid + official glowing white Table for Six logo as drawTypingMode!
    ctx.save();
    // Base keyboard edge
    ctx.fillStyle = '#9EA5B0';
    ctx.beginPath();
    ctx.roundRect(-29 * s, -1.5 * s, 58 * s, 4 * s, 2 * s);
    ctx.fill();

    // Tapered aluminum lid
    const lidGrad = ctx.createLinearGradient(-30 * s, -34 * s, 30 * s, 0);
    lidGrad.addColorStop(0, '#EDF0F5');
    lidGrad.addColorStop(0.5, '#D7DCE4');
    lidGrad.addColorStop(1, '#B6BEC9');
    ctx.fillStyle = lidGrad;
    ctx.strokeStyle = '#6D7480';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath();
    ctx.moveTo(-26 * s, 0);
    ctx.lineTo(-29 * s, -30 * s);
    ctx.quadraticCurveTo(-29 * s, -33.5 * s, -25.5 * s, -33.5 * s);
    ctx.lineTo(25.5 * s, -33.5 * s);
    ctx.quadraticCurveTo(29 * s, -33.5 * s, 29 * s, -30 * s);
    ctx.lineTo(26 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top specular aluminum edge highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.0 * s;
    ctx.beginPath();
    ctx.moveTo(-24 * s, -32.2 * s);
    ctx.lineTo(24 * s, -32.2 * s);
    ctx.stroke();

    // Official glowing white Table for Six company logo!
    if (!this._t46LogoPaths && typeof Path2D !== 'undefined') {
      this._t46LogoPaths = [
        new Path2D('M 430.96875 300.96875 C 430.917969 300.96875 430.863281 300.96875 430.808594 300.972656 C 430.125 301 429.328125 301.277344 428.445312 301.785156 C 427.449219 302.355469 426.550781 303.0625 425.777344 303.875 C 425.007812 304.6875 424.398438 305.539062 423.964844 306.402344 C 423.546875 307.242188 423.335938 308.03125 423.335938 308.746094 C 423.335938 309.449219 423.503906 309.945312 423.851562 310.261719 C 424.203125 310.585938 424.695312 310.714844 425.359375 310.664062 C 426.078125 310.609375 426.933594 309.296875 427.910156 309.734375 C 428.851562 309.191406 429.707031 308.515625 430.449219 307.730469 C 431.191406 306.945312 431.777344 306.105469 432.191406 305.230469 C 432.597656 304.375 432.804688 303.53125 432.804688 302.726562 C 432.804688 302.121094 432.636719 301.683594 432.296875 301.386719 C 431.96875 301.105469 431.535156 300.96875 430.96875 300.96875'),
        new Path2D('M 457.214844 242.742188 L 464.269531 238.683594 L 450.128906 238.648438 Z'),
        new Path2D('M 465.730469 247.128906 L 461.6875 249.449219 L 457.726562 247.160156 L 453.019531 249.863281 L 447.886719 246.898438 L 452.589844 244.195312 L 443.949219 239.203125 L 445.230469 235.839844 L 468.785156 235.914062 L 473.039062 238.367188 L 461.769531 244.839844 Z M 436.761719 304.972656 C 435.941406 306.679688 434.785156 308.328125 433.328125 309.882812 C 431.871094 311.433594 430.195312 312.761719 428.351562 313.828125 C 426.960938 314.632812 425.644531 315.1875 424.441406 315.476562 C 423.722656 315.648438 423.046875 315.738281 422.425781 315.738281 C 421.984375 315.738281 421.570312 315.691406 421.1875 315.605469 C 420.214844 315.382812 419.441406 314.894531 418.890625 314.15625 C 418.34375 313.429688 418.066406 312.441406 418.066406 311.222656 C 418.070312 310.566406 418.171875 309.808594 418.375 308.96875 C 418.570312 308.136719 418.875 307.191406 419.277344 306.15625 C 419.679688 305.132812 420.15625 304.015625 420.695312 302.835938 C 421.234375 301.664062 421.871094 300.378906 422.589844 299.015625 L 426.222656 291.976562 L 432.132812 289.207031 L 427.683594 298.097656 C 428.132812 297.777344 428.59375 297.480469 429.058594 297.210938 C 430.597656 296.324219 432.050781 295.839844 433.371094 295.761719 C 434.742188 295.683594 435.867188 296.003906 436.714844 296.71875 C 437.578125 297.449219 438.015625 298.535156 438.015625 299.953125 C 438.015625 301.5625 437.59375 303.25 436.761719 304.972656 M 380.898438 222.402344 L 373.449219 218.097656 L 373.449219 214.164062 L 380.898438 218.332031 Z M 371.246094 235.3125 L 367.25 232.800781 L 367.25 218.3125 C 367.25 216.371094 365.621094 213.789062 363.691406 212.671875 L 359.671875 210.351562 L 359.671875 206.273438 L 371.246094 213.128906 Z M 443.050781 214.957031 L 443.050781 214.945312 L 413.785156 198.050781 L 413.785156 198.035156 L 384.410156 181.078125 L 355.035156 198.035156 L 355.035156 231.953125 L 384.300781 248.851562 L 384.300781 314.742188 L 413.675781 331.703125 L 443.050781 314.742188 L 443.050781 282.800781 L 457.578125 291.1875 L 486.949219 274.226562 L 486.949219 240.3125 Z'),
      ];
    }
    if (this._t46LogoPaths) {
      ctx.save();
      ctx.translate(0, -16.5 * s);
      const logoScale = 0.095 * s;
      ctx.scale(logoScale, logoScale);
      ctx.translate(-421, -256);
      ctx.fillStyle = '#FFFFFF';
      this._t46LogoPaths.forEach((p) => ctx.fill(p, 'nonzero'));
      ctx.restore();
    }
    ctx.restore();
  }

  drawPeekTorsoOutfits(ctx, hipX, hipY, headX, headY, s) {
    const spine = this.computeElasticSpine(hipX, hipY, headX, headY, s);
    const tempRole = this.isTempRoleActive();
    if (this.sticksMonkOverride || (!tempRole && this.accessories.monkRobe)) {
      this.drawMonkRobe(ctx, hipX, hipY, headX, headY, s);
    }
    // Draw raised 6th leg for custom handheld UNDER all built-in & custom outfits!
    if (!tempRole) {
      this.drawCustomHandArm(ctx, spine, s);
    }
    if (this.accessories.cnyTangzhuang && !tempRole) {
      this.drawCnyTangzhuang(ctx, spine, s);
    }
    if (this.accessories.santaOutfit && !tempRole) {
      this.drawSantaOutfit(ctx, spine, s);
    }
    if (this.accessories.elfOutfit && !tempRole) {
      this.drawElfOutfit(ctx, spine, s);
    }
    if (this.accessories.reindeerOnesie && !tempRole) {
      this.drawReindeerOnesie(ctx, spine, s);
    }
    if (!tempRole || this.accessories.vendorApron) {
      this.drawRewardTorsoOutfits(ctx, spine, s);
    }
    if (!tempRole) {
      this.drawCustomTorso(ctx, spine, s);
    }
    if (this.accessories.maidOutfit && !tempRole) {
      this.drawMaidOutfit(ctx, hipX, hipY, s, spine.halfBase);
    }
    if (!tempRole && this.accessories.tie) {
      this.drawTie(ctx, spine, s);
    }
    if (!tempRole && this.accessories.bowTie) {
      this.drawBowTie(ctx, spine, s);
    }
    if (!tempRole && this.accessories.scarf) {
      this.drawScarf(ctx, spine, s);
    }
  }

  drawLieFlatMode(ctx, s, blend = 1) {
    const t = blend * blend * (3 - 2 * blend); // smoothstep 0..1
    ctx.save();
    ctx.fillStyle = 'rgba(29, 26, 23, 0.08)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + lerp(6, 4, t) * s, lerp(38, 70, t) * s, lerp(6, 8, t) * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smoothly interpolate pivot & tilt from standing upright -> lying flat (and back!)
    const standPivotY = this.y - this.HIP_HEIGHT * s - 26 * s + this.hoverFloat;
    const liePivotY = this.y - 34 * s;
    const px = this.x - 10 * s * t;
    const py = lerp(standPivotY, liePivotY, t);
    ctx.translate(px, py);
    ctx.rotate(-Math.PI * 0.36 * t);

    const hipX = 0;
    const hipY = 26 * s;
    const headX = 0;
    const headY = -30 * s;
    const spine = this.computeElasticSpine(hipX, hipY, headX, headY, s);

    // Temporarily disable isPinned so tentacles render cleanly in rotated lie-flat local space
    const prevPinned = this.isPinned;
    this.isPinned = false;
    const tempRole = this.isTempRoleActive();
    const hasMaid = !!(this.accessories.maidOutfit && !tempRole);

    this.drawSquidTentacles(ctx, hipX, hipY, s, spine.halfBase, hasMaid ? 'inner' : 'all');
    this.drawElasticTorso(ctx, spine, hipX, hipY, s);

    if (this.sticksMonkOverride || (!tempRole && this.accessories.monkRobe)) {
      this.drawMonkRobe(ctx, hipX, hipY, headX, headY, s);
    }
    // Draw raised 6th leg for custom handheld UNDER all built-in & custom outfits!
    if (!tempRole) {
      this.drawCustomHandArm(ctx, spine, s);
    }
    if (this.accessories.cnyTangzhuang && !tempRole) {
      this.drawCnyTangzhuang(ctx, spine, s);
    }
    if (this.accessories.santaOutfit && !tempRole) {
      this.drawSantaOutfit(ctx, spine, s);
    }
    if (this.accessories.elfOutfit && !tempRole) {
      this.drawElfOutfit(ctx, spine, s);
    }
    if (this.accessories.reindeerOnesie && !tempRole) {
      this.drawReindeerOnesie(ctx, spine, s);
    }
    if (!tempRole || this.accessories.vendorApron) {
      this.drawRewardTorsoOutfits(ctx, spine, s);
    }
    if (!tempRole) {
      this.drawCustomTorso(ctx, spine, s);
    }
    if (hasMaid) {
      this.drawMaidOutfit(ctx, hipX, hipY, s, spine.halfBase);
      this.drawSquidTentacles(ctx, hipX, hipY, s, spine.halfBase, 'outer');
    }
    if (!tempRole && this.accessories.tie) this.drawTie(ctx, spine, s);
    if (!tempRole && this.accessories.bowTie) this.drawBowTie(ctx, spine, s);
    if (!tempRole && this.accessories.scarf) this.drawScarf(ctx, spine, s);

    this.isPinned = prevPinned;

    ctx.translate(headX, headY);
    this.drawTHeadAndFace(ctx, s);
    ctx.restore();

    // Custom handheld prop rendered IN FRONT of the head (arm already drawn cleanly under clothes!)
    if (!this.sticksMonkOverride) {
      this.drawCustomHandProp(ctx, spine, s);
    }
  }

  drawBoxMode(ctx, s, blend = 1) {
    const t = blend * blend * (3 - 2 * blend); // smoothstep 0..1
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.fillStyle = 'rgba(29, 26, 23, 0.09)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, lerp(38, 56, t) * s, lerp(6, 8, t) * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smooth vertical pop-in/out for the box
    ctx.save();
    ctx.scale(lerp(0.82, 1, t), Math.max(0.05, t));
    ctx.globalAlpha = t;
    ctx.fillStyle = '#B84018';
    ctx.fillRect(-45 * s, -72 * s, 90 * s, 26 * s);
    ctx.restore();

    const peekY = lerp(-this.HIP_HEIGHT * s - 56 * s, -66 * s + Math.sin(this.time * 2.5) * 4.5 * s, t);
    // Draw torso stub inside the box so QiYu never looks like a disembodied floating head during pop-in/out!
    ctx.save();
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.roundRect(-22 * s, peekY + 10 * s, 44 * s, Math.max(12 * s, -peekY - 12 * s), 6 * s);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(0, peekY);
    this.drawTHeadAndFace(ctx, s * lerp(1.0, 0.88, t));
    ctx.restore();

    ctx.save();
    ctx.scale(lerp(0.82, 1, t), Math.max(0.05, t));
    ctx.globalAlpha = t;
    ctx.fillStyle = this.COLORS.orange;
    ctx.beginPath();
    ctx.roundRect(-47 * s, -54 * s, 94 * s, 56 * s, 5 * s);
    ctx.fill();
    ctx.strokeStyle = this.COLORS.orangeDark;
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    ctx.save();
    ctx.translate(0, -84 * s + Math.sin(this.time * 2.5) * 3 * s);
    ctx.fillStyle = this.COLORS.orangeLight;
    ctx.beginPath();
    ctx.moveTo(-51 * s, 0);
    ctx.lineTo(-39 * s, -15 * s);
    ctx.lineTo(39 * s, -15 * s);
    ctx.lineTo(51 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = this.COLORS.orangeDark;
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    ctx.restore();
  }

  drawSleepZZZ(ctx, headX, headY, s) {
    ctx.save();
    ctx.fillStyle = '#1D1A17';
    ctx.font = `700 ${Math.round(13 * s)}px -apple-system, sans-serif`;
    for (let i = 0; i < 3; i++) {
      const p = ((this.time * 0.55 + i * 0.33) % 1);
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.8;
      const zx = headX + (36 + i * 13 + p * 16) * s;
      const zy = headY - (28 + i * 11 + p * 24) * s;
      ctx.fillText('Z', zx, zy);
    }
    ctx.restore();
  }

  drawPatHearts(ctx) {
    for (const h of this.patHearts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, h.life / h.maxLife);
      ctx.translate(h.x, h.y);
      ctx.fillStyle = '#FF6B8B';
      const r = h.size;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.4);
      ctx.bezierCurveTo(-r, -r * 0.5, -r * 1.1, r * 0.8, 0, r * 1.45);
      ctx.bezierCurveTo(r * 1.1, r * 0.8, r, -r * 0.5, 0, r * 0.4);
      ctx.fill();
      ctx.restore();
    }
  }

  drawKeySparks(ctx) {
    for (const sp of this.keySparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife) * 0.85;
      ctx.fillStyle = this.COLORS.orange;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  processHoverPoint(clientX, clientY) {
    if (this.isDragging) return;
    // Deduplicate identical consecutive coordinates (e.g. DOM pointermove + native 20Hz hitTest)
    if (this.lastHoverProcessX !== null
      && Math.abs(clientX - this.lastHoverProcessX) < 1
      && Math.abs(clientY - this.lastHoverProcessY) < 1) {
      return;
    }
    this.lastHoverProcessX = clientX;
    this.lastHoverProcessY = clientY;

    const hit = this.hitTest(clientX, clientY);
    const nextHover = !!hit;
    if (nextHover !== this.isHovered) {
      this.isHovered = nextHover;
      if (this.callbacks.onHoverChange) this.callbacks.onHoverChange(this.isHovered);
    }
    // Head-patting detection: rubbing mouse back & forth (or up & down on side edge!) on QiYu's T-head
    if (hit === 'head' && !this.jr.active) {
      if (this.lastPatX !== null) {
        const moveDist = Math.hypot(clientX - this.lastPatX, clientY - (this.lastPatY !== null ? this.lastPatY : clientY));
        if (moveDist > 2 && moveDist < 85) {
          this.patAccum += moveDist;
          if (this.patAccum > 165) {
            this.patAccum = 0;
            this.happyPatTimer = 2.8;
            this.patTimer = 2.8;
            this.squashVel += 3.2;
            this.sound.playPop(580);
            const head = this.getHeadWorldPos();
            for (let k = 0; k < 4; k++) {
              this.patHearts.push({
                x: head.x + (Math.random() - 0.5) * 56 * this.SCALE,
                y: head.y - 24 * this.SCALE - Math.random() * 14,
                vy: -32 - Math.random() * 24,
                vx: (Math.random() - 0.5) * 20,
                life: 1.1 + Math.random() * 0.4,
                maxLife: 1.5,
                size: 5 + Math.random() * 3,
              });
            }
            if (this.callbacks.onHeadPat) this.callbacks.onHeadPat();
          }
        }
      }
      this.lastPatX = clientX;
      this.lastPatY = clientY;
    } else {
      this.lastPatX = null;
      this.lastPatY = null;
    }
    if (this.canvas && this.canvas.style) {
      this.canvas.style.cursor = hit ? (this.isPinned && hit === 'head' ? 'grab' : 'pointer') : 'default';
    }
  }

  spawnMouthBubble(big = false) {
    const s = this.SCALE;
    const headX = this.x + this.headOffX * s;
    const headY = this.y - this.HIP_HEIGHT * s + this.headOffY * s - this.jumpOffset * s;
    // Spawn cleanly beside QiYu's T-head cheek (never floating up across the eyes/face!)
    const dir = Math.random() < 0.5 ? -1 : 1;
    const side = dir * (48 + Math.random() * 12) * s;
    this.mouthBubbles.push({
      x: headX + side,
      y: headY + (6 + Math.random() * 8) * s,
      vx: dir * (16 + Math.random() * 12) * s,
      vy: -(24 + Math.random() * 20) * s,
      r: (big ? 3.8 : 2.3 + Math.random() * 1.8) * s,
      grow: (big ? 1.3 : 0.9) * s,
      seed: Math.random() * Math.PI * 2,
      life: 0.85 + Math.random() * 0.4,
      maxLife: 1.25,
    });
    if (this.mouthBubbles.length > 14) this.mouthBubbles.shift();
  }

  drawMouthBubbles(ctx) {
    for (const b of this.mouthBubbles) {
      const alpha = Math.max(0, Math.min(1, b.life / (b.maxLife * 0.55)));
      ctx.save();
      ctx.globalAlpha = alpha * 0.72;
      // Soft iridescent translucent bubble
      const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      g.addColorStop(0.55, 'rgba(186, 230, 253, 0.36)');
      g.addColorStop(1, 'rgba(125, 211, 252, 0.62)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      // Tiny crisp specular dot
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(1.0, b.r * 0.24), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  burstBirthdayConfetti() {
    const s = this.SCALE;
    const headX = this.x + this.headOffX * s;
    const headY = this.y - this.HIP_HEIGHT * s + this.headOffY * s - 28 * s;
    const colors = ['#FF6B6B', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6'];
    for (let i = 0; i < 28; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const spd = 55 + Math.random() * 110;
      this.confetti.push({
        x: headX + (Math.random() - 0.5) * 26 * s,
        y: headY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        w: (4.5 + Math.random() * 3.5) * s,
        h: (3 + Math.random() * 2.5) * s,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        seed: Math.random() * 6,
        life: 2.2 + Math.random() * 1.4,
        maxLife: 3.4,
      });
    }
  }

  drawConfetti(ctx) {
    for (const c of this.confetti) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life / 0.8));
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
    for (const n of this.birthdayNotes) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, n.life / 0.7));
      ctx.fillStyle = this.COLORS.orange;
      ctx.font = `700 ${Math.round(15 * this.SCALE)}px -apple-system, sans-serif`;
      ctx.fillText(n.sym, n.x, n.y);
      ctx.restore();
    }
    for (const sm of this.candleSmoke) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, (sm.life / sm.maxLife) * 0.42);
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  spawnMusicNote() {
    const s = this.SCALE;
    const headX = this.x + this.headOffX * s;
    const headY = this.y - this.HIP_HEIGHT * s + this.headOffY * s - this.jumpOffset * s;
    this.birthdayNotes.push({
      x: headX + (Math.random() - 0.5) * 62 * s,
      y: headY - 12 * s,
      vx: (Math.random() - 0.5) * 20,
      vy: -(28 + Math.random() * 18) * s,
      seed: Math.random() * 6,
      sym: Math.random() < 0.5 ? '♪' : '♫',
      life: 1.4,
    });
  }

  spawnCandleSmoke() {
    const s = this.SCALE;
    const cx = this.x + this.headOffX * 0.35 * s;
    const cy = this.y - this.HIP_HEIGHT * s - 28 * s;
    for (let i = 0; i < 8; i++) {
      this.candleSmoke.push({
        x: cx + (Math.random() - 0.5) * 6 * s,
        y: cy - i * 3 * s,
        vx: (Math.random() - 0.5) * 14,
        vy: -(18 + Math.random() * 16) * s,
        r: (3 + Math.random() * 2.5) * s,
        seed: Math.random() * 6,
        life: 1.1 + Math.random() * 0.6,
        maxLife: 1.7,
      });
    }
  }

  drawBirthdayCakeHold(ctx, hipX, hipY, headX, headY, s) {
    const cakeX = (hipX + headX) * 0.5;
    const bob = Math.sin(this.time * 6.5) * 2.4 * s;
    const cakeY = hipY - 10 * s + bob;
    const armW = 7.2 * s;

    ctx.save();
    // 2 outer tentacles gently cradling the cake plate (exact leg thickness!)
    ctx.strokeStyle = this.COLORS.orange;
    ctx.lineWidth = armW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX - 24 * s, hipY + 2 * s);
    ctx.quadraticCurveTo(cakeX - 44 * s, cakeY + 12 * s, cakeX - 30 * s, cakeY + 10 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX + 24 * s, hipY + 2 * s);
    ctx.quadraticCurveTo(cakeX + 44 * s, cakeY + 12 * s, cakeX + 30 * s, cakeY + 10 * s);
    ctx.stroke();

    ctx.translate(cakeX, cakeY);
    // Clean porcelain plate
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.ellipse(0, 12 * s, 35 * s, 7.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden sponge cake body
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.roundRect(-26 * s, -13 * s, 52 * s, 25 * s, 6 * s);
    ctx.fill();
    // Strawberry jam layer
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(-26 * s, -1.5 * s, 52 * s, 4.5 * s);
    // Cream frosting & drips
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(-27 * s, -16 * s, 54 * s, 10.5 * s, 5 * s);
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 10 * s, -6.5 * s, 4.8 * s, 0, Math.PI);
      ctx.fill();
    }
    // Fresh strawberries on top
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(-14 * s, -17 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(14 * s, -17 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();

    // Striped blue candle
    ctx.fillStyle = '#60A5FA';
    ctx.beginPath();
    ctx.roundRect(-2.8 * s, -34 * s, 5.6 * s, 18 * s, 2 * s);
    ctx.fill();

    if (this.birthdayCandlesLit) {
      const fl = Math.sin(this.time * 18) * 1.3 * s;
      const gl = ctx.createRadialGradient(0, -40 * s, 1, 0, -40 * s, 17 * s);
      gl.addColorStop(0, 'rgba(251, 191, 36, 0.52)');
      gl.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(0, -40 * s, 17 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(0, -47 * s + fl * 0.3);
      ctx.quadraticCurveTo(5.2 * s, -39 * s, 0, -34 * s);
      ctx.quadraticCurveTo(-5.2 * s, -39 * s, 0, -47 * s + fl * 0.3);
      ctx.fill();

      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, -38 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
if (typeof window !== 'undefined') {
  window.QiYuPet = QiYuPet;
}
