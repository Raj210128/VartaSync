"use client";

import type { ObjectionStatus } from "@/types";

interface ObjectionMatrixProps {
  objections: ObjectionStatus;
}

const OBJECTION_LABELS: { key: keyof ObjectionStatus; label: string; icon: string }[] = [
  { key: "existing_broker", label: "Already Has Broker", icon: "🏦" },
  { key: "no_contacts", label: "Not Enough Contacts", icon: "👥" },
  { key: "support_concern", label: "Client Support Worry", icon: "🛟" },
  { key: "trust", label: "Is Rupeezy Trustworthy?", icon: "🔒" },
  { key: "delay", label: "Will Think About It", icon: "⏳" },
];

export default function ObjectionMatrix({ objections }: ObjectionMatrixProps) {
  const resolvedCount = Object.values(objections).filter(Boolean).length;

  return (
    <div className="glass-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <h3 style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--text-secondary)" }}>
          Objection Matrix
        </h3>
        <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent-green)", fontFamily: "'JetBrains Mono', monospace" }}>
          {resolvedCount}/5
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {OBJECTION_LABELS.map(({ key, label, icon }) => (
          <div
            key={key}
            className={`objection-item ${objections[key] ? "resolved" : ""}`}
          >
            <div className="objection-check">
              {objections[key] && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span style={{ fontSize: "0.8rem" }}>
              {icon} {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
