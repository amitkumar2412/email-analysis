"use client";

import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../lib/api";

const GREETING = "Hi! Ask me about email volume, categories, priorities, sentiment, or specific users.";

function RobotIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="16" y1="10" x2="16" y2="4" stroke="#eafff5" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="32" y1="10" x2="32" y2="4" stroke="#eafff5" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="16" cy="4" r="2.5" fill="#22c58b" />
      <circle cx="32" cy="4" r="2.5" fill="#22c58b" />
      <circle cx="10" cy="26" r="4" fill="#22c58b" />
      <circle cx="38" cy="26" r="4" fill="#22c58b" />
      <rect x="8" y="12" width="32" height="26" rx="13" fill="#22c58b" />
      <rect x="12" y="16" width="24" height="18" rx="9" fill="#f4fbf8" />
      <ellipse cx="19" cy="25" rx="2.2" ry="2.8" fill="#12203f" />
      <ellipse cx="29" cy="25" rx="2.2" ry="2.8" fill="#12203f" />
      <path d="M20 30c1.2 1.4 6.8 1.4 8 0" stroke="#12203f" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function CloseIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 6l12 12M18 6L6 18" stroke="#eafff5" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: GREETING, greeting: true }]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const history = messages.filter((m) => !m.greeting).map(({ role, content }) => ({ role, content }));
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const { reply } = await sendChatMessage(text, history);
      setMessages((cur) => [...cur, { role: "assistant", content: reply }]);
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || "Something went wrong.";
      setMessages((cur) => [...cur, { role: "assistant", content: detail, error: true }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className="flex w-80 flex-col overflow-hidden rounded-lg border shadow-xl sm:w-96"
          style={{ background: "var(--surface)", borderColor: "var(--border)", maxHeight: "70vh" }}
        >
          <div
            className="flex items-center gap-2 border-b px-4 py-3"
            style={{ borderColor: "var(--border)" }}
          >
            <RobotIcon className="h-6 w-6" />
            <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Email Assistant
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3" style={{ minHeight: 200 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                className="max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm"
                style={
                  m.role === "user"
                    ? { marginLeft: "auto", background: "#2a78d6", color: "#fff" }
                    : {
                        background: "var(--gridline)",
                        color: m.error ? "#d03b3b" : "var(--text-primary)",
                      }
                }
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div
                className="max-w-[85%] rounded-lg px-3 py-2 text-sm"
                style={{ background: "var(--gridline)", color: "var(--text-muted)" }}
              >
                Thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t p-3" style={{ borderColor: "var(--border)" }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your emails…"
              className="flex-1 rounded-md border px-2 py-1.5 text-sm"
              style={{ borderColor: "var(--border)", background: "var(--page)", color: "var(--text-primary)" }}
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              style={{ background: "#2a78d6" }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
        className="flex h-14 w-14 items-center justify-center rounded-full shadow-lg"
        style={{ background: "#1c2b52" }}
      >
        {open ? <CloseIcon className="h-6 w-6" /> : <RobotIcon className="h-8 w-8" />}
      </button>
    </div>
  );
}
