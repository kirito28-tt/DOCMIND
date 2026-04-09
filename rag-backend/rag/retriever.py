from rag.embedder import _get_client
from typing import List, Dict


def retrieve_chunks(doc_id: str, query: str, top_k: int = 4) -> List[Dict]:
    """Retrieve top-k semantically similar chunks for a query."""
    client, ef = _get_client()
    try:
        collection = client.get_collection(name=f"doc_{doc_id}", embedding_function=ef)
    except Exception:
        return []

    results = collection.query(query_texts=[query], n_results=min(top_k, collection.count()))
    docs = results.get("documents", [[]])[0]
    distances = results.get("distances", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]

    # Convert distance to similarity score (ChromaDB returns L2 distance by default)
    output = []
    for i, (doc, dist, meta) in enumerate(zip(docs, distances, metadatas)):
        score = max(0.0, 1.0 - dist)  # normalize
        output.append({
            "text": doc,
            "score": score,
            "index": meta.get("chunk_index", i),
            "doc_id": meta.get("doc_id", doc_id),
        })

    return sorted(output, key=lambda x: x["score"], reverse=True)
