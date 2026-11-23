"""
ML Inference and Health Assessment Service for LiverLens AI
Loads the pre-trained pipeline and provides structured, medically grounded parameter analyses.
"""

import os
import json
import logging
import joblib
import pandas as pd
import numpy as np

logger = logging.getLogger("liverlens.ml_service")
logger.setLevel(logging.INFO)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "ml", "best_model.joblib")
METADATA_PATH = os.path.join(BASE_DIR, "ml", "model_metadata.json")

_model_pipeline = None
_metadata = None

# Standard clinical reference ranges for adult Liver Function Tests (LFT)
# Note: General reference ranges. May vary slightly by individual laboratory protocol.
LFT_REFERENCE_RANGES = {
    "Total_Bilirubin": {
        "name": "Total Bilirubin",
        "unit": "mg/dL",
        "min": 0.1,
        "max": 1.2,
        "description": "Total yellow breakdown product of normal heme catabolism.",
        "high_explanation": "Elevated bilirubin may indicate impaired liver clearance, bile duct obstruction, or increased red blood cell breakdown.",
        "low_explanation": "Low bilirubin is generally not clinically concerning.",
    },
    "Direct_Bilirubin": {
        "name": "Direct Bilirubin (Conjugated)",
        "unit": "mg/dL",
        "min": 0.0,
        "max": 0.3,
        "description": "Water-soluble bilirubin conjugated by the liver for excretion into bile.",
        "high_explanation": "Elevated direct bilirubin often points towards cholestasis or hepatocellular injury where excretion into bile is hindered.",
        "low_explanation": "Normal/low levels are typical in healthy individuals.",
    },
    "Alkaline_Phosphotase": {
        "name": "Alkaline Phosphatase (ALP)",
        "unit": "IU/L",
        "min": 44.0,
        "max": 147.0,
        "description": "Enzyme concentrated in liver bile ducts and bone tissue.",
        "high_explanation": "Elevated ALP frequently suggests biliary tract blockage, inflammation, or active bone turnover.",
        "low_explanation": "Low ALP is uncommon but can occur in severe malnutrition or zinc deficiency.",
    },
    "Alamine_Aminotransferase": {
        "name": "Alanine Aminotransferase (ALT / SGPT)",
        "unit": "IU/L",
        "min": 7.0,
        "max": 56.0,
        "description": "Primary liver-specific enzyme released into the bloodstream during liver cell irritation or injury.",
        "high_explanation": "Elevated ALT is one of the most sensitive markers for active liver inflammation, fatty liver, or hepatitis.",
        "low_explanation": "Low ALT is considered normal and reassuring.",
    },
    "Aspartate_Aminotransferase": {
        "name": "Aspartate Aminotransferase (AST / SGOT)",
        "unit": "IU/L",
        "min": 10.0,
        "max": 40.0,
        "description": "Enzyme found in liver cells, heart, muscle, and kidney tissue.",
        "high_explanation": "Elevated AST reflects tissue cellular damage. An AST higher than ALT is sometimes observed in alcoholic liver injury or advanced fibrosis.",
        "low_explanation": "Low AST is normal in healthy individuals.",
    },
    "Total_Protiens": {
        "name": "Total Proteins",
        "unit": "g/dL",
        "min": 6.0,
        "max": 8.3,
        "description": "Total amount of protein in the blood serum, primarily albumin and globulins.",
        "high_explanation": "High total protein can be associated with chronic inflammation, dehydration, or immune system disorders.",
        "low_explanation": "Low total protein can indicate decreased liver synthetic ability or protein-losing nephropathy.",
    },
    "Albumin": {
        "name": "Albumin",
        "unit": "g/dL",
        "min": 3.5,
        "max": 5.5,
        "description": "Major protein produced exclusively by the liver that maintains blood oncotic pressure and transports substances.",
        "high_explanation": "High albumin is almost always caused by severe dehydration.",
        "low_explanation": "Low albumin is a hallmark indicator of reduced hepatic synthetic capacity or chronic liver disease.",
    },
    "Albumin_and_Globulin_Ratio": {
        "name": "Albumin / Globulin (A/G) Ratio",
        "unit": "ratio",
        "min": 0.8,
        "max": 2.0,
        "description": "Ratio comparing albumin concentration against serum globulins.",
        "high_explanation": "High A/G ratio is rare and usually due to underproduction of antibodies or genetic factors.",
        "low_explanation": "A reversed or low A/G ratio (below 0.8) strongly suggests either decreased albumin synthesis or elevated globulins from chronic liver disease.",
    },
}


def load_ml_assets():
    global _model_pipeline, _metadata
    if _model_pipeline is not None and _metadata is not None:
        return _model_pipeline, _metadata

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}. Run training/train_model.py first.")

    logger.info(f"Loading ML model pipeline from {MODEL_PATH}...")
    _model_pipeline = joblib.load(MODEL_PATH)

    if os.path.exists(METADATA_PATH):
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            _metadata = json.load(f)
    else:
        _metadata = {"model": "RandomForest", "status": "Loaded without metadata"}

    return _model_pipeline, _metadata


