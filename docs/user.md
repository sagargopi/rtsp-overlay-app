# User Guide

## 1) Set Up MongoDB
- In the left sidebar, open "Vars" and add:
  - `MONGODB_URI` = your MongoDB connection string
  - `MONGODB_DB` = your database name

## 2) Start the Flask API
The backend provides CRUD endpoints for overlays.

1. Create a Python venv and install deps:
   - `pip install -r backend/requirements.txt`
2. Set environment variables (PowerShell example):
   - `$env:MONGODB_URI = "YOUR_MONGODB_CONNECTION_STRING"`
   - `$env:MONGODB_DB = "YOUR_DB_NAME"`
   - `$env:PORT = "5000"`
3. Run the server:
   - `python backend/app.py` (API at `http://localhost:5000`)

## 3) Configure the Frontend
Set the API base URL so the React app calls Flask:

- Create `/.env.local` in the project root with:
```
NEXT_PUBLIC_API_BASE=http://localhost:5000
```

Then run:
- `npm install`
- `npm run dev`

## 2) Convert RTSP to a Playable URL
Browsers cannot play RTSP directly. Convert your RTSP URL to HLS (m3u8) or WebRTC using a gateway:

- RTSP.me / RTSP Stream services provide temporary HLS links from RTSP sources.
- After conversion, you should have a URL ending in `.m3u8`.

Paste this HLS URL into the "HLS Stream URL" field on the landing page and click "Load".

## 3) Add Overlays
- Click "Add Text" to add a text overlay.
- Click "Add Logo" to add an image overlay (paste an image URL).
- Click an overlay to select it, then drag to reposition or drag its edges to resize.
- Adjust properties (text, color, opacity) in the right panel.

Notes:
- Positions and sizes are saved as relative values so they scale with the video.
- For images, ensure the URL is publicly accessible. The image element uses crossOrigin="anonymous" for compatibility.

## 4) Save, Load, and Delete Presets
- Set a "Preset Name" and click "Save" to update an existing preset with the same name.
- Click "Save As New" to create a new preset.
- Use the "Presets" dropdown to load a preset.
- Use "Delete" to remove a preset.

## 5) Playback Controls
- Use the on-video controls to Play/Pause and adjust Volume.
- Status shows "Live" when a source is loaded.

## Troubleshooting
- If the video does not play, verify your URL ends with `.m3u8` and is accessible over HTTPS.
- Ensure your MongoDB variables are configured in Vars.
- If logos do not display, confirm the image URL is reachable and permits cross-origin access.

### Optional: Self-host RTSP -> HLS
If you want a local gateway, use MediaMTX or FFmpeg:

- FFmpeg example (produces HLS in a local folder served by a static server):
```
ffmpeg -rtsp_transport tcp -i rtsp://user:pass@camera/stream \
  -c:v libx264 -preset veryfast -tune zerolatency -g 48 -sc_threshold 0 \
  -f hls -hls_time 2 -hls_list_size 5 -hls_flags delete_segments \
  -master_pl_name master.m3u8 public/hls/stream.m3u8
```
Serve `public/hls/` over HTTP(S) and paste the `.m3u8` URL into the app.
