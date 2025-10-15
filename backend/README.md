# Flask Backend

This backend provides CRUD APIs for overlay presets stored in MongoDB.

- Base URL: `http://localhost:5000`
- Prefix: `/api/overlays`

## Requirements
- Python 3.10+
- MongoDB instance (local or cloud)

## Setup
1. Create and activate a virtual environment:
```bash
python -m venv .venv
# Windows PowerShell
. .venv\Scripts\Activate.ps1
```
2. Install dependencies:
```bash
pip install -r backend/requirements.txt
```
3. Set environment variables (PowerShell example):
```powershell
$env:MONGODB_URI = "YOUR_MONGODB_CONNECTION_STRING"
$env:MONGODB_DB = "YOUR_DB_NAME"
$env:PORT = "5000"
```
4. Run the server:
```bash
python backend/app.py
```

## Endpoints
See `docs/api.md` for full details.

- GET `/api/overlays`
- POST `/api/overlays`
- GET `/api/overlays/{id}`
- PUT `/api/overlays/{id}`
- DELETE `/api/overlays/{id}`

## Frontend integration
Set the Next.js env variable so the app calls Flask:
- `NEXT_PUBLIC_API_BASE=http://localhost:5000`

For local development, create a `.env.local` in the repo root with:
```
NEXT_PUBLIC_API_BASE=http://localhost:5000
```

Then run the frontend as usual:
```bash
npm install
npm run dev
```
