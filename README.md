# LiverLens AI 🫁
### Liver Disease Prediction and Health Assessment System

[![Python 3.12](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![Flask 3.1](https://img.shields.io/badge/Flask-3.1-black.svg)](https://flask.palletsprojects.com/)
[![React 18](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vitejs.dev/)
[![Scikit--Learn 1.7](https://img.shields.io/badge/Scikit--Learn-1.7-orange.svg)](https://scikit-learn.org/)
[![Tailwind CSS 3](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)

> **⚠️ MANDATORY CLINICAL & EDUCATIONAL DISCLAIMER**  
> **LiverLens AI is an educational screening software system developed for academic, health literacy, and preventative research purposes. It does NOT provide a medical diagnosis, clinical opinion, or pharmaceutical prescription.**  
> Biomarker predictions are generated via statistical machine learning algorithms trained on historical retrospective records. Never start, discontinue, or alter any medical treatment without the direct supervision of a licensed physician or gastroenterologist.

---

## 1. Project Overview

The human liver is responsible for over **500 vital biological functions**—including metabolic energy regulation, bile synthesis, pharmaceutical detoxification, and blood protein production. Because the liver has few sensory pain nerves in its parenchyma, early liver strain often presents silently without acute pain.

**LiverLens AI** translates standard Liver Function Test (LFT) laboratory results into actionable, accessible, and structured health screening assessments.

### Key Capabilities:
- **Biometric & LFT Inference:** Evaluates 8 serum biomarkers against an ensemble Random Forest model trained on the UCI Indian Liver Patient Dataset.
- **Accessible English Health Explanations:** Automatically translates complex enzymology (ALT, AST, ALP, Bilirubin, Albumin, A/G ratio) into clear, non-technical explanations.
- **Anatomical Visualization:** Interactive SVG liver models detailing the right lobe, left lobe, falciform fold, and gallbladder.
- **Biomarker Longitudinal Trends:** Interactive Recharts time-series tracking with clinical reference interval thresholds.
- **Official Medical PDF Export:** Branded report generation via ReportLab detailing patient profile, flagged enzymes, confidence metrics, and doctor consultation checklists.
- **Context-Aware AI Health Assistant:** Conversational assistant grounded in the patient's latest test report. Compatible with Google Gemini API, with a robust built-in clinical rule engine when API keys are unconfigured.
- **Enterprise-Grade Security:** Bcrypt password hashing, JWT stateless authentication, strict user-level data isolation, and MongoDB persistence.

---

## 2. Technology Stack

### Frontend:
- **Framework:** React 18 with Vite 5
- **Styling:** Tailwind CSS with custom medical color palette (Teal, Navy, Emerald, Rose)
- **Icons:** Lucide React
- **Data Visualization:** Recharts
- **HTTP Client:** Axios with JWT request/response interceptors
- **Routing:** React Router v6

### Backend:
- **Framework:** Python Flask (v3.1)
- **CORS:** Flask-CORS
- **Authentication:** Flask-JWT-Extended (HMAC SHA-256)
- **Password Hashing:** Flask-Bcrypt (Blowfish cipher)
- **Database Driver:** PyMongo (with MongoDB Atlas support and persistent local JSON fallback)
- **PDF Generation:** ReportLab 5.0

### Machine Learning:
- **Dataset:** UCI Machine Learning Repository — Indian Liver Patient Dataset (ILPD, 2012)
- **Libraries:** Scikit-learn, Pandas, NumPy, Joblib
- **Pipeline:** Median imputation, StandardScaler, One-Hot Encoding, Stratified 80/20 train/test split
- **Evaluated Models:** Random Forest Classifier vs. Logistic Regression

---

## 3. Machine Learning Benchmark & Dataset Transparency

### Official UCI Dataset Source
- **Repository:** UCI Machine Learning Repository
- **URL:** [https://archive.ics.uci.edu/dataset/225/ilpd+indian+](https://archive.ics.uci.edu/dataset/225/ilpd+indian+)
- **Original Authors:** Bendi Venkata Ramana, M. S. Prasad Babu, and N. B. Venkateswarlu (2012).
- **Records:** 583 clinical patient cases collected in Andhra Pradesh, India.
- **Target Distribution:** 416 liver disease cases vs. 167 non-liver disease controls (~71% class imbalance).

### Stratified Evaluation Results (80/20 Train/Test Split)

| Algorithm | Accuracy | Precision | Recall (Sensitivity) | F1-Score | ROC-AUC | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Random Forest (Selected)** | **75.2%** | **87.5%** | **75.9%** | **0.813** | **0.820** | **Active Production Engine** |
| Logistic Regression | 72.6% | 91.8% | 67.5% | 0.778 | 0.830 | Evaluated Baseline |

*Why Random Forest was selected:* In preventative health screening, maximizing **Recall / Sensitivity (75.9%)** and the harmonic F1-score is paramount to avoid missing potential early-stage liver disease cases (minimizing false negatives).

### Biomarker Feature Importances:
1. **Alkaline Phosphatase (ALP):** 15.8%
2. **Aspartate Aminotransferase (AST):** 15.0%
3. **Total Bilirubin:** 13.5%
4. **Direct Bilirubin:** 12.5%
5. **Alanine Aminotransferase (ALT):** 12.0%
6. **Age:** 11.0%
7. **Albumin:** 7.7%
8. **Total Proteins:** 6.2%
9. **Albumin/Globulin Ratio:** 5.5%
10. **Gender:** 0.8%

---

## 4. Project Directory Structure

```text
LiverLens AI/
├── backend/
│   ├── app.py                      # Flask REST entrypoint & static SPA hosting
│   ├── config.py                   # Environment configuration loader
│   ├── database.py                 # MongoDB Atlas connector & persistent fallback
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # Sample environment variables
│   ├── ml/
│   │   ├── best_model.joblib       # Persisted trained pipeline
│   │   └── model_metadata.json     # Benchmark metrics & feature importances
│   ├── routes/
│   │   ├── auth.py                 # Registration, login, /me routes
│   │   ├── prediction.py           # ML inference, retrieval, PDF download
│   │   ├── dashboard.py            # Aggregated statistics & metrics
│   │   ├── assistant.py            # AI chat grounded in user screening history
│   │   └── profile.py              # Account updates and password management
│   ├── services/
│   │   ├── ml_service.py           # ML inference & LFT reference range status
│   │   ├── pdf_service.py          # ReportLab medical PDF generator
│   │   └── llm_service.py          # Gemini API integration & fallback educator
│   └── data/
│       └── db_fallback_store.json  # Auto-persisted demo database
├── dataset/
│   ├── download_data.py            # UCI ILPD automated downloader
│   └── ilpd.csv                    # Official UCI dataset
├── training/
│   └── train_model.py              # Model comparison, evaluation, & pipeline persistence
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx                 # Routes & protected route guards
│   │   ├── index.css               # Tailwind & custom scrollbar styles
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # JWT authentication provider
│   │   ├── services/
│   │   │   └── api.js              # Axios HTTP client with JWT interceptor
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   └── LiverVisuals.jsx # Anatomical SVG liver & torso diagrams
│   │   │   └── layout/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Footer.jsx
│   │   │       ├── Sidebar.jsx     # Collapsible navigation drawer
│   │   │       └── AppLayout.jsx   # Authenticated portal shell
│   │   └── pages/
│   │       ├── LandingPage.jsx     # High-conversion educational landing page
│   │       ├── Login.jsx           # 1-Click demo login & authentication
│   │       ├── SignUp.jsx          # Secure patient registration
│   │       ├── Dashboard.jsx       # Personalized metrics & organ visualizer
│   │       ├── NewPrediction.jsx   # 8 LFT parameter form with quick presets
│   │       ├── PredictionResult.jsx# Comprehensive report, reference ranges, PDF export
│   │       ├── MyReports.jsx       # Filterable patient screening history
│   │       ├── HealthTrends.jsx    # Recharts longitudinal enzyme time series
│   │       ├── AIAssistant.jsx     # Conversational health educator
│   │       ├── LiverEducation.jsx  # Detailed anatomy & FAQ guide
│   │       └── ProfileSettings.jsx # Profile updates & benchmark viewer
│   └── dist/                       # Optimized production build
├── test_workflow.py                # Comprehensive 13-stage integration test suite
└── README.md
```

---

## 5. Quick Start Instructions

### Prerequisites:
- Python 3.10+ (Python 3.12 verified)
- Node.js 18+ and npm

### 1. Backend Setup & Model Training

```bash
# 1. Install backend Python dependencies
python -m pip install -r requirements.txt

# 2. (Optional) Download dataset and retrain model pipeline:
python dataset/download_data.py
python training/train_model.py

# 3. Configure environment variables (optional; defaults work out of the box):
# Copy .env.example to backend/.env
```

### 2. Run the Full Application (Single-Command Mode)
Because the Flask backend is configured to automatically serve the optimized React production build (`frontend/dist`), you can launch the complete application with one command:

```bash
python backend/app.py
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

---

### 3. Running in Development Mode (Frontend & Backend Separated)

If you wish to make live code modifications with Hot Module Replacement (HMR):

**Terminal 1 (Backend API):**
```bash
python backend/app.py
```
*Backend API starts at `http://localhost:5000`*

**Terminal 2 (React Vite Dev Server):**
```bash
cd frontend
npm run dev
```
*Frontend opens at `http://localhost:5173` with automated API proxying to port 5000.*

---

## 6. Pre-Configured Demo Account

For rapid reviewer evaluation without manual registration, a pre-seeded demonstration patient profile is available:

- **Email:** `demo@liverlens.ai`
- **Password:** `Password123!`

*Features 1-click login on the `/login` page and includes historical screening reports from both healthy and elevated enzyme clinical profiles.*

---

## 7. API Reference

### Authentication
- `POST /api/auth/register` — Create patient account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Retrieve current patient profile (`JWT Required`)

### Screening & Inference
- `POST /api/predictions` — Submit 8 LFT parameters, run ML model, save to database (`JWT Required`)
- `GET /api/predictions` — List all screenings for authenticated patient (`JWT Required`)
- `GET /api/predictions/<id>` — Retrieve single screening report (`JWT Required`)
- `DELETE /api/predictions/<id>` — Delete screening report (`JWT Required`)
- `GET /api/predictions/<id>/pdf` — Generate and download official PDF report (`JWT Required`)
- `GET /api/model/info` — Retrieve model architecture, metrics, and dataset metadata

### Dashboard & Analytics
- `GET /api/dashboard` — Aggregated metrics, latest screening, recent reports (`JWT Required`)

### AI Health Assistant
- `POST /api/assistant/chat` — Send query to assistant grounded in user's latest test (`JWT Required`)
- `GET /api/assistant/history` — Retrieve chat history (`JWT Required`)
- `DELETE /api/assistant/history` — Clear chat history (`JWT Required`)

### Profile Management
- `GET /api/profile` — Get account information and screening stats (`JWT Required`)
- `PUT /api/profile` — Update name, email, or change password (`JWT Required`)

---

## 8. Verification & Test Suite

Run the end-to-end integration test suite to verify all 13 core capabilities:
```bash
python test_workflow.py
```

Output:
```text
[PASS] 1. API Health Check OK: LiverLens AI API
[PASS] 2. User Registration OK: test_patient@liverlens.ai
[PASS] 3. User Login & JWT Issuance OK
[PASS] 4. Authenticated /me Profile Retrieval OK
[PASS] 5. Dashboard Aggregation OK
[PASS] 6. ML Inference OK (Prediction Label: Liver Disease Pattern Detected, Confidence: 87.2%)
[PASS] 7. Prediction Detail Retrieval OK
[PASS] 8. Official PDF Report Generation OK (5067 bytes generated)
[PASS] 9. AI Health Assistant Context-Aware Reply OK
[PASS] 10. Chat History Persisted OK
[PASS] 11. Profile Information Update OK
[PASS] 12. Model Benchmark & Transparency Documentation OK
[PASS] 13. Frontend Static Production Build Serving OK
============================================================
ALL 13 WORKFLOW VERIFICATION TESTS PASSED SUCCESSFULLY!
============================================================
```

---

## 9. Security & Compliance Notes
1. **Confidentiality:** All screening records are isolated through `user_id` query filters; no user can access another patient's data.
2. **Credential Safety:** Passwords are encrypted using salted Bcrypt hashes. No plaintext passwords or sensitive medical data are logged.
3. **Graceful Fallbacks:** If MongoDB Atlas or Google Gemini API keys are omitted in `.env`, the system automatically runs with zero errors using local persistent state synchronization and contextual clinical rules.
