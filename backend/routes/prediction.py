"""
Prediction Routes for LiverLens AI
Handles ML inference, patient LFT submissions, prediction retrieval, and PDF reports.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request, send_file
from flask_jwt_extended import get_jwt_identity, jwt_required
from database import get_db, save_fallback_state
from services.ml_service import predict_liver_assessment, get_model_metadata
from services.pdf_service import generate_prediction_pdf

prediction_bp = Blueprint("prediction", __name__)


def sanitize_prediction_doc(doc):
    """Converts ObjectId and datetime objects to JSON serializable formats."""
    if not doc:
        return doc
    clean = dict(doc)
    clean["id"] = str(clean.get("_id", ""))
    clean["_id"] = str(clean.get("_id", ""))
    clean["user_id"] = str(clean.get("user_id", ""))
    if isinstance(clean.get("created_at"), datetime):
        clean["created_at"] = clean["created_at"].isoformat()
    return clean


@prediction_bp.route("/predictions", methods=["POST"])
@jwt_required()
def create_prediction():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    # Required fields validation
    required_fields = [
        "Age",
        "Gender",
        "Total_Bilirubin",
        "Direct_Bilirubin",
        "Alkaline_Phosphotase",
        "Alamine_Aminotransferase",
        "Aspartate_Aminotransferase",
        "Total_Protiens",
        "Albumin",
        "Albumin_and_Globulin_Ratio",
    ]

    missing = [f for f in required_fields if f not in data or data[f] is None or str(data[f]).strip() == ""]
    if missing:
        return jsonify({"error": f"Missing required parameters: {', '.join(missing)}"}), 400

    # Numeric validations
    try:
        age = float(data["Age"])
        if age < 1 or age > 125:
            return jsonify({"error": "Age must be between 1 and 125 years"}), 400

        gender = str(data["Gender"]).strip().capitalize()
        if gender not in ["Male", "Female"]:
            return jsonify({"error": "Gender must be either 'Male' or 'Female'"}), 400

        tot_bili = float(data["Total_Bilirubin"])
        dir_bili = float(data["Direct_Bilirubin"])
        alp = float(data["Alkaline_Phosphotase"])
        alt = float(data["Alamine_Aminotransferase"])
        ast = float(data["Aspartate_Aminotransferase"])
        tot_prot = float(data["Total_Protiens"])
        alb = float(data["Albumin"])
        ag_ratio = float(data["Albumin_and_Globulin_Ratio"])

        if tot_bili < 0 or dir_bili < 0 or alp < 0 or alt < 0 or ast < 0 or tot_prot < 0 or alb < 0 or ag_ratio < 0:
            return jsonify({"error": "LFT parameters must be positive numbers"}), 400

        if dir_bili > tot_bili + 0.1:
            return jsonify({"error": "Direct Bilirubin cannot exceed Total Bilirubin"}), 400

    except (ValueError, TypeError) as e:
        return jsonify({"error": f"Invalid parameter format: {str(e)}"}), 400

    patient_payload = {
        "Age": age,
        "Gender": gender,
        "Total_Bilirubin": tot_bili,
        "Direct_Bilirubin": dir_bili,
        "Alkaline_Phosphotase": alp,
        "Alamine_Aminotransferase": alt,
        "Aspartate_Aminotransferase": ast,
        "Total_Protiens": tot_prot,
        "Albumin": alb,
        "Albumin_and_Globulin_Ratio": ag_ratio,
    }

    # Execute ML Inference & Health Assessment
    try:
        assessment = predict_liver_assessment(patient_payload)
    except Exception as e:
        return jsonify({"error": f"Error running ML inference: {str(e)}"}), 500

    now = datetime.utcnow()
    record = {
        "user_id": user_id,
        "patient_age": int(age),
        "patient_gender": gender,
        "input_parameters": patient_payload,
        "prediction_code": assessment["prediction_code"],
        "prediction_label": assessment["prediction_label"],
        "assessment_category": assessment["assessment_category"],
        "risk_level": assessment["risk_level"],
        "confidence_percentage": assessment["confidence_percentage"],
        "disease_probability": assessment["disease_probability"],
        "summary_explanation": assessment["summary_explanation"],
        "parameter_analysis": assessment["parameter_analysis"],
        "abnormal_parameters_count": assessment["abnormal_parameters_count"],
        "recommendations": assessment["recommendations"],
        "disclaimer": assessment["disclaimer"],
        "model_version": assessment["model_version"],
        "created_at": now,
    }

    db = get_db()
    result = db.predictions.insert_one(record)
    record["_id"] = result.inserted_id
    save_fallback_state()

    return jsonify({
        "message": "Screening analysis completed successfully",
        "prediction": sanitize_prediction_doc(record),
    }), 201


@prediction_bp.route("/predictions", methods=["GET"])
@jwt_required()
def get_user_predictions():
    user_id = get_jwt_identity()
    db = get_db()

    cursor = db.predictions.find({"user_id": user_id}).sort("created_at", -1)
    results = [sanitize_prediction_doc(doc) for doc in cursor]

    return jsonify({"predictions": results, "count": len(results)}), 200


@prediction_bp.route("/predictions/<prediction_id>", methods=["GET"])
@jwt_required()
def get_prediction_detail(prediction_id):
    user_id = get_jwt_identity()
    db = get_db()

    try:
        doc = db.predictions.find_one({"_id": ObjectId(prediction_id), "user_id": user_id})
    except Exception:
        doc = None

    if not doc:
        return jsonify({"error": "Report not found or access denied"}), 404

    return jsonify({"prediction": sanitize_prediction_doc(doc)}), 200


@prediction_bp.route("/predictions/<prediction_id>", methods=["DELETE"])
@jwt_required()
def delete_prediction(prediction_id):
    user_id = get_jwt_identity()
    db = get_db()

    try:
        res = db.predictions.delete_one({"_id": ObjectId(prediction_id), "user_id": user_id})
    except Exception:
        res = None

    if not res or res.deleted_count == 0:
        return jsonify({"error": "Report not found or already deleted"}), 404

    save_fallback_state()
    return jsonify({"message": "Report deleted successfully"}), 200


@prediction_bp.route("/predictions/<prediction_id>/pdf", methods=["GET"])
@jwt_required()
def download_pdf(prediction_id):
    user_id = get_jwt_identity()
    db = get_db()

    try:
        pred_doc = db.predictions.find_one({"_id": ObjectId(prediction_id), "user_id": user_id})
    except Exception:
        pred_doc = None

    if not pred_doc:
        return jsonify({"error": "Report not found"}), 404

    try:
        user_doc = db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user_doc = None

    pdf_buffer = generate_prediction_pdf(pred_doc, user_doc)
    filename = f"LiverLens_Report_{str(pred_doc['_id'])[:8]}.pdf"

    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=filename,
    )


@prediction_bp.route("/model/info", methods=["GET"])
def get_model_info():
    """Provides genuine ML benchmark evaluation metrics and UCI ILPD documentation."""
    metadata = get_model_metadata()
    return jsonify({"model_info": metadata}), 200
