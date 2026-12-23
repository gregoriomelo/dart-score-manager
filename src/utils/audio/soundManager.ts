export interface SoundConfig {
  volume: number;
  enabled: boolean;
}

export type SoundType = 'celebration' | 'bust' | 'lifeLost' | 'elimination';

const SOUND_STORAGE_KEY = 'dart-sound-enabled';

const readInitialEnabled = (): boolean => {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<SoundType, AudioBuffer> = new Map();
  private config: SoundConfig = {
    volume: 0.7,
    enabled: readInitialEnabled(),
  };

  private ensureInitialized(): void {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') {
        void this.audioContext.resume();
      }
      return;
    }

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      this.audioContext = new AudioContextClass();
      if (this.audioContext.state === 'suspended') {
        void this.audioContext.resume();
      }
      this.loadSounds();
    } catch (error) {
      console.warn('Audio context initialization failed:', error);
    }
  }

  private loadSounds(): void {
    if (!this.audioContext) return;

    this.sounds.set('celebration', this.generateCelebrationSound());
    const bustBuffer = this.generateBustSound();
    this.sounds.set('bust', bustBuffer);
    this.sounds.set('lifeLost', bustBuffer);
    this.sounds.set('elimination', this.generateEliminationSound());
  }

  private generateCelebrationSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.0;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    const frequencies = [523.25, 659.25, 783.99, 1046.5];
    const noteDuration = duration / frequencies.length;

    for (let i = 0; i < frequencies.length; i++) {
      const startSample = Math.floor(i * noteDuration * sampleRate);
      const endSample = Math.floor((i + 1) * noteDuration * sampleRate);
      const frequency = frequencies[i];

      for (let j = startSample; j < endSample && j < data.length; j++) {
        const time = (j - startSample) / sampleRate;
        const envelope = Math.exp(-time * 3);
        data[j] = Math.sin(2 * Math.PI * frequency * time) * envelope * 0.3;
      }
    }

    return buffer;
  }

  private generateBustSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.8;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const time = i / sampleRate;
      let sample = 0;

      if (time < 0.1) {
        const crackFreq = 800 + Math.random() * 400;
        const crackEnvelope = Math.exp(-time * 20);
        sample += Math.sin(2 * Math.PI * crackFreq * time) * crackEnvelope * 0.3;
      }

      const rumbleFreq = 60 + Math.sin(time * 10) * 20;
      const rumbleEnvelope = Math.exp(-time * 2);
      sample += Math.sin(2 * Math.PI * rumbleFreq * time) * rumbleEnvelope * 0.4;

      const boomFreq = 120 + Math.sin(time * 5) * 30;
      const boomEnvelope = Math.exp(-time * 3);
      sample += Math.sin(2 * Math.PI * boomFreq * time) * boomEnvelope * 0.3;

      const noiseEnvelope = Math.exp(-time * 4);
      sample += (Math.random() * 2 - 1) * noiseEnvelope * 0.2;

      data[i] = Math.max(-1, Math.min(1, sample));
    }

    return buffer;
  }

  private generateEliminationSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    const frequencies = [392.0, 349.23, 293.66, 261.63];
    const noteDuration = duration / frequencies.length;

    for (let i = 0; i < frequencies.length; i++) {
      const startSample = Math.floor(i * noteDuration * sampleRate);
      const endSample = Math.floor((i + 1) * noteDuration * sampleRate);
      const frequency = frequencies[i];

      for (let j = startSample; j < endSample && j < data.length; j++) {
        const time = (j - startSample) / sampleRate;
        const envelope = Math.exp(-time * 2);
        data[j] = Math.sin(2 * Math.PI * frequency * time) * envelope * 0.25;
      }
    }

    return buffer;
  }

  playSound(soundType: SoundType): void {
    if (!this.config.enabled) {
      return;
    }

    this.ensureInitialized();
    if (!this.audioContext || !this.sounds.has(soundType)) {
      return;
    }

    try {
      const audioBuffer = this.sounds.get(soundType);
      if (!audioBuffer) return;

      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();

      source.buffer = audioBuffer;
      gainNode.gain.value = this.config.volume;

      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      source.start();
    } catch (error) {
      console.warn(`Failed to play sound ${soundType}:`, error);
    }
  }

  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }

    if (enabled) {
      this.ensureInitialized();
    }
  }

  setVolume(volume: number): void {
    this.config.volume = Math.max(0, Math.min(1, volume));
  }

  getConfig(): SoundConfig {
    return { ...this.config };
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }
}

export const soundManager = new SoundManager();
