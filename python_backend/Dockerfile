# Multi-stage Docker build:
# Stage 1 compiles the exact CyberShield frontend UI (zero UI/content changes)
# Stage 2 runs the Python FastAPI backend serving both /api/* and dist/

FROM node:22-slim AS frontend-builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY index.html tsconfig.json vite.config.ts metadata.json ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM python:3.11-slim AS runtime
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

COPY python_backend/requirements.txt ./python_backend/requirements.txt
RUN pip install --no-cache-dir -r python_backend/requirements.txt

COPY python_backend ./python_backend
COPY --from=frontend-builder /app/dist ./dist

EXPOSE 8000
CMD ["sh", "-c", "uvicorn python_backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
