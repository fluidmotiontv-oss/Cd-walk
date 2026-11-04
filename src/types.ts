export type AssetType = '3D_Hologram' | 'Plasma_Entity' | 'Background_Display' | 'Audio_Harmonic' | string;

export interface VisualAsset {
  id: string;
  type: AssetType;
  description: string;
  resolution?: string;
  frequencyHz?: number;
  renderEngine?: string;
  colorHex?: string;
  imageUrl?: string;
}

export interface ScriptData {
  character: string;
  setting: string;
  dialogue: string;
  visualAssets: VisualAsset[];
  frequencyHarmonic?: number;
  kiwiPhrases?: string[];
  visualPrompts?: string[];
}

export type ActiveScript = ScriptData;

export interface GestureTelemetry {
  type: string;
  wristX: number;
  wristY: number;
  pinchDistance: number;
  confidence: number;
}

export interface PyAudioTelemetry {
  peakFrequencyHz: number;
  amplitudeDb: number;
  harmonicRatio: number;
}

export interface LotusAuraState {
  mode: string;
  infinityLoopSpeed: number;
  binaryPulse: 'I' | 'O' | string;
}

export interface SomaticTelemetry {
  source: string;
  timestamp: number;
  status: string;
  frequencyHz: number;
  harmonicLock: boolean;
  adrenalNgMl: number;
  thermalCelsius: number;
  nodeCount: number;
  meshStatus: 'OPTIMAL' | 'SYNCING' | 'OVERCLOCKED' | 'DECOUPLED';
  bureaucraticBloat: number; // 0%
  zeroTrustLatencyMs: number; // 0.01ms
  lunarRadiusMiles: number; // 1080
  harmonicHz: number; // 432
  ioBalanceRatio: number; // 1.0 (I == O)
  cpuEfficiencyPercent: number; // 100%
  gesture: GestureTelemetry;
  pyAudio: PyAudioTelemetry;
  lotusAura: LotusAuraState;
}

export type MeshTelemetry = SomaticTelemetry;

export interface MeshNode {
  id: string;
  name: string;
  location: string;
  latencyMs: number;
  status: 'SOVEREIGN' | 'SYNCING' | 'ISOLATED';
  zeroTrustVerified: boolean;
  packetsPerSec: number;
}

export type Stage3DMode = 'STAGECENTER' | 'HEADSYNC' | 'MOONGRID' | 'PLASMAORB' | 'WALKING_WALK' | 'SIDE_VIEW' | 'TOP_DOWN' | 'FLYING_MODE';

export interface CortexSynthesisResponse {
  dialogue: string;
  stageCue: string;
  suggestedAssets: VisualAsset[];
  harmonicCalculations?: {
    lunarRatio: string;
    frequencyHz: number;
    efficiencyMetric: string;
  };
}
