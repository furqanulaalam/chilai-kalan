// audio.js — chiptune engine: SFX + looping background music
(function () {
  const K = window.K;
  K.audio = {};

  let _ctx = null;
  let _master = null;

  K.audio.init = function () {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
    _master = _ctx.createGain();
    _master.gain.value = 0.22;
    _master.connect(_ctx.destination);
  };

  // Resume context after user gesture (browsers block autoplay).
  K.audio.unlock = function () {
    if (_ctx && _ctx.state === "suspended") _ctx.resume();
  };

  // dest: optional GainNode for music routing; defaults to _master (for SFX)
  function tone(freq, type, t, dur, vol, dest) {
    if (!_ctx) return;
    const osc = _ctx.createOscillator();
    const g = _ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(g);
    g.connect(dest || _master);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  function noise(t, dur, vol, hi) {
    if (!_ctx) return;
    const sr = _ctx.sampleRate;
    const buf = _ctx.createBuffer(1, Math.ceil(sr * dur), sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = _ctx.createBufferSource();
    const filt = _ctx.createBiquadFilter();
    filt.type = hi ? "highpass" : "lowpass";
    filt.frequency.value = hi ? 4000 : 600;
    const g = _ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.linearRampToValueAtTime(0, t + dur);
    src.buffer = buf;
    src.connect(filt);
    filt.connect(g);
    g.connect(_master);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  // MIDI note → Hz
  function mf(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  const N = { C:0,D:2,E:4,F:5,G:7,A:9,B:11 };
  function mn(name) {
    const m = name.match(/^([A-G])(#?)(\d)$/);
    return m ? N[m[1]] + (m[2] ? 1 : 0) + (parseInt(m[3]) + 1) * 12 : 60;
  }

  // ── SFX ──────────────────────────────────────────────────────────────────
  K.audio.sfx = {
    step() { tone(mf(mn("G2")), "square", _ctx.currentTime, 0.04, 0.04); },
    ember() {
      const t = _ctx.currentTime;
      tone(mf(mn("E5")), "sawtooth", t, 0.06, 0.18);
      tone(mf(mn("G5")), "sawtooth", t + 0.05, 0.08, 0.12);
    },
    hit() {
      const t = _ctx.currentTime;
      noise(t, 0.1, 0.25, false);
      tone(mf(mn("C2")), "square", t, 0.1, 0.18);
    },
    hurt() {
      const t = _ctx.currentTime;
      tone(mf(mn("G2")), "square", t, 0.18, 0.28);
      tone(mf(mn("F2")), "square", t + 0.1, 0.14, 0.28);
    },
    coal() {
      const t = _ctx.currentTime;
      [mn("C5"), mn("E5"), mn("G5"), mn("C6")].forEach((n, i) =>
        tone(mf(n), "square", t + i * 0.06, 0.09, 0.18)
      );
    },
    warmLow() {
      const t = _ctx.currentTime;
      tone(mf(mn("C3")), "square", t, 0.28, 0.18);
      tone(mf(mn("A#2")), "square", t + 0.28, 0.28, 0.18);
    },
    door() {
      const t = _ctx.currentTime;
      tone(mf(mn("A4")), "square", t, 0.08, 0.18);
      tone(mf(mn("D5")), "square", t + 0.1, 0.14, 0.18);
    },
    bossRoar() {
      const t = _ctx.currentTime;
      for (let i = 0; i < 6; i++)
        tone(mf(mn("C2")) * (1 + i * 0.04), "sawtooth", t + i * 0.04, 0.09, 0.28);
      noise(t, 0.36, 0.36, false);
    },
    victory() {
      const t = _ctx.currentTime;
      [mn("C5"),mn("C5"),mn("G5"),mn("G5"),mn("A5"),mn("A5"),mn("G5")].forEach(
        (n, i) => tone(mf(n), "square", t + i * 0.14, 0.12, 0.26)
      );
    },
    gameOver() {
      const t = _ctx.currentTime;
      [mn("G4"),mn("F4"),mn("E4"),mn("D4"),mn("C4")].forEach(
        (n, i) => tone(mf(n), "square", t + i * 0.2, 0.17, 0.26)
      );
    },
    dialogue() { tone(mf(mn("C5")), "square", _ctx.currentTime, 0.04, 0.1); },
  };

  // ── Music sequencer ───────────────────────────────────────────────────────
  // Each track: melody[] and bass[] are [midiNote|null, durationInBeats] pairs.
  const BPM = { village: 88, forest: 140, boss: 165 };

  const TRACKS = {
    village: {
      melody: [
        [mn("A4"),1],[mn("G4"),0.5],[mn("E4"),0.5],[mn("F4"),1],[mn("E4"),0.5],[null,0.5],
        [mn("D4"),1],[mn("E4"),0.5],[mn("G4"),0.5],[mn("A4"),2],
        [mn("G4"),1],[mn("F4"),0.5],[mn("E4"),0.5],[mn("D4"),1],[null,1],
        [mn("E4"),0.5],[mn("F4"),0.5],[mn("E4"),0.5],[mn("D4"),0.5],[mn("C4"),2],
      ],
      bass: [
        [mn("A2"),2],[mn("E2"),2],[mn("F2"),2],[mn("C2"),2],
        [mn("G2"),2],[mn("D2"),2],[mn("A2"),2],[mn("E2"),2],
      ],
    },
    forest: {
      melody: [
        [mn("E5"),0.5],[mn("D5"),0.5],[mn("C5"),0.5],[mn("B4"),0.5],
        [mn("A4"),1],[null,1],
        [mn("G4"),0.5],[mn("A4"),0.5],[mn("B4"),0.5],[mn("C5"),0.5],
        [mn("D5"),1],[mn("C5"),0.5],[mn("B4"),0.5],
        [mn("A4"),0.5],[mn("G4"),0.5],[mn("F4"),0.5],[mn("E4"),0.5],
        [mn("D4"),1],[null,1],
        [mn("E4"),0.5],[mn("D4"),0.5],[mn("E4"),0.5],[mn("G4"),0.5],
        [mn("A4"),2],
      ],
      bass: [
        [mn("A2"),1],[mn("E2"),1],[mn("A2"),1],[mn("D2"),1],
        [mn("G2"),1],[mn("C2"),1],[mn("G2"),1],[mn("D2"),1],
      ],
    },
    boss: {
      melody: [
        [mn("D4"),0.25],[mn("D4"),0.25],[null,0.25],[mn("D4"),0.25],
        [mn("C4"),0.5],[mn("D4"),0.5],
        [mn("F4"),0.25],[mn("F4"),0.25],[null,0.25],[mn("F4"),0.25],
        [mn("E4"),0.5],[mn("D4"),0.5],
        [mn("D4"),0.25],[mn("D4"),0.25],[null,0.25],[mn("D4"),0.25],
        [mn("D#4"),0.25],[null,0.25],[mn("C4"),0.25],[null,0.25],
        [mn("D4"),1],[null,1],
      ],
      bass: [
        [mn("D2"),0.5],[null,0.5],[mn("D2"),0.5],[mn("A#1"),0.5],
        [mn("C2"),0.5],[null,0.5],[mn("A1"),0.5],[null,0.5],
        [mn("D2"),0.5],[null,0.5],[mn("G1"),0.5],[null,0.5],
        [mn("A1"),0.5],[null,0.5],[mn("E1"),0.5],[null,0.5],
      ],
    },
  };

  // Each active track gets its own GainNode so we can ramp it to 0 instantly,
  // silencing all already-scheduled oscillators without waiting for them to expire.
  let _gen = 0;
  let _trackGain = null; // GainNode for the currently playing track

  function _killTrackGain() {
    if (!_trackGain) return;
    const old = _trackGain;
    _trackGain = null;
    // Ramp to silence quickly, then disconnect so the node can be GC'd.
    old.gain.cancelScheduledValues(_ctx.currentTime);
    old.gain.setValueAtTime(old.gain.value, _ctx.currentTime);
    old.gain.linearRampToValueAtTime(0, _ctx.currentTime + 0.08);
    setTimeout(() => { try { old.disconnect(); } catch (_) {} }, 300);
  }

  function scheduleLoop(name, startTime, gen, dest) {
    if (gen !== _gen || !_ctx) return;
    const track = TRACKS[name];
    if (!track) return;
    const b = 60 / BPM[name];

    let t = startTime;
    let totalDur = 0;
    for (const [n, d] of track.melody) {
      if (gen !== _gen) return;
      if (n !== null) tone(mf(n), "square", t, d * b * 0.88, 0.16, dest);
      t += d * b;
      totalDur += d * b;
    }
    t = startTime;
    for (const [n, d] of track.bass) {
      if (gen !== _gen) return;
      if (n !== null) tone(mf(n), "triangle", t, d * b * 0.92, 0.11, dest);
      t += d * b;
    }

    const delay = Math.max(0, (totalDur - 0.1) * 1000);
    setTimeout(() => scheduleLoop(name, startTime + totalDur, gen, dest), delay);
  }

  let _currentTrack = null;
  K.audio.music = {
    play(name) {
      if (!_ctx) return;
      if (_currentTrack === name) return;
      // Silence and discard the old track's gain node immediately.
      _killTrackGain();
      _gen++;
      _currentTrack = name;
      // Create a fresh gain node for this track.
      const g = _ctx.createGain();
      g.gain.setValueAtTime(0.9, _ctx.currentTime);
      g.connect(_master);
      _trackGain = g;
      const gen = _gen;
      scheduleLoop(name, _ctx.currentTime + 0.05, gen, g);
    },
    stop() {
      _killTrackGain();
      _gen++;
      _currentTrack = null;
    },
  };
})();
