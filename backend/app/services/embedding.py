import numpy as np
from typing import List
from app.config import settings

# Configure Google GenAI SDK if key is set
if settings.GEMINI_API_KEY:
    import google.generativeai as genai
    genai.configure(api_key=settings.GEMINI_API_KEY)

def get_embedding(text: str) -> List[float]:
    """
    Generates embedding vector for a given text using Google GenAI API.
    If offline or API key is not present, generates a mock vector based on character features.
    """
    if not settings.GEMINI_API_KEY:
        # Offline mode fallback: deterministic mock embedding based on character histogram
        vec = np.zeros(128) # 128-dim mock vector
        text_lower = text.lower()
        for idx, char in enumerate("abcdefghijklmnopqrstuvwxyz"):
            count = text_lower.count(char)
            vec[idx % 128] += count
            vec[(idx * 3) % 128] += count * 0.5
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()
        
    try:
        response = genai.embed_content(
            model="models/text-embedding-004",
            content=text,
            task_type="retrieval_document"
        )
        return response['embedding']
    except Exception as e:
        print(f"Error calling Gemini Embedding API: {e}. Falling back to offline embedding.")
        # Fallback to local feature vector
        vec = np.zeros(128)
        text_lower = text.lower()
        for idx, char in enumerate("abcdefghijklmnopqrstuvwxyz"):
            count = text_lower.count(char)
            vec[idx % 128] += count
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()

def calculate_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """
    Computes cosine similarity between two vector lists.
    """
    if not vec1 or not vec2:
        return 0.0
    a = np.array(vec1)
    b = np.array(vec2)
    dot_product = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(dot_product / (norm_a * norm_b))
