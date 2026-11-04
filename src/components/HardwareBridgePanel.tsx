import React, { useState } from 'react';
import { SomaticTelemetry } from '../types';
import { ThermalSparkline } from './ThermalSparkline';
import { Terminal, Download, Copy, Check, Radio, Flame, Activity, Cpu, Zap, RefreshCw } from 'lucide-react';

interface HardwareBridgePanelProps {
  telemetry: SomaticTelemetry;
  thermalHistory?: number[];
  isConnected: boolean;
  onSimulateUpdate: (data: Partial<SomaticTelemetry>) => void;
}

export const HardwareBridgePanel: React.FC<HardwareBridgePanelProps> = ({
  telemetry,
  thermalHistory = [],
  isConnected,
  onSimulateUpdate,
}) => {
  const [copied, setCopied] = useState(false);

  const pythonScriptCode = `#!/usr/bin/env python3
# MOCK_GESTURE_CV_BRIDGE.PY - Cyber Dragon Super Puff Hardware Bridge
# Connects OpenCV gesture vision & pyAudio sound telemetry straight to Express Somatic spinal cord on antiX Linux.

import asyncio, json, math, time, websockets

async def somatic_telemetry_loop():
    url = "ws://localhost:3000/somatic-bus"
    async with websockets.connect(url) as ws:
        t0 = time.time()
        while True:
            elapsed = time.time() - t0
            packet = {
                "source": "MOCK_GESTURE_CV_BRIDGE.PY",
                "frequencyHz": round(432.0 + 1.2 * math.sin(elapsed * 4.32), 2),
                "adrenalNgMl": 0.12,
                "thermalCelsius": 36.8,
                "gesture": {
                    "type": "SUPER_PUFF_WALK" if math.sin(elapsed) > 0 else "PINCH_FOCUS",
                    "wristX": round(0.5 + 0.3 * math.sin(elapsed), 3),
                    "wristY": round(0.5 + 0.2 * math.cos(elapsed), 3),
                    "pinchDistance": round(0.05 + 0.04 * abs(math.sin(elapsed * 2)), 3),
                    "confidence": 0.99
                }
            }
            await ws.send(json.dumps(packet))
            await asyncio.sleep(0.1)

if __name__ == "__main__":
    asyncio.run(somatic_telemetry_loop())`;

  const copyCode = () => {
    navigator.clipboard.writeText(pythonScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="bg-slate-900/80 border border-indigo-500/20 rounded-2xl p-5 md:p-6 backdrop-blur-xl shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <h2 className="font-orbitron text-lg font-bold text-white tracking-wide">
                EXPRESS SOMATIC SPINAL CORD & HARDWARE CV BRIDGE
              </h2>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              antiX Linux Local Hardware Integration • Real-Time Telemetry over <code className="text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded">ws://localhost:3000/somatic-bus</code>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/api/download/MOCK_GESTURE_CV_BRIDGE.py"
              download="MOCK_GESTURE_CV_BRIDGE.py"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-mono text-xs font-bold transition shadow-lg shadow-indigo-500/25"
            >
              <Download className="w-4 h-4" />
              <span>Download Python Bridge</span>
            </a>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400 flex items-center justify-between mb-1">
              <span>FREQUENCY LOCK</span>
              <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            </div>
            <div className="text-xl font-bold text-indigo-300">{telemetry.frequencyHz.toFixed(2)} <span className="text-xs text-slate-500">Hz</span></div>
            <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> 432Hz Harmonic Sync
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400 flex items-center justify-between mb-1">
              <span>GESTURE TYPE</span>
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-base font-bold text-cyan-300 truncate">{telemetry.gesture.type}</div>
            <div className="text-[10px] text-slate-400 mt-1">Confidence: {(telemetry.gesture.confidence * 100).toFixed(0)}%</div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 flex items-center justify-between mb-1">
                <span>THERMAL CORE</span>
                <Flame className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-xl font-bold text-amber-200">{telemetry.thermalCelsius.toFixed(1)} <span className="text-xs text-slate-500">°C</span></div>
            </div>
            {thermalHistory.length > 0 && (
              <div className="mt-2 pt-2 border-t border-slate-900">
                <ThermalSparkline data={thermalHistory} width={110} height={24} />
              </div>
            )}
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs text-slate-400 flex items-center justify-between mb-1">
              <span>ADRENAL LEVEL</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold text-emerald-300">{telemetry.adrenalNgMl.toFixed(3)} <span className="text-xs text-slate-500">ng/mL</span></div>
            <div className="text-[10px] text-emerald-400 mt-1">Endocrine Steady State</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono">
        <div className="bg-slate-900/80 border border-indigo-500/20 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 className="font-orbitron text-sm font-bold text-white flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" style={{ animationDuration: '10s' }} />
                INTERACTIVE SOMATIC SIMULATOR
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                LIVE CONTROLLER
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-bold mb-2 block">Gesture Type Preset:</label>
                <div className="grid grid-cols-2 gap-2">
                  {['SUPER_PUFF_WALK', 'PINCH_FOCUS', 'HIGH_FREQUENCY_PULSE', 'PLASMA_CLAW'].map((gt) => (
                    <button
                      key={gt}
                      onClick={() => onSimulateUpdate({ gesture: { ...telemetry.gesture, type: gt } })}
                      className={`px-3 py-2 rounded-xl text-left border transition text-[11px] cursor-pointer ${
                        telemetry.gesture.type === gt
                          ? 'bg-indigo-600 border-indigo-400 text-white font-bold shadow-md shadow-indigo-600/30'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {gt.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-indigo-500/20 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800">
              <h3 className="font-orbitron text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                MOCK_GESTURE_CV_BRIDGE.PY
              </h3>
              <button
                onClick={copyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80 text-[11px] text-indigo-300 font-mono overflow-x-auto max-h-[220px] leading-relaxed">
              <pre>{pythonScriptCode}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
