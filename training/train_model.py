"""
LiverLens AI - ML Model Training Pipeline
Dataset: Indian Liver Patient Dataset (ILPD) - UCI Machine Learning Repository
Source URL: https://archive.ics.uci.edu/dataset/225/ilpd+indian+
Citation: Bendi Venkata Ramana, M. S. Prasad Babu, and N. B. Venkateswarlu (2012).
"""

import json
import os
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "dataset", "ilpd.csv")
MODEL_DIR = os.path.join(BASE_DIR, "backend", "ml")
os.makedirs(MODEL_DIR, exist_ok=True)

COLUMN_NAMES = [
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
    "Target",
]

NUMERICAL_FEATURES = [
    "Age",
    "Total_Bilirubin",
    "Direct_Bilirubin",
    "Alkaline_Phosphotase",
    "Alamine_Aminotransferase",
    "Aspartate_Aminotransferase",
    "Total_Protiens",
    "Albumin",
    "Albumin_and_Globulin_Ratio",
]

CATEGORICAL_FEATURES = ["Gender"]


def load_and_preprocess_data():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Run 'python dataset/download_data.py' first."
        )

    print(f"Loading ILPD dataset from {DATA_PATH}...")
    df = pd.read_csv(DATA_PATH, names=COLUMN_NAMES, header=None)

    # In ILPD: 1 = Liver patient, 2 = Non-liver patient
    # Recode: 1 -> 1 (Liver Disease Detected / Risk), 2 -> 0 (No Liver Disease / Normal)
    df["Target"] = df["Target"].map({1: 1, 2: 0})

    # Clean gender strings if necessary
    df["Gender"] = df["Gender"].astype(str).str.strip().str.capitalize()

    print(f"Dataset shape: {df.shape}")
    print(f"Missing values per column:\n{df.isnull().sum()[df.isnull().sum() > 0]}")
    print(f"Class distribution: {df['Target'].value_counts().to_dict()} (1=Disease, 0=Healthy)")

    X = df.drop(columns=["Target"])
    y = df["Target"]

    return X, y


def build_preprocessor():
    num_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )

    cat_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(drop="first", handle_unknown="ignore")),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", num_pipeline, NUMERICAL_FEATURES),
            ("cat", cat_pipeline, CATEGORICAL_FEATURES),
        ]
    )
    return preprocessor


def train_and_evaluate():
    X, y = load_and_preprocess_data()

    # Stratified Train/Test Split (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=42
    )

    preprocessor = build_preprocessor()

    # Models to compare
    models = {
        "LogisticRegression": LogisticRegression(
            class_weight="balanced",
            max_iter=1000,
            random_state=42,
            solver="liblinear",
        ),
        "RandomForest": RandomForestClassifier(
            n_estimators=150,
            max_depth=6,
            min_samples_split=5,
            min_samples_leaf=3,
            class_weight="balanced",
            random_state=42,
        ),
    }

    results = {}
    fitted_pipelines = {}

    for name, model in models.items():
        print(f"\nTraining {name}...")
        pipeline = Pipeline(steps=[("preprocessor", preprocessor), ("classifier", model)])

        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        y_prob = pipeline.predict_proba(X_test)[:, 1]

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, zero_division=0))
        rec = float(recall_score(y_test, y_pred, zero_division=0))
        f1 = float(f1_score(y_test, y_pred, zero_division=0))
        auc = float(roc_auc_score(y_test, y_prob))
        cm = confusion_matrix(y_test, y_pred).tolist()

        print(f"Results for {name}:")
        print(f"  Accuracy:  {acc:.4f}")
        print(f"  Precision: {prec:.4f}")
        print(f"  Recall:    {rec:.4f}")
        print(f"  F1-Score:  {f1:.4f}")
        print(f"  ROC-AUC:   {auc:.4f}")
        print(f"  Confusion Matrix: {cm}")

        results[name] = {
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1_score": f1,
            "roc_auc": auc,
            "confusion_matrix": cm,
            "classification_report": classification_report(y_test, y_pred, output_dict=True),
        }
        fitted_pipelines[name] = pipeline

    # Select the model with better balance of recall and F1 score for healthcare screening
    # In screening, high recall (detecting potential cases) with reasonable precision is paramount
    rf_f1 = results["RandomForest"]["f1_score"]
    lr_f1 = results["LogisticRegression"]["f1_score"]
    best_model_name = "RandomForest" if rf_f1 >= lr_f1 else "LogisticRegression"
    print(f"\nSelected best model: {best_model_name}")

    best_pipeline = fitted_pipelines[best_model_name]

    # Save best pipeline
    model_save_path = os.path.join(MODEL_DIR, "best_model.joblib")
    joblib.dump(best_pipeline, model_save_path)
    print(f"Saved model pipeline to {model_save_path}")

    # Feature importances / coefficients
    feature_importance_list = []
    try:
        classifier = best_pipeline.named_steps["classifier"]
        feature_names = NUMERICAL_FEATURES + ["Gender_Male"]
        if hasattr(classifier, "feature_importances_"):
            importances = classifier.feature_importances_
            feature_importance_list = [
                {"feature": f, "importance": round(float(imp), 4)}
                for f, imp in sorted(zip(feature_names, importances), key=lambda x: x[1], reverse=True)
            ]
        elif hasattr(classifier, "coef_"):
            coefs = np.abs(classifier.coef_[0])
            feature_importance_list = [
                {"feature": f, "importance": round(float(c), 4)}
                for f, c in sorted(zip(feature_names, coefs), key=lambda x: x[1], reverse=True)
            ]
    except Exception as e:
        print("Feature importance extraction warning:", e)

    # Save metadata & evaluation report
    metadata = {
        "dataset_name": "Indian Liver Patient Dataset (ILPD)",
        "source": "UCI Machine Learning Repository",
        "dataset_url": "https://archive.ics.uci.edu/dataset/225/ilpd+indian+",
        "year": 2012,
        "sample_size": len(X),
        "features": COLUMN_NAMES[:-1],
        "target": "Liver Disease (1) vs Normal (0)",
        "selected_model": best_model_name,
        "models_evaluated": results,
        "feature_importances": feature_importance_list,
        "limitations": [
            "Dataset collected in Andhra Pradesh, India in 2012 with 583 records.",
            "Class imbalance: ~71% liver disease patients vs ~29% non-liver disease controls.",
            "Contains 4 missing values in Albumin_and_Globulin_Ratio, imputed via median.",
            "Not clinically validated for diagnostic use; strictly for educational screening.",
        ],
        "disclaimer": (
            "LiverLens AI is an educational screening system and does NOT provide a medical diagnosis. "
            "Always consult a qualified healthcare provider for proper clinical evaluation."
        ),
    }

    meta_path = os.path.join(MODEL_DIR, "model_metadata.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print(f"Saved model metadata and benchmark report to {meta_path}")

    return metadata


if __name__ == "__main__":
    train_and_evaluate()
