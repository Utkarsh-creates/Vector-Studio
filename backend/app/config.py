
import os
from pathlib import Path


# --------------------------------------------------
# Project directories
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent

DATA_DIR = Path(
    os.getenv(
        "VECTOR_DATA_DIR",
        str(BACKEND_DIR / "data"),
    )
).expanduser().resolve()

DATASET_CACHE_DIR = DATA_DIR / "dataset"


# --------------------------------------------------
# Image storage
# --------------------------------------------------

IMAGE_DIR = Path(
    os.getenv(
        "IMAGE_DIR",
        str(BACKEND_DIR / "img" / "images"),
    )
).expanduser().resolve()


# --------------------------------------------------
# Hugging Face dataset
# --------------------------------------------------

HF_DATASET_REPO = os.getenv(
    "HF_DATASET_REPO",
    "UtkarshCreates/vector-studio-flickr8k",
)


# --------------------------------------------------
# CLIP model
# --------------------------------------------------

CLIP_MODEL = os.getenv(
    "CLIP_MODEL",
    "openai/clip-vit-base-patch32",
)

CLIP_ONNX_MODEL = Path(
    os.getenv(
        "CLIP_ONNX_MODEL",
        str(BACKEND_DIR / "models" / "clip_text_fp16.onnx"),
    )
).expanduser().resolve()


# --------------------------------------------------
# API
# --------------------------------------------------

APP_NAME = "VECTOR Studio API"
APP_VERSION = "0.1.0"

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173",
    ).split(",")
    if origin.strip()
]

PUBLIC_API_BASE_URL = os.getenv(
    "PUBLIC_API_BASE_URL",
    "https://raw.githubusercontent.com/Utkarsh-creates/Vector-Studio/main/backend/img/images",
).rstrip("/")