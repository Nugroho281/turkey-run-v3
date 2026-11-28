// Synthesised WebAudio sound: no audio files, no network. A gobble, a knife
// whoosh, an oven sizzle, a corn pop, a shield chime, a caught sting and an
// escaped fanfare — all oscillators and noise through one master gain.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    gobble() {
      // Three quick low clucks, the turkey's war cry.
      tone(320, 0.09, 'square', 0.16, 180);
      setTimeout(() => tone(300, 0.09, 'square', 0.16, 170), 90);
      setTimeout(() => tone(340, 0.12, 'square', 0.18, 190), 180);
    },
    corn() { tone(880, 0.08, 'sine', 0.2, 1320); },
    shield() { tone(523, 0.16, 'sine', 0.2); setTimeout(() => tone(784, 0.22, 'sine', 0.2), 110); },
    whoosh() { noise(0.22, 0.25, 1800); },
    sizzle() { noise(0.4, 0.18, 3200); },
    hit() { tone(220, 0.25, 'sawtooth', 0.25, 70); noise(0.2, 0.2, 500); },
    caught() {
      tone(392, 0.3, 'sawtooth', 0.22, 370);
      setTimeout(() => tone(311, 0.3, 'sawtooth', 0.22, 290), 280);
      setTimeout(() => tone(233, 0.7, 'sawtooth', 0.24, 110), 560);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.28, 'triangle', 0.22), i * 130));
    },
    jump() { tone(300, 0.14, 'sine', 0.18, 620); },
    step() { noise(0.05, 0.06, 300); },
  };
}
