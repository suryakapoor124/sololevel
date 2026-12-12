class SystemAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public vibrate(pattern: number | number[]) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  /** Crisp crystalline digital chime on taps & check-offs */
  public playChime(pitchMultiplier = 1) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(1180 * pitchMultiplier, now);
    osc1.frequency.exponentialRampToValueAtTime(1760 * pitchMultiplier, now + 0.09);

    osc2.frequency.setValueAtTime(2360 * pitchMultiplier, now);
    osc2.frequency.exponentialRampToValueAtTime(1760 * pitchMultiplier, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.24);
    osc2.stop(now + 0.24);
  }

  /** Multi-note crystalline harmonic chord for quest complete & level up */
  public playLevelUp() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [880, 1108.73, 1318.51, 1760];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.065;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.44);
    });
    this.vibrate([40, 40, 80]);
  }

  /** Deep tense crimson warning pulse for Penalty Mode or Decline Easter Egg */
  public playWarningPulse() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + offset;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, start);
      osc.frequency.linearRampToValueAtTime(92, start + 0.18);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.21);
    });
    this.vibrate([120, 60, 120]);
  }

  /** Dramatic deep shadow echo when invoking [ ARISE ] */
  public playAriseEcho() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const layers = [
      { delay: 0, freq: 78, endFreq: 52, amp: 0.2 },
      { delay: 0.18, freq: 110, endFreq: 68, amp: 0.12 },
      { delay: 0.4, freq: 156, endFreq: 98, amp: 0.08 },
      { delay: 0.65, freq: 220, endFreq: 130, amp: 0.05 },
    ];

    layers.forEach(({ delay, freq, endFreq, amp }) => {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      const start = now + delay;
      osc.type = 'sawtooth';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(endFreq, start + 0.75);
      sub.frequency.setValueAtTime(freq * 0.5, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, start);
      filter.frequency.exponentialRampToValueAtTime(140, start + 0.8);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(amp, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      sub.start(start);
      osc.stop(start + 0.88);
      sub.stop(start + 0.88);
    });
    this.vibrate([100, 50, 180, 60, 90]);
  }

  /**
   * Clean anime HUD intro cue played right before the human System voice speaks
   * (no continuous hum over speech so the human vocal stays studio-clear).
   */
  public playSystemVoiceAura(mode: 'normal' | 'warning' | 'arise') {
    if (mode === 'arise') {
      this.playAriseEcho();
      return;
    }
    if (mode === 'warning') {
      this.playWarningPulse();
      return;
    }
    this.playChime(1.12);
  }
}

export const systemAudio = new SystemAudioEngine();
