FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends poppler-utils \
    && rm -rf /var/lib/apt/lists/*

COPY infrastructure/paddleocr/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY scripts/extract_vision.py /app/scripts/extract_vision.py
COPY infrastructure/paddleocr/service.py /app/service.py

EXPOSE 8091

CMD ["uvicorn", "service:app", "--host", "0.0.0.0", "--port", "8091"]
