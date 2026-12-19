import logging
import time
from pathlib import Path

import numpy as np
import onnxruntime as ort
import psutil
from transformers import CLIPTokenizer

logging.basicConfig(level=logging.INFO, format="%(message)s")
log = logging.getLogger("readiness")

ROOT = Path(__file__).resolve().parent
MODEL_DIR = ROOT / "models"

candidates = list(MODEL_DIR.glob("*fp16*.onnx"))
if not candidates:
    raise FileNotFoundError(
        f"No FP16 ONNX model found in {MODEL_DIR}. "
        f"Models present: {[p.name for p in MODEL_DIR.glob('*.onnx')]}"
    )

MODEL_PATH = candidates[0]
MODEL_NAME = "openai/clip-vit-base-patch32"
process = psutil.Process()

def report_memory(label):
    rss = process.memory_info().rss / (1024 * 1024)
    log.info("%s: %.1f MB RSS", label, rss)
    return rss

log.info("FP16 model: %s (%.1f MB)", MODEL_PATH.name,
         MODEL_PATH.stat().st_size / (1024 * 1024))
report_memory("Before loading")

start = time.perf_counter()
tokenizer = CLIPTokenizer.from_pretrained(MODEL_NAME)
log.info("Tokenizer load: %.2f sec", time.perf_counter() - start)
report_memory("After tokenizer")

options = ort.SessionOptions()
options.intra_op_num_threads = 1
options.inter_op_num_threads = 1
options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL

start = time.perf_counter()
session = ort.InferenceSession(
    str(MODEL_PATH),
    sess_options=options,
    providers=["CPUExecutionProvider"],
)
log.info("ONNX session load: %.2f sec", time.perf_counter() - start)
report_memory("After ONNX session")

queries = [
    "A man riding a bicycle",
    "A dog playing in the snow",
    "A woman walking through a park",
]

latencies = []

for query in queries:
    tokens = tokenizer(
        query,
        return_tensors="np",
        padding=True,
        truncation=True,
    )

    inputs = {
        key: value.astype(np.int64)
        for key, value in tokens.items()
    }

    start = time.perf_counter()
    output = session.run(None, inputs)[0]
    elapsed = (time.perf_counter() - start) * 1000
    latencies.append(elapsed)

    log.info(
        "%s | %.1f ms | shape=%s | norm=%.6f",
        query, elapsed, output.shape,
        float(np.linalg.norm(output[0])),
    )

report_memory("After inference")
log.info("Average inference: %.1f ms", sum(latencies) / len(latencies))
log.info("Peak RSS observed: %.1f MB", process.memory_info().rss / (1024 * 1024))
log.info("Providers: %s", session.get_providers())