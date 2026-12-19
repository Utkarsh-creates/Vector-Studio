
import numpy as np

from app.services.clip_service import CLIPService
from app.services.vector_service import VectorService


class SearchService:
    def __init__(
        self,
        clip_service: CLIPService,
        vector_service: VectorService,
    ):
        self.clip = clip_service
        self.vector = vector_service

    def search(
        self,
        query: str,
        top_k: int = 5,
    ) -> list[dict]:

        embedding = self.clip.encode_text(query)

        return self.vector.search(
            query_embedding=embedding,
            top_k=top_k,
        )
