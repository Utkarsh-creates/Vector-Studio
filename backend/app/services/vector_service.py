
import logging
from pathlib import Path

import numpy as np
import vector


logger = logging.getLogger(__name__)


class VectorService:
    def __init__(
        self,
        vector_file: str | Path,
        dimension: int,
    ):
        self.vector_file = Path(vector_file)
        self.dimension = dimension

        if not self.vector_file.is_file():
            raise FileNotFoundError(
                f"VECTOR dataset not found: {self.vector_file}"
            )

        if dimension <= 0:
            raise ValueError("Vector dimension must be positive")

        logger.info(
            "Loading VECTOR collection: %s",
            self.vector_file
        )

        self.collection = vector.Collection(dimension)

        vector.import_vec(
            str(self.vector_file),
            self.collection
        )

        logger.info(
            "VECTOR loaded: %d records, %d dimensions",
            self.collection.size,
            self.collection.dimension
        )

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 5,
    ) -> list[dict]:

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        if query_embedding.ndim != 1:
            raise ValueError(
                "Query embedding must be 1-dimensional"
            )

        if query_embedding.shape[0] != self.dimension:
            raise ValueError(
                f"Expected {self.dimension} dimensions, "
                f"received {query_embedding.shape[0]}"
            )

        if not np.isfinite(query_embedding).all():
            raise ValueError(
                "Query embedding contains non-finite values"
            )

        if top_k < 1:
            raise ValueError("top_k must be at least 1")

        results = self.collection.search(
            query_embedding,
            top_k,
            vector.Metric.COSINE_SIMILARITY
        )

        return [
            {
                "id": result.id,
                "score": result.distance
            }
            for result in results
        ]

    @property
    def size(self) -> int:
        return self.collection.size