def analyze_lft_parameters(params: dict) -> dict:
    """Evaluates each parameter against clinical reference ranges and returns structured status."""
    analysis = {}
    abnormal_count = 0

    for key, meta in LFT_REFERENCE_RANGES.items():
        val = params.get(key)
        if val is None:
            continue
        try:
            num_val = float(val)
        except (ValueError, TypeError):
            continue

        min_val = meta["min"]
        max_val = meta["max"]

        if num_val < min_val:
            status = "low"
            status_text = "Below Reference Range"
            explanation = meta["low_explanation"]
            abnormal_count += 1
        elif num_val > max_val:
            status = "elevated"
            status_text = "Above Reference Range"
            explanation = meta["high_explanation"]
            abnormal_count += 1
        else:
            status = "normal"
            status_text = "Normal / Within Range"
            explanation = "Value falls comfortably within the expected laboratory reference interval."

        analysis[key] = {
            "name": meta["name"],
            "value": num_val,
            "unit": meta["unit"],
            "reference_range": f"{min_val} - {max_val} {meta['unit']}",
            "status": status,
            "status_text": status_text,
            "description": meta["description"],
            "explanation": explanation,
        }

    return {"parameters": analysis, "abnormal_count": abnormal_count}


def predict_liver_assessment(patient_data: dict) -> dict:
    pipeline, metadata = load_ml_assets()

    # Format dataframe matching training features
    # Numerical: Age, Total_Bilirubin, Direct_Bilirubin, Alkaline_Phosphotase,
    #            Alamine_Aminotransferase, Aspartate_Aminotransferase, Total_Protiens,
    #            Albumin, Albumin_and_Globulin_Ratio
    # Categorical: Gender ('Male', 'Female')
    row = {
        "Age": float(patient_data["Age"]),
        "Gender": str(patient_data["Gender"]).strip().capitalize(),
        "Total_Bilirubin": float(patient_data["Total_Bilirubin"]),
        "Direct_Bilirubin": float(patient_data["Direct_Bilirubin"]),
        "Alkaline_Phosphotase": float(patient_data["Alkaline_Phosphotase"]),
        "Alamine_Aminotransferase": float(patient_data["Alamine_Aminotransferase"]),
        "Aspartate_Aminotransferase": float(patient_data["Aspartate_Aminotransferase"]),
        "Total_Protiens": float(patient_data["Total_Protiens"]),
        "Albumin": float(patient_data["Albumin"]),
        "Albumin_and_Globulin_Ratio": float(patient_data["Albumin_and_Globulin_Ratio"]),
    }

    df_input = pd.DataFrame([row])

    # Run ML prediction
    prediction_raw = int(pipeline.predict(df_input)[0])
    probabilities = pipeline.predict_proba(df_input)[0]

    # Target: 1 = Liver disease indicated / elevated risk, 0 = Normal / low risk
    prob_disease = float(probabilities[1]) if len(probabilities) > 1 else float(prediction_raw)

    param_analysis = analyze_lft_parameters(row)
    abnormal_count = param_analysis["abnormal_count"]

    if prediction_raw == 1:
        assessment_category = "Elevated Risk Detected"
        risk_level = "High" if prob_disease > 0.70 else "Moderate"
        summary_explanation = (
            "The machine learning screening model identified biometric and enzymatic patterns "
            "consistent with potential hepatic strain or liver involvement. "
            f"Specifically, {abnormal_count} of your liver function markers deviate from standard laboratory reference ranges."
        )
        recommendations = [
            "Schedule a formal clinical consultation with a primary physician or gastroenterologist for comprehensive diagnostic testing.",
            "Bring this screening summary along with your official laboratory blood work report to your appointment.",
            "Avoid alcohol consumption, unprescribed over-the-counter painkillers (such as high-dose acetaminophen/paracetamol), and unverified herbal supplements.",
            "Maintain optimal hydration and a nutrient-dense, low-fat Mediterranean-style diet.",
            "Consider follow-up imaging (e.g., abdominal ultrasound or FibroScan) as guided by your healthcare professional."
        ]
    else:
        assessment_category = "Low Risk / Likely Healthy Range"
        risk_level = "Low"
        summary_explanation = (
            "The machine learning model did not detect patterns characteristic of chronic or acute liver disease. "
            "Your liver enzymes, bilirubin, and protein levels appear predominantly balanced within typical parameters."
        )
        recommendations = [
            "Continue periodic preventive health screening as advised for your age group.",
            "Maintain an active lifestyle with regular aerobic exercise and balanced nutrition.",
            "Limit regular alcohol intake and drink plenty of fresh water throughout the day.",
            "If you experience any unusual symptoms such as persistent fatigue, abdominal discomfort, or jaundice, consult a medical doctor promptly."
        ]

    return {
        "prediction_code": prediction_raw,
        "prediction_label": "Liver Disease Pattern Detected" if prediction_raw == 1 else "Normal / Low Risk Pattern",
        "assessment_category": assessment_category,
        "risk_level": risk_level,
        "confidence_percentage": round(prob_disease * 100, 1) if prediction_raw == 1 else round((1 - prob_disease) * 100, 1),
        "disease_probability": round(prob_disease, 4),
        "summary_explanation": summary_explanation,
        "parameter_analysis": param_analysis["parameters"],
        "abnormal_parameters_count": abnormal_count,
        "recommendations": recommendations,
        "disclaimer": (
            "Educational screening result only. This software does not provide medical diagnoses, "
            "clinical evaluations, or prescription treatments. Always consult a licensed medical doctor."
        ),
        "model_version": metadata.get("selected_model", "RandomForest"),
    }


def get_model_metadata():
    _, metadata = load_ml_assets()
    return metadata
