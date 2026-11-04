import React from 'react';

interface ThermalSparklineProps {
  data: number[];
  width?: number;
  height?: number;
  lineColor?: string;
}

export const ThermalSparkline: React.FC<ThermalSparklineProps> = ({
  data,
  width = 130,
  height = 30,
  lineColor = '#f59e0b',
}) => {
  if (!data || data.length === 0) return null;

  const points = data.length === 1 ? [data[0], data[0]] : data;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min === 0 ? 1 : max - min;

  const stepX = width / (points.length - 1 || 1);
  const coords = points.map((val, idx) => {
    const x = idx * stepX;
    const normalizedY = (val - min) / range;
    const y = height - 4 - normalizedY * (height - 8);
    return { x, y };
  });

  const linePath = coords.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x.toFixed(1)},${pt.y.toFixed(1)}` : `${acc} L ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }, '');

  const latestPoint = coords[coords.length - 1];
  const latestValue = points[points.length - 1];

  return (
    <div className="flex items-center gap-2">
      <svg width={width} height={height} className="overflow-visible">
        <path d={linePath} fill="none" stroke={lineColor} strokeWidth="1.8" strokeLinecap="round" />
        {latestPoint && (
          <circle cx={latestPoint.x} cy={latestPoint.y} r="2.5" fill="#ffffff" stroke={lineColor} strokeWidth="1" />
        )}
      </svg>
      <span className="text-[10px] font-mono text-amber-300 font-bold">{latestValue.toFixed(1)}°C</span>
    </div>
  );
};
