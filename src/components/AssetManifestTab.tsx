import React, { useState } from 'react';
import { Layers, Copy, Check, Plus, Code, Download, Sparkles } from 'lucide-react';
import { VisualAsset } from '../types';
import { MoonHologramCanvas } from './MoonHologramCanvas';
import { PlasmaOrbCanvas } from './PlasmaOrbCanvas';
import { BinaryMatrixStream } from './BinaryMatrixStream';

interface AssetManifestTabProps {
  assets: VisualAsset[];
  onUpdateAssets: (updatedAssets: VisualAsset[]) => void;
  isAudioPlaying432: boolean;
}

export const AssetManifestTab: React.FC<AssetManifestTabProps> = ({
  assets,
  onUpdateAssets,
  isAudioPlaying432,
}) => {
  const [copied, setCopied] = useState(false);
  const [showJsonEditor, setShowJsonEditor] = useState(false);
  const [jsonString, setJsonString] = useState(JSON.stringify(assets, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  React.useEffect(() => {
    setJsonString(JSON.stringify(assets, null, 2));
  }, [assets]);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(assets, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        onUpdateAssets(parsed);
        setJsonError(null);
      } else {
        setJsonError('JSON must be an array of visual asset objects.');
      }
    } catch (e: any) {
      setJsonError('Invalid JSON syntax: ' + e.message);
    }
  };

  const handleAddNewAsset = () => {
    const newAsset: VisualAsset = {
      id: `asset_custom_${Date.now().toString().slice(-4)}`,
      type: '3D_Hologram',
      description: 'Custom Dragon 9 Super Puff stage asset.',
      resolution: '1080p',
      frequencyHz: 432,
    };
    onUpdateAssets([...assets, newAsset]);
  };

  const handleRemoveAsset = (id: string) => {
    onUpdateAssets(assets.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl border border-slate-800 bg-[#070c18]/90 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold font-display uppercase tracking-wider text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            STAGE VISUAL ASSET MANIFEST
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            JSON Asset Manifest for Cyber Dragon Super Puff stage performances
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowJsonEditor(!showJsonEditor)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-cyan-300 cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
            {showJsonEditor ? 'HIDE JSON EDITOR' : 'VIEW JSON MANIFEST'}
          </button>
          <button
            onClick={handleCopyJson}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-cyan-300 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'COPIED!' : 'COPY JSON'}
          </button>
          <button
            onClick={handleAddNewAsset}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold transition-all glow-cyan cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            ADD STAGE ASSET
          </button>
        </div>
      </div>

      {showJsonEditor && (
        <div className="p-5 rounded-xl border border-cyan-500/30 bg-[#050810]/95 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
              JSON MANIFEST DATA (EDITABLE):
            </span>
            <button
              onClick={handleApplyJson}
              className="px-3 py-1 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              SAVE & APPLY MANIFEST
            </button>
          </div>
          <textarea
            value={jsonString}
            onChange={(e) => setJsonString(e.target.value)}
            rows={10}
            className="w-full p-4 rounded-lg bg-black border border-slate-800 font-mono text-xs text-cyan-300 focus:outline-none"
          />
          {jsonError && (
            <p className="text-xs font-mono text-rose-400 bg-rose-950/40 p-2 rounded border border-rose-800">
              {jsonError}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="p-5 rounded-xl border border-slate-800 bg-[#070c18]/90 backdrop-blur-md space-y-4 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-300 tracking-wider">
                  {asset.id}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                  {asset.type}
                </span>
              </div>

              <div className="h-56 w-full rounded-lg overflow-hidden border border-slate-800 relative bg-black/60">
                {asset.id === 'asset_moon_grid' ? (
                  <MoonHologramCanvas />
                ) : asset.id === 'asset_plasma_orb' ? (
                  <PlasmaOrbCanvas isAudioPlaying={isAudioPlaying432} />
                ) : asset.id === 'asset_binary_stream' ? (
                  <BinaryMatrixStream />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-gradient-to-br from-slate-950 to-slate-900">
                    <Sparkles className="w-8 h-8 text-cyan-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-slate-200">{asset.id}</span>
                  </div>
                )}
              </div>

              <p className="text-xs font-mono text-slate-300 leading-relaxed bg-black/40 p-3 rounded-lg border border-slate-800/80">
                {asset.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>STATUS: ACTIVE</span>
              <button
                onClick={() => handleRemoveAsset(asset.id)}
                className="text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                REMOVE
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
