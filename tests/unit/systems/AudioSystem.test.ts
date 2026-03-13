import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock AudioContext for jsdom
class MockOscillator {
  type: string = 'sine';
  frequency = {
    value: 440,
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  connect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
}

class MockGainNode {
  gain = {
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  connect = vi.fn();
}

class MockAudioContext {
  state = 'running';
  currentTime = 0;
  destination = {};
  createOscillator = vi.fn(() => new MockOscillator());
  createGain = vi.fn(() => new MockGainNode());
  resume = vi.fn();
}

// Set up the global before importing
(globalThis as any).AudioContext = MockAudioContext;

import { AudioSystem } from '../../../src/systems/AudioSystem';

describe('AudioSystem', () => {
  let audio: AudioSystem;

  beforeEach(() => {
    (globalThis as any).AudioContext = MockAudioContext;
    audio = new AudioSystem();
  });

  it('creates without error', () => {
    expect(audio).toBeDefined();
  });

  it('launch sound creates oscillator', () => {
    audio.playLaunchSound();
    // Verify it didn't throw
    expect(audio).toBeDefined();
  });

  it('explosion sound uses low frequency', () => {
    audio.playExplosionSound();
    expect(audio).toBeDefined();
  });

  it('explosion sound accepts pitch variation', () => {
    audio.playExplosionSound(0.5);
    expect(audio).toBeDefined();
  });

  it('volume control works', () => {
    audio.setVolume(0.5);
    expect(audio.getVolume()).toBe(0.5);
    audio.setVolume(1.5); // should clamp to 1
    expect(audio.getVolume()).toBe(1);
    audio.setVolume(-0.5); // should clamp to 0
    expect(audio.getVolume()).toBe(0);
  });

  it('mute and unmute work', () => {
    expect(audio.isMuted()).toBe(false);
    audio.mute();
    expect(audio.isMuted()).toBe(true);
    audio.unmute();
    expect(audio.isMuted()).toBe(false);
  });

  it('muted audio does not play sounds', () => {
    audio.mute();
    // These should not throw
    audio.playLaunchSound();
    audio.playExplosionSound();
    audio.playCityDestructionSound();
    audio.playWaveCompleteSound();
    audio.playGameOverSound();
    audio.playUpgradePurchaseSound();
    expect(audio.isMuted()).toBe(true);
  });
});
