<<<<<<< HEAD
# 🧠 DocMind — Full-Stack RAG Document Intelligence Platform

> Upload any document. Ask anything. Get grounded, cited answers — powered by RAG.

[![Python](https://img.shields.io/badge/Python-3.11-blue)](https://python.org)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20-green)](https://nodejs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688)](https://fastapi.tiangolo.com)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-0.5-orange)](https://chromadb.ai)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)](https://docker.com)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER (Browser)                           │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP
┌─────────────────────▼───────────────────────────────────────────┐
│              React.js Frontend  (Port 3000)                     │
│  DocumentLibrary │ ChatInterface │ UploadZone │ ChunkPanel       │
└────────┬─────────────────────────────────┬────────────────────-─┘
         │ File Upload                      │ Query
┌────────▼────────────┐          ┌──────────▼──────────────────────┐
│  Node.js / Express  │          │     FastAPI RAG Backend          │
│  File Service       │  chunks  │     (Port 8000)                  │
│  (Port 4000)        ├─────────►│                                  │
│                     │          │  /ingest → ChromaDB embed        │
│  • pdf-parse        │          │  /query  → retrieve + LLM        │
│  • mammoth (docx)   │          │  /sessions → chat history        │
│  • text chunking    │          └──────────┬──────────────────────-┘
└─────────────────────┘                     │
                               ┌────────────▼──────────┐
                               │  ChromaDB Vector Store │
                               │  PostgreSQL (history)  │
                               └───────────────────────-┘
```

## RAG Pipeline

```
Document Upload
      │
      ▼
[Node.js] Extract text (PDF/DOCX/TXT)
      │
      ▼
[Node.js] Chunk text (500 words, 50 overlap)
      │
      ▼
[FastAPI] Embed chunks → OpenAI text-embedding-3-small
      │
      ▼
[ChromaDB] Store vectors + metadata
      │
   (Query)
      │
      ▼
[FastAPI] Embed query → Cosine similarity search
      │
      ▼
[FastAPI] Top-K chunks → LangChain prompt → GPT-4o-mini
      │
      ▼
Answer + Source citations + Confidence score → React UI
```

## Features

- 📎 Upload **PDF, DOCX, TXT** — auto-parsed and indexed
- 🔍 **Semantic retrieval** with cosine similarity (ChromaDB)
- 📌 **Source citations** on every answer with match %
- 📊 **Confidence scoring** (High / Medium / Low)
- 💬 **Chat history** persisted in PostgreSQL
- 🗄️ **Document library** with per-doc sessions
- 🐳 One-command Docker deployment

## Quick Start

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/docmind.git
cd docmind

# 2. Configure
cp .env.example .env
# Edit .env → add OPENAI_API_KEY

# 3. Run everything
docker-compose up --build

# App: http://localhost:3000
# API docs: http://localhost:8000/docs
# File service: http://localhost:4000
```

## Manual Setup (without Docker)

```bash
# RAG Backend
cd rag-backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# File Service
cd file-service
npm install
npm run dev   # Port 4000

# Frontend
cd frontend
npm install
npm start     # Port 3000
```

## API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/ingest` | POST | Embed and index document chunks |
| `/query` | POST | RAG query → answer + sources |
| `/sessions/{id}` | GET | Fetch chat history |
| `/documents/{id}` | DELETE | Remove document vectors |
| `/health` | GET | Service health check |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Axios |
| File Service | Node.js, Express, pdf-parse, mammoth |
| RAG Backend | Python, FastAPI, LangChain |
| Embeddings | OpenAI text-embedding-3-small |
| Vector Store | ChromaDB |
| LLM | GPT-4o-mini via LangChain |
| Database | PostgreSQL (SQLAlchemy) |
| DevOps | Docker, Docker Compose |

## Project Structure

```
docmind/
├── frontend/               # React.js UI
│   └── src/components/
│       ├── ChatInterface.jsx
│       ├── DocumentLibrary.jsx
│       ├── UploadZone.jsx
│       └── ChunkPanel.jsx
├── file-service/           # Node.js file parser
│   ├── index.js
│   └── package.json
├── rag-backend/            # Python RAG engine
│   ├── main.py
│   ├── rag/
│   │   ├── embedder.py
│   │   ├── retriever.py
│   │   └── chain.py
│   └── db/session.py
├── docker-compose.yml
└── .env.example
```

## Environment Variables

```env
OPENAI_API_KEY=sk-...
POSTGRES_USER=docmind
POSTGRES_PASSWORD=secret
POSTGRES_DB=docmind
DATABASE_URL=postgresql://docmind:secret@postgres:5432/docmind
```

---

Built by **Kartikay Tomar** · B.Tech CS&IT, KIET Group of Institutions
=======
# DOCMIND
DocMind — Full-Stack RAG Document Intelligence Platform
>>>>>>> 4eb5bd03c3e9941fb1f46417092a740801413ccd
