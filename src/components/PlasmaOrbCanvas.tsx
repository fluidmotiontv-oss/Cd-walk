import React, { useEffect, useRef } from 'react';

interface PlasmaOrbCanvasProps {
  frequencyHz?: number;
  isAudioPlaying?: boolean;
}

export const PlasmaOrbCanvas: React.FC<PlasmaOrbCanvasProps> = ({
  frequencyHz = 432,
  isAudioPlaying = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const draw = () => {
      animId = requestAnimationFrame(draw);
      time += isAudioPlaying ? 0.05 : 0.025;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const baseRadius = Math.min(w, h) * 0.28;

      ctx.clearRect(0, 0, w, h);

      const bgGlow = ctx.createRadialGradient(cx, cy, 5, cx, cy, baseRadius * 1.8);
      bgGlow.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
      bgGlow.addColorStop(0.5, 'rgba(6, 182, 212, 0.1)');
      bgGlow.addColorStop(1, 'rgba(5, 7, 12, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const layers = 4;
      for (let l = 0; l < layers; l++) {
        ctx.beginPath();
        const numPoints = 90;
        const layerTime = time + l * 0.5;
        for (let i = 0; i <= numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const freqMod = (frequencyHz / 432) * 4;
          const offset = Math.sin(angle * freqMod + layerTime) * 10 + Math.cos(angle * 6 - layerTime) * 6;
          const r = baseRadius * (0.75 + l * 0.1) + offset;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (l === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        } else if (l === 1) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.6)';
        } else {
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          continue;
        }
        ctx.fill();
      }
    };
    draw();

    return () => cancelAnimationFrame(animId);
  }, [frequencyHz, isAudioPlaying]);

  return (
    <div className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden rounded-xl border border-emerald-500/20 bg-[#070b14]/80 backdrop-blur-md">
      <canvas ref={canvasRef} className="w-full h-full absolute inset-0" width={300} height={220} />
      <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none z-10">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
          432Hz PLASMA ORB
        </span>
      </div>
    </div>
  );
};
