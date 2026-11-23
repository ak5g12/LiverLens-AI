"""
Comprehensive Full-Stack Workflow Verification Script for LiverLens AI
Tests authentication, predictions, PDF report generation, AI assistant, and dashboard.
"""

import sys
import os

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend"))

from app import create_app

def run_tests():
    print("=" * 60)
    print("Starting Comprehensive LiverLens AI Workflow Test")
    print("=" * 60)

    app = create_app()
    client = app.test_client()

    # 1. Health Check
    res = client.get("/api/health")
    assert res.status_code == 200, f"Health check failed: {res.status_code}"
    print("[PASS] 1. API Health Check OK:", res.get_json()["service"])

    # 2. Registration
    reg_payload = {
        "full_name": "Test Patient",
        "email": "test_patient@liverlens.ai",
        "password": "Password123!",
        "confirm_password": "Password123!",
    }
    reg_res = client.post("/api/auth/register", json=reg_payload)
    if reg_res.status_code == 409:
        print("[INFO] User already registered, proceeding to login...")
    else:
        assert reg_res.status_code == 201, f"Registration failed: {reg_res.get_json()}"
        print("[PASS] 2. User Registration OK:", reg_res.get_json()["user"]["email"])

    # 3. Login
    login_res = client.post("/api/auth/login", json={
        "email": "test_patient@liverlens.ai",
        "password": "Password123!",
    })
    assert login_res.status_code == 200, f"Login failed: {login_res.get_json()}"
    token = login_res.get_json()["token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("[PASS] 3. User Login & JWT Issuance OK")

    # 4. Auth Me Check
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200, f"/me failed: {me_res.get_json()}"
    print("[PASS] 4. Authenticated /me Profile Retrieval OK:", me_res.get_json()["user"]["full_name"])

    # 5. Dashboard Data
    dash_res = client.get("/api/dashboard", headers=headers)
    assert dash_res.status_code == 200, f"Dashboard retrieval failed: {dash_res.get_json()}"
    print("[PASS] 5. Dashboard Aggregation OK. Total reports for user:", dash_res.get_json()["stats"]["total_reports"])

    # 6. ML Prediction Submission
    pred_payload = {
        "Age": 54,
        "Gender": "Male",
        "Total_Bilirubin": 2.2,
        "Direct_Bilirubin": 1.0,
        "Alkaline_Phosphotase": 280,
        "Alamine_Aminotransferase": 72,
        "Aspartate_Aminotransferase": 80,
        "Total_Protiens": 6.9,
        "Albumin": 3.3,
        "Albumin_and_Globulin_Ratio": 0.8,
    }
    pred_res = client.post("/api/predictions", json=pred_payload, headers=headers)
    assert pred_res.status_code == 201, f"Prediction submission failed: {pred_res.get_json()}"
    pred_data = pred_res.get_json()["prediction"]
    pred_id = pred_data["id"]
    print(f"[PASS] 6. ML Inference OK:")
    print(f"       Prediction Label: {pred_data['prediction_label']}")
    print(f"       Assessment:       {pred_data['assessment_category']}")
    print(f"       Risk Level:       {pred_data['risk_level']}")
    print(f"       Confidence:       {pred_data['confidence_percentage']}%")
    print(f"       Flagged Markers:  {pred_data['abnormal_parameters_count']}")

    # 7. Fetch Prediction Details
    detail_res = client.get(f"/api/predictions/{pred_id}", headers=headers)
    assert detail_res.status_code == 200, f"Prediction detail fetch failed: {detail_res.get_json()}"
    print("[PASS] 7. Prediction Detail Retrieval OK")

    # 8. Generate & Download PDF Report
    pdf_res = client.get(f"/api/predictions/{pred_id}/pdf", headers=headers)
    assert pdf_res.status_code == 200, f"PDF generation failed: {pdf_res.status_code}"
    assert len(pdf_res.data) > 1000, "PDF buffer appears empty or corrupted"
    print(f"[PASS] 8. Official PDF Report Generation OK: {len(pdf_res.data)} bytes generated")

    # 9. AI Health Assistant Conversation
    chat_res = client.post("/api/assistant/chat", json={
        "message": "Why is my ALT enzyme high and what does it mean?"
    }, headers=headers)
    assert chat_res.status_code == 200, f"AI assistant chat failed: {chat_res.get_json()}"
    reply = chat_res.get_json()["reply"]
    assert len(reply) > 20, "Assistant reply was too short"
    print("[PASS] 9. AI Health Assistant Context-Aware Reply OK")

    # 10. Assistant History Retrieval
    hist_res = client.get("/api/assistant/history", headers=headers)
    assert hist_res.status_code == 200, f"Chat history retrieval failed: {hist_res.get_json()}"
    assert len(hist_res.get_json()["messages"]) >= 2, "Expected at least 2 messages in history"
    print(f"[PASS] 10. Chat History Persisted OK ({len(hist_res.get_json()['messages'])} messages)")

    # 11. Profile Update
    prof_update = client.put("/api/profile", json={
        "full_name": "Test Patient Updated",
    }, headers=headers)
    assert prof_update.status_code == 200, f"Profile update failed: {prof_update.get_json()}"
    print("[PASS] 11. Profile Information Update OK")

    # 12. Model Benchmark & Metadata API
    model_res = client.get("/api/model/info")
    assert model_res.status_code == 200, f"Model info failed: {model_res.get_json()}"
    meta = model_res.get_json()["model_info"]
    print(f"[PASS] 12. Model Benchmark & Transparency Documentation OK:")
    print(f"       Dataset: {meta['dataset_name']} ({meta['year']})")
    print(f"       Selected Model: {meta['selected_model']}")
    print(f"       Evaluated Models: {list(meta['models_evaluated'].keys())}")

    # 13. Frontend Static Serving Test
    static_res = client.get("/")
    assert static_res.status_code == 200, f"Frontend root serving failed: {static_res.status_code}"
    assert b"LiverLens AI" in static_res.data, "Vite index.html not served properly"
    print("[PASS] 13. Frontend Static Production Build Serving OK")

    print("=" * 60)
    print("ALL 13 WORKFLOW VERIFICATION TESTS PASSED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
