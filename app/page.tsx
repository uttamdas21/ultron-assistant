"use client";

import React, { useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function HomePage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hey! I am Ultron. How can I help you today?",
    },
  ]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      const replyText =
        data?.reply ||
        (data?.error ? JSON.stringify(data.error) : "No reply generated.");

      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: err?.message || "Request failed." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSpeak(text: string, index: number) {
    if (speakingIndex !== null) return;
    setSpeakingIndex(index);
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        const errText = await res.text();
        alert(errText || "Voice synthesis failed.");
        return;
      }
      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setSpeakingIndex(null);
      };
      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setSpeakingIndex(null);
      };
      await audio.play();
    } catch (err: any) {
      alert(err?.message || "Unable to play voice.");
      setSpeakingIndex(null);
    } finally {
      // keep speakingIndex reset handled by audio events or fallback
    }
  }

  return (
    <main className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-between p-4 max-w-2xl mx-auto">
      <header className="py-3 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-wide text-white">
          ULTRON AI
        </h1>
        <p className="text-xs text-slate-400">
          Personal Assistant · Gemini + ElevenLabs
        </p>
      </header>

      <section className="flex-1 py-4 space-y-4 overflow-y-auto">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-4 border ${
              msg.role === "assistant"
                ? "bg-[#111827] border-slate-800"
                : "bg-[#172033] border-slate-700"
            }`}
          >
            <div className="text-[11px] uppercase tracking-wider text-slate-400 mb-1">
              {msg.role === "assistant" ? "ULTRON" : "YOU"}
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {msg.text}
            </div>
            {msg.role === "assistant" && (
              <button
                type="button"
                onClick={() => handleSpeak(msg.text, idx)}
                disabled={speakingIndex === idx}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-medium"
              >
                <span>🔊</span>
                <span>{speakingIndex === idx ? "Speaking..." : "Speak"}</span>
              </button>
            )}
          </div>
        ))}

        {loading && (
          <div className="text-sm text-slate-400 px-1">
            Ultron is thinking...
          </div>
        )}
      </section>

      <form
        onSubmit={handleSend}
        className="pt-3 pb-2 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Ultron anything..."
          className="flex-1 rounded-xl bg-[#111827] border border-slate-700 px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white"
        >
          Send
        </button>
      </form>
    </main>
  );
}
