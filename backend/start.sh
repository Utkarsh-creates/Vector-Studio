
#!/bin/sh
set -eu

echo "Preparing VECTOR Studio image dataset..."
python download_images.py

echo "Starting VECTOR Studio API..."
exec uvicorn app.main:app \
    --host 0.0.0.0 \
    --port "${PORT:-10000}" \
    --workers 1
