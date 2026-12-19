
import logging
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
from onnxconverter_common import float16
from transformers import CLIPTokenizer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BACKEND_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BACKEND_DIR / "models"

FP32_MODEL = MODEL_DIR / "clip_text.onnx"
FP16_MODEL = MODEL_DIR / "clip_text_fp16.onnx"

MODEL_NAME = "openai/clip-vit-base-patch32"

QUERIES = [
    "A man riding a bicycle",
    "A dog playing in the snow",
    "A woman walking through a park",
    "A child playing with a ball",
    "A person standing near a building",
]


def create_session(path):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1

    return ort.InferenceSession(
        str(path),
        sess_options=options,
        providers=["CPUExecutionProvider"],
    )


def main():
    if not FP32_MODEL.is_file():
        raise FileNotFoundError(FP32_MODEL)

    logger.info("Converting FP32 ONNX to FP16...")

    model = onnx.load(str(FP32_MODEL))

    fp16_model = float16.convert_float_to_float16(
        model,
        keep_io_types=True,
    )

    onnx.save(fp16_model, str(FP16_MODEL))

    logger.info("Loading tokenizer and ONNX sessions...")

    tokenizer = CLIPTokenizer.from_pretrained(MODEL_NAME)

    fp32_session = create_session(FP32_MODEL)
    fp16_session = create_session(FP16_MODEL)

    similarities = []

    for query in QUERIES:
        tokens = tokenizer(
            query,
            return_tensors="np",
            padding=True,
            truncation=True,
        )

        inputs = {
            "input_ids": tokens["input_ids"].astype(np.int64),
            "attention_mask": tokens["attention_mask"].astype(np.int64),
        }

        expected = fp32_session.run(["embedding"], inputs)[0]
        actual = fp16_session.run(["embedding"], inputs)[0]

        cosine = float(
            np.sum(expected * actual) /
            (
                np.linalg.norm(expected) *
                np.linalg.norm(actual)
            )
        )

        similarities.append(cosine)

        logger.info(
            "%s | cosine=%.8f",
            query,
            cosine,
        )

    logger.info("Average cosine: %.8f", np.mean(similarities))
    logger.info("Minimum cosine: %.8f", np.min(similarities))
    logger.info(
        "FP32 size: %.2f MB",
        FP32_MODEL.stat().st_size / 1024**2,
    )
    logger.info(
        "FP16 size: %.2f MB",
        FP16_MODEL.stat().st_size / 1024**2,
    )


if __name__ == "__main__":
    main()
