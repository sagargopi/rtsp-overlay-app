import os
from datetime import datetime, UTC
from bson import ObjectId
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
import certifi
from dotenv import load_dotenv

# ---------- Config ----------
load_dotenv()
MONGODB_URI = os.getenv("MONGODB_URI", "")
MONGODB_DB = os.getenv("MONGODB_DB", "")

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

if not MONGODB_URI or not MONGODB_DB:
    app.logger.warning("Missing MONGODB_URI or MONGODB_DB env vars. Set them before running the API.")
else:
    try:
        host_part = MONGODB_URI.split('@')[-1].split('/')[0]
        app.logger.info(f"MongoDB target host: {host_part}")
    except Exception:
        pass

# ---------- Mongo Client ----------
_client = None
_db = None

def get_db():
    global _client, _db
    if _db is not None:
        return _db
    # Use TLS CA file only for SRV/tls URIs. Local mongodb:// typically does not use TLS.
    if MONGODB_URI:
        uri_lower = MONGODB_URI.lower()
        use_tls = uri_lower.startswith("mongodb+srv://") or ("tls=true" in uri_lower) or ("ssl=true" in uri_lower)
        if use_tls:
            _client = MongoClient(MONGODB_URI, tlsCAFile=certifi.where())
        else:
            _client = MongoClient(MONGODB_URI)
    else:
        _client = MongoClient()
    _db = _client[MONGODB_DB] if MONGODB_DB else _client.get_database()
    return _db

# ---------- Helpers ----------

def serialize(doc):
    if not doc:
        return doc
    d = dict(doc)
    if "_id" in d and isinstance(d["_id"], ObjectId):
        d["_id"] = str(d["_id"])
    return d

# ---------- Routes ----------

@app.get("/api/overlays")
def list_overlays():
    try:
        db = get_db()
        items = list(db["overlays"].find({}).sort("updatedAt", -1))
        return jsonify([serialize(i) for i in items]), 200
    except Exception as e:
        app.logger.exception("list_overlays failed")
        return jsonify({"error": str(e)}), 500

@app.post("/api/overlays")
def create_overlay():
    try:
        payload = request.get_json(force=True, silent=True) or {}
        name = (payload.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Name is required"}), 400
        now = datetime.now(UTC).isoformat()
        doc = {
            "name": name,
            "videoUrl": str(payload.get("videoUrl") or ""),
            "items": payload.get("items") or [],
            "createdAt": payload.get("createdAt") or now,
            "updatedAt": now,
        }
        db = get_db()
        res = db["overlays"].insert_one(doc)
        doc["_id"] = str(res.inserted_id)
        return jsonify(doc), 201
    except Exception as e:
        app.logger.exception("create_overlay failed")
        return jsonify({"error": str(e)}), 500

@app.get("/api/overlays/<id>")
def get_overlay(id):
    try:
        db = get_db()
        doc = db["overlays"].find_one({"_id": ObjectId(id)})
        if not doc:
            return jsonify({"error": "Not found"}), 404
        return jsonify(serialize(doc)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.put("/api/overlays/<id>")
def update_overlay(id):
    try:
        payload = request.get_json(force=True, silent=True) or {}
        payload["updatedAt"] = datetime.utcnow().isoformat()
        db = get_db()
        res = db["overlays"].find_one_and_update(
            {"_id": ObjectId(id)},
            {"$set": payload},
            return_document=True,
        )
        if not res:
            return jsonify({"error": "Not found"}), 404
        return jsonify(serialize(res)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.delete("/api/overlays/<id>")
def delete_overlay(id):
    try:
        db = get_db()
        res = db["overlays"].delete_one({"_id": ObjectId(id)})
        if res.deleted_count == 0:
            return jsonify({"error": "Not found"}), 404
        return jsonify({"ok": True}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ---------- Main ----------

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port)
