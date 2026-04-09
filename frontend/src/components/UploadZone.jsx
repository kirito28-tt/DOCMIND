import { useState, useRef } from "react";
import axios from "axios";

const FILE_SERVICE = process.env.REACT_APP_FILE_SERVICE_URL || "http://localhost:4000";

const ICONS = ["📘", "📗", "📙", "📕", "📓"];

export default function UploadZone({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const { data } = await axios.post(`${FILE_SERVICE}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUpload({ ...data, icon: ICONS[Math.floor(Math.random() * ICONS.length)] });
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed");
    }
    setUploading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="upload-section">
      <div className="section-label">⬆ Upload Document</div>
      <div
        className={`upload-zone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? (
          <div>⏳ Indexing…</div>
        ) : (
          <>
            <div className="upload-icon">📎</div>
            <div className="upload-text">Drop PDF, DOCX, or TXT</div>
            <div className="upload-sub">or click to browse</div>
          </>
        )}
        <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" style={{ display: "none" }}
          onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
      </div>
      {error && <div className="upload-error">⚠ {error}</div>}
    </div>
  );
}
