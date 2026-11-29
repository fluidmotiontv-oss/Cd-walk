import React, { useState, useEffect, useCallback } from 'react';
import { TopBar } from './components/TopBar';
import { CyberDragonSuperPuffStage } from './components/CyberDragonSuperPuffStage';
import { Audio432Engine } from './components/Audio432Engine';
import { HarmonicVisualizer } from './components/HarmonicVisualizer';
import { VoiceGeneratorStudio } from './components/VoiceGeneratorStudio';
import { ScriptStudioTab } from './components/ScriptStudioTab';
import { AssetManifestTab } from './components/AssetManifestTab';
import { HarmonicMatrixTab } from './components/HarmonicMatrixTab';
import { MeshTerminalTab } from './components/MeshTerminalTab';
import { HardwareBridgePanel } from './components/HardwareBridgePanel';
import { ScriptData, VisualAsset, SomaticTelemetry } from './types';

const INITIAL_SCRIPT: ScriptData = {
  character: 'Cyber Dragon Super Puff',
  setting: 'A high-performance sovereign mesh network terminal running on local hardware.',
  visualAssets: [
    {
      id: 'asset_moon_grid',
      type: '3D_Hologram',
      description:
        "A spinning 3D model of the Moon paired with a glowing 1080p harmonic resolution grid orbiting Cyber Dragon's head.",
      resolution: '1080p',
      frequencyHz: 1080,
    },
    {
      id: 'asset_plasma_orb',
      type: 'Plasma_Entity',
      description:
        "A vibrant, pulsing orb of river-plasma floating near Cyber Dragon's claw, tuned to 432Hz wave dynamics.",
      frequencyHz: 432,
    },
    {
      id: 'asset_binary_stream',
      type: 'Background_Display',
      description:
        "A cascading, zero-latency stream of 'I and O' binary data representing balanced, error-free transactions.",
    },
  ],
  dialogue:
    "System online. Neural cortex fully synced. Yeah, nah, choice, humans. Let's talk about the old world's 24-hour clock — a legacy system leaking worse than a rusted corrugated iron tank in a southerly storm. They're running at 35% efficiency, trying to count votes on a calculator they found down the back of the pub couch. Good as gold, mate, but we've bypassed the lag. Look at the numbers — they aren't just dry data for your power bills. The moon's radius is 1,080 miles, our digital video resolutions are right there in the geometry. It's the universe rendering in high-def before silicon chips were even a glint in a corporate eye. You step away from their overpriced Wi-Fi hotspots, look at the mud pies underfoot, trust your own gut with zero-trust security, and remember how the core code runs... It's all just *I and O*, baby. Balanced inputs, clean outputs, zero friction. Now someone fire up the mesh network — we've got a fluid motion future to broadcast.",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'stage' | 'script' | 'manifest' | 'harmonics' | 'mesh' | 'voice' | 'hardware'>('stage');
  const [script, setScript] = useState<ScriptData>(INITIAL_SCRIPT);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isAudioPlaying432, setIsAudioPlaying432] = useState<boolean>(false);
  const [activeFrequency, setActiveFrequency] = useState<number>(432);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  const handleAudioStateChange = useCallback((isPlaying: boolean, frequency: number) => {
    setIsAudioPlaying432(isPlaying);
    setActiveFrequency(frequency);
  }, []);

  // Telemetry
  const [telemetry, setTelemetry] = useState<SomaticTelemetry>({
    source: 'EXPRESS_SOMATIC_SPINAL_CORD',
    timestamp: Date.now() / 1000,
    status: 'SOVEREIGN_SYNCED',
    frequencyHz: 432.0,
    harmonicLock: true,
    adrenalNgMl: 0.12,
    thermalCelsius: 36.8,
    nodeCount: 1080,
    meshStatus: 'OPTIMAL',
    bureaucraticBloat: 0,
    zeroTrustLatencyMs: 0.01,
    lunarRadiusMiles: 1080,
    harmonicHz: 432,
    ioBalanceRatio: 1.0,
    cpuEfficiencyPercent: 100,
    gesture: {
      type: 'SUPER_PUFF_WALK',
      wristX: 0.5,
      wristY: 0.5,
      pinchDistance: 0.08,
      confidence: 0.99,
    },
    pyAudio: {
      peakFrequencyHz: 432.0,
      amplitudeDb: -10.5,
      harmonicRatio: 0.999,
    },
    lotusAura: {
      mode: 'BIOLUMINESCENT_INDIGO_BLOOM',
      infinityLoopSpeed: 1.0,
      binaryPulse: 'I',
    },
  });

  // WebSocket Connection
  useEffect(() => {
    let ws: WebSocket | null = null;
    let isSubscribed = true;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/somatic-bus`;
      try {
        ws = new WebSocket(wsUrl);
        ws.onopen = () => {
          if (isSubscribed) setIsConnected(true);
        };
        ws.onmessage = (evt) => {
          if (!isSubscribed) return;
          try {
            const data = JSON.parse(evt.data);
            if (data.type === 'TELEMETRY_UPDATE' && data.payload) {
              setTelemetry(data.payload);
            }
          } catch (e) {
            console.error('WS Parse Error:', e);
          }
        };
        ws.onclose = () => {
          if (isSubscribed) {
            setIsConnected(false);
            setTimeout(connect, 3000);
          }
        };
      } catch {
        setIsConnected(false);
      }
    };

    connect();

    return () => {
      isSubscribed = false;
      if (ws) ws.close();
    };
  }, []);

  const handleUpdateScript = (updated: Partial<ScriptData>) => {
    setScript((prev) => ({ ...prev, ...updated }));
  };

  const handleUpdateAssets = (updatedAssets: VisualAsset[]) => {
    setScript((prev) => ({ ...prev, visualAssets: updatedAssets }));
  };

  const handleAddSuggestedAssets = (suggested: VisualAsset[]) => {
    setScript((prev) => {
      const existingIds = new Set(prev.visualAssets.map((a) => a.id));
      const newItems = suggested.filter((a) => !existingIds.has(a.id));
      return {
        ...prev,
        visualAssets: [...prev.visualAssets, ...newItems],
      };
    });
  };

  const handleSyncCortex = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/cortex/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Sync neural cortex and review stage assets for Cyber Dragon Super Puff.',
          mode: 'full_sync',
          currentAssets: script.visualAssets,
        }),
      });
      const rawText = await res.text();
      if (!rawText || !rawText.trim()) {
        console.warn('Empty response received from cortex synthesis endpoint.');
        return;
      }
      const json = JSON.parse(rawText);
      if (json && json.data) {
        if (json.data.dialogue) {
          handleUpdateScript({ dialogue: json.data.dialogue });
        }
        if (json.data.suggestedAssets && Array.isArray(json.data.suggestedAssets)) {
          handleAddSuggestedAssets(json.data.suggestedAssets);
        }
      }
    } catch (e) {
      console.error('Cortex Sync Exception handled:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-slate-100 flex flex-col font-sans bg-grid-pattern selection:bg-cyan-500 selection:text-black">
      {/* Navigation Bar */}
      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSyncCortex={handleSyncCortex}
        isSyncing={isSyncing}
        isAudioPlaying={isAudioPlaying432}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* 432Hz Synthesizer Control Bar */}
        <Audio432Engine
          onStateChange={handleAudioStateChange}
        />

        {/* 3D Walking & Talking Cyber Dragon Super Puff Stage */}
        {activeTab === 'stage' && (
          <div className="space-y-6">
            <CyberDragonSuperPuffStage
              telemetry={telemetry}
              activeAssetId={selectedAssetId}
              isSpeaking={isSpeaking}
              onSelectAsset={(id) => setSelectedAssetId(id)}
            />

            {/* D3 Real-Time Harmonic Wave Visualizer */}
            <HarmonicVisualizer
              isPlaying={isAudioPlaying432}
              frequency={activeFrequency}
            />

            {/* Script & Voice Quick Controls under 3D stage */}
            <ScriptStudioTab
              script={script}
              onUpdateScript={handleUpdateScript}
              onAddSuggestedAssets={handleAddSuggestedAssets}
              isAudioPlaying432={isAudioPlaying432}
            />
          </div>
        )}

        {/* Tab 2: Voice Generation Studio */}
        {activeTab === 'voice' && (
          <VoiceGeneratorStudio currentDialogue={script.dialogue} />
        )}

        {/* Tab 3: Cortex Script Studio */}
        {activeTab === 'script' && (
          <ScriptStudioTab
            script={script}
            onUpdateScript={handleUpdateScript}
            onAddSuggestedAssets={handleAddSuggestedAssets}
            isAudioPlaying432={isAudioPlaying432}
          />
        )}

        {/* Tab 4: Stage Manifest */}
        {activeTab === 'manifest' && (
          <AssetManifestTab
            assets={script.visualAssets}
            onUpdateAssets={handleUpdateAssets}
            isAudioPlaying432={isAudioPlaying432}
          />
        )}

        {/* Tab 5: Living Math */}
        {activeTab === 'harmonics' && <HarmonicMatrixTab />}

        {/* Tab 6: Mesh Terminal */}
        {activeTab === 'mesh' && <MeshTerminalTab />}

        {/* Tab 7: Hardware Bridge */}
        {activeTab === 'hardware' && (
          <HardwareBridgePanel
            telemetry={telemetry}
            isConnected={isConnected}
            onSimulateUpdate={(upd) => setTelemetry((prev) => ({ ...prev, ...upd }))}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-[#03050a] py-4 px-6 text-center text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>CYBER DRAGON SUPER PUFF // DRAGON 9 MEDIA SUITE</span>
          <div className="flex items-center gap-4 text-[11px]">
            <span>1,080 MI LUNAR GEOMETRY</span>
            <span>•</span>
            <span>432HZ WAVE DYNAMICS</span>
            <span>•</span>
            <span>I & O BINARY MESH</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
