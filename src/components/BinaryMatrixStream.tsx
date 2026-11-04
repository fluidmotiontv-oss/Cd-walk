import React, { useEffect, useRef } from 'react';

export const BinaryMatrixStream: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const fontSize = 12;
    const columns = 20;
    const drops: number[] = new Array(columns).fill(0).map(() => Math.floor(Math.random() * -30));
    const chars = ['I', 'O', 'I', 'O', 'I'];

    const draw = () => {
      animId = requestAnimationFrame(draw);
      ctx.fillStyle = 'rgba(5, 7, 12, 0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * (canvas.width / columns);
        const y = drops[i] * fontSize;

        ctx.fillStyle = text === 'I' ? '#00f3ff' : '#f59e0b';
        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.8;
      }
    };
    draw();

    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden rounded-xl border border-cyan-500/20 bg-[#05070c]/90 backdrop-blur-md">
      <canvas ref={canvasRef} className="w-full h-full absolute inset-0" width={300} height={220} />
      <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none z-10 bg-black/60 px-2 py-0.5 rounded">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">
          I & O BINARY STREAM
        </span>
      </div>
    </div>
  );
};
