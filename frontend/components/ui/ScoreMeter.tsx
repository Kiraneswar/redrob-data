"use client";
import React from 'react';

interface ScoreMeterProps {
  score: number; // 0 to 100
  size?: number; // width/height in px
  strokeWidth?: number;
  label?: string;
  className?: string;
}

export default function ScoreMeter({
  score,
  size = 64,
  strokeWidth = 6,
  label,
  className = '',
}: ScoreMeterProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  const getScoreColor = (val: number) => {
    if (val >= 85) return "#10b981"; // Emerald
    if (val >= 70) return "#C29F78"; // Sandy Gold
    if (val >= 50) return "#f59e0b"; // Amber
    return "#ef4444"; // Rose
  };

  return (
    <div className={`inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(194, 159, 120, 0.2)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getScoreColor(clampedScore)}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <span className="absolute text-xs font-black text-stone-900">
          {Math.round(clampedScore)}%
        </span>
      </div>
      {label && <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 mt-1">{label}</span>}
    </div>
  );
}
