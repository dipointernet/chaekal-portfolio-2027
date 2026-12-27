// Lightweight procedural Web Audio synthesizer for CHAEKAL® 2027
// Zero external audio files, zero autoplay, explicit user toggle.
(() => {
  let ctx = null;
  let enabled = true;
  let lastPlayTime = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function canPlay(minGapMs = 60) {
    const now = performance.now();
    if (now - lastPlayTime < minGapMs) return false;
    lastPlayTime = now;
    return true;
  }

  function playCanOpen() {
    if (!enabled || !canPlay(120)) return;
    const c = ensureContext();
    if (!c) return;
    const t = c.currentTime;

    // 1. Metallic pull-tab snap
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1450, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.055);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.065);

    // 2. Pressurized "psssht" release
    const len = Math.floor(c.sampleRate * 0.22);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.075));
    }
    const noise = c.createBufferSource();
    noise.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(4800, t + 0.03);
    filter.Q.value = 1.2;

    const ng = c.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.14, t + 0.04);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    noise.connect(filter).connect(ng).connect(c.destination);
    noise.start(t + 0.025);
  }

  function playFizz() {
    if (!enabled || !canPlay(150)) return;
    const c = ensureContext();
    if (!c) return;
    const t = c.currentTime;

    const len = Math.floor(c.sampleRate * 0.35);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const spark = Math.random() > 0.94 ? (Math.random() * 2 - 1) : (Math.random() * 0.25 - 0.125);
      data[i] = spark * Math.exp(-i / (c.sampleRate * 0.18));
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5200;

    const g = c.createGain();
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

    src.connect(hp).connect(g).connect(c.destination);
    src.start(t);
  }

  function playSoftClink() {
    if (!enabled || !canPlay(70)) return;
    const c = ensureContext();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1920, t);
    osc.frequency.exponentialRampToValueAtTime(1380, t + 0.045);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  function playMicroPop() {
    if (!enabled || !canPlay(70)) return;
    const c = ensureContext();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.04);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  window.SoundFX = {
    isEnabled: () => enabled,
    setEnabled: (val) => {
      enabled = Boolean(val);
    },
    toggle: () => {
      enabled = !enabled;
      if (enabled) playMicroPop();
      return enabled;
    },
    playCanOpen,
    playFizz,
    playSoftClink,
    playMicroPop
  };
})();
