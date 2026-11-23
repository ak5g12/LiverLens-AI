"""
Authentication Routes for LiverLens AI
Handles User Registration, Login, JWT verification, and Password Security.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    jwt_required,
)
from database import get_db, save_fallback_state

auth_bp = Blueprint("auth", __name__)
bcrypt = Bcrypt()


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    confirm_password = data.get("confirm_password", "")

    # Validation
    if not full_name:
        return jsonify({"error": "Full Name is required"}), 400
    if not email or "@" not in email or "." not in email:
        return jsonify({"error": "Please provide a valid email address"}), 400
    if not password:
        return jsonify({"error": "Password is required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long"}), 400
    if password != confirm_password:
        return jsonify({"error": "Passwords do not match"}), 400

    db = get_db()
    existing_user = db.users.find_one({"email": email})
    if existing_user:
        return jsonify({"error": "An account with this email address already exists"}), 409

    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    now = datetime.utcnow()
    user_doc = {
        "full_name": full_name,
        "email": email,
        "password_hash": password_hash,
        "created_at": now,
        "updated_at": now,
    }

    result = db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    save_fallback_state()

    token = create_access_token(
        identity=user_id,
        additional_claims={"email": email, "full_name": full_name},
    )

    return jsonify({
        "message": "Account created successfully",
        "token": token,
        "user": {
            "id": user_id,
            "full_name": full_name,
            "email": email,
            "created_at": now.isoformat(),
        }
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    db = get_db()
    user = db.users.find_one({"email": email})

    if not user or not bcrypt.check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email address or password"}), 401

    user_id = str(user["_id"])
    token = create_access_token(
        identity=user_id,
        additional_claims={"email": user["email"], "full_name": user["full_name"]},
    )

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user_id,
            "full_name": user["full_name"],
            "email": user["email"],
            "created_at": user.get("created_at", datetime.utcnow()).isoformat()
            if isinstance(user.get("created_at"), datetime)
            else str(user.get("created_at", "")),
        }
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    db = get_db()

    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = None

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "user": {
            "id": str(user["_id"]),
            "full_name": user["full_name"],
            "email": user["email"],
            "created_at": user.get("created_at", datetime.utcnow()).isoformat()
            if isinstance(user.get("created_at"), datetime)
            else str(user.get("created_at", "")),
        }
    }), 200
