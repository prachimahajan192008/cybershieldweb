# CyberShield — Python FastAPI Backend

This folder provides a complete **Python** backend built with **FastAPI**, **Pydantic**, **httpx**, **google-genai**, and **python-dotenv**. It replaces the Express server (`server.ts`) 1:1 while serving the exact compiled CyberShield UI (`../dist`) so that every screen, animation, WebGL2 Warp Carousel, and bilingual Senior Citizen Mode feature stays **100% unchanged**.

## What Is Included

- `main.py` — FastAPI server implementing:
  - `GET /api/health`
  - `POST /api/verify-url` (SSRF-protected async DNS + HTTPS/TLS verification via `socket`, `ipaddress`, `httpx`)
  - `POST /api/analyze` (optional Gemini AI contextual triage via `google-genai`)
  - `POST /api/coach` (optional Gemini AI Personal Cybersecurity Coach)
  - `POST /api/tts` (optional bilingual English/Hindi WAV synthesis with LRU cache & automatic PCM-to-WAV framing)
  - `POST /api/scan` (Python transparent scam-detection rule engine)
  - `POST /api/check-upi` (Python UPI handle & impersonation validator)
  - Static & SPA file serving for `../dist`
- `scam_rules.py` — Full Python port of CyberShield's 12 transparent scam rules, domain authority checks, and URL defanger.
- `upi_validator.py` — Full Python port of the UPI VPA validator, PSP handle registry, and privacy masking.
- `requirements.txt` — Python dependencies.
- `Dockerfile` — Ready-to-deploy multi-stage container (builds `dist/` and runs Python `uvicorn`).

## Run Locally with Python

From the **repository root**:

```bash
# 1. Build the exact UI bundle once
npm install
npm run build

# 2. Create a Python virtual environment and install Python libraries
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r python_backend/requirements.txt

# 3. Optional: add GEMINI_API_KEY in .env for AI Second Opinion, AI Coach & Neural Hindi/English TTS
cp .env.example .env

# 4. Start the Python FastAPI server
uvicorn python_backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Open **http://localhost:8000**.

## Deploy with Docker (Render, Railway, Cloud Run, Fly.io)

Build from the repository root using `python_backend/Dockerfile`:

```bash
docker build -f python_backend/Dockerfile -t cybershield-python .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key_here cybershield-python
```
