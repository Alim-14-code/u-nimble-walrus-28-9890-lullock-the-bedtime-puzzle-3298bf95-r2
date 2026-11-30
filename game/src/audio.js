// audio.js — the soft hum: two low sine voices through a low-pass filter,
// generated in code with WebAudio, no audio files. It quiets one step per
// aligned ring, and fades out gently as the breathing cue begins.

import { HUM_LEVELS } from './config.js';

export function createHum() {
  return {
    context: null,
    master: null,
    oscillators: [],
    // 0..3, the aligned count the hum is currently eased toward.
    level: 0,
    target: 0,
    started: false,
  };
}

// Browsers only allow audio after a user gesture: call this from the
// first pointer or key event. Safe to call more than once.
export function startHum(hum) {
  if (hum.started) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(master);
  master.connect(context.destination);

  // Two voices a fifth apart, slightly detuned, for a warm, slow shimmer.
  const voices = [
    { frequency: 110.0, detune: 0, gain: 0.5 },
    { frequency: 164.81, detune: 4, gain: 0.3 },
    { frequency: 220.0, detune: -3, gain: 0.2 },
  ];
  const oscillators = [];
  for (const voice of voices) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = voice.frequency;
    osc.detune.value = voice.detune;
    const voiceGain = context.createGain();
    voiceGain.gain.value = voice.gain;
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start();
    oscillators.push(osc);
  }
  hum.context = context;
  hum.master = master;
  hum.oscillators = oscillators;
  hum.started = true;
  // Fade in slowly from silence so the hum never startles.
  master.gain.linearRampToValueAtTime(HUM_LEVELS[0], context.currentTime + 2.5);
}

// Point the hum at a new aligned count; the volume eases, never jumps.
export function setHumTarget(hum, alignedCount) {
  hum.target = Math.max(0, Math.min(HUM_LEVELS.length - 1, alignedCount));
}

export function updateHum(hum, dt) {
  if (!hum.started || !hum.context || !hum.master) return;
  const step = Math.min(1, dt * 0.6);
  hum.level += (hum.target - hum.level) * step;
  const low = Math.floor(hum.level);
  const high = Math.min(HUM_LEVELS.length - 1, low + 1);
  const t = hum.level - low;
  const volume = HUM_LEVELS[low] + (HUM_LEVELS[high] - HUM_LEVELS[low]) * t;
  hum.master.gain.setTargetAtTime(volume, hum.context.currentTime, 0.4);
}

// Fade the hum out over a few seconds as the breathing cue closes the night.
export function fadeHumOut(hum) {
  if (!hum.started || !hum.context || !hum.master) return;
  hum.master.gain.setTargetAtTime(0, hum.context.currentTime, 1.2);
}

export function stopHum(hum) {
  if (!hum.started) return;
  for (const osc of hum.oscillators) {
    try { osc.stop(); } catch { /* already stopped */ }
  }
  if (hum.context) hum.context.close().catch(() => {});
  hum.started = false;
  hum.oscillators = [];
}
