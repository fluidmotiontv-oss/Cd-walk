import React from 'react';
import { Cpu, Radio, Sparkles, RefreshCw, Zap, Shield } from 'lucide-react';

interface TopBarProps {
  activeTab: 'stage' | 'script' | 'manifest' | 'harmonics' | 'mesh' | 'voice' | 'hardware';
  setActiveTab: (tab: 'stage' | 'script' | 'manifest' | 'harmonics' | 'mesh' | 'voice' | 'hardware') => void;
  onSyncCortex: () => void;
  isSyncing: boolean;
  isAudioPlaying: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  onSyncCortex,
  isSyncing,
  isAudioPlaying,
}) => {
  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-[#050810]/95 backdrop-blur-md sticky top-0 z-50">
      {/* Zone 1: Wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <button onClick={() => setActiveTab('stage')} className="text-base sm:text-lg font-bold tracking-wider font-display text-white flex items-center gap-2 cursor-pointer">
          <span className="w-3 h-3 rounded-full bg-cyan-400 glow-cyan animate-pulse" />
          CYBER DRAGON SUPER PUFF
        </button>
        <span className="hidden lg:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
          DRAGON 9 SPOKESMAN
        </span>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-xs font-mono font-medium text-slate-400">
        <button
          onClick={() => setActiveTab('stage')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'stage'
              ? 'text-cyan-300 border-cyan-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          3D Walking Dragon
        </button>
        <button
          onClick={() => setActiveTab('voice')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'voice'
              ? 'text-amber-300 border-amber-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          Voice Studio
        </button>
        <button
          onClick={() => setActiveTab('script')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'script'
              ? 'text-cyan-300 border-cyan-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          Cortex Script
        </button>
        <button
          onClick={() => setActiveTab('manifest')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'manifest'
              ? 'text-purple-300 border-purple-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          Stage Manifest
        </button>
        <button
          onClick={() => setActiveTab('harmonics')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'harmonics'
              ? 'text-emerald-300 border-emerald-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          1080p Math
        </button>
        <button
          onClick={() => setActiveTab('hardware')}
          className={`transition-colors whitespace-nowrap cursor-pointer py-1 border-b-2 ${
            activeTab === 'hardware'
              ? 'text-cyan-300 border-cyan-400 font-bold'
              : 'border-transparent hover:text-slate-200'
          }`}
        >
          Hardware Bridge
        </button>
      </nav>

      {/* Zone 3: Primary Actions */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] font-mono">
          <Radio className={`w-3.5 h-3.5 ${isAudioPlaying ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
          <span className={isAudioPlaying ? 'text-amber-300 font-bold' : 'text-slate-400'}>
            432Hz {isAudioPlaying ? 'ON' : 'OFF'}
          </span>
        </div>
        <button
          onClick={onSyncCortex}
          disabled={isSyncing}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-mono font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-all glow-cyan cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="whitespace-nowrap">{isSyncing ? 'SYNCING...' : 'SYNC CORTEX'}</span>
        </button>
      </div>
    </header>
  );
};
