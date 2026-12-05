interface ActiveVoice {
  stop: () => void;
}

class PianoSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private activeVoices = new Map<string, ActiveVoice>();
  private volume = 0.8;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public noteOn(noteId: string, frequency: number, autoReleaseSec?: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    // Release existing voice on same key cleanly before retriggering
    this.noteOff(noteId);

    const now = ctx.currentTime;

    // Warm piano filter envelope (bright hammer strike -> mellow wooden sustain)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const maxCutoff = Math.min(7200, frequency * 9);
    const sustainCutoff = Math.min(2400, frequency * 3.2);
    filter.frequency.setValueAtTime(maxCutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, sustainCutoff), now + 0.28);
    filter.Q.setValueAtTime(0.7, now);

    // Master envelope per voice
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.42, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.22, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.08, now + 1.6);

    // Multi-harmonic oscillator blend for acoustic upright piano warmth
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(frequency, now);
    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.65, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(frequency * 2, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.22, now);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(frequency * 3, now);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.08, now);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(frequency, now);
    const gSub = ctx.createGain();
    gSub.gain.setValueAtTime(0.35, now);

    osc1.connect(g1).connect(filter);
    osc2.connect(g2).connect(filter);
    osc3.connect(g3).connect(filter);
    oscSub.connect(gSub).connect(filter);
    filter.connect(env).connect(this.compressor);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    oscSub.start(now);

    let stopped = false;
    const stopVoice = (releaseTime = 0.22) => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      env.gain.cancelScheduledValues(t);
      env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + releaseTime);
      const killAt = t + releaseTime + 0.03;
      osc1.stop(killAt);
      osc2.stop(killAt);
      osc3.stop(killAt);
      oscSub.stop(killAt);
      if (this.activeVoices.get(noteId)?.stop === triggerStop) {
        this.activeVoices.delete(noteId);
      }
    };

    const triggerStop = () => stopVoice(0.2);
    this.activeVoices.set(noteId, { stop: triggerStop });

    if (autoReleaseSec && autoReleaseSec > 0) {
      window.setTimeout(() => {
        if (!stopped) stopVoice(0.18);
      }, autoReleaseSec * 1000);
    }
  }

  public noteOff(noteId: string) {
    const voice = this.activeVoices.get(noteId);
    if (voice) {
      voice.stop();
      this.activeVoices.delete(noteId);
    }
  }

  public stopAll() {
    for (const voice of this.activeVoices.values()) {
      voice.stop();
    }
    this.activeVoices.clear();
  }

  public playSuccessChime() {
    const notes = [
      { id: '__chime_1', freq: 523.25, delay: 0 },
      { id: '__chime_2', freq: 659.25, delay: 90 },
      { id: '__chime_3', freq: 783.99, delay: 180 },
      { id: '__chime_4', freq: 1046.5, delay: 270 },
    ];
    for (const n of notes) {
      window.setTimeout(() => this.noteOn(n.id, n.freq, 0.45), n.delay);
    }
  }

  public playGentleNudge() {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.18);
  }
}

export const pianoSynth = new PianoSynthEngine();
