
import logging
from pathlib import Path

import numpy as np
import onnxruntime as ort
from transformers import CLIPTokenizer

logger = logging.getLogger(__name__)


class CLIPService:
    def __init__(
        self,
        model_name: str,
        model_path: str | Path,
        intra_op_num_threads: int = 1,
    ):
        self.model_path = Path(model_path).expanduser().resolve()

        if not self.model_path.is_file():
            raise FileNotFoundError(
                f"CLIP ONNX model not found: {self.model_path}"
            )

        # Configure ONNX Runtime conservatively for low-memory CPU hosting.
        options = ort.SessionOptions()

        options.intra_op_num_threads = intra_op_num_threads
        options.inter_op_num_threads = 1
        options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL

        # Reduce memory retained by ONNX Runtime.
        options.enable_mem_pattern = False
        options.enable_cpu_mem_arena = False

        # Avoid expensive extended graph transformations at startup.
        options.graph_optimization_level = (
            ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
        )

        logger.info(
            "Loading CLIP ONNX model: %s",
            self.model_path,
        )

        self.session = ort.InferenceSession(
            str(self.model_path),
            sess_options=options,
            providers=["CPUExecutionProvider"],
        )

        self.input_names = [
            input_info.name
            for input_info in self.session.get_inputs()
        ]

        output_shape = self.session.get_outputs()[0].shape

        self.dimension = (
            int(output_shape[-1])
            if isinstance(output_shape[-1], int)
            else 512
        )

        if self.session.get_providers()[0] != "CPUExecutionProvider":
            raise RuntimeError(
                "CLIP is not running on CPUExecutionProvider"
            )

        # Load tokenizer after the ONNX session.
        logger.info("Loading CLIP tokenizer: %s", model_name)

        self.tokenizer = CLIPTokenizer.from_pretrained(model_name)

        logger.info(
            "CLIP ONNX ready | dimension=%d | inputs=%s",
            self.dimension,
            self.input_names,
        )

    def encode_text(self, text: str) -> np.ndarray:
        if not text or not text.strip():
            raise ValueError("Text query cannot be empty")

        tokens = self.tokenizer(
            text.strip(),
            return_tensors="np",
            padding=True,
            truncation=True,
        )

        inputs = {}

        for name in self.input_names:
            if name not in tokens:
                raise RuntimeError(
                    f"Required ONNX input '{name}' "
                    "was not produced by the tokenizer"
                )

            inputs[name] = tokens[name].astype(np.int64)

        outputs = self.session.run(None, inputs)

        embedding = np.asarray(
            outputs[0][0],
            dtype=np.float32,
        )

        if embedding.shape != (self.dimension,):
            raise RuntimeError(
                f"Unexpected CLIP embedding shape: {embedding.shape}"
            )

        norm = np.linalg.norm(embedding)

        if not np.isfinite(norm) or norm <= 0:
            raise RuntimeError(
                "CLIP generated an invalid embedding"
            )

        embedding /= norm

        return embedding
