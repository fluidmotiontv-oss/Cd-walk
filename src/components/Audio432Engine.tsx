import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Radio, Zap, Music, Sliders } from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

interface Audio432EngineProps {
  onStateChange?: (isPlaying: boolean, frequency: number) => void;
}

export const Audio432Engine: React.FC<Audio432EngineProps> = ({ onStateChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [frequency, setFrequency] = useState(432); // 432Hz baseline
  const [volume, setVolume] = useState(0.25);
  const [harmonicPreset, setHarmonicPreset] = useState<'432' | '1080' | '720' | '528'>('432');
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onStateChangeRef = useRef(onStateChange);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  const toggleAudio = () => {
    const nextState = audioEngine.toggle432HzSynth(frequency, 'sine');
    setIsPlaying(nextState);
    onStateChangeRef.current?.(nextState, frequency);
  };

  useEffect(() => {
    audioEngine.setFrequency(frequency);
    onStateChangeRef.current?.(isPlaying, frequency);
  }, [frequency, isPlaying]);

  const handlePresetChange = (preset: '432' | '1080' | '720' | '528') => {
    setHarmonicPreset(preset);
    let freq = 432;
    if (preset === '1080') freq = 1080;
    if (preset === '720') freq = 720;
    if (preset === '528') freq = 528;
    setFrequency(freq);
  };

  // Canvas Audio Oscilloscope & Spectrum Visualizer
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const draw = () => {
      animId = requestAnimationFrame(draw);
      phase += 0.06;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid Background
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Draw Harmonic Sine Wave
      ctx.beginPath();
      ctx.lineWidth = isPlaying ? 2.5 : 1;
      ctx.strokeStyle = isPlaying ? '#00f3ff' : '#334155';

      const amplitude = isPlaying ? 18 : 4;
      const freqMultiplier = (frequency / 432) * 0.05;

      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * freqMultiplier + phase) * amplitude * Math.sin((x / canvas.width) * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, frequency]);

  return (
    <div className="p-4 rounded-xl border border-cyan-500/30 bg-[#070d19]/90 backdrop-blur-md shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Title & Status */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg border transition-colors ${isPlaying ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 glow-cyan' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
            <Radio className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-wider font-display uppercase text-slate-100">
                432Hz Harmonic Synthesizer
              </h3>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${isPlaying ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-500'}`}>
                {isPlaying ? 'ACTIVE FREQUENCY' : 'MUTED'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Pure sine wave tuned to sovereign earth-cosmic harmonics
            </p>
          </div>
        </div>

        {/* Play/Pause Button */}
        <button
          onClick={toggleAudio}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold font-mono tracking-wider transition-all cursor-pointer ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 glow-amber'
              : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 glow-cyan'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-slate-950" /> PAUSE HARMONICS
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-slate-950" /> BROADCAST 432Hz
            </>
          )}
        </button>
      </div>

      {/* Visualizer & Presets */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Visualizer Canvas */}
        <div className="md:col-span-4 h-12 bg-black/60 rounded-lg overflow-hidden border border-slate-800 relative">
          <canvas ref={visualizerCanvasRef} className="w-full h-full" width={200} height={48} />
          <span className="absolute bottom-1 left-2 text-[9px] font-mono text-cyan-400/80">
            SPECTRUM ANALYZER
          </span>
        </div>

        {/* Preset Selector */}
        <div className="md:col-span-5 flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mr-1">
            PRESETS:
          </span>
          <button
            onClick={() => handlePresetChange('432')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-medium border transition-colors cursor-pointer ${
              harmonicPreset === '432'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            432Hz (Sovereign)
          </button>
          <button
            onClick={() => handlePresetChange('1080')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-medium border transition-colors cursor-pointer ${
              harmonicPreset === '1080'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            1,080Hz (Lunar)
          </button>
          <button
            onClick={() => handlePresetChange('720')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-medium border transition-colors cursor-pointer ${
              harmonicPreset === '720'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            720Hz (Video)
          </button>
          <button
            onClick={() => handlePresetChange('528')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-medium border transition-colors cursor-pointer ${
              harmonicPreset === '528'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            528Hz (Matrix)
          </button>
        </div>

        {/* Frequency Text Indicator */}
        <div className="md:col-span-3 text-right">
          <span className="text-xs font-mono font-bold text-cyan-300 block">
            {frequency} Hz Fundamental
          </span>
        </div>
      </div>
    </div>
  );
};
