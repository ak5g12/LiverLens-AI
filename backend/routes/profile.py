"""
Profile Routes for LiverLens AI
Handles user profile retrieval, account updates, and secure password changes.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_bcrypt import Bcrypt
from flask_jwt_extended import get_jwt_identity, jwt_required
from database import get_db, save_fallback_state

profile_bp = Blueprint("profile", __name__)
bcrypt = Bcrypt()


@profile_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    db = get_db()

    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = None

    if not user:
        return jsonify({"error": "User profile not found"}), 404

    # Stats
    total_screenings = db.predictions.count_documents({"user_id": user_id})

    return jsonify({
        "profile": {
            "id": str(user["_id"]),
            "full_name": user["full_name"],
            "email": user["email"],
            "created_at": user.get("created_at", datetime.utcnow()).isoformat()
            if isinstance(user.get("created_at"), datetime)
            else str(user.get("created_at", "")),
            "total_screenings": total_screenings,
        }
    }), 200


@profile_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    db = get_db()
    data = request.get_json(silent=True) or {}

    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = None

    if not user:
        return jsonify({"error": "User not found"}), 404

    update_fields = {}

    # Update Full Name
    if "full_name" in data:
        full_name = data["full_name"].strip()
        if not full_name:
            return jsonify({"error": "Full name cannot be blank"}), 400
        update_fields["full_name"] = full_name

    # Update Email
    if "email" in data:
        new_email = data["email"].strip().lower()
        if not new_email or "@" not in new_email:
            return jsonify({"error": "Valid email address is required"}), 400
        if new_email != user["email"]:
            exists = db.users.find_one({"email": new_email})
            if exists:
                return jsonify({"error": "Email is already taken by another account"}), 409
            update_fields["email"] = new_email

    # Change Password
    if "new_password" in data and data["new_password"]:
        current_password = data.get("current_password", "")
        if not current_password:
            return jsonify({"error": "Current password is required to change password"}), 400
        if not bcrypt.check_password_hash(user["password_hash"], current_password):
            return jsonify({"error": "Current password does not match"}), 401

        new_password = data["new_password"]
        if len(new_password) < 6:
            return jsonify({"error": "New password must be at least 6 characters"}), 400

        update_fields["password_hash"] = bcrypt.generate_password_hash(new_password).decode("utf-8")

    if not update_fields:
        return jsonify({"message": "No changes submitted"}), 200

    update_fields["updated_at"] = datetime.utcnow()
    db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update_fields})
    save_fallback_state()

    # Return refreshed user info
    refreshed = db.users.find_one({"_id": ObjectId(user_id)})

    return jsonify({
        "message": "Profile updated successfully",
        "profile": {
            "id": str(refreshed["_id"]),
            "full_name": refreshed["full_name"],
            "email": refreshed["email"],
        }
    }), 200
