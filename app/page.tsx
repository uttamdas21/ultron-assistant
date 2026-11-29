"use client";
import React, { useState } from "react";

type Msg = { role: "user" | "ultron"; text: string };

export default function HomePage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "ultron", text: "Hey! I am Ultron. How can I help you today?" },
  ]);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });
      const data = await res.json();
      const replyText = data.reply || data.error || "No response";
      setMessages((prev) => [...prev, { role: "ultron", text: replyText }]);
    } catch {
      setMessages((prev) => [...prev, { role: "ultron", text: "Error contacting Ultron API." }]);
    } finally {
      setLoading(false);
    }
  }

  async function speakText(text: string) {
    if (speaking) return;
    setSpeaking(true);
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("Voice failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => setSpeaking(false);
      await audio.play();
    } catch {
      setSpeaking(false);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: 16, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>ULTRON AI</h1>
      <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 0, marginBottom: 16 }}>
        Personal Assistant • Gemini + ElevenLabs
      </p>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, overflowY: "auto", marginBottom: 16 }}>
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              padding: 12,
              borderRadius: 10,
              backgroundColor: m.role === "user" ? "#1e293b" : "#111827",
              border: "1px solid #1f2937",
            }}
          >
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
              {m.role === "user" ? "YOU" : "ULTRON"}
            </div>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{m.text}</div>
            {m.role === "ultron" && (
              <button
                type="button"
                onClick={() => speakText(m.text)}
                disabled={speaking}
                style={{
                  marginTop: 8,
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "none",
                  backgroundColor: "#2563eb",
                  color: "#fff",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {speaking ? "Speaking..." : "🔊 Speak"}
              </button>
            )}
          </div>
        ))}
        {loading && <div style={{ color: "#94a3b8", fontSize: 13 }}>Ultron is thinking...</div>}
      </div>

      <form onSubmit={sendMessage} style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Ultron anything..."
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 8,
            border: "1px solid #334155",
            backgroundColor: "#0f172a",
            color: "#f8fafc",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px 18px",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#16a34a",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
