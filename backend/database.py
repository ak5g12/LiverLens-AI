"""
Database Layer for LiverLens AI
Supports MongoDB Atlas (via MONGO_URI) with graceful local persistent fallback
using mongomock and JSON state synchronization if MongoDB Atlas credentials are not yet supplied.
"""

import json
import logging
import os
from datetime import datetime
from bson import ObjectId
import pymongo
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from config import Config

logger = logging.getLogger("liverlens.database")
logger.setLevel(logging.INFO)

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
os.makedirs(DATA_DIR, exist_ok=True)
STORE_FILE = os.path.join(DATA_DIR, "db_fallback_store.json")

_client = None
_db = None
_is_fallback = False


class JSONEncoderWithBSON(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, ObjectId):
            return str(o)
        if isinstance(o, datetime):
            return o.isoformat()
        return super().default(o)


def save_fallback_state():
    """Saves mock collections to JSON file for persistent demo data across restarts."""
    if not _is_fallback or _db is None:
        return
    try:
        data = {
            "users": list(_db.users.find()),
            "predictions": list(_db.predictions.find()),
            "assistant_chats": list(_db.assistant_chats.find()),
        }
        with open(STORE_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, cls=JSONEncoderWithBSON, indent=2)
    except Exception as e:
        logger.warning(f"Could not persist fallback state: {e}")


def load_fallback_state(db):
    """Loads mock collections from JSON file if it exists."""
    if not os.path.exists(STORE_FILE):
        return
    try:
        with open(STORE_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
        for user in data.get("users", []):
            if "_id" in user:
                user["_id"] = ObjectId(user["_id"])
            if "created_at" in user and isinstance(user["created_at"], str):
                try:
                    user["created_at"] = datetime.fromisoformat(user["created_at"])
                except Exception:
                    pass
            db.users.replace_one({"_id": user["_id"]}, user, upsert=True)

        for pred in data.get("predictions", []):
            if "_id" in pred:
                pred["_id"] = ObjectId(pred["_id"])
            if "created_at" in pred and isinstance(pred["created_at"], str):
                try:
                    pred["created_at"] = datetime.fromisoformat(pred["created_at"])
                except Exception:
                    pass
            db.predictions.replace_one({"_id": pred["_id"]}, pred, upsert=True)

        for chat in data.get("assistant_chats", []):
            if "_id" in chat:
                chat["_id"] = ObjectId(chat["_id"])
            if "created_at" in chat and isinstance(chat["created_at"], str):
                try:
                    chat["created_at"] = datetime.fromisoformat(chat["created_at"])
                except Exception:
                    pass
            db.assistant_chats.replace_one({"_id": chat["_id"]}, chat, upsert=True)
        logger.info("Successfully loaded persistent fallback state from disk.")
    except Exception as e:
        logger.warning(f"Error restoring fallback state: {e}")


def init_db():
    global _client, _db, _is_fallback
    if _db is not None:
        return _db

    uri = Config.MONGO_URI.strip()
    if uri:
        try:
            logger.info("Connecting to MongoDB Atlas...")
            client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=4000)
            # Verify connection
            client.admin.command("ping")
            _client = client
            _db = _client[Config.DB_NAME]
            _is_fallback = False
            logger.info(f"Connected to MongoDB Atlas: database '{Config.DB_NAME}'")
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
            logger.warning(
                f"MongoDB connection to '{uri[:25]}...' failed ({e}). Falling back to in-memory persistent store."
            )
            _init_fallback()
    else:
        logger.info("No MONGO_URI provided in environment. Initializing local persistent database store.")
        _init_fallback()

    # Create indexes
    try:
        _db.users.create_index([("email", pymongo.ASCENDING)], unique=True)
        _db.predictions.create_index([("user_id", pymongo.ASCENDING), ("created_at", pymongo.DESCENDING)])
        _db.assistant_chats.create_index([("user_id", pymongo.ASCENDING)])
    except Exception as e:
        logger.warning(f"Index creation notice: {e}")

    return _db


def _init_fallback():
    global _client, _db, _is_fallback
    import mongomock
    _client = mongomock.MongoClient()
    _db = _client[Config.DB_NAME]
    _is_fallback = True
    load_fallback_state(_db)


def get_db():
    global _db
    if _db is None:
        return init_db()
    return _db


def is_fallback_mode():
    return _is_fallback
