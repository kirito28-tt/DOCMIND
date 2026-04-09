import { useState, useRef, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function ChatInterface({ activeDoc, messages, setMessages, onAnswer }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  const send = async () => {
    if (!input.trim() || loading || !activeDoc) return;
    const question = input.trim();
    setInput("");
    setLoading(true);

    const userMsg = { role: "user", text: question, id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const { data } = await axios.post(`${API}/query`, {
        doc_id: activeDoc.doc_id,
        doc_name: activeDoc.doc_name,
        question,
        top_k: 4,
      });
      const botMsg = {
        role: "bot",
        text: data.answer,
        sources: data.sources,
        confidence: data.confidence,
        id: Date.now() + 1,
      };
      onAnswer(botMsg);
    } catch (err) {
      onAnswer({ role: "bot", text: "⚠️ Error: " + (err.response?.data?.detail || err.message), id: Date.now() + 1 });
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const confidenceLabel = (score) => {
    if (score > 0.6) return { label: "✓ High confidence", color: "#00e5a0" };
    if (score > 0.35) return { label: "~ Medium confidence", color: "#ffb547" };
    return { label: "⚠ Low confidence", color: "#ff5e7d" };
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-area" ref={chatRef}>
        {messages.length === 0 && (
          <div className="chat-empty">
            <p>💬 Ask anything about <strong>{activeDoc?.doc_name}</strong></p>
            <div className="suggestions">
              {["Summarize this document", "What are the key points?", "Explain the main concept"].map((q) => (
                <button key={q} className="suggestion-btn" onClick={() => setInput(q)}>{q}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`msg msg-${msg.role}`}>
            {msg.role === "bot" && (
              <div className="msg-header">
                <span className="bot-label">🧠 DocMind</span>
                {msg.confidence !== undefined && (
                  <span style={{ color: confidenceLabel(msg.confidence).color, fontSize: 12 }}>
                    {confidenceLabel(msg.confidence).label}
                  </span>
                )}
              </div>
            )}
            <div className="msg-text">{msg.text}</div>
            {msg.sources?.length > 0 && (
              <div className="sources">
                <span className="sources-label">Retrieved chunks:</span>
                {msg.sources.map((s, i) => (
                  <span key={i} className="source-tag">
                    📌 Chunk {s.chunk_index + 1} · {(s.score * 100).toFixed(0)}%
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="msg msg-bot">
            <div className="msg-header"><span className="bot-label">🧠 DocMind</span></div>
            <div className="typing"><span /><span /><span /></div>
          </div>
        )}
      </div>

      <div className="input-row">
        <textarea
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={`Ask about "${activeDoc?.doc_name}"…`}
          rows={1}
        />
        <button className="send-btn" onClick={send} disabled={!input.trim() || loading}>
          {loading ? "…" : "Ask →"}
        </button>
      </div>
    </div>
  );
}
