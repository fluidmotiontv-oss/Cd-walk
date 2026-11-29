import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, Waves, BarChart2, Sparkles } from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

interface HarmonicVisualizerProps {
  isPlaying: boolean;
  frequency: number;
}

type VisualizerMode = 'wave_fft' | 'harmonics' | 'spectrum';

interface WavePoint {
  x: number;
  y: number;
}

export const HarmonicVisualizer: React.FC<HarmonicVisualizerProps> = ({
  isPlaying,
  frequency,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 260 });
  const [mode, setMode] = useState<VisualizerMode>('wave_fft');
  const [liveMetrics, setLiveMetrics] = useState({
    peakEnergy: 0,
    dominantHz: frequency,
    modulationDepth: 0,
  });

  const stateRef = useRef({ isPlaying, frequency, mode });
  useEffect(() => {
    stateRef.current = { isPlaying, frequency, mode };
  }, [isPlaying, frequency, mode]);

  const audioReactionRef = useRef({
    volume: 0,
    lowFreq: 0,
    midFreq: 0,
    highFreq: 0,
  });

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((data) => {
      audioReactionRef.current = {
        volume: data.volume,
        lowFreq: data.lowFreq,
        midFreq: data.midFreq,
        highFreq: data.highFreq,
      };
    });
    return () => unsubscribe();
  }, []);

  // Responsive container observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setDimensions({
          width: Math.floor(rect.width),
          height: 260,
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // D3 Real-time Wave Graph Render Loop
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const { width, height } = dimensions;
    const margin = { top: 20, right: 24, bottom: 32, left: 48 };
    const innerWidth = Math.max(120, width - margin.left - margin.right);
    const innerHeight = Math.max(100, height - margin.top - margin.bottom);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'none');

    // Definitions: Gradients & Glow Filter
    const defs = svg.append('defs');

    const waveAreaGradient = defs
      .append('linearGradient')
      .attr('id', 'harmonic-wave-area-grad')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    waveAreaGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.35);
    waveAreaGradient
      .append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.08);
    waveAreaGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.35);

    const fftBarGradient = defs
      .append('linearGradient')
      .attr('id', 'harmonic-fft-bar-grad')
      .attr('x1', '0%')
      .attr('y1', '100%')
      .attr('x2', '0%')
      .attr('y2', '0%');
    fftBarGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0891b2')
      .attr('stop-opacity', 0.2);
    fftBarGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#22d3ee')
      .attr('stop-opacity', 0.85);

    const glowFilter = defs
      .append('filter')
      .attr('id', 'harmonic-cyan-glow')
      .attr('x', '-20%')
      .attr('y', '-20%')
      .attr('width', '140%')
      .attr('height', '140%');
    glowFilter
      .append('feGaussianBlur')
      .attr('stdDeviation', '2.5')
      .attr('result', 'coloredBlur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const rootG = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const sampleCount = 128;
    const xWaveScale = d3.scaleLinear().domain([0, sampleCount - 1]).range([0, innerWidth]);
    const xTimeScale = d3.scaleLinear().domain([0, 5.8]).range([0, innerWidth]); // 5.8 ms window (~2.5 cycles at 432Hz)
    const yWaveScale = d3.scaleLinear().domain([-1.2, 1.2]).range([innerHeight, 0]);

    const maxDisplayHz = 2400;
    const xFreqScale = d3.scaleLinear().domain([0, maxDisplayHz]).range([0, innerWidth]);
    const yFftScale = d3.scaleLinear().domain([0, 1]).range([innerHeight, 0]);

    // Gridlines
    const gridGroup = rootG.append('g').attr('class', 'harmonic-grid');

    const drawGridAndAxes = (currentMode: VisualizerMode) => {
      gridGroup.selectAll('*').remove();

      if (currentMode === 'spectrum') {
        const yTicks = [0, 0.25, 0.5, 0.75, 1.0];
        gridGroup
          .selectAll('.h-grid')
          .data(yTicks)
          .join('line')
          .attr('x1', 0)
          .attr('x2', innerWidth)
          .attr('y1', (d) => yFftScale(d))
          .attr('y2', (d) => yFftScale(d))
          .attr('stroke', '#1e293b')
          .attr('stroke-dasharray', '3,3');

        const xAxis = d3
          .axisBottom(xFreqScale)
          .ticks(6)
          .tickFormat((d) => `${d}Hz`);
        const yAxis = d3
          .axisLeft(yFftScale)
          .ticks(4)
          .tickFormat((d) => `${Math.round(Number(d) * 100)}%`);

        gridGroup
          .append('g')
          .attr('transform', `translate(0,${innerHeight})`)
          .call(xAxis)
          .call((g) => g.select('.domain').attr('stroke', '#334155'))
          .call((g) => g.selectAll('line').attr('stroke', '#334155'))
          .call((g) =>
            g
              .selectAll('text')
              .attr('fill', '#64748b')
              .style('font-family', 'JetBrains Mono, monospace')
              .style('font-size', '10px')
          );

        gridGroup
          .append('g')
          .call(yAxis)
          .call((g) => g.select('.domain').attr('stroke', '#334155'))
          .call((g) => g.selectAll('line').attr('stroke', '#334155'))
          .call((g) =>
            g
              .selectAll('text')
              .attr('fill', '#64748b')
              .style('font-family', 'JetBrains Mono, monospace')
              .style('font-size', '10px')
          );
      } else {
        const yTicks = [-1, -0.5, 0, 0.5, 1];
        gridGroup
          .selectAll('.h-grid')
          .data(yTicks)
          .join('line')
          .attr('x1', 0)
          .attr('x2', innerWidth)
          .attr('y1', (d) => yWaveScale(d))
          .attr('y2', (d) => yWaveScale(d))
          .attr('stroke', (d) => (d === 0 ? '#0e7490' : '#1e293b'))
          .attr('stroke-width', (d) => (d === 0 ? 1.2 : 1))
          .attr('stroke-dasharray', (d) => (d === 0 ? 'none' : '3,3'))
          .attr('stroke-opacity', (d) => (d === 0 ? 0.55 : 0.8));

        const xTicks = d3.range(0, 6, 1);
        gridGroup
          .selectAll('.v-grid')
          .data(xTicks)
          .join('line')
          .attr('x1', (d) => xTimeScale(d))
          .attr('x2', (d) => xTimeScale(d))
          .attr('y1', 0)
          .attr('y2', innerHeight)
          .attr('stroke', '#1e293b')
          .attr('stroke-dasharray', '3,3')
          .attr('stroke-opacity', 0.7);

        const xAxis = d3
          .axisBottom(xTimeScale)
          .ticks(6)
          .tickFormat((d) => `${Number(d).toFixed(1)}ms`);
        const yAxis = d3
          .axisLeft(yWaveScale)
          .tickValues([-1, -0.5, 0, 0.5, 1])
          .tickFormat((d) => Number(d).toFixed(1));

        gridGroup
          .append('g')
          .attr('transform', `translate(0,${innerHeight})`)
          .call(xAxis)
          .call((g) => g.select('.domain').attr('stroke', '#334155'))
          .call((g) => g.selectAll('line').attr('stroke', '#334155'))
          .call((g) =>
            g
              .selectAll('text')
              .attr('fill', '#64748b')
              .style('font-family', 'JetBrains Mono, monospace')
              .style('font-size', '10px')
          );

        gridGroup
          .append('g')
          .call(yAxis)
          .call((g) => g.select('.domain').attr('stroke', '#334155'))
          .call((g) => g.selectAll('line').attr('stroke', '#334155'))
          .call((g) =>
            g
              .selectAll('text')
              .attr('fill', '#64748b')
              .style('font-family', 'JetBrains Mono, monospace')
              .style('font-size', '10px')
          );
      }
    };

    drawGridAndAxes(mode);

    // Layer Groups
    const fftGroup = rootG.append('g').attr('class', 'fft-layer');
    const areaPath = rootG
      .append('path')
      .attr('fill', 'url(#harmonic-wave-area-grad)')
      .attr('opacity', 0.8);

    const thirdHarmonicPath = rootG
      .append('path')
      .attr('fill', 'none')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.25)
      .attr('stroke-opacity', 0.5)
      .attr('stroke-dasharray', '4,4');

    const secondHarmonicPath = rootG
      .append('path')
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.65);

    const primaryWavePath = rootG
      .append('path')
      .attr('fill', 'none')
      .attr('stroke', '#22d3ee')
      .attr('stroke-width', 2.5)
      .attr('filter', 'url(#harmonic-cyan-glow)');

    // Fundamental Marker Line (for Spectrum mode)
    const freqMarkerLine = rootG
      .append('line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,3')
      .attr('opacity', 0);

    const freqMarkerLabel = rootG
      .append('text')
      .attr('y', 12)
      .attr('fill', '#fbbf24')
      .style('font-family', 'JetBrains Mono, monospace')
      .style('font-size', '10px')
      .style('font-weight', '700')
      .attr('opacity', 0);

    // D3 Generators
    const waveLineGen = d3
      .line<WavePoint>()
      .x((d) => xWaveScale(d.x))
      .y((d) => yWaveScale(d.y))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const waveAreaGen = d3
      .area<WavePoint>()
      .x((d) => xWaveScale(d.x))
      .y0(yWaveScale(0))
      .y1((d) => yWaveScale(d.y))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const spectrumLineGen = d3
      .line<WavePoint>()
      .x((d) => xFreqScale(d.x))
      .y((d) => yFftScale(d.y))
      .curve(d3.curveMonotoneX);

    const spectrumAreaGen = d3
      .area<WavePoint>()
      .x((d) => xFreqScale(d.x))
      .y0(innerHeight)
      .y1((d) => yFftScale(d.y))
      .curve(d3.curveMonotoneX);

    let animId: number;
    let phase = 0;
    let lastMetricUpdate = 0;

    const renderFrame = (timestamp: number) => {
      animId = requestAnimationFrame(renderFrame);

      const { isPlaying: active, frequency: freq, mode: currentMode } = stateRef.current;
      const snapshot = audioEngine.getRealtimeSnapshot();
      const reaction = audioReactionRef.current;

      const effectiveFreq = snapshot.frequencyHz || freq;
      const speedFactor = (effectiveFreq / 432) * (active ? 0.14 : 0.045);
      phase += speedFactor;

      const timeWindowSec = 0.0058; // 5.8ms window
      const omega = 2 * Math.PI * effectiveFreq;

      // Compute peak energy from live Web Audio bins or carrier
      const bins = snapshot.frequencyBins;
      let maxBin = 0;
      let maxBinIndex = 0;
      if (bins.length > 0) {
        for (let i = 0; i < bins.length; i++) {
          if (bins[i] > maxBin) {
            maxBin = bins[i];
            maxBinIndex = i;
          }
        }
      }

      const binHzStep = snapshot.sampleRate / (bins.length * 2 || 256);
      const detectedDominantHz =
        active && maxBin > 0.04 ? Math.round(maxBinIndex * binHzStep) : effectiveFreq;

      if (timestamp - lastMetricUpdate > 140) {
        lastMetricUpdate = timestamp;
        const pct = active
          ? Math.min(100, Math.round(Math.max(maxBin, reaction.volume * 1.4, 0.35) * 100))
          : 0;
        setLiveMetrics({
          peakEnergy: pct,
          dominantHz: detectedDominantHz || effectiveFreq,
          modulationDepth: active ? Math.round((0.5 + reaction.midFreq * 0.5) * 100) : 18,
        });
      }

      if (currentMode === 'spectrum') {
        secondHarmonicPath.attr('d', null);
        thirdHarmonicPath.attr('d', null);
        fftGroup.selectAll('*').remove();

        // Build frequency spectrum points up to 2400Hz
        const specPoints: WavePoint[] = [];
        const stepHz = 30;
        for (let hz = 0; hz <= maxDisplayHz; hz += stepHz) {
          let mag = 0;
          if (active && bins.length > 0) {
            const binIdx = Math.min(bins.length - 1, Math.round(hz / binHzStep));
            mag = bins[binIdx] ?? 0;
          }
          // Add crisp resonant lobe around fundamental & 2nd harmonic so pure sine is clearly localized
          const dist1 = Math.abs(hz - effectiveFreq);
          const dist2 = Math.abs(hz - effectiveFreq * 2);
          const lobe1 = Math.exp(-(dist1 * dist1) / (2 * 45 * 45)) * (active ? 0.92 : 0.28);
          const lobe2 = Math.exp(-(dist2 * dist2) / (2 * 55 * 55)) * (active ? 0.34 : 0.1);
          const shimmer = active ? Math.sin(phase * 1.5 + hz * 0.02) * 0.03 : 0;
          const val = Math.max(0, Math.min(1, Math.max(mag, lobe1 + lobe2) + shimmer));
          specPoints.push({ x: hz, y: val });
        }

        areaPath.attr('d', spectrumAreaGen(specPoints));
        primaryWavePath
          .attr('stroke', active ? '#22d3ee' : '#475569')
          .attr('d', spectrumLineGen(specPoints));

        const markerX = xFreqScale(Math.min(maxDisplayHz, effectiveFreq));
        freqMarkerLine
          .attr('x1', markerX)
          .attr('x2', markerX)
          .attr('opacity', 0.9);
        freqMarkerLabel
          .attr('x', Math.min(innerWidth - 65, markerX + 6))
          .text(`${effectiveFreq} Hz`)
          .attr('opacity', 1);
        return;
      }

      freqMarkerLine.attr('opacity', 0);
      freqMarkerLabel.attr('opacity', 0);

      // Wave + Harmonics Modes
      const primaryPoints: WavePoint[] = [];
      const secondPoints: WavePoint[] = [];
      const thirdPoints: WavePoint[] = [];

      const liveTimeDomain = snapshot.timeDomain;
      const hasLiveSamples = active && liveTimeDomain.length > 0;
      const baseAmp = active ? 0.72 + Math.min(0.28, reaction.volume * 0.6) : 0.24;

      for (let i = 0; i < sampleCount; i++) {
        const t = (i / (sampleCount - 1)) * timeWindowSec;
        const envelope = Math.sin((i / (sampleCount - 1)) * Math.PI); // Smooth edge taper

        // Pure carrier wave at active fundamental frequency
        const carrier = Math.sin(omega * t + phase) * baseAmp;

        // Blend live Web Audio AnalyserNode time-domain data when available
        let liveSample = 0;
        if (hasLiveSamples) {
          const idx = Math.floor((i / sampleCount) * liveTimeDomain.length);
          liveSample = liveTimeDomain[idx] ?? 0;
        }

        const primaryY = hasLiveSamples
          ? (carrier * 0.65 + liveSample * 1.65) * (0.35 + 0.65 * envelope)
          : carrier * (0.45 + 0.55 * envelope);

        const secondY =
          Math.sin(2 * omega * t + phase * 1.35) * (baseAmp * 0.42) * (0.4 + 0.6 * envelope);
        const thirdY =
          Math.sin(3 * omega * t - phase * 0.9) * (baseAmp * 0.25) * (0.4 + 0.6 * envelope);

        primaryPoints.push({ x: i, y: Math.max(-1.15, Math.min(1.15, primaryY)) });
        secondPoints.push({ x: i, y: secondY });
        thirdPoints.push({ x: i, y: thirdY });
      }

      areaPath.attr('d', waveAreaGen(primaryPoints)).attr('opacity', active ? 0.85 : 0.3);
      primaryWavePath
        .attr('stroke', active ? '#22d3ee' : '#38bdf8')
        .attr('stroke-opacity', active ? 1 : 0.45)
        .attr('d', waveLineGen(primaryPoints));

      if (currentMode === 'harmonics' || currentMode === 'wave_fft') {
        secondHarmonicPath
          .attr('stroke-opacity', active ? 0.7 : 0.25)
          .attr('d', waveLineGen(secondPoints));
        thirdHarmonicPath
          .attr('stroke-opacity', active ? 0.55 : 0.2)
          .attr('d', waveLineGen(thirdPoints));
      } else {
        secondHarmonicPath.attr('d', null);
        thirdHarmonicPath.attr('d', null);
      }

      // Render D3 FFT Frequency Bars along bottom baseline in wave_fft mode
      if (currentMode === 'wave_fft') {
        const barCount = 32;
        const barWidth = innerWidth / barCount;
        const barData = d3.range(barCount).map((idx) => {
          const binIdx = Math.min(Math.max(0, bins.length - 1), idx);
          const rawMag = active && bins.length > 0 ? bins[binIdx] ?? 0 : 0;
          const resonantFloor = active
            ? Math.max(
                rawMag,
                0.08 +
                  0.35 *
                    Math.exp(-Math.pow((idx - (effectiveFreq / 432) * 4) / 3.5, 2)) *
                    (0.7 + 0.3 * Math.sin(phase * 1.8 + idx))
              )
            : 0.04 + 0.03 * Math.sin(phase + idx * 0.4);
          return {
            idx,
            val: Math.min(1, resonantFloor),
          };
        });

        fftGroup
          .selectAll<SVGRectElement, { idx: number; val: number }>('rect')
          .data(barData, (d) => String(d.idx))
          .join('rect')
          .attr('x', (d) => d.idx * barWidth + 1.5)
          .attr('width', Math.max(2, barWidth - 3))
          .attr('y', (d) => innerHeight - d.val * (innerHeight * 0.36))
          .attr('height', (d) => Math.max(2, d.val * (innerHeight * 0.36)))
          .attr('rx', 1.5)
          .attr('fill', 'url(#harmonic-fft-bar-grad)')
          .attr('opacity', active ? 0.75 : 0.25);
      } else {
        fftGroup.selectAll('*').remove();
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [dimensions, mode]);

  const periodMs = (1000 / Math.max(1, frequency)).toFixed(2);
  const ratioTo432 = (frequency / 432).toFixed(2);

  return (
    <section className="p-5 rounded-2xl border border-cyan-500/30 bg-[#070d19]/90 backdrop-blur-md shadow-2xl space-y-4">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-lg border transition-colors ${
              isPlaying
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 glow-emerald'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Waves className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold tracking-wider font-display uppercase text-slate-100">
                D3 Harmonic Wave Visualizer
              </h3>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                  isPlaying
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                {isPlaying ? 'LIVE AUDIO LOCK' : 'STANDBY CARRIER'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Real-time D3 waveform, harmonic overtones (2f / 3f), and Web Audio FFT spectrum synced to {frequency}Hz
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 self-start lg:self-auto">
          <button
            onClick={() => setMode('wave_fft')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
              mode === 'wave_fft'
                ? 'bg-cyan-400 text-slate-950 glow-cyan'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            WAVE + FFT
          </button>
          <button
            onClick={() => setMode('harmonics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
              mode === 'harmonics'
                ? 'bg-emerald-400 text-slate-950 glow-emerald'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            HARMONICS
          </button>
          <button
            onClick={() => setMode('spectrum')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
              mode === 'spectrum'
                ? 'bg-amber-400 text-slate-950 glow-amber'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            SPECTRUM
          </button>
        </div>
      </div>

      {/* D3 SVG Visualization Canvas */}
      <div
        ref={containerRef}
        className="w-full h-[260px] rounded-xl bg-black/70 border border-slate-800/90 relative overflow-hidden"
      >
        <svg ref={svgRef} className="w-full h-full block" />

        {/* Legend Overlay */}
        <div className="absolute top-2.5 right-3 flex items-center gap-3 px-2.5 py-1 rounded-md bg-slate-950/85 border border-slate-800 text-[10px] font-mono pointer-events-none">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" /> 1f ({frequency}Hz)
          </span>
          {mode !== 'spectrum' && (
            <>
              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> 2f ({frequency * 2}Hz)
              </span>
              <span className="flex items-center gap-1.5 text-amber-300">
                <span className="w-2.5 h-0.5 bg-amber-400 inline-block" /> 3f ({frequency * 3}Hz)
              </span>
            </>
          )}
        </div>
      </div>

      {/* Harmonic Telemetry Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Fundamental Carrier
          </span>
          <span className="text-base font-bold text-cyan-300">{frequency} Hz</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Wave Period (T)
          </span>
          <span className="text-base font-bold text-emerald-300">{periodMs} ms</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            432Hz Harmonic Ratio
          </span>
          <span className="text-base font-bold text-amber-300">1 : {ratioTo432}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Live Signal Energy
          </span>
          <span className="text-base font-bold text-slate-100">
            {liveMetrics.peakEnergy}% <span className="text-[10px] text-slate-400">({liveMetrics.dominantHz}Hz)</span>
          </span>
        </div>
      </div>
    </section>
  );
};
