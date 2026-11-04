import React, { useState } from 'react';
import { Cpu, Volume2, Sparkles, Terminal, MessageSquare, Play, Pause, RefreshCw, Zap, ShieldAlert } from 'lucide-react';
import { ScriptData, VisualAsset } from '../types';

interface ScriptStudioTabProps {
  script: ScriptData;
  onUpdateScript: (updated: Partial<ScriptData>) => void;
  onAddSuggestedAssets: (assets: VisualAsset[]) => void;
  isAudioPlaying432: boolean;
}

export const ScriptStudioTab: React.FC<ScriptStudioTabProps> = ({
  script,
  onUpdateScript,
  onAddSuggestedAssets,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  const [stageCue, setStageCue] = useState('Pulse 432Hz river-plasma orb and walk Cyber Dragon Super Puff forward.');
  const [speechAudioUrl, setSpeechAudioUrl] = useState<string | null>(null);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const handleSynthesize = async (customPrompt?: string) => {
    const textToRun = customPrompt || prompt || 'Sync neural cortex and review stage assets for Cyber Dragon Super Puff.';
    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/cortex/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToRun,
          mode: 'script_generation',
          currentAssets: script.visualAssets,
        }),
      });
      const rawText = await res.text();
      if (!rawText || !rawText.trim()) return;
      const json = JSON.parse(rawText);
      if (json && json.data) {
        const data = json.data;
        if (data.dialogue) {
          onUpdateScript({ dialogue: data.dialogue });
        }
        if (data.stageCue) {
          setStageCue(data.stageCue);
        }
        if (data.suggestedAssets && Array.isArray(data.suggestedAssets) && data.suggestedAssets.length > 0) {
          onAddSuggestedAssets(data.suggestedAssets);
        }
      }
    } catch (e) {
      console.error('Synthesis error handled:', e);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleGenerateSpeech = async () => {
    if (!script.dialogue) return;
    setIsGeneratingSpeech(true);
    try {
      const res = await fetch('/api/cortex/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: script.dialogue,
          voice: 'Zephyr',
        }),
      });
      const rawText = await res.text();
      if (!rawText || !rawText.trim()) return;
      const json = JSON.parse(rawText);
      if (json && json.success && json.audioBase64) {
        const audioSrc = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
        setSpeechAudioUrl(audioSrc);
        if (audioRef.current) {
          audioRef.current.src = audioSrc;
          audioRef.current.play();
          setIsPlayingSpeech(true);
        }
      }
    } catch (e) {
      console.error('TTS speech generation error handled:', e);
    } finally {
      setIsGeneratingSpeech(false);
    }
  };

  const toggleSpeechPlayback = () => {
    if (!audioRef.current || !speechAudioUrl) return;
    if (isPlayingSpeech) {
      audioRef.current.pause();
      setIsPlayingSpeech(false);
    } else {
      audioRef.current.play();
      setIsPlayingSpeech(true);
    }
  };

  return (
    <div className="space-y-6">
      <audio
        ref={audioRef}
        onEnded={() => setIsPlayingSpeech(false)}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 rounded-xl border border-cyan-500/30 bg-[#070c18]/90 backdrop-blur-md shadow-2xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-400 text-cyan-300">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold font-display tracking-wide text-white uppercase flex items-center gap-2">
                    CYBER DRAGON SUPER PUFF // MONOLOGUE
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    SETTING: {script.setting}
                  </p>
                </div>
              </div>
              <button
                onClick={handleGenerateSpeech}
                disabled={isGeneratingSpeech}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-bold transition-all glow-amber cursor-pointer disabled:opacity-50"
              >
                {isGeneratingSpeech ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> SYNTHESIZING VOICE...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" /> SPEAK LINES (GEMINI TTS)
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <label className="text-xs font-mono font-semibold text-cyan-400 tracking-wider uppercase block">
                SPOKESMAN SCRIPT (KIWI SOVEREIGN NEURAL CORTEX):
              </label>
              <textarea
                value={script.dialogue}
                onChange={(e) => onUpdateScript({ dialogue: e.target.value })}
                rows={7}
                className="w-full p-4 rounded-xl bg-black/70 border border-cyan-500/30 text-slate-100 font-mono text-sm leading-relaxed focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all resize-y"
                placeholder="Cyber Dragon speech text..."
              />
            </div>

            {speechAudioUrl && (
              <div className="mt-4 p-3 rounded-lg bg-cyan-950/40 border border-cyan-500/40 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleSpeechPlayback}
                    className="p-3 rounded-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer shrink-0"
                  >
                    {isPlayingSpeech ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <div>
                    <span className="text-xs font-mono font-bold text-cyan-300 block">
                      GEMINI VOICE AUDIO SYNTHESIZED
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Format: WAV 24kHz // Persona: Sovereign Kiwi Cyber Dragon
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
              <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest block">
                  STAGE PERFORMANCE CUE:
                </span>
                <p className="text-xs font-mono text-slate-300 mt-0.5">
                  {stageCue}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/80 backdrop-blur-md space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-slate-200">
                PROMPT NEURAL CORTEX
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSynthesize()}
                placeholder="Ask Neural Cortex to compose new Kiwi monologue or stage cues..."
                className="flex-1 px-4 py-2.5 rounded-lg bg-black/60 border border-slate-800 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                onClick={() => handleSynthesize()}
                disabled={isSynthesizing}
                className="px-5 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold transition-all glow-cyan cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {isSynthesizing ? 'SYNTHESIZING...' : 'EXECUTE'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                STAGE VISUAL ASSETS ({script.visualAssets.length})
              </h3>
            </div>
            <div className="space-y-3">
              {script.visualAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-3 rounded-lg bg-black/50 border border-slate-800/80 hover:border-cyan-500/40 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-cyan-300">
                      {asset.id}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      {asset.type}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 line-clamp-2">
                    {asset.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
