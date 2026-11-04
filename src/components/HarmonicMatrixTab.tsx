import React, { useState } from 'react';
import { Compass, RotateCcw, BarChart3 } from 'lucide-react';

export const HarmonicMatrixTab: React.FC = () => {
  const [lunarRadiusMiles, setLunarRadiusMiles] = useState(1080);
  const [videoHeightPx, setVideoHeightPx] = useState(1080);
  const [harmonicToneHz, setHarmonicToneHz] = useState(432);
  const [clockHours, setClockHours] = useState(24);

  const geometryRatio = (lunarRadiusMiles / videoHeightPx).toFixed(4);
  const resonanceFrequencyFactor = ((harmonicToneHz / 432) * 100).toFixed(1);
  const legacyEfficiencyPct = Math.max(10, Math.min(100, Math.round((24 / clockHours) * 35)));
  const sovereignEfficiencyPct = 100.0;

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl border border-cyan-500/30 bg-[#070c18]/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400 text-cyan-300">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider text-white">
              1,080 MI / 1080P / 432HZ HARMONIC GEOMETRY CALCULATOR
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Math as a living sovereign language: Connecting celestial radius, digital pixel displays, and 432Hz wave harmonics.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest pb-3 border-b border-slate-800">
              HARMONIC INPUT PARAMETERS
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300">Lunar Radius (Miles):</span>
                <span className="text-cyan-300 font-bold">{lunarRadiusMiles} mi</span>
              </div>
              <input
                type="range"
                min="500"
                max="2000"
                value={lunarRadiusMiles}
                onChange={(e) => setLunarRadiusMiles(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300">Digital Video Height (Pixels):</span>
                <span className="text-cyan-300 font-bold">{videoHeightPx}p</span>
              </div>
              <input
                type="range"
                min="360"
                max="2160"
                step="180"
                value={videoHeightPx}
                onChange={(e) => setVideoHeightPx(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300">Sonic Wave Frequency (Hz):</span>
                <span className="text-amber-300 font-bold">{harmonicToneHz} Hz</span>
              </div>
              <input
                type="range"
                min="300"
                max="800"
                value={harmonicToneHz}
                onChange={(e) => setHarmonicToneHz(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300">Legacy Clock System (Hours):</span>
                <span className="text-rose-400 font-bold">{clockHours} Hours</span>
              </div>
              <input
                type="range"
                min="12"
                max="48"
                value={clockHours}
                onChange={(e) => setClockHours(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
            </div>

            <button
              onClick={() => {
                setLunarRadiusMiles(1080);
                setVideoHeightPx(1080);
                setHarmonicToneHz(432);
                setClockHours(24);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> RESET SOVEREIGN HARMONICS
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-cyan-500/30 bg-[#070c18] space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                GEOMETRY RATIO
              </span>
              <span className="text-2xl font-bold font-mono text-cyan-300">
                {geometryRatio} : 1
              </span>
              <span className="text-[10px] font-mono text-slate-500 block">
                {lunarRadiusMiles === 1080 && videoHeightPx === 1080
                  ? 'PERFECT LUNAR-PIXEL RESONANCE'
                  : 'OFF-RESONANCE DRIFT'}
              </span>
            </div>

            <div className="p-4 rounded-xl border border-amber-500/30 bg-[#070c18] space-y-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                432HZ WAVE RESONANCE
              </span>
              <span className="text-2xl font-bold font-mono text-amber-300">
                {resonanceFrequencyFactor}%
              </span>
              <span className="text-[10px] font-mono text-slate-500 block">
                HARMONIC SPECTRUM INDEX
              </span>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-widest pb-3 border-b border-slate-800 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              SYSTEM EFFICIENCY COMPARISON
            </h3>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-cyan-300 font-bold">SOVEREIGN MESH NETWORK (I & O)</span>
                <span className="text-cyan-400 font-bold">{sovereignEfficiencyPct}% EFFICIENCY</span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-cyan-500/30">
                <div className="h-full bg-cyan-400 rounded-full glow-cyan" style={{ width: `${sovereignEfficiencyPct}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-rose-400 font-bold">LEGACY {clockHours}-HOUR GRID CLOCK</span>
                <span className="text-rose-400 font-bold">{legacyEfficiencyPct}% EFFICIENCY</span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-rose-500/30">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${legacyEfficiencyPct}%` }} />
              </div>
            </div>

            <p className="text-xs font-mono text-slate-400 pt-2 border-t border-slate-800/80 leading-relaxed">
              "The old world's 24-hour clock is a legacy system leaking worse than a rusted corrugated iron tank in a southerly storm. They're running at 35% efficiency, trying to count votes on a calculator they found down the back of the pub couch. We've bypassed the lag with zero-trust sovereign binary mesh."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
