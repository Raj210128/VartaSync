"use client";

import { useMemo } from "react";

interface ScoreGaugeProps {
  score: number;
  category: "hot" | "warm" | "cold";
}

export default function ScoreGauge({ score, category }: ScoreGaugeProps) {
  const circumference = 2 * Math.PI * 70; // radius = 70
  const offset = circumference - (score / 100) * circumference;

  const categoryConfig = useMemo(() => {
    switch (category) {
      case "hot":
        return { label: "HOT", emoji: "🔥", gradientId: "gradientHot", color: "#ef4444" };
      case "warm":
        return { label: "WARM", emoji: "🌤️", gradientId: "gradientWarm", color: "#f59e0b" };
      case "cold":
      default:
        return { label: "COLD", emoji: "❄️", gradientId: "gradientCold", color: "#3b82f6" };
    }
  }, [category]);

  return (
    <div className="glass-card" style={{ padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      <h3 style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--text-secondary)", marginBottom: "8px" }}>
        Lead Score
      </h3>
      <div className="score-gauge">
        <svg width="180" height="180" viewBox="0 0 180 180">
          <defs>
            <linearGradient id="gradientHot" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="gradientWarm" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
            <linearGradient id="gradientCold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <circle className="gauge-track" cx="90" cy="90" r="70" />
          <circle
            className={`gauge-fill ${category}`}
            cx="90"
            cy="90"
            r="70"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 8px ${categoryConfig.color}66)` }}
          />
        </svg>
        <div className="score-value">
          <span className="score-number" style={{ color: categoryConfig.color }}>
            {score}
          </span>
          <span className="score-label" style={{ color: categoryConfig.color }}>
            {categoryConfig.emoji} {categoryConfig.label}
          </span>
        </div>
      </div>
    </div>
  );
}
