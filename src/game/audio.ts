/**
 * Procedural Web Audio API synthesizer for MIND TRAP.
 * Zero external audio files — 100% real-time oscillators and filtered pads.
 */
class MindTrapAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private sfxEnabled = true;
  private musicEnabled = true;
  private droneRunning = false;

  public configure(sfxEnabled: boolean, musicEnabled: boolean): void {
    this.sfxEnabled = sfxEnabled;
    this.musicEnabled = musicEnabled;
    if (this.droneGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.linearRampToValueAtTime(musicEnabled ? 0.045 : 0, now + 0.35);
    }
    if (musicEnabled && this.ctx && !this.droneRunning) {
      this.startDrone();
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.droneRunning) {
      this.startDrone();
    }
  }

  private startDrone(): void {
    if (!this.ctx || !this.masterGain || this.droneRunning) return;
    this.droneRunning = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 2.0;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = this.musicEnabled ? 0.0 : 0;

    filter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    // Subtle dark sanctuary chord: D2 + A2 + F3 (detuned warm glass pad)
    const freqs = [73.42, 110.0, 174.61];
    this.droneOscs = freqs.map((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      osc.detune.value = i === 1 ? 3 : -2;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    const now = this.ctx.currentTime;
    this.droneGain.gain.linearRampToValueAtTime(this.musicEnabled ? 0.042 : 0, now + 1.8);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    peak = 0.16,
    slideTo?: number,
    delay = 0
  ): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;

    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  public click(): void {
    this.tone(420, 0.065, 'triangle', 0.09, 240);
  }

  public detent(): void {
    this.tone(190, 0.09, 'triangle', 0.16, 85);
    this.tone(680, 0.045, 'sine', 0.07, 520, 0.01);
  }

  public ringLock(index = 0): void {
    const scale = [392.0, 493.88, 587.33, 783.99];
    const f = scale[index % scale.length];
    this.tone(f, 0.45, 'sine', 0.18);
    this.tone(f * 2, 0.35, 'triangle', 0.06);
  }

  public weightToggle(on: boolean): void {
    if (on) {
      this.tone(240, 0.12, 'triangle', 0.14, 160);
      this.tone(520, 0.09, 'sine', 0.08, 480, 0.02);
    } else {
      this.tone(320, 0.1, 'sine', 0.09, 440);
    }
  }

  public echoNote(padIndex: number): void {
    // Pentatonic sanctuary scale
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const f = notes[padIndex % notes.length];
    this.tone(f, 0.38, 'sine', 0.2);
    this.tone(f * 1.5, 0.28, 'triangle', 0.05);
  }

  public reveal(): void {
    this.tone(293.66, 0.55, 'triangle', 0.16);
    this.tone(440.0, 0.65, 'sine', 0.14, undefined, 0.08);
    this.tone(587.33, 0.85, 'sine', 0.15, undefined, 0.16);
  }

  public uvShift(): void {
    this.tone(180, 0.45, 'sine', 0.16, 540);
    this.tone(880, 0.35, 'triangle', 0.06, 660, 0.08);
  }

  public decoyBonk(step: number): void {
    const base = 150 + step * 55;
    this.tone(base, 0.16, 'sawtooth', 0.08, base * 0.55);
    this.tone(base * 2.1, 0.12, 'triangle', 0.08, base * 1.8, 0.03);
  }

  public error(): void {
    this.tone(195, 0.24, 'sawtooth', 0.07, 130);
    this.tone(155, 0.28, 'triangle', 0.09, 98, 0.08);
  }

  public victory(): void {
    const chord = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    chord.forEach((f, i) => {
      this.tone(f, 0.95 - i * 0.06, 'sine', 0.13, undefined, i * 0.085);
      this.tone(f * 0.5, 0.7, 'triangle', 0.04, undefined, i * 0.085);
    });
  }

  public failure(): void {
    this.tone(246.94, 0.35, 'triangle', 0.12, 220.0);
    this.tone(196.0, 0.55, 'triangle', 0.12, 146.83, 0.22);
  }

  public hint(): void {
    this.tone(523.25, 0.35, 'sine', 0.12);
    this.tone(659.25, 0.45, 'sine', 0.1, undefined, 0.1);
  }
}

export const soundEngine = new MindTrapAudio();
