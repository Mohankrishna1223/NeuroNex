FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    OLLAMA_URL=http://127.0.0.1:11434/api/generate \
    OLLAMA_MODEL=llama3.2:1b \
    OLLAMA_HOST=0.0.0.0:11434

# System dependencies for OpenCV, PyMuPDF, and installing Ollama
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    libgl1 \
    libglib2.0-0 \
    zstd \
    && rm -rf /var/lib/apt/lists/*

# Install Ollama inside the container
RUN curl -fsSL https://ollama.com/install.sh | sh

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY NeuroLensAI ./NeuroLensAI
COPY local_models ./local_models
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

EXPOSE 8000 11434

ENTRYPOINT ["/app/docker-entrypoint.sh"]
