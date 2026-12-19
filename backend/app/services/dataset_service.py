
import json
import logging
import struct
from pathlib import Path

from huggingface_hub import hf_hub_download

logger = logging.getLogger(__name__)


class DatasetService:
    EXPECTED_FORMAT = "VECTR001"
    EXPECTED_DIMENSION = 512
    EXPECTED_RECORDS = 8000

    def __init__(self, repo_id: str, cache_dir: str | Path):
        self.repo_id = repo_id
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)

        logger.info("Loading dataset from Hugging Face: %s", repo_id)

        self.vector_file = self._download("flickr8k.vec")
        self.metadata_file = self._download("metadata.jsonl")
        self.manifest_file = self._download("manifest.json")

        self.manifest = self._load_manifest()

        self._validate_manifest()
        self._validate_vector_header()

        logger.info("Dataset validation successful.")

    def _download(self, filename: str) -> Path:
        logger.info("Checking dataset file: %s", filename)

        path = hf_hub_download(
            repo_id=self.repo_id,
            filename=filename,
            repo_type="dataset",
            local_dir=str(self.cache_dir),
        )

        return Path(path)

    def _load_manifest(self) -> dict:
        try:
            with self.manifest_file.open(
                "r",
                encoding="utf-8"
            ) as file:
                manifest = json.load(file)
        except (OSError, json.JSONDecodeError) as exc:
            raise ValueError("Unable to read dataset manifest") from exc

        if not isinstance(manifest, dict):
            raise ValueError("Dataset manifest must be a JSON object")

        return manifest

    def _validate_manifest(self):
        manifest = self.manifest

        expected = {
            "dimensions": self.EXPECTED_DIMENSION,
            "records": self.EXPECTED_RECORDS,
            "vector_format": self.EXPECTED_FORMAT,
            "dtype": "float32",
        }

        for key, expected_value in expected.items():
            actual_value = manifest.get(key)

            if actual_value != expected_value:
                raise ValueError(
                    f"Manifest mismatch for '{key}': "
                    f"expected {expected_value}, got {actual_value}"
                )

    def _validate_vector_header(self):
        with self.vector_file.open("rb") as file:
            header = file.read(28)

        if len(header) != 28:
            raise ValueError("VECTOR file has an incomplete header")

        magic = header[:8]

        if magic.decode("ascii", errors="replace") != self.EXPECTED_FORMAT:
            raise ValueError("Invalid VECTOR file magic")

        version, dimension, records, dtype = struct.unpack(
            "<IIQI",
            header[8:]
        )

        if version != 1:
            raise ValueError(f"Unsupported VECTOR version: {version}")

        if dimension != self.EXPECTED_DIMENSION:
            raise ValueError("VECTOR dimension does not match manifest")

        if records != self.EXPECTED_RECORDS:
            raise ValueError("VECTOR record count does not match manifest")

        if dtype != 1:
            raise ValueError("Unsupported VECTOR data type")

        expected_size = 28 + records * dimension * 4

        if self.vector_file.stat().st_size != expected_size:
            raise ValueError("VECTOR file size does not match its header")

    @property
    def dimension(self) -> int:
        return self.manifest["dimensions"]

    @property
    def records(self) -> int:
        return self.manifest["records"]
