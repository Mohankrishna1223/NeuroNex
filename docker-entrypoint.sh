#!/bin/sh
set -e

# Start Ollama server in the background inside the container
ollama serve > /tmp/ollama.log 2>&1 &

# Wait briefly for Ollama API to become ready
echo "Waiting for Ollama server on port 11434..."
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:11434/api/tags > /dev/null 2>&1; then
    echo "Ollama is ready."
    break
  fi
  sleep 1
done

# Pull the configured fallback model if not already present
MODEL="${OLLAMA_MODEL:-llama3.2:1b}"
if ! ollama list | grep -q "$MODEL"; then
  echo "Pulling Ollama fallback model: $MODEL"
  ollama pull "$MODEL" || echo "Warning: could not pull $MODEL (Gemini will still be used as primary)."
fi

# Start FastAPI backend
cd /app/NeuroLensAI
exec uvicorn backend:app --host 0.0.0.0 --port 8000
