"""
AI Health Assistant Routes for LiverLens AI
Manages chat conversations grounded in user-specific screening history.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from database import get_db, save_fallback_state
from services.llm_service import ask_assistant

assistant_bp = Blueprint("assistant", __name__)


@assistant_bp.route("/assistant/chat", methods=["POST"])
@jwt_required()
def chat_with_assistant():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Message cannot be empty"}), 400

    db = get_db()

    # Retrieve user's latest prediction for grounding
    latest_pred = db.predictions.find_one({"user_id": user_id}, sort=[("created_at", -1)])

    # Generate assistant answer
    response_data = ask_assistant(message, latest_pred)
    reply_text = response_data["reply"]

    now = datetime.utcnow()
    user_msg = {"role": "user", "content": message, "timestamp": now.isoformat()}
    bot_msg = {
        "role": "assistant",
        "content": reply_text,
        "timestamp": now.isoformat(),
        "source": response_data["source"],
    }

    # Store or update conversation thread
    existing_chat = db.assistant_chats.find_one({"user_id": user_id})
    if existing_chat:
        db.assistant_chats.update_one(
            {"_id": existing_chat["_id"]},
            {
                "$push": {"messages": {"$each": [user_msg, bot_msg]}},
                "$set": {"updated_at": now},
            },
        )
    else:
        new_thread = {
            "user_id": user_id,
            "messages": [user_msg, bot_msg],
            "created_at": now,
            "updated_at": now,
        }
        db.assistant_chats.insert_one(new_thread)

    save_fallback_state()

    return jsonify({
        "reply": reply_text,
        "source": response_data["source"],
        "api_configured": response_data["api_configured"],
        "timestamp": now.isoformat(),
    }), 200


@assistant_bp.route("/assistant/history", methods=["GET"])
@jwt_required()
def get_chat_history():
    user_id = get_jwt_identity()
    db = get_db()

    chat = db.assistant_chats.find_one({"user_id": user_id})
    if not chat or "messages" not in chat:
        return jsonify({"messages": []}), 200

    return jsonify({"messages": chat["messages"]}), 200


@assistant_bp.route("/assistant/history", methods=["DELETE"])
@jwt_required()
def clear_chat_history():
    user_id = get_jwt_identity()
    db = get_db()

    db.assistant_chats.delete_one({"user_id": user_id})
    save_fallback_state()
    return jsonify({"message": "Conversation history cleared successfully"}), 200
