
import logging
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import torch
import torch.nn.functional as F
from transformers import CLIPModel, CLIPTokenizer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_NAME = "openai/clip-vit-base-patch32"

BACKEND_DIR = Path(__file__).resolve().parents[1]
OUTPUT_DIR = BACKEND_DIR / "models"
OUTPUT_FILE = OUTPUT_DIR / "clip_text.onnx"


class CLIPTextEncoder(torch.nn.Module):
    """
    Exports only the CLIP text encoder, projection and normalization.
    """

    def __init__(self, clip_model):
        super().__init__()

        self.text_model = clip_model.text_model
        self.text_projection = clip_model.text_projection

    def forward(self, input_ids, attention_mask):
        output = self.text_model(
            input_ids=input_ids,
            attention_mask=attention_mask,
        )

        embedding = self.text_projection(output.pooler_output)

        embedding = F.normalize(
            embedding,
            p=2,
            dim=-1,
        )

        return embedding


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    logger.info("Loading CLIP: %s", MODEL_NAME)

    tokenizer = CLIPTokenizer.from_pretrained(MODEL_NAME)
    clip_model = CLIPModel.from_pretrained(MODEL_NAME)

    clip_model.eval()
    clip_model.cpu()

    encoder = CLIPTextEncoder(clip_model)
    encoder.eval()

    max_length = clip_model.config.text_config.max_position_embeddings

    dummy = tokenizer(
        "A man riding a bicycle",
        return_tensors="pt",
        padding="max_length",
        truncation=True,
        max_length=max_length,
    )

    logger.info("Exporting ONNX model...")

    torch.onnx.export(
        encoder,
        (
            dummy["input_ids"],
            dummy["attention_mask"],
        ),
        str(OUTPUT_FILE),
        input_names=["input_ids", "attention_mask"],
        output_names=["embedding"],
        dynamic_axes={
            "input_ids": {
                0: "batch_size",
                1: "sequence_length",
            },
            "attention_mask": {
                0: "batch_size",
                1: "sequence_length",
            },
            "embedding": {
                0: "batch_size",
            },
        },
        opset_version=17,
        do_constant_folding=True,
        dynamo=False,
    )

    logger.info("Checking ONNX model...")

    onnx_model = onnx.load(str(OUTPUT_FILE))
    onnx.checker.check_model(onnx_model)

    logger.info("Creating ONNX Runtime CPU session...")

    session = ort.InferenceSession(
        str(OUTPUT_FILE),
        providers=["CPUExecutionProvider"],
    )

    test_queries = [
        "A man riding a bicycle",
        "A dog playing in the snow",
        "A woman walking through a park",
    ]

    for query in test_queries:
        inputs = tokenizer(
            query,
            return_tensors="pt",
            padding=True,
            truncation=True,
        )

        with torch.inference_mode():
            expected = encoder(
                inputs["input_ids"],
                inputs["attention_mask"],
            ).numpy()

        actual = session.run(
            ["embedding"],
            {
                "input_ids": inputs["input_ids"].numpy(),
                "attention_mask": inputs["attention_mask"].numpy(),
            },
        )[0]

        cosine = float(
            np.sum(expected * actual) /
            (
                np.linalg.norm(expected) *
                np.linalg.norm(actual)
            )
        )

        max_error = float(np.max(np.abs(expected - actual)))

        logger.info(
            "Query: %s | cosine=%.8f | max_error=%.8f",
            query,
            cosine,
            max_error,
        )

        if cosine < 0.999:
            raise RuntimeError(
                f"ONNX output differs too much for query: {query}"
            )

    logger.info("Export and validation successful.")
    logger.info("Output: %s", OUTPUT_FILE)
    logger.info(
        "Model size: %.2f MB",
        OUTPUT_FILE.stat().st_size / (1024 * 1024),
    )


if __name__ == "__main__":
    main()
