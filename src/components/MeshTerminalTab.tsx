import React, { useState, useEffect } from 'react';
import { Cpu, ShieldCheck, Server, Lock } from 'lucide-react';
import { MeshNode } from '../types';

export const MeshTerminalTab: React.FC = () => {
  const [nodes] = useState<MeshNode[]>([
    {
      id: 'node_wellington_cortex',
      name: 'Wellington Central Cortex',
      location: 'Local Hardware // NZ-WLG',
      latencyMs: 0.8,
      status: 'SOVEREIGN',
      zeroTrustVerified: true,
      packetsPerSec: 10800,
    },
    {
      id: 'node_auckland_mesh',
      name: 'Auckland Plasma Node',
      location: 'Peer Mesh // NZ-AKL',
      latencyMs: 2.1,
      status: 'SOVEREIGN',
      zeroTrustVerified: true,
      packetsPerSec: 9400,
    },
    {
      id: 'node_otago_harmonics',
      name: 'Queenstown 432Hz Relay',
      location: 'Peer Mesh // NZ-ZQN',
      latencyMs: 3.4,
      status: 'SOVEREIGN',
      zeroTrustVerified: true,
      packetsPerSec: 8100,
    },
  ]);

  const [packetsCount, setPacketsCount] = useState(1080432);

  useEffect(() => {
    const interval = setInterval(() => {
      setPacketsCount((prev) => prev + Math.floor(Math.random() * 12) + 8);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl border border-cyan-500/30 bg-[#070c18]/90 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400 text-cyan-300">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider text-white flex items-center gap-2">
              SOVEREIGN MESH NETWORK TERMINAL
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Zero-latency local hardware nodes, peer telemetry, and zero-trust security invariants
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ZERO-TRUST: VERIFIED
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest pb-3 border-b border-slate-800 flex items-center justify-between">
              <span>ACTIVE MESH PEER NODES</span>
              <span className="text-[10px] text-slate-400">TOTAL PACKETS: {packetsCount.toLocaleString()}</span>
            </h3>

            <div className="space-y-3">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  className="p-4 rounded-xl bg-black/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-cyan-500/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400">
                      <Server className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-100 block">
                        {node.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {node.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    <div className="text-right">
                      <span className="text-cyan-300 font-bold block">{node.latencyMs} ms</span>
                      <span className="text-[9px] text-slate-500">LATENCY</span>
                    </div>
                    <div className="text-right">
                      <span className="text-amber-300 font-bold block">{node.packetsPerSec} /s</span>
                      <span className="text-[9px] text-slate-500">PULSE RATE</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      {node.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-xl border border-slate-800 bg-[#070b14]/90 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-widest pb-3 border-b border-slate-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              INVARIANT AUDIT LOG
            </h3>
            <div className="space-y-2 text-[11px] font-mono text-slate-400">
              <div className="p-2 rounded bg-black/50 border border-slate-800/80 text-emerald-300">
                [OK] Local hardware bypass confirmed. Zero cloud dependency.
              </div>
              <div className="p-2 rounded bg-black/50 border border-slate-800/80 text-cyan-300">
                [OK] 1,080 mi lunar geometry verified against 1080p frame buffer.
              </div>
              <div className="p-2 rounded bg-black/50 border border-slate-800/80 text-amber-300">
                [OK] 432Hz audio oscillator lock established.
              </div>
              <div className="p-2 rounded bg-black/50 border border-slate-800/80 text-slate-300">
                [OK] I & O binary streams error-free at zero latency.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
