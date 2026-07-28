# F1 Analyst Backend - Dockerfile
FROM python:3.13-slim

WORKDIR /app

# System dependencies (kept minimal for a smaller image)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (better layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Railway (and most PaaS providers) inject $PORT at runtime.
ENV PORT=8000
EXPOSE 8000

# Use shell form so $PORT is expanded at container start.
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT}
