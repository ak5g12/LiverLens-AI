"""
LiverLens AI - Main Backend Application Entrypoint
Flask REST API for ML Liver Disease Screening, Auth, Dashboard, and Health Assistant.
Serves API routes and optionally hosts the production frontend build.
"""

import os
from datetime import datetime
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database import init_db, is_fallback_mode, get_db, save_fallback_state
from routes.auth import auth_bp, bcrypt
from routes.prediction import prediction_bp
from routes.dashboard import dashboard_bp
from routes.assistant import assistant_bp
from routes.profile import profile_bp
from services.ml_service import load_ml_assets, predict_liver_assessment

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIST = os.path.join(BASE_DIR, "frontend", "dist")


def create_app():
    app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")
    app.config["SECRET_KEY"] = Config.SECRET_KEY
    app.config["JWT_SECRET_KEY"] = Config.JWT_SECRET_KEY
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = Config.JWT_ACCESS_TOKEN_EXPIRES

    # Configure CORS
    CORS(
        app,
        resources={r"/api/*": {"origins": "*"}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    )

    # Initialize extensions
    bcrypt.init_app(app)
    jwt = JWTManager(app)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Session expired. Please log in again."}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({"error": "Invalid authorization token."}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({"error": "Authorization token required."}), 401

    # Initialize Database
    init_db()

    # Pre-load ML Model Pipeline
    try:
        load_ml_assets()
        print("[ML Engine] Model pipeline loaded successfully.")
    except Exception as e:
        print(f"[ML Engine] Warning: ML pipeline could not be loaded on startup ({e})")

    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(prediction_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")
    app.register_blueprint(assistant_bp, url_prefix="/api")
    app.register_blueprint(profile_bp, url_prefix="/api")

    # Health check endpoint
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({
            "status": "healthy",
            "service": "LiverLens AI API",
            "database_mode": "persistent_fallback" if is_fallback_mode() else "mongodb_atlas",
            "timestamp": datetime.utcnow().isoformat(),
        }), 200

    # Serve built frontend for single-port deployment
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        if path != "" and os.path.exists(os.path.join(FRONTEND_DIST, path)):
            return send_from_directory(FRONTEND_DIST, path)
        index_file = os.path.join(FRONTEND_DIST, "index.html")
        if os.path.exists(index_file):
            return send_from_directory(FRONTEND_DIST, "index.html")
        return jsonify({
            "message": "LiverLens AI Backend API is active. Start the Vite frontend dev server or build frontend to serve UI.",
            "api_health": "/api/health",
            "model_info": "/api/model/info"
        })

    # Auto-seed demo account with sample screening records if users collection is empty
    seed_demo_account()

    return app


def seed_demo_account():
    db = get_db()
    existing_demo = db.users.find_one({"email": "demo@liverlens.ai"})
    if existing_demo:
        return

    print("[Seed] Creating demo patient account 'demo@liverlens.ai'...")
    demo_password_hash = bcrypt.generate_password_hash("Password123!").decode("utf-8")
    now = datetime.utcnow()
    user_res = db.users.insert_one({
        "full_name": "Demo Patient",
        "email": "demo@liverlens.ai",
        "password_hash": demo_password_hash,
        "created_at": now,
        "updated_at": now,
    })
    demo_user_id = str(user_res.inserted_id)

    # Seed 2 realistic demonstration reports from UCI ILPD data
    sample_1_lft = {
        "Age": 45,
        "Gender": "Male",
        "Total_Bilirubin": 0.8,
        "Direct_Bilirubin": 0.2,
        "Alkaline_Phosphotase": 115,
        "Alamine_Aminotransferase": 24,
        "Aspartate_Aminotransferase": 28,
        "Total_Protiens": 7.1,
        "Albumin": 4.1,
        "Albumin_and_Globulin_Ratio": 1.3,
    }
    assessment_1 = predict_liver_assessment(sample_1_lft)
    db.predictions.insert_one({
        "user_id": demo_user_id,
        "patient_age": 45,
        "patient_gender": "Male",
        "input_parameters": sample_1_lft,
        "prediction_code": assessment_1["prediction_code"],
        "prediction_label": assessment_1["prediction_label"],
        "assessment_category": assessment_1["assessment_category"],
        "risk_level": assessment_1["risk_level"],
        "confidence_percentage": assessment_1["confidence_percentage"],
        "disease_probability": assessment_1["disease_probability"],
        "summary_explanation": assessment_1["summary_explanation"],
        "parameter_analysis": assessment_1["parameter_analysis"],
        "abnormal_parameters_count": assessment_1["abnormal_parameters_count"],
        "recommendations": assessment_1["recommendations"],
        "disclaimer": assessment_1["disclaimer"],
        "model_version": assessment_1["model_version"],
        "is_sample_demo": True,
        "created_at": datetime(2026, 10, 15, 10, 30),
    })

    sample_2_lft = {
        "Age": 52,
        "Gender": "Male",
        "Total_Bilirubin": 2.4,
        "Direct_Bilirubin": 1.1,
        "Alkaline_Phosphotase": 290,
        "Alamine_Aminotransferase": 78,
        "Aspartate_Aminotransferase": 85,
        "Total_Protiens": 6.8,
        "Albumin": 3.2,
        "Albumin_and_Globulin_Ratio": 0.7,
    }
    assessment_2 = predict_liver_assessment(sample_2_lft)
    db.predictions.insert_one({
        "user_id": demo_user_id,
        "patient_age": 52,
        "patient_gender": "Male",
        "input_parameters": sample_2_lft,
        "prediction_code": assessment_2["prediction_code"],
        "prediction_label": assessment_2["prediction_label"],
        "assessment_category": assessment_2["assessment_category"],
        "risk_level": assessment_2["risk_level"],
        "confidence_percentage": assessment_2["confidence_percentage"],
        "disease_probability": assessment_2["disease_probability"],
        "summary_explanation": assessment_2["summary_explanation"],
        "parameter_analysis": assessment_2["parameter_analysis"],
        "abnormal_parameters_count": assessment_2["abnormal_parameters_count"],
        "recommendations": assessment_2["recommendations"],
        "disclaimer": assessment_2["disclaimer"],
        "model_version": assessment_2["model_version"],
        "is_sample_demo": True,
        "created_at": datetime(2026, 10, 28, 14, 15),
    })

    save_fallback_state()
    print("[Seed] Demo account and 2 sample reports initialized.")


if __name__ == "__main__":
    app = create_app()
    port = Config.PORT
    print(f"Starting LiverLens AI Backend on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=Config.DEBUG)
