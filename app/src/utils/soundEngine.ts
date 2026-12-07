export type SoundLayerId = 'rain' | 'wind' | 'bowl' | 'brook';

interface ActiveLayer {
  gain: GainNode;
  cleanup: () => void;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private layers: Map<SoundLayerId, ActiveLayer> = new Map();
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    // Pink-ish noise via Paul Kellet's refined filter
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private createLayer(id: SoundLayerId, ctx: AudioContext, destination: AudioNode): ActiveLayer {
    const layerGain = ctx.createGain();
    layerGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    layerGain.connect(destination);

    if (id === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1400;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 260;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(layerGain);
      src.start();

      return {
        gain: layerGain,
        cleanup: () => {
          src.stop();
          src.disconnect();
          layerGain.disconnect();
        },
      };
    }

    if (id === 'wind') {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 340;
      bandpass.Q.value = 1.8;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(bandpass.frequency);

      src.connect(bandpass);
      bandpass.connect(layerGain);
      src.start();
      lfo.start();

      return {
        gain: layerGain,
        cleanup: () => {
          src.stop();
          lfo.stop();
          src.disconnect();
          lfo.disconnect();
          layerGain.disconnect();
        },
      };
    }

    if (id === 'brook') {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 920;
      bandpass.Q.value = 0.9;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(bandpass.frequency);

      src.connect(bandpass);
      bandpass.connect(layerGain);
      src.start();
      lfo.start();

      return {
        gain: layerGain,
        cleanup: () => {
          src.stop();
          lfo.stop();
          src.disconnect();
          lfo.disconnect();
          layerGain.disconnect();
        },
      };
    }

    // Singing bowl harmonic drone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 174;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 261;

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.08;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.035;

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    osc1Gain.connect(layerGain);
    osc2Gain.connect(layerGain);

    osc1.start();
    osc2.start();

    return {
      gain: layerGain,
      cleanup: () => {
        osc1.stop();
        osc2.stop();
        osc1.disconnect();
        osc2.disconnect();
        layerGain.disconnect();
      },
    };
  }

  public setLayers(volumes: Record<SoundLayerId, number>, isPlaying: boolean) {
    if (!isPlaying) {
      this.stopAll();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    (Object.keys(volumes) as SoundLayerId[]).forEach((id) => {
      const targetVol = Math.max(0, Math.min(1, volumes[id]));
      const existing = this.layers.get(id);

      if (targetVol > 0.01) {
        if (!existing) {
          const created = this.createLayer(id, ctx, this.masterGain!);
          this.layers.set(id, created);
          created.gain.gain.linearRampToValueAtTime(targetVol * 0.55, now + 0.45);
        } else {
          existing.gain.gain.setTargetAtTime(targetVol * 0.55, now, 0.15);
        }
      } else if (existing) {
        existing.gain.gain.setTargetAtTime(0.0001, now, 0.15);
        setTimeout(() => {
          const current = this.layers.get(id);
          if (current === existing) {
            existing.cleanup();
            this.layers.delete(id);
          }
        }, 250);
      }
    });
  }

  public stopAll() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.layers.forEach((layer, id) => {
      layer.gain.gain.setTargetAtTime(0.0001, now, 0.12);
      setTimeout(() => {
        layer.cleanup();
        this.layers.delete(id);
      }, 220);
    });
  }

  public playBreathChime(kind: 'inhale' | 'exhale' | 'hold' | 'complete') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    const freqMap = {
      inhale: 396,
      hold: 432,
      exhale: 330,
      complete: 528,
    };

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqMap[kind], now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(kind === 'complete' ? 0.12 : 0.07, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'complete' ? 1.8 : 0.95));

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 2.0);
  }
}

export const soundEngine = new SoundEngine();
