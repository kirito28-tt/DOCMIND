// DocumentLibrary.jsx
export function DocumentLibrary({ docs, activeDoc, onSelect }) {
  return (
    <div className="library-section">
      <div className="section-label">📂 Document Library</div>
      {docs.length === 0 ? (
        <div className="library-empty">No documents yet</div>
      ) : (
        docs.map((doc) => (
          <div
            key={doc.doc_id}
            className={`doc-card ${activeDoc?.doc_id === doc.doc_id ? "active" : ""}`}
            onClick={() => onSelect(doc)}
          >
            <span className="doc-card-icon">{doc.icon || "📄"}</span>
            <div className="doc-card-info">
              <div className="doc-card-name">{doc.doc_name}</div>
              <div className="doc-card-meta">{doc.chunks_count} chunks</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default DocumentLibrary;
