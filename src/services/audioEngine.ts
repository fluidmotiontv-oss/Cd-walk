export type AudioAnalysisCallback = (data: {
  volume: number; // 0 to 1
  lowFreq: number; // 0 to 1
  midFreq: number; // 0 to 1
  highFreq: number; // 0 to 1
  mouthOpen: number; // 0 to 1
}) => void;

class CyberAudioEngine {
  private ctx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private synthGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private ttsAudioElement: HTMLAudioElement | null = null;
  private animationFrameId: number | null = null;
  private callbacks: Set<AudioAnalysisCallback> = new Set();
  private dataArray: Uint8Array | null = null;
  private timeDomainArray: Uint8Array | null = null;
  private isSynthPlaying = false;
  private currentFrequency = 432;

  public init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx({ sampleRate: 44100 });
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;
    const bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(bufferLength);
    this.timeDomainArray = new Uint8Array(this.analyser.fftSize);
    this.startAnalysisLoop();
  }

  public subscribe(cb: AudioAnalysisCallback) {
    this.callbacks.add(cb);
    return () => {
      this.callbacks.delete(cb);
    };
  }

  // Toggle 432Hz harmonic tone generator
  public toggle432HzSynth(freq: number = 432, type: OscillatorType = 'sine', enable?: boolean): boolean {
    this.init();
    if (!this.ctx || !this.analyser) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    const shouldPlay = enable !== undefined ? enable : !this.isSynthPlaying;
    if (shouldPlay) {
      if (this.oscillator) {
        this.oscillator.stop();
        this.oscillator.disconnect();
      }
      this.currentFrequency = freq;
      this.oscillator = this.ctx.createOscillator();
      this.synthGain = this.ctx.createGain();
      this.oscillator.type = type;
      this.oscillator.frequency.setValueAtTime(freq, this.ctx.currentTime);
      this.synthGain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      this.oscillator.connect(this.synthGain);
      this.synthGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.oscillator.start();
      this.isSynthPlaying = true;
    } else {
      if (this.synthGain) {
        this.synthGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.1);
        setTimeout(() => {
          if (this.oscillator) {
            this.oscillator.stop();
            this.oscillator.disconnect();
            this.oscillator = null;
          }
          this.isSynthPlaying = false;
        }, 120);
      } else {
        this.isSynthPlaying = false;
      }
    }
    return this.isSynthPlaying;
  }

  public setFrequency(freq: number) {
    this.currentFrequency = freq;
    if (this.oscillator && this.ctx) {
      this.oscillator.frequency.setValueAtTime(freq, this.ctx.currentTime);
    }
  }

  public setOscillatorType(type: OscillatorType) {
    if (this.oscillator) {
      this.oscillator.type = type;
    }
  }

  // Play audio from Gemini TTS URL (WAV base64) with voice sync analyzer
  public playTTSAudio(audioUrl: string, onEnded?: () => void) {
    this.init();
    if (!this.ctx || !this.analyser) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.ttsAudioElement) {
      this.ttsAudioElement.pause();
      this.ttsAudioElement = null;
    }
    const audio = new Audio(audioUrl);
    this.ttsAudioElement = audio;
    try {
      const source = this.ctx.createMediaElementSource(audio);
      source.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Audio node connection warning:', e);
    }
    audio.play().catch((err) => console.error('TTS Audio Play error:', err));
    audio.onended = () => {
      if (onEnded) onEnded();
    };
  }

  // Browser Speech Synthesis fallback with Kiwi pitch/rate modulation and simulated mouth sync
  public speakWithWebSpeech(text: string, options: { pitch?: number; rate?: number; onEnd?: () => void }) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = options.pitch ?? 0.82; // Deeper Cyber Dragon resonance
    utterance.rate = options.rate ?? 1.05;
    const voices = window.speechSynthesis.getVoices();
    const nzVoice = voices.find(v => v.lang.includes('en-NZ') || v.lang.includes('en-AU') || v.lang.includes('en-GB')) || voices[0];
    if (nzVoice) utterance.voice = nzVoice;

    let mouthPulseInterval: ReturnType<typeof setInterval> | null = null;
    utterance.onstart = () => {
      mouthPulseInterval = setInterval(() => {
        const fakeVol = Math.random() * 0.75 + 0.25;
        this.notifyCallbacks({
          volume: fakeVol,
          lowFreq: fakeVol * 0.8,
          midFreq: fakeVol,
          highFreq: fakeVol * 0.5,
          mouthOpen: Math.pow(fakeVol, 1.4)
        });
      }, 70);
    };

    utterance.onend = () => {
      if (mouthPulseInterval) clearInterval(mouthPulseInterval);
      this.notifyCallbacks({ volume: 0, lowFreq: 0, midFreq: 0, highFreq: 0, mouthOpen: 0 });
      if (options.onEnd) options.onEnd();
    };

    utterance.onerror = () => {
      if (mouthPulseInterval) clearInterval(mouthPulseInterval);
      if (options.onEnd) options.onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  public stopAllSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.ttsAudioElement) {
      this.ttsAudioElement.pause();
      this.ttsAudioElement = null;
    }
    this.notifyCallbacks({ volume: 0, lowFreq: 0, midFreq: 0, highFreq: 0, mouthOpen: 0 });
  }

  private startAnalysisLoop = () => {
    const loop = () => {
      if (this.analyser && this.dataArray) {
        this.analyser.getByteFrequencyData(this.dataArray as any);
        let sum = 0;
        let lowSum = 0;
        let midSum = 0;
        let highSum = 0;
        const len = this.dataArray.length;
        for (let i = 0; i < len; i++) {
          const val = this.dataArray[i] / 255;
          sum += val;
          if (i < len * 0.3) lowSum += val;
          else if (i < len * 0.7) midSum += val;
          else highSum += val;
        }
        const avg = sum / len;
        const low = lowSum / (len * 0.3);
        const mid = midSum / (len * 0.4);
        const high = highSum / (len * 0.3);
        const mouthOpen = Math.min(1, Math.pow(avg * 1.8, 1.2));
        if (avg > 0.005) {
          this.notifyCallbacks({
            volume: avg,
            lowFreq: low,
            midFreq: mid,
            highFreq: high,
            mouthOpen
          });
        }
      }
      this.animationFrameId = requestAnimationFrame(loop);
    };
    loop();
  };

  private notifyCallbacks(data: { volume: number; lowFreq: number; midFreq: number; highFreq: number; mouthOpen: number }) {
    this.callbacks.forEach(cb => cb(data));
  }

  public getIsSynthPlaying() {
    return this.isSynthPlaying;
  }

  public getCurrentFrequency() {
    return this.currentFrequency;
  }

  public getRealtimeSnapshot(): {
    frequencyBins: number[];
    timeDomain: number[];
    frequencyHz: number;
    isSynthPlaying: boolean;
    sampleRate: number;
  } {
    const sampleRate = this.ctx?.sampleRate ?? 44100;
    if (!this.analyser || !this.dataArray || !this.timeDomainArray) {
      return {
        frequencyBins: [],
        timeDomain: [],
        frequencyHz: this.currentFrequency,
        isSynthPlaying: this.isSynthPlaying,
        sampleRate,
      };
    }

    this.analyser.getByteFrequencyData(this.dataArray as Uint8Array<ArrayBuffer>);
    this.analyser.getByteTimeDomainData(this.timeDomainArray as Uint8Array<ArrayBuffer>);

    const frequencyBins = Array.from(this.dataArray, (v) => v / 255);
    const timeDomain = Array.from(this.timeDomainArray, (v) => (v - 128) / 128);

    return {
      frequencyBins,
      timeDomain,
      frequencyHz: this.currentFrequency,
      isSynthPlaying: this.isSynthPlaying,
      sampleRate,
    };
  }
}

export const audioEngine = new CyberAudioEngine();
