"use client";

import type { CallSummary } from "@/types";

interface CallSummaryPanelProps {
  summary: CallSummary;
}

export default function CallSummaryPanel({ summary }: CallSummaryPanelProps) {
  const nextActionLabel = (action: string) => {
    switch (action) {
      case "handoff_to_rm": return "🔥 Immediate RM Handoff";
      case "whatsapp_followup": return "📱 WhatsApp Follow-up";
      case "nurture_later": return "📋 Log for Nurture";
      default: return action;
    }
  };

  return (
    <div className="glass-card animate-scale-in" style={{ padding: "24px" }}>
      <h3 style={{
        fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase",
        letterSpacing: "0.12em", color: "var(--accent-cyan)", marginBottom: "20px",
        display: "flex", alignItems: "center", gap: "8px"
      }}>
        📊 Post-Call Summary
      </h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
        <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "14px" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
            Duration
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {Math.round(summary.call_duration_seconds || 0)}s
          </div>
        </div>

        <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "14px" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
            Interest Score
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {summary.interest_score}/100
          </div>
        </div>

        <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "14px" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
            Lead Category
          </div>
          <span className={`badge ${summary.lead_category}`}>
            {summary.lead_category === "hot" ? "🔥" : summary.lead_category === "warm" ? "🌤️" : "❄️"} {summary.lead_category?.toUpperCase()}
          </span>
        </div>

        <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "14px" }}>
          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
            Next Action
          </div>
          <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-accent)" }}>
            {nextActionLabel(summary.recommended_next_action)}
          </div>
        </div>
      </div>

      {summary.summary && (
        <div style={{ marginBottom: "16px" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
            Summary
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            {summary.summary}
          </p>
        </div>
      )}

      {summary.objections_raised && summary.objections_raised.length > 0 && (
        <div style={{ marginBottom: "16px" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
            Objections Raised
          </div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {summary.objections_raised.map((obj, i) => (
              <span key={i} style={{
                padding: "3px 10px", background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.2)", borderRadius: "var(--radius-full)",
                fontSize: "0.7rem", color: "#fcd34d"
              }}>
                {obj.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {summary.key_quotes && summary.key_quotes.length > 0 && (
        <div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" }}>
            Key Quotes
          </div>
          {summary.key_quotes.map((quote, i) => (
            <div key={i} style={{
              padding: "10px 14px", background: "var(--bg-secondary)",
              borderLeft: "3px solid var(--accent-purple)", borderRadius: "0 var(--radius-sm) var(--radius-sm) 0",
              fontSize: "0.8rem", color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "8px"
            }}>
              &ldquo;{quote}&rdquo;
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
