import React, { useState, useRef } from 'react';
import { Mic, Volume2, Play, Pause, RefreshCw, Download, Radio, Users, Sparkles, MessageSquare } from 'lucide-react';

interface VoiceGeneratorStudioProps {
  currentDialogue?: string;
}

export const VoiceGeneratorStudio: React.FC<VoiceGeneratorStudioProps> = ({ currentDialogue }) => {
  const [activeMode, setActiveMode] = useState<'single' | 'dual'>('single');

  // Single speaker state
  const [text, setText] = useState(
    currentDialogue ||
      "System online. Neural cortex fully synced. Yeah, nah, choice, humans. The moon's radius is 1,080 miles, and our video resolutions are right there in the geometry. It's all just I and O, baby."
  );
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [stylePrompt, setStylePrompt] = useState('Sharp, confident Kiwi tone with dry humor');
  const [isGenerating, setIsGenerating] = useState(false);
  const [singleAudioUrl, setSingleAudioUrl] = useState<string | null>(null);
  const [isPlayingSingle, setIsPlayingSingle] = useState(false);

  // Dual speaker state
  const [speaker1Text, setSpeaker1Text] = useState(
    "Yeah nah, choice, humans. Let's talk about the old world's 24-hour clock a legacy system leaking worse than a rusted corrugated iron tank."
  );
  const [speaker2Text, setSpeaker2Text] = useState(
    "That's right! <breath> |yeah| We've bypassed the lag. The moon's radius is 1,080 miles, rendered in high-def before silicon chips even existed."
  );
  const [voice1, setVoice1] = useState('Zephyr');
  const [voice2, setVoice2] = useState('Puck');
  const [isGeneratingDual, setIsGeneratingDual] = useState(false);
  const [dualAudioUrl, setDualAudioUrl] = useState<string | null>(null);
  const [isPlayingDual, setIsPlayingDual] = useState(false);

  const singleAudioRef = useRef<HTMLAudioElement | null>(null);
  const dualAudioRef = useRef<HTMLAudioElement | null>(null);

  // Single Voice Generation Handler
  const handleGenerateSingleVoice = async () => {
    if (!text.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/cortex/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: selectedVoice,
          stylePrompt,
        }),
      });
      const json = await res.json();
      if (json.success && json.audioBase64) {
        const audioSrc = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
        setSingleAudioUrl(audioSrc);
        if (singleAudioRef.current) {
          singleAudioRef.current.src = audioSrc;
          singleAudioRef.current.play();
          setIsPlayingSingle(true);
        }
      }
    } catch (e) {
      console.error('Voice generation error:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Dual Speaker Voice Generation Handler
  const handleGenerateDualVoice = async () => {
    setIsGeneratingDual(true);
    try {
      const res = await fetch('/api/cortex/multi-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          speaker1Text,
          speaker2Text,
          voice1,
          voice2,
        }),
      });
      const json = await res.json();
      if (json.success && json.audioBase64) {
        const audioSrc = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
        setDualAudioUrl(audioSrc);
        if (dualAudioRef.current) {
          dualAudioRef.current.src = audioSrc;
          dualAudioRef.current.play();
          setIsPlayingDual(true);
        }
      }
    } catch (e) {
      console.error('Dual voice generation error:', e);
    } finally {
      setIsGeneratingDual(false);
    }
  };

  const toggleSingleAudio = () => {
    if (!singleAudioRef.current || !singleAudioUrl) return;
    if (isPlayingSingle) {
      singleAudioRef.current.pause();
      setIsPlayingSingle(false);
    } else {
      singleAudioRef.current.play();
      setIsPlayingSingle(true);
    }
  };

  const toggleDualAudio = () => {
    if (!dualAudioRef.current || !dualAudioUrl) return;
    if (isPlayingDual) {
      dualAudioRef.current.pause();
      setIsPlayingDual(false);
    } else {
      dualAudioRef.current.play();
      setIsPlayingDual(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hidden Audio Elements */}
      <audio
        ref={singleAudioRef}
        onEnded={() => setIsPlayingSingle(false)}
        className="hidden"
      />
      <audio
        ref={dualAudioRef}
        onEnded={() => setIsPlayingDual(false)}
        className="hidden"
      />

      {/* Title Header */}
      <div className="p-6 rounded-xl border border-amber-500/30 bg-[#070c18]/90 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/20 border border-amber-400 text-amber-300 glow-amber">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider text-white flex items-center gap-2">
              GEMINI 3.8 VOICE GENERATION STUDIO
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              High-frequency AI voice persona design, speech synthesis, and dual-speaker screenplay generator
            </p>
          </div>
        </div>

        {/* Studio Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveMode('single')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
              activeMode === 'single'
                ? 'bg-amber-400 text-slate-950 glow-amber'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            SINGLE VOICE
          </button>
          <button
            onClick={() => setActiveMode('dual')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
              activeMode === 'dual'
                ? 'bg-cyan-400 text-slate-950 glow-cyan'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            DUAL SCREENPLAY
          </button>
        </div>
      </div>

      {/* Mode 1: Single Speaker Persona Studio */}
      {activeMode === 'single' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Script & Controls */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
              <label className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest block">
                SPEECH PROMPT & SCRIPT TEXT:
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                className="w-full p-4 rounded-xl bg-black/70 border border-slate-800 text-slate-100 font-mono text-sm leading-relaxed focus:outline-none focus:border-amber-400"
                placeholder="Type script or dialogue for Cyber Dragon voice generation..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Voice Selection */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase">
                    VOICE PERSONA:
                  </label>
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/80 border border-slate-800 font-mono text-xs text-amber-300 focus:outline-none focus:border-amber-400"
                  >
                    <option value="Zephyr">Zephyr (Sovereign High-Frequency)</option>
                    <option value="Fenrir">Fenrir (Deep Sub-Bass Sovereign)</option>
                    <option value="Puck">Puck (Energetic Sharp Kiwi)</option>
                    <option value="Kore">Kore (Clear Harmonic Resonance)</option>
                    <option value="Charon">Charon (Dark Resonant Entity)</option>
                  </select>
                </div>

                {/* Speech Style Prompt */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-slate-400 uppercase">
                    STYLE / TONE DIRECTION:
                  </label>
                  <input
                    type="text"
                    value={stylePrompt}
                    onChange={(e) => setStylePrompt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/80 border border-slate-800 font-mono text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    placeholder="e.g. Sharp Kiwi tone with dry humor..."
                  />
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateSingleVoice}
                disabled={isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-cyan-500 hover:brightness-110 text-slate-950 font-mono font-bold text-xs tracking-wider uppercase transition-all shadow-xl glow-amber cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>SYNTHESIZING SOVEREIGN VOICE...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-slate-950" />
                    <span>SYNTHESIZE FAST VOICE (GEMINI TTS)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Audio Playback */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
              <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-widest pb-3 border-b border-slate-800 flex items-center justify-between">
                <span>AUDIO OUTPUT PLAYER</span>
                <Radio className={`w-4 h-4 ${isPlayingSingle ? 'text-amber-400 animate-pulse' : 'text-slate-600'}`} />
              </h3>

              {singleAudioUrl ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between gap-3">
                    <button
                      onClick={toggleSingleAudio}
                      className="p-3 rounded-full bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
                    >
                      {isPlayingSingle ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950" />}
                    </button>
                    <div>
                      <span className="text-xs font-mono font-bold text-amber-300 block">
                        VOICE GENERATED: {selectedVoice}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        24kHz WAV // Pure Gemini Audio
                      </span>
                    </div>
                  </div>

                  {/* Animated Waveform */}
                  <div className="flex items-center justify-center gap-1.5 h-12 bg-black/60 rounded-lg p-2 border border-slate-800">
                    {[...Array(20)].map((_, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full bg-amber-400 transition-all ${
                          isPlayingSingle ? 'animate-pulse' : 'h-2 opacity-30'
                        }`}
                        style={{
                          height: isPlayingSingle ? `${Math.sin(i * 0.6) * 24 + 10}px` : '8px',
                          animationDelay: `${i * 0.08}s`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Download Audio */}
                  <a
                    href={singleAudioUrl}
                    download="cyber_dragon_voice.wav"
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> DOWNLOAD WAV AUDIO
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
                  <Volume2 className="w-8 h-8 text-slate-600 mx-auto" />
                  <span className="text-xs font-mono text-slate-500 block">
                    No voice audio generated yet. Click "Synthesize Fast Voice" above.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Dual Speaker Screenplay Studio */}
      {activeMode === 'dual' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  DUAL SPEAKER SCREENPLAY GENERATOR (GEMINI 3.8 TTS)
                </h3>
                <span className="text-[10px] font-mono text-slate-500">Includes Vocal Bursts & Backchanneling</span>
              </div>

              {/* Speaker 1: Cyber Dragon */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-cyan-300 font-bold">SPEAKER 1: CYBER DRAGON</span>
                  <select
                    value={voice1}
                    onChange={(e) => setVoice1(e.target.value)}
                    className="px-2 py-1 rounded bg-black border border-slate-800 text-[11px] text-cyan-300 font-mono"
                  >
                    <option value="Zephyr">Voice: Zephyr</option>
                    <option value="Fenrir">Voice: Fenrir</option>
                  </select>
                </div>
                <textarea
                  value={speaker1Text}
                  onChange={(e) => setSpeaker1Text(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-lg bg-black/70 border border-slate-800 text-xs font-mono text-slate-100"
                />
              </div>

              {/* Speaker 2: Cortex AI */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-amber-300 font-bold">SPEAKER 2: CORTEX AI CO-HOST</span>
                  <select
                    value={voice2}
                    onChange={(e) => setVoice2(e.target.value)}
                    className="px-2 py-1 rounded bg-black border border-slate-800 text-[11px] text-amber-300 font-mono"
                  >
                    <option value="Puck">Voice: Puck</option>
                    <option value="Kore">Voice: Kore</option>
                  </select>
                </div>
                <textarea
                  value={speaker2Text}
                  onChange={(e) => setSpeaker2Text(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-lg bg-black/70 border border-slate-800 text-xs font-mono text-slate-100"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
                <span className="text-cyan-400 font-bold block">VOCAL EXPRESSIONS SUPPORTED:</span>
                <p>
                  Use tags like <code className="text-amber-300">&lt;breath&gt;</code>, <code className="text-amber-300">&lt;gasp&gt;</code>, <code className="text-amber-300">&lt;laugh&gt;</code> or backchanneling like <code className="text-amber-300">|yeah|</code> or <code className="text-amber-300">|mhm|</code> for natural conversational cadence.
                </p>
              </div>

              <button
                onClick={handleGenerateDualVoice}
                disabled={isGeneratingDual}
                className="w-full py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold tracking-wider transition-all glow-cyan cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGeneratingDual ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> SYNTHESIZING DUAL SCREENPLAY...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> GENERATE DUAL-SPEAKER SCREENPLAY AUDIO
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
              <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-widest pb-3 border-b border-slate-800">
                DUAL SCREENPLAY AUDIO OUTPUT
              </h3>

              {dualAudioUrl ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 flex items-center justify-between gap-3">
                    <button
                      onClick={toggleDualAudio}
                      className="p-3 rounded-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer shrink-0"
                    >
                      {isPlayingDual ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950" />}
                    </button>
                    <div>
                      <span className="text-xs font-mono font-bold text-cyan-300 block">
                        DUAL DIALOGUE AUDIO READY
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Gemini 3.8 Flash Dual TTS
                      </span>
                    </div>
                  </div>

                  <a
                    href={dualAudioUrl}
                    download="dual_cyber_dragon_screenplay.wav"
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> DOWNLOAD SCREENPLAY WAV
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
                  <Users className="w-8 h-8 text-slate-600 mx-auto" />
                  <span className="text-xs font-mono text-slate-500 block">
                    No dual screenplay generated yet.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
