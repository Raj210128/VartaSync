"use client";

import { useRef, useEffect } from "react";
import type { TranscriptEntry } from "@/types";

interface TranscriptPanelProps {
  transcript: TranscriptEntry[];
  isCallActive: boolean;
}

export default function TranscriptPanel({ transcript, isCallActive }: TranscriptPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  return (
    <div className="glass-card" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-secondary)" }}>
          Live Transcript
        </h3>
        {isCallActive && (
          <span className="live-pulse" style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-green)" }}>
            LIVE
          </span>
        )}
      </div>

      <div className="transcript-container" style={{ flex: 1 }}>
        {transcript.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>🎙️</div>
            <p style={{ fontSize: "0.85rem" }}>Start a call to see the live transcript</p>
          </div>
        )}

        {transcript.map((entry, idx) => (
          <div key={idx} className={`transcript-msg ${entry.speaker}`}>
            <div style={{ fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px", opacity: 0.7 }}>
              {entry.speaker === "user" ? "👤 Lead" : "🤖 VartaSync"}
            </div>
            {entry.text}
          </div>
        ))}

        {isCallActive && transcript.length > 0 && transcript[transcript.length - 1].speaker === "user" && (
          <div className="transcript-msg agent" style={{ opacity: 0.6 }}>
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
