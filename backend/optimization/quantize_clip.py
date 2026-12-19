
import logging
from pathlib import Path

import numpy as np
import onnxruntime as ort
from onnxruntime.quantization import quantize_dynamic, QuantType
from transformers import CLIPTokenizer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BACKEND_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BACKEND_DIR / "models"

FP32_MODEL = MODEL_DIR / "clip_text.onnx"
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

    tokenizer = CLIPTokenizer.from_pretrained(MODEL_NAME)

    fp32_session = create_session(FP32_MODEL)

    configurations = [
        {
            "name": "qint8_per_tensor",
            "weight_type": QuantType.QInt8,
            "per_channel": False,
        },
        {
            "name": "quint8_per_tensor",
            "weight_type": QuantType.QUInt8,
            "per_channel": False,
        },
    ]

    for config in configurations:
        output = MODEL_DIR / f"clip_text_{config['name']}.onnx"

        logger.info("Testing %s", config["name"])

        quantize_dynamic(
            model_input=str(FP32_MODEL),
            model_output=str(output),
            weight_type=config["weight_type"],
            per_channel=config["per_channel"],
        )

        quantized_session = create_session(output)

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

            fp32 = fp32_session.run(["embedding"], inputs)[0]
            quantized = quantized_session.run(["embedding"], inputs)[0]

            cosine = float(
                np.sum(fp32 * quantized) /
                (
                    np.linalg.norm(fp32) *
                    np.linalg.norm(quantized)
                )
            )

            similarities.append(cosine)

            logger.info(
                "%s | cosine similarity: %.6f",
                query,
                cosine,
            )

        logger.info(
            "%s | average cosine: %.6f | minimum: %.6f",
            config["name"],
            np.mean(similarities),
            np.min(similarities),
        )

        logger.info(
            "Model size: %.2f MB",
            output.stat().st_size / 1024**2,
        )


if __name__ == "__main__":
    main()
