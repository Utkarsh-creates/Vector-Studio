FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    CMAKE_BUILD_PARALLEL_LEVEL=2 \
    VECTOR_DATA_DIR=/app/data \
    IMAGE_DIR=/app/img/images \
    CLIP_ONNX_MODEL=/app/models/clip_text_fp16.onnx \
    CLIP_MODEL=openai/clip-vit-base-patch32 \
    HF_DATASET_REPO=UtkarshCreates/vector-studio-flickr8k

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    ninja-build \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --upgrade pip setuptools wheel && \
    pip install -r requirements.txt

COPY vendor/VECTOR ./vendor/VECTOR
RUN pip install ./vendor/VECTOR/python

COPY app ./app
COPY models/clip_text_fp16.onnx ./models/clip_text_fp16.onnx

RUN mkdir -p /app/img/images /app/data

COPY download_images.py .
COPY start.sh .

RUN chmod +x start.sh

EXPOSE 10000

CMD ["sh", "-c", "exec ./start.sh"]