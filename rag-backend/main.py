from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

from rag.embedder import embed_chunks
from rag.retriever import retrieve_chunks
from rag.chain import generate_answer
from db.session import init_db, save_message, get_history

app = FastAPI(title="DocMind RAG Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    init_db()

# ── Models ────────────────────────────────────────────────────────────────────

class IngestRequest(BaseModel):
    doc_id: str
    doc_name: str
    chunks: List[str]

class QueryRequest(BaseModel):
    doc_id: str
    doc_name: str
    question: str
    session_id: Optional[str] = "default"
    top_k: int = 4

class QueryResponse(BaseModel):
    answer: str
    sources: List[dict]
    confidence: float
    session_id: str

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "rag-backend"}


@app.post("/ingest")
async def ingest(req: IngestRequest):
    """Receive chunks from file-service, embed and store in ChromaDB."""
    try:
        count = embed_chunks(req.doc_id, req.doc_name, req.chunks)
        return {"doc_id": req.doc_id, "chunks_indexed": count, "status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/query", response_model=QueryResponse)
async def query(req: QueryRequest):
    """Retrieve relevant chunks and generate a grounded answer."""
    try:
        results = retrieve_chunks(req.doc_id, req.question, top_k=req.top_k)
        if not results:
            raise HTTPException(status_code=404, detail="No indexed content found for this document.")

        context = "\n\n".join([f"[Chunk {i+1}] {r['text']}" for i, r in enumerate(results)])
        answer = generate_answer(req.question, context, req.doc_name)
        confidence = sum(r["score"] for r in results) / len(results)

        save_message(req.session_id, req.doc_id, "user", req.question)
        save_message(req.session_id, req.doc_id, "assistant", answer)

        return QueryResponse(
            answer=answer,
            sources=[{"chunk_index": r["index"], "text": r["text"][:120], "score": round(r["score"], 3)} for r in results],
            confidence=round(confidence, 3),
            session_id=req.session_id,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/sessions/{session_id}")
def get_session_history(session_id: str):
    """Fetch chat history for a session."""
    return {"session_id": session_id, "messages": get_history(session_id)}


@app.delete("/documents/{doc_id}")
def delete_document(doc_id: str):
    """Remove a document's vectors from ChromaDB."""
    from rag.embedder import delete_doc
    delete_doc(doc_id)
    return {"doc_id": doc_id, "status": "deleted"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
