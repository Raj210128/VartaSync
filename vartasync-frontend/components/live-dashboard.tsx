"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useVartaSync } from "@/hooks/useVartaSync";
import { useVoice } from "@/hooks/useVoice";
import ScoreGauge from "@/components/ScoreGauge";
import TranscriptPanel from "@/components/TranscriptPanel";
import ObjectionMatrix from "@/components/ObjectionMatrix";
import CallSummaryPanel from "@/components/CallSummaryPanel";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface DashboardStats {
  total_leads: number;
  hot_leads: number;
  warm_leads: number;
  cold_leads: number;
  total_calls: number;
  conversion_rate: number;
}

export function LiveDashboard({ onLogout }: { onLogout?: () => void }) {
  const {
    isConnected,
    isCallActive,
    transcript,
    score,
    category,
    objections,
    callSummary,
    handoffTriggered,
    startCall,
    endCall,
    sendMessage,
    sendInterrupt,
  } = useVartaSync();

  const [messageInput, setMessageInput] = useState("");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadLang, setLeadLang] = useState("hindi");
  const [leads, setLeads] = useState<Array<{id: number; name: string; phone: string; language: string; status: string; score: number}>>([]);
  const [activeLeadId, setActiveLeadId] = useState<number | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [showAddLead, setShowAddLead] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  // Voice hook — Web Speech API STT + TTS
  const activeLead = leads.find(l => l.id === activeLeadId);
  const voiceLang = activeLead?.language || "hinglish";

  // Track speaking state via ref to avoid circular dependency
  const isSpeakingRef = useRef(false);

  const handleVoiceTranscript = useCallback((text: string, isFinal: boolean) => {
    // Block sending while AI is speaking — prevents infinite loop
    // (mic picking up TTS output → transcribing → sending back)
    if (isFinal && text.trim() && isCallActive && !isSpeakingRef.current) {
      sendMessage(text.trim());
    }
  }, [isCallActive, sendMessage]);

  const {
    isListening,
    isSpeaking,
    isSupported: voiceSupported,
    interimText,
    toggleListening,
    speak,
    stopSpeaking,
  } = useVoice({
    language: voiceLang,
    continuous: true,
    autoSpeak,
    onTranscript: handleVoiceTranscript,
  });

  // Keep ref in sync with isSpeaking state
  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  // Auto-speak agent responses
  useEffect(() => {
    if (autoSpeak && transcript.length > 0) {
      const last = transcript[transcript.length - 1];
      if (last.speaker === "agent" && last.text) {
        speak(last.text);
      }
    }
  }, [transcript, autoSpeak, speak]);

  // Fetch leads and stats
  useEffect(() => {
    fetchLeads();
    fetchStats();
  }, []);

  // Refresh stats when call ends
  useEffect(() => {
    if (callSummary) {
      fetchLeads();
      fetchStats();
    }
  }, [callSummary]);

  const fetchLeads = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/leads`);
      if (res.ok) setLeads(await res.json());
    } catch (err) { console.error("Failed to fetch leads:", err); }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/dashboard/stats`);
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error("Failed to fetch stats:", err); }
  };

  const handleAddLead = async () => {
    if (!leadName.trim() || !leadPhone.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: leadName, phone: leadPhone, language: leadLang }),
      });
      if (res.ok) {
        setLeadName("");
        setLeadPhone("");
        setShowAddLead(false);
        fetchLeads();
        fetchStats();
      }
    } catch (err) { console.error("Failed to add lead:", err); }
  };

  const handleStartCall = (leadId: number) => {
    setActiveLeadId(leadId);
    startCall(leadId);
  };

  const handleSend = () => {
    if (!messageInput.trim()) return;
    sendMessage(messageInput);
    setMessageInput("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="live-dashboard-root">
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      {/* ── Top Nav ── */}
      <header style={{
        padding: "14px 28px",
        borderBottom: "1px solid var(--border-subtle)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "var(--bg-glass)",
        backdropFilter: "blur(20px)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "var(--radius-md)",
            background: "var(--gradient-brand)", display: "flex",
            alignItems: "center", justifyContent: "center", fontSize: "1.1rem",
          }}>
            ⚡
          </div>
          <div>
            <h1 style={{ fontSize: "1.05rem", fontWeight: 800, background: "var(--gradient-brand)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              VartaSync
            </h1>
            <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              AI Voice Agent Command Center
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {isCallActive && (
            <span className="live-pulse" style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-green)" }}>
              CALL ACTIVE
            </span>
          )}
          {isConnected && (
            <span style={{ fontSize: "0.65rem", color: "var(--accent-green)", display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--accent-green)" }}></span>
              Connected
            </span>
          )}
        </div>
      </header>

      {/* ── Handoff Banner ── */}
      {handoffTriggered && (
        <div className="handoff-banner" style={{ margin: "16px 28px 0" }}>
          🔥 HOT LEAD — READY FOR RM HANDOFF • Score: {score}/100 • Transferring to Senior Relationship Manager...
        </div>
      )}

      {/* ── Main Grid ── */}
      <main style={{ padding: "20px 28px", display: "grid", gridTemplateColumns: "320px 1fr 280px", gap: "20px", maxHeight: "calc(100vh - 70px)" }}>

        {/* ── Left Sidebar: Leads + Stats ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", overflow: "auto" }}>
          {/* Stats Cards */}
          {stats && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {[
                { label: "Total Leads", value: stats.total_leads, color: "var(--accent-purple)" },
                { label: "Calls Made", value: stats.total_calls, color: "var(--accent-cyan)" },
                { label: "Hot Leads", value: stats.hot_leads, color: "var(--accent-red)" },
                { label: "Conv. Rate", value: `${stats.conversion_rate}%`, color: "var(--accent-green)" },
              ].map(({ label, value, color }) => (
                <div key={label} className="glass-card" style={{ padding: "14px", textAlign: "center" }}>
                  <div style={{ fontSize: "0.6rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
                    {label}
                  </div>
                  <div style={{ fontSize: "1.3rem", fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Lead */}
          <div style={{ display: "flex", gap: "8px" }}>
            <button suppressHydrationWarning className="btn-primary" onClick={() => setShowAddLead(!showAddLead)} style={{ flex: 1, fontSize: "0.8rem", padding: "10px" }}>
              + Add Lead
            </button>
          </div>

          {showAddLead && (
            <div className="glass-card animate-scale-in" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <input suppressHydrationWarning className="input-field" placeholder="Lead name" value={leadName} onChange={(e) => setLeadName(e.target.value)} />
              <input suppressHydrationWarning className="input-field" placeholder="Phone number" value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} />
              <select className="input-field" value={leadLang} onChange={(e) => setLeadLang(e.target.value)}
                style={{ cursor: "pointer" }}>
                <option value="hindi">Hindi</option>
                <option value="english">English</option>
                <option value="hinglish">Hinglish</option>
                <option value="tamil">Tamil</option>
                <option value="telugu">Telugu</option>
                <option value="marathi">Marathi</option>
              </select>
              <button suppressHydrationWarning className="btn-primary" onClick={handleAddLead} style={{ fontSize: "0.8rem" }}>Save Lead</button>
            </div>
          )}

          {/* Leads List */}
          <div className="glass-card" style={{ flex: 1, overflow: "auto" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border-subtle)" }}>
              <h3 style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-secondary)" }}>
                Lead Queue ({leads.length})
              </h3>
            </div>
            <div style={{ padding: "8px" }}>
              {leads.length === 0 && (
                <p style={{ textAlign: "center", padding: "24px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  No leads yet. Add one to start.
                </p>
              )}
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  style={{
                    padding: "12px",
                    borderRadius: "var(--radius-md)",
                    border: activeLeadId === lead.id ? "1px solid var(--accent-purple)" : "1px solid transparent",
                    background: activeLeadId === lead.id ? "rgba(139, 92, 246, 0.08)" : "transparent",
                    marginBottom: "4px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{lead.name}</span>
                    <span className={`badge ${lead.status}`} style={{ fontSize: "0.6rem", padding: "2px 8px" }}>
                      {lead.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "8px" }}>
                    📞 {lead.phone} • 🌐 {lead.language}
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      suppressHydrationWarning
                      className="btn-ghost"
                      style={{ flex: 1, fontSize: "0.75rem", padding: "6px" }}
                      onClick={() => handleStartCall(lead.id)}
                      disabled={isCallActive}
                    >
                      {isCallActive && activeLeadId === lead.id ? "📞 In Call..." : "📞 Call"}
                    </button>
                    <a
                      href={`/lead/${lead.id}`}
                      className="btn-ghost"
                      style={{ fontSize: "0.75rem", padding: "6px 10px", textDecoration: "none", textAlign: "center" }}
                    >
                      📋
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Center: Transcript + Input ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", minHeight: 0 }}>
          <TranscriptPanel transcript={transcript} isCallActive={isCallActive} />

          {/* Chat Input + Voice Controls */}
          <div className="glass-card" style={{ padding: "14px", display: "flex", gap: "10px", alignItems: "center" }}>
            {/* Mic Button */}
            {voiceSupported && isCallActive && (
              <button
                suppressHydrationWarning
                onClick={() => { setVoiceMode(!voiceMode); toggleListening(); if (!isListening) sendInterrupt(); }}
                style={{
                  width: "44px", height: "44px", borderRadius: "50%", border: "none",
                  background: isListening ? "var(--accent-red)" : "var(--gradient-brand)",
                  color: "#fff", fontSize: "1.1rem", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: isListening ? "pulse 1.5s infinite" : "none",
                  boxShadow: isListening ? "0 0 20px rgba(239,68,68,0.4)" : "none",
                  transition: "all 0.3s ease",
                }}
                title={isListening ? "Stop listening" : "Start voice input"}
              >
                {isListening ? "⏹" : "🎙"}
              </button>
            )}

            {/* Text input (shows interim voice text when listening) */}
            <input
              suppressHydrationWarning
              ref={inputRef}
              className="input-field"
              style={{ flex: 1 }}
              placeholder={
                isListening ? "Listening... speak now" :
                isCallActive ? "Type or use mic..." : "Start a call first..."
              }
              value={isListening ? interimText : messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!isCallActive || isListening}
            />
            <button
              suppressHydrationWarning
              className="btn-primary"
              onClick={handleSend}
              disabled={!isCallActive || !messageInput.trim() || isListening}
              style={{ padding: "12px 20px", fontSize: "0.85rem" }}
            >
              Send
            </button>

            {/* Speaker toggle */}
            {isCallActive && (
              <button
                suppressHydrationWarning
                onClick={() => { setAutoSpeak(!autoSpeak); if (isSpeaking) stopSpeaking(); }}
                className="btn-ghost"
                style={{ padding: "12px", fontSize: "1rem" }}
                title={autoSpeak ? "Mute TTS" : "Enable TTS"}
              >
                {autoSpeak ? "🔊" : "🔇"}
              </button>
            )}

            {isCallActive && (
              <button
                suppressHydrationWarning
                className="btn-danger"
                onClick={() => { if (isListening) toggleListening(); endCall(); }}
                style={{ padding: "12px 20px", fontSize: "0.85rem" }}
              >
                End Call
              </button>
            )}
          </div>

          {/* Voice Status Bar */}
          {isCallActive && (isListening || isSpeaking) && (
            <div style={{
              display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px",
              background: isListening ? "rgba(239,68,68,0.1)" : "rgba(139,92,246,0.1)",
              borderRadius: "var(--radius-md)", fontSize: "0.75rem",
              border: `1px solid ${isListening ? "rgba(239,68,68,0.2)" : "rgba(139,92,246,0.2)"}`,
            }}>
              <span className="live-pulse" style={{ color: isListening ? "var(--accent-red)" : "var(--accent-purple)" }}>
                {isListening ? "🎙 Listening..." : "🔊 Speaking..."}
              </span>
              {isListening && interimText && (
                <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                  "{interimText}"
                </span>
              )}
            </div>
          )}

          {/* Post-Call Summary */}
          {callSummary && <CallSummaryPanel summary={callSummary} />}
        </div>

        {/* ── Right Sidebar: Score + Objections ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <ScoreGauge score={score} category={category} />
          <ObjectionMatrix objections={objections} />

          {/* Call Info */}
          {isCallActive && activeLeadId && (
            <div className="glass-card" style={{ padding: "16px" }}>
              <h3 style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-secondary)", marginBottom: "10px" }}>
                Active Call
              </h3>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div>📋 Lead ID: <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "var(--text-accent)" }}>#{activeLeadId}</span></div>
                <div>🔌 Status: <span style={{ color: "var(--accent-green)" }}>Connected</span></div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
    </div>
  );
}
