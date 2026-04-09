const express = require("express");
const multer = require("multer");
const cors = require("cors");
const axios = require("axios");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 4000;
const RAG_BACKEND = process.env.RAG_BACKEND_URL || "http://localhost:8000";

app.use(cors());
app.use(express.json());

// ── Multer upload config ──────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".docx", ".txt"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`Unsupported file type: ${ext}`));
  },
});

// ── Text chunking ─────────────────────────────────────────────────────────────
function chunkText(text, chunkSize = 500, overlap = 50) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  let i = 0;
  while (i < words.length) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
    i += chunkSize - overlap;
  }
  return chunks;
}

// ── Parsers ───────────────────────────────────────────────────────────────────
async function extractText(filePath, mimetype, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  if (ext === ".txt") {
    return fs.readFileSync(filePath, "utf-8");
  }
  if (ext === ".pdf") {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text;
  }
  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }
  throw new Error(`Unsupported extension: ${ext}`);
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok", service: "file-service" }));

app.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const docId = uuidv4();
  const docName = path.basename(req.file.originalname, path.extname(req.file.originalname));
  const filePath = req.file.path;

  try {
    // 1. Extract text
    const rawText = await extractText(filePath, req.file.mimetype, req.file.originalname);
    if (!rawText.trim()) throw new Error("Could not extract text from file.");

    // 2. Chunk
    const chunks = chunkText(rawText, 500, 50);

    // 3. Send to RAG backend for embedding
    await axios.post(`${RAG_BACKEND}/ingest`, { doc_id: docId, doc_name: docName, chunks });

    // 4. Cleanup temp file
    fs.unlinkSync(filePath);

    res.json({
      doc_id: docId,
      doc_name: docName,
      chunks_count: chunks.length,
      char_count: rawText.length,
      status: "indexed",
    });
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`📎 File service running on port ${PORT}`));
