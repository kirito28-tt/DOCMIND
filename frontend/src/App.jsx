import { useState } from "react";
import DocumentLibrary from "./components/DocumentLibrary";
import ChatInterface from "./components/ChatInterface";
import UploadZone from "./components/UploadZone";
import ChunkPanel from "./components/ChunkPanel";
import "./App.css";

export default function App() {
  const [docs, setDocs] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeChunks, setActiveChunks] = useState([]);
  const [showChunks, setShowChunks] = useState(true);

  const handleUpload = (doc) => {
    setDocs((prev) => [...prev, doc]);
    setActiveDoc(doc);
    setMessages([]);
    setActiveChunks([]);
  };

  const handleSelectDoc = (doc) => {
    setActiveDoc(doc);
    setMessages([]);
    setActiveChunks([]);
  };

  const handleAnswer = (msg) => {
    setMessages((prev) => [...prev, msg]);
    if (msg.sources) setActiveChunks(msg.sources.map((s) => s.chunk_index));
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">🧠 <span>DocMind</span></div>
        <div className="pills">
          <span className="pill">⚡ RAG Engine</span>
          <span className="pill">🔍 Semantic Search</span>
          <span className="pill">🤖 LLM Powered</span>
        </div>
      </header>

      <div className="body">
        <aside className="sidebar">
          <UploadZone onUpload={handleUpload} />
          <DocumentLibrary docs={docs} activeDoc={activeDoc} onSelect={handleSelectDoc} />
        </aside>

        <main className="main">
          {activeDoc ? (
            <>
              <div className="doc-header">
                <span className="doc-icon">{activeDoc.icon || "📄"}</span>
                <div>
                  <div className="doc-title">{activeDoc.doc_name}</div>
                  <div className="doc-meta">{activeDoc.chunks_count} chunks indexed</div>
                </div>
                <button className="toggle-btn" onClick={() => setShowChunks((p) => !p)}>
                  {showChunks ? "Hide" : "Show"} Chunks
                </button>
              </div>

              <div className="content-row">
                <ChatInterface
                  activeDoc={activeDoc}
                  messages={messages}
                  setMessages={setMessages}
                  onAnswer={handleAnswer}
                />
                {showChunks && (
                  <ChunkPanel docId={activeDoc.doc_id} activeChunks={activeChunks} />
                )}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🧠</div>
              <h2>Upload or select a document</h2>
              <p>DocMind will index it and let you ask anything using RAG.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
