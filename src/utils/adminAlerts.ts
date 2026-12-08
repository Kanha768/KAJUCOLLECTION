const ADMIN_ALERT_ENABLED_KEY = 'kaju_admin_order_alert_enabled_v1';

let sharedAudioCtx: AudioContext | null = null;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function unlockAdminAudio(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore audio context unlock errors
  }
}

export function getAdminAlertEnabled(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_ALERT_ENABLED_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setAdminAlertEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(
      ADMIN_ALERT_ENABLED_KEY,
      enabled ? '1' : '0'
    );
  } catch {
    // Ignore storage errors
  }
}

export function triggerOrderVibration(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    // Distinct KAJU boutique pulse: double quick tap + sustained celebratory pulse + echo tap
    return navigator.vibrate([220, 90, 220, 90, 440, 120, 260]);
  } catch {
    return false;
  }
}

/**
 * Plays a unique, unmistakable KAJU COLLECTION boutique chime synthesized via Web Audio API:
 * Two cascading jewel-toned D-major-9 crystal bell phrases with warm octave shimmer.
 */
export async function playUniqueOrderChime(): Promise<boolean> {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') {
      return false;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.42, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Unique KAJU boutique motif: D5 -> F#5 -> A5 -> E6 -> D6, then second harmonic echo phrase
    const notes: {
      freq: number;
      start: number;
      duration: number;
      gain: number;
    }[] = [
      // Phrase 1: Ascending jewel chime
      { freq: 587.33, start: 0.0, duration: 0.34, gain: 0.32 }, // D5
      { freq: 739.99, start: 0.09, duration: 0.34, gain: 0.3 }, // F#5
      { freq: 880.0, start: 0.18, duration: 0.38, gain: 0.34 }, // A5
      { freq: 1318.51, start: 0.27, duration: 0.48, gain: 0.28 }, // E6 (signature 9th sparkle)
      { freq: 1174.66, start: 0.38, duration: 0.65, gain: 0.36 }, // D6

      // Phrase 2: Crisp double-ring confirmation shimmer
      { freq: 880.0, start: 0.66, duration: 0.3, gain: 0.28 }, // A5
      { freq: 1174.66, start: 0.76, duration: 0.42, gain: 0.35 }, // D6
      { freq: 1479.98, start: 0.87, duration: 0.72, gain: 0.32 }, // F#6 bell tail
    ];

    const now = ctx.currentTime + 0.02;

    for (const note of notes) {
      const t0 = now + note.start;

      // Fundamental warm bell tone
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(note.freq, t0);

      gain1.gain.setValueAtTime(0.0001, t0);
      gain1.gain.exponentialRampToValueAtTime(note.gain, t0 + 0.014);
      gain1.gain.exponentialRampToValueAtTime(0.0001, t0 + note.duration);

      osc1.connect(gain1);
      gain1.connect(masterGain);
      osc1.start(t0);
      osc1.stop(t0 + note.duration + 0.03);

      // Subtle crystal overtone (+1 octave triangle shimmer)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(note.freq * 2, t0);

      gain2.gain.setValueAtTime(0.0001, t0);
      gain2.gain.exponentialRampToValueAtTime(note.gain * 0.26, t0 + 0.01);
      gain2.gain.exponentialRampToValueAtTime(
        0.0001,
        t0 + note.duration * 0.55
      );

      osc2.connect(gain2);
      gain2.connect(masterGain);
      osc2.start(t0);
      osc2.stop(t0 + note.duration * 0.6 + 0.02);
    }

    return true;
  } catch {
    return false;
  }
}

export async function triggerAdminNewOrderAlert(force = false): Promise<{
  soundPlayed: boolean;
  vibrated: boolean;
}> {
  if (!force && !getAdminAlertEnabled()) {
    return { soundPlayed: false, vibrated: false };
  }
  const vibrated = triggerOrderVibration();
  const soundPlayed = await playUniqueOrderChime();
  return { soundPlayed, vibrated };
}
