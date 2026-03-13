export class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private _volume: number = 0.7;
  private _muted: boolean = false;

  constructor() {
    this.initContext();
  }

  private initContext(): void {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._volume;
      this.masterGain.connect(this.ctx.destination);
    } catch {
      // Audio not available
    }
  }

  private ensureContext(): void {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playLaunchSound(): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playExplosionSound(pitchVariation: number = 0): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    const baseFreq = 60 + pitchVariation * 40;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.5);

    // Noise burst for impact texture
    const noise = this.ctx.createOscillator();
    const noiseGain = this.ctx.createGain();
    noise.type = 'square';
    noise.frequency.setValueAtTime(40, this.ctx.currentTime);
    noiseGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    noise.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(this.ctx.currentTime);
    noise.stop(this.ctx.currentTime + 0.3);
  }

  playCityDestructionSound(): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    // Low rumble
    const rumble = this.ctx.createOscillator();
    const rumbleGain = this.ctx.createGain();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(40, this.ctx.currentTime);
    rumble.frequency.exponentialRampToValueAtTime(15, this.ctx.currentTime + 0.8);
    rumbleGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    rumbleGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.8);
    rumble.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);
    rumble.start(this.ctx.currentTime);
    rumble.stop(this.ctx.currentTime + 0.8);

    // Glass shatter - high frequency noise
    const shatter = this.ctx.createOscillator();
    const shatterGain = this.ctx.createGain();
    shatter.type = 'square';
    shatter.frequency.setValueAtTime(3000, this.ctx.currentTime);
    shatter.frequency.exponentialRampToValueAtTime(500, this.ctx.currentTime + 0.3);
    shatterGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    shatterGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    shatter.connect(shatterGain);
    shatterGain.connect(this.masterGain);
    shatter.start(this.ctx.currentTime);
    shatter.stop(this.ctx.currentTime + 0.3);
  }

  playWaveCompleteSound(): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    // Ascending arpeggio
    const notes = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, this.ctx!.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.2, this.ctx!.currentTime + i * 0.12 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + i * 0.12 + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(this.ctx!.currentTime + i * 0.12);
      osc.stop(this.ctx!.currentTime + i * 0.12 + 0.3);
    });
  }

  playGameOverSound(): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    // Descending minor chord
    const notes = [392.0, 311.13, 261.63, 196.0]; // G4, Eb4, C4, G3
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, this.ctx!.currentTime + i * 0.2);
      gain.gain.linearRampToValueAtTime(0.25, this.ctx!.currentTime + i * 0.2 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + i * 0.2 + 0.6);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(this.ctx!.currentTime + i * 0.2);
      osc.stop(this.ctx!.currentTime + i * 0.2 + 0.6);
    });
  }

  playUpgradePurchaseSound(): void {
    if (!this.ctx || !this.masterGain || this._muted) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + 0.15);
  }

  setVolume(volume: number): void {
    this._volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.value = this._muted ? 0 : this._volume;
    }
  }

  getVolume(): number {
    return this._volume;
  }

  mute(): void {
    this._muted = true;
    if (this.masterGain) {
      this.masterGain.gain.value = 0;
    }
  }

  unmute(): void {
    this._muted = false;
    if (this.masterGain) {
      this.masterGain.gain.value = this._volume;
    }
  }

  isMuted(): boolean {
    return this._muted;
  }
}
