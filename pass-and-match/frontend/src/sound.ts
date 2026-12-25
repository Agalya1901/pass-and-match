const MUTE_KEY = 'pass_match_muted';

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;

try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ac.sampleRate * 0.6);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function unlockAudio(): void {
  getCtx();
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
  try {
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // Ignore storage quota / privacy errors
  }
  if (!next) {
    unlockAudio();
  }
}

function playFilteredNoise({
  duration,
  startFreq,
  endFreq,
  q = 2,
  gain = 0.22,
  type = 'bandpass',
  delay = 0
}: {
  duration: number;
  startFreq: number;
  endFreq?: number;
  q?: number;
  gain?: number;
  type?: BiquadFilterType;
  delay?: number;
}) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;

  const t0 = ac.currentTime + delay;
  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);

  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(startFreq, t0);
  if (endFreq && endFreq !== startFreq) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
  }

  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.015, duration * 0.25));
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter);
  filter.connect(env);
  env.connect(ac.destination);

  src.start(t0);
  src.stop(t0 + duration + 0.02);
}

function playTone({
  freq,
  endFreq,
  duration,
  type = 'sine',
  gain = 0.14,
  delay = 0
}: {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;

  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
  }

  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(env);
  env.connect(ac.destination);

  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Crisp paper-chit shaking rustle synced with the hand-shake animation */
export function playShuffleBurst(): void {
  const jitter = 1800 + Math.random() * 900;
  playFilteredNoise({
    duration: 0.11,
    startFreq: jitter,
    endFreq: jitter * 0.72,
    q: 2.2,
    gain: 0.16
  });
  playFilteredNoise({
    duration: 0.08,
    startFreq: jitter * 1.3,
    endFreq: jitter * 0.9,
    q: 3,
    gain: 0.1,
    delay: 0.06
  });
}

/** Crisp folded-paper unfold snap when a player clicks a chit open */
export function playChitOpen(): void {
  playFilteredNoise({
    duration: 0.12,
    startFreq: 1400,
    endFreq: 3200,
    q: 1.8,
    gain: 0.22
  });
  playTone({ freq: 520, endFreq: 780, duration: 0.09, type: 'triangle', gain: 0.08 });
}

/** Light paper tap when selecting a chit */
export function playCardSelect(): void {
  playFilteredNoise({ duration: 0.045, startFreq: 2200, endFreq: 1600, q: 2.5, gain: 0.1 });
  playTone({ freq: 440, duration: 0.04, type: 'sine', gain: 0.05 });
}

/** Paper swoosh when passing a chit to the next player */
export function playPaperPass(): void {
  playFilteredNoise({
    duration: 0.19,
    startFreq: 2400,
    endFreq: 680,
    q: 1.5,
    gain: 0.24
  });
  playTone({ freq: 380, endFreq: 240, duration: 0.14, type: 'triangle', gain: 0.07 });
}

/** Soft paper landing + gentle turn chime when receiving a chit */
export function playPaperReceive(isMyTurn: boolean): void {
  playFilteredNoise({
    duration: 0.12,
    startFreq: 950,
    endFreq: 1700,
    q: 2.2,
    gain: 0.16
  });
  if (isMyTurn) {
    playTone({ freq: 587.33, duration: 0.12, type: 'sine', gain: 0.09, delay: 0.04 });
    playTone({ freq: 880, duration: 0.16, type: 'sine', gain: 0.09, delay: 0.12 });
  }
}

/** Punchy slam + alert chime when someone calls JET! */
export function playJetCall(): void {
  playTone({ freq: 185, endFreq: 55, duration: 0.18, type: 'triangle', gain: 0.28 });
  playFilteredNoise({ duration: 0.11, startFreq: 1200, endFreq: 450, q: 1.2, gain: 0.24 });
  playTone({ freq: 659.25, duration: 0.15, type: 'triangle', gain: 0.14, delay: 0.06 });
  playTone({ freq: 987.77, duration: 0.26, type: 'triangle', gain: 0.15, delay: 0.16 });
}

/** Table palm-slap sound as each player puts their hand on the stack */
export function playHandSlap(rank = 2): void {
  const base = Math.max(110, 175 - rank * 12);
  playTone({ freq: base, endFreq: 52, duration: 0.14, type: 'sine', gain: 0.26 });
  playFilteredNoise({ duration: 0.08, startFreq: 1500, endFreq: 600, q: 1.4, gain: 0.2 });
}

/** Warm celebratory triad when a round concludes */
export function playRoundWin(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone({ freq, duration: 0.22, type: 'triangle', gain: 0.11, delay: i * 0.08 });
  });
}

/** Crisp paper-flutter burst for the round winner's trophy papers */
export function playPaperFlutter(): void {
  const delays = [0.04, 0.18, 0.34, 0.52];
  delays.forEach((delay, idx) => {
    playFilteredNoise({
      duration: 0.18,
      startFreq: 1600 + idx * 240,
      endFreq: 900,
      q: 1.6,
      gain: 0.15,
      delay
    });
  });
}

/** Full victory fanfare when final standings are calculated */
export function playChampionFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === notes.length - 1 ? 0.45 : 0.2,
      type: 'triangle',
      gain: 0.13,
      delay: i * 0.09
    });
  });
}

/** Soft firework/cracker pops and sparkle crackles for the final overall winner */
export function playCrackersBurst(): void {
  const pops = [0.12, 0.48, 0.88, 1.32];
  pops.forEach((delay, idx) => {
    playTone({
      freq: 220 + idx * 35,
      endFreq: 68,
      duration: 0.14,
      type: 'triangle',
      gain: 0.16,
      delay
    });
    playFilteredNoise({
      duration: 0.26,
      startFreq: 3400,
      endFreq: 1100,
      q: 1.2,
      gain: 0.14,
      type: 'highpass',
      delay: delay + 0.03
    });
  });
}

/** Subtle urgency tick for the final 3 seconds of a turn */
export function playTimerTick(): void {
  playTone({ freq: 880, duration: 0.045, type: 'sine', gain: 0.08 });
}

/** Gentle double tone when turn time expires and a paper auto-passes */
export function playTimeOut(): void {
  playTone({ freq: 340, duration: 0.1, type: 'triangle', gain: 0.12 });
  playTone({ freq: 240, duration: 0.16, type: 'triangle', gain: 0.12, delay: 0.09 });
}
