import chromadb
from chromadb.utils import embedding_functions
from typing import List
import os

CHROMA_PATH = os.getenv("CHROMA_PATH", "./chroma")

# Use OpenAI embeddings (swap to sentence-transformers for local/free)
_client = None
_ef = None

def _get_client():
    global _client, _ef
    if _client is None:
        _client = chromadb.PersistentClient(path=CHROMA_PATH)
        api_key = os.getenv("OPENAI_API_KEY")
        if api_key:
            _ef = embedding_functions.OpenAIEmbeddingFunction(
                api_key=api_key, model_name="text-embedding-3-small"
            )
        else:
            # Fallback: free local embeddings
            _ef = embedding_functions.SentenceTransformerEmbeddingFunction(
                model_name="all-MiniLM-L6-v2"
            )
    return _client, _ef


def embed_chunks(doc_id: str, doc_name: str, chunks: List[str]) -> int:
    """Embed chunks and store in ChromaDB collection."""
    client, ef = _get_client()
    collection = client.get_or_create_collection(
        name=f"doc_{doc_id}",
        embedding_function=ef,
        metadata={"doc_name": doc_name},
    )
    ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [{"doc_id": doc_id, "doc_name": doc_name, "chunk_index": i} for i in range(len(chunks))]
    collection.upsert(documents=chunks, ids=ids, metadatas=metadatas)
    return len(chunks)


def delete_doc(doc_id: str):
    """Delete a document's ChromaDB collection."""
    client, _ = _get_client()
    try:
        client.delete_collection(f"doc_{doc_id}")
    except Exception:
        pass
