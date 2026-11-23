"""
Dashboard Route for LiverLens AI
Aggregates user-specific metrics, latest screening report, recent activities, and trend previews.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required
from database import get_db

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def get_dashboard_data():
    user_id = get_jwt_identity()
    db = get_db()

    # User Info
    try:
        user = db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = None

    if not user:
        return jsonify({"error": "User profile not found"}), 404

    # Fetch user predictions
    cursor = db.predictions.find({"user_id": user_id}).sort("created_at", -1)
    predictions = list(cursor)

    total_reports = len(predictions)
    latest_prediction = None
    recent_reports = []
    trend_history = []

    if total_reports > 0:
        latest = predictions[0]
        latest_prediction = {
            "id": str(latest["_id"]),
            "patient_age": latest.get("patient_age"),
            "patient_gender": latest.get("patient_gender"),
            "prediction_code": latest.get("prediction_code"),
            "prediction_label": latest.get("prediction_label"),
            "assessment_category": latest.get("assessment_category"),
            "risk_level": latest.get("risk_level"),
            "confidence_percentage": latest.get("confidence_percentage"),
            "summary_explanation": latest.get("summary_explanation"),
            "parameter_analysis": latest.get("parameter_analysis", {}),
            "abnormal_parameters_count": latest.get("abnormal_parameters_count", 0),
            "created_at": latest.get("created_at", "").isoformat()
            if isinstance(latest.get("created_at"), datetime)
            else str(latest.get("created_at", "")),
        }

        # Recent 5 reports
        for doc in predictions[:5]:
            recent_reports.append({
                "id": str(doc["_id"]),
                "patient_age": doc.get("patient_age"),
                "patient_gender": doc.get("patient_gender"),
                "prediction_label": doc.get("prediction_label"),
                "risk_level": doc.get("risk_level"),
                "confidence_percentage": doc.get("confidence_percentage"),
                "created_at": doc.get("created_at", "").isoformat()
                if isinstance(doc.get("created_at"), datetime)
                else str(doc.get("created_at", "")),
                "alt": doc.get("input_parameters", {}).get("Alamine_Aminotransferase"),
                "ast": doc.get("input_parameters", {}).get("Aspartate_Aminotransferase"),
                "bilirubin": doc.get("input_parameters", {}).get("Total_Bilirubin"),
            })

        # History chronological for charts (up to last 10)
        for doc in reversed(predictions[:10]):
            dt_str = (
                doc.get("created_at").strftime("%b %d")
                if isinstance(doc.get("created_at"), datetime)
                else str(doc.get("created_at", ""))[:10]
            )
            inp = doc.get("input_parameters", {})
            trend_history.append({
                "date": dt_str,
                "ALT": inp.get("Alamine_Aminotransferase"),
                "AST": inp.get("Aspartate_Aminotransferase"),
                "Bilirubin": inp.get("Total_Bilirubin"),
                "Albumin": inp.get("Albumin"),
                "risk_level": doc.get("risk_level"),
            })

    return jsonify({
        "user": {
            "id": str(user["_id"]),
            "full_name": user["full_name"],
            "email": user["email"],
            "created_at": user.get("created_at", "").isoformat()
            if isinstance(user.get("created_at"), datetime)
            else str(user.get("created_at", "")),
        },
        "stats": {
            "total_reports": total_reports,
            "has_data": (total_reports > 0),
            "latest_prediction": latest_prediction,
        },
        "recent_reports": recent_reports,
        "trend_history": trend_history,
    }), 200
