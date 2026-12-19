
import json
import logging
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)


class MetadataService:
    def __init__(
        self,
        metadata_file: str | Path,
        expected_records: int | None = None,
    ):
        self.metadata_file = Path(metadata_file)

        if not self.metadata_file.is_file():
            raise FileNotFoundError(
                f"Metadata file not found: {self.metadata_file}"
            )

        self.records: dict[int, dict[str, Any]] = {}

        self._load(expected_records)

    def _load(self, expected_records: int | None):
        with self.metadata_file.open(
            "r",
            encoding="utf-8"
        ) as file:

            for line_number, line in enumerate(file, start=1):
                if not line.strip():
                    continue

                try:
                    record = json.loads(line)
                except json.JSONDecodeError as exc:
                    raise ValueError(
                        f"Invalid JSON on line {line_number}"
                    ) from exc

                if not isinstance(record, dict):
                    raise ValueError(
                        f"Invalid metadata record on line {line_number}"
                    )

                vector_id = record.get("vector_id")

                if not isinstance(vector_id, int) or isinstance(vector_id, bool):
                    raise ValueError(
                        f"Invalid vector_id on line {line_number}"
                    )

                if vector_id in self.records:
                    raise ValueError(
                        f"Duplicate vector_id: {vector_id}"
                    )

                image_file = record.get("image_file")
                captions = record.get("captions")

                if not isinstance(image_file, str) or not image_file:
                    raise ValueError(
                        f"Invalid image_file on line {line_number}"
                    )

                if not isinstance(captions, list) or not all(
                    isinstance(caption, str) for caption in captions
                ):
                    raise ValueError(
                        f"Invalid captions on line {line_number}"
                    )

                self.records[vector_id] = record

        if expected_records is not None and len(self.records) != expected_records:
            raise ValueError(
                f"Metadata record count mismatch: "
                f"expected {expected_records}, got {len(self.records)}"
            )

        logger.info("Metadata loaded: %d records", len(self.records))

    def get(self, vector_id: int) -> dict[str, Any] | None:
        return self.records.get(vector_id)

    @property
    def size(self) -> int:
        return len(self.records)
