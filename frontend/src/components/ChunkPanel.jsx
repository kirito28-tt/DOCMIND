export default function ChunkPanel({ activeChunks }) {
  return (
    <div className="chunk-panel">
      <div className="chunk-panel-header">
        <div className="section-label">🔍 Retrieved Chunks</div>
        <div className="chunk-count">
          {activeChunks.length > 0 ? `${activeChunks.length} retrieved` : "Ask a question"}
        </div>
      </div>
      <div className="chunk-list">
        {activeChunks.length === 0 ? (
          <div className="chunk-empty">Chunks will appear here after your first query</div>
        ) : (
          activeChunks.map((idx, i) => (
            <div key={i} className="chunk-card active">
              <div className="chunk-label">● CHUNK {idx + 1} · RETRIEVED</div>
              <div className="chunk-rank">Rank #{i + 1} by relevance</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
