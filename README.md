# RTSP Overlay App

A Next.js frontend with a Flask backend to overlay text and images on live video streams. The UI loads an HLS (`.m3u8`) stream, lets you add and arrange overlays, and saves presets to MongoDB via the backend API.

- Frontend: `Next.js 15`, `React 19`, TailwindCSS
- Backend: `Flask` (Python), MongoDB
- Docs: `docs/user.md` for user flow, `docs/api.md` for API details

## Project Structure
```
rtsp-overlay-app/
├─ app/                       # Next.js app router pages
├─ components/                # UI components
├─ hooks/                     # React hooks
├─ lib/                       # Client libs/helpers
├─ public/                    # Static assets
├─ styles/                    # Styles
├─ backend/                   # Flask API
│  ├─ app.py                  # Flask application
│  ├─ requirements.txt        # Python dependencies
│  └─ README.md               # Backend-specific guide
├─ docs/
│  ├─ user.md                 # End-user instructions
│  └─ api.md                  # API reference
├─ package.json               # Frontend scripts/deps
├─ next.config.mjs            # Next.js config
├─ tsconfig.json              # TypeScript config
├─ .env.local                 # Frontend env (local dev)
└─ .env                       # Example backend env (do not commit secrets)
```

## Requirements
- Node.js 18+ and npm
- Python 3.10+
- A MongoDB instance (local or cloud)

## Environment Variables
- Backend (Flask):
  - `MONGODB_URI` = your MongoDB connection string
  - `MONGODB_DB` = your database name
  - `PORT` = Flask port (default `5000`)
- Frontend (Next.js):
  - `NEXT_PUBLIC_API_BASE` = `http://localhost:5000` (or your backend URL)

Notes:
- The `/.env` file in the repo shows an example; do not rely on or commit real credentials.
- For local frontend config, use `/.env.local`.

## Quick Start

### 1) Start the Backend (Flask)
Windows PowerShell examples shown; adapt to your shell if needed.

```powershell
python -m venv .venv
. .venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

$env:MONGODB_URI = "YOUR_MONGODB_CONNECTION_STRING"
$env:MONGODB_DB = "YOUR_DB_NAME"
$env:PORT = "5000"

python backend/app.py
```
- The API listens at `http://localhost:5000`.
- Endpoints are under `/api/overlays` (see `docs/api.md`).

### 2) Start the Frontend (Next.js)
Ensure the API base URL is set for the frontend.

- File: `/.env.local`
```env
NEXT_PUBLIC_API_BASE=http://localhost:5000
```
- Install and run:
```powershell
npm install
npm run dev
```
- Open `http://localhost:3000`.

## Using the App
1. Convert your RTSP stream to a browser-playable format (HLS/WebRTC). For HLS, the URL should end with `.m3u8`.
2. Paste the HLS URL into the "HLS Stream URL" field and click "Load".
3. Add overlays:
   - "Add Text" to add text overlays.
   - "Add Logo" to add an image by URL (must be publicly accessible; cross-origin supported).
4. Edit overlays by selecting, dragging to move, and resizing via handles. Adjust properties (text, color, opacity) in the right panel.
5. Manage presets:
   - Set a "Preset Name" and click "Save" to upsert.
   - "Save As New" to create a new preset.
   - Use the "Presets" dropdown to load, and "Delete" to remove.

See `docs/user.md` for more details and tips.

## RTSP to HLS (Optional)
If you need a local gateway, you can use FFmpeg to produce HLS:

```bash
ffmpeg -rtsp_transport tcp -i rtsp://user:pass@camera/stream \
  -c:v libx264 -preset veryfast -tune zerolatency -g 48 -sc_threshold 0 \
  -f hls -hls_time 2 -hls_list_size 5 -hls_flags delete_segments \
  -master_pl_name master.m3u8 public/hls/stream.m3u8
```
Serve `public/hls/` over HTTP(S) and load the resulting `.m3u8` in the app.

## Scripts
From `package.json`:
```json
{
  "scripts": {
    "build": "next build",
    "dev": "next dev",
    "lint": "next lint",
    "start": "next start"
  }
}
```

## Troubleshooting
- Video won’t play:
  - Ensure the URL ends with `.m3u8` and is reachable over HTTPS if required.
- Backend connectivity:
  - Confirm Flask is running at `http://localhost:5000` and `NEXT_PUBLIC_API_BASE` matches.
- MongoDB issues:
  - Verify `MONGODB_URI` and `MONGODB_DB`, and that your IP/network can connect to the cluster.
- Image/logo not visible:
  - Ensure the image URL is public and allows cross-origin access.

## Security Notes
- Never commit real secrets to version control. Prefer environment variables or a secrets manager.
- Rotate credentials regularly and use least-privilege MongoDB users.


