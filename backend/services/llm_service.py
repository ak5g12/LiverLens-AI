"""
AI Health Assistant Service for LiverLens AI
Integrates with Google Gemini / OpenAI-compatible LLM when configured,
with a robust context-aware medical educational engine fallback when API keys are pending setup.
"""

import json
import logging
import requests
from config import Config

logger = logging.getLogger("liverlens.llm_service")
logger.setLevel(logging.INFO)

SYSTEM_SAFETY_PROMPT = """
You are LiverLens AI Assistant, a compassionate, informative, and medically responsible educational health screening assistant.
Guidelines:
1. You are an educational screening assistant, NOT a doctor or medical practitioner.
2. Clearly distinguish between machine learning screening predictions and clinical medical diagnoses.
3. NEVER prescribe medications, dosages, or definitive clinical treatments.
4. Always explain medical terms (like ALT, AST, Bilirubin, Albumin, A/G ratio) in simple, accessible English.
5. If the user's report is provided, refer strictly to the actual numbers without hallucinating or inventing data.
6. Provide helpful, cautious lifestyle, dietary, and preventive health guidance (e.g. hydration, balanced nutrition, avoiding alcohol and hepatotoxic drugs).
7. Strongly advise consulting a certified healthcare professional or gastroenterologist for official clinical evaluations.
"""


def call_gemini_api(prompt: str, user_report_context: str = "") -> str:
    api_key = Config.GEMINI_API_KEY or Config.LLM_API_KEY
    if not api_key:
        return None

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}

    full_content = f"{SYSTEM_SAFETY_PROMPT}\n\n"
    if user_report_context:
        full_content += f"USER'S LATEST LIVER SCREENING REPORT CONTEXT:\n{user_report_context}\n\n"
    full_content += f"USER QUESTION: {prompt}"

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": full_content}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 800,
        }
    }

    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=12)
        if resp.status_code == 200:
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
        else:
            logger.warning(f"Gemini API returned error {resp.status_code}: {resp.text}")
            return None
    except Exception as e:
        logger.warning(f"Failed to reach Gemini API: {e}")
        return None


def generate_educational_fallback(prompt: str, user_report: dict = None) -> str:
    """
    Intelligent context-aware clinical educational response engine.
    Used when no external LLM API key is configured or when offline.
    """
    p_lower = prompt.lower()
    
    # Extract report details if available
    has_report = user_report is not None
    pred_label = user_report.get("prediction_label", "Unknown") if has_report else None
    params = user_report.get("parameter_analysis", {}) if has_report else {}
    alt = params.get("Alamine_Aminotransferase", {}).get("value")
    ast = params.get("Aspartate_Aminotransferase", {}).get("value")
    bili = params.get("Total_Bilirubin", {}).get("value")
    alb = params.get("Albumin", {}).get("value")
    conf = user_report.get("confidence_percentage", 0) if has_report else 0

    notice = (
        "💡 *[Notice: Live Educational Assistant Active. Add GEMINI_API_KEY to backend .env to connect external LLM]*\n\n"
    )

    # 1. Prediction / Overall Result Questions
    if any(k in p_lower for k in ["how is my liver", "what does my prediction mean", "my result", "my report", "overall"]):
        if not has_report:
            return notice + (
                "You haven't run a liver health screening yet! To get a personalized analysis:\n\n"
                "1. Click **'New Prediction'** in the sidebar.\n"
                "2. Enter your Liver Function Test (LFT) values.\n"
                "3. View your instant ML-powered health assessment.\n\n"
                "In general, a healthy liver maintains normal enzyme levels (ALT 7-56 IU/L, AST 10-40 IU/L), low total bilirubin (<1.2 mg/dL), and healthy albumin levels (3.5-5.5 g/dL)."
            )
        
        is_elevated = (user_report.get("prediction_code") == 1)
        if is_elevated:
            return notice + (
                f"Based on your latest screening report from **{str(user_report.get('created_at', ''))[:10]}**:\n\n"
                f"• **Screening Assessment:** Pattern consistent with potential liver strain or elevated risk (Model confidence: {conf}%).\n"
                f"• **Observed Values:** ALT: {alt} IU/L, AST: {ast} IU/L, Total Bilirubin: {bili} mg/dL, Albumin: {alb} g/dL.\n\n"
                "**What this means in simple terms:**\n"
                "The machine learning model noticed biometric patterns resembling clinical liver disease profiles from the UCI dataset. "
                "However, an elevated screening is **not a diagnosis**. Temporary factors such as recent medications, intense exercise, or mild viral illness can also elevate liver enzymes.\n\n"
                "**Recommended Action:** Please schedule an evaluation with a primary healthcare doctor or hepatologist to conduct confirmatory lab tests."
            )
        else:
            return notice + (
                f"Based on your latest screening report from **{str(user_report.get('created_at', ''))[:10]}**:\n\n"
                f"• **Screening Assessment:** {pred_label} (Confidence: {conf}%).\n"
                f"• **Key Biomarkers:** ALT: {alt} IU/L, AST: {ast} IU/L, Bilirubin: {bili} mg/dL, Albumin: {alb} g/dL.\n\n"
                "**What this means:**\n"
                "Your tested parameters fall within typical expected ranges, suggesting good functional liver balance. "
                "Continue maintaining a healthy lifestyle, balanced diet, and periodic preventive checkups."
            )

    # 2. ALT / SGPT Questions
    if any(k in p_lower for k in ["alt", "sgpt", "alanine"]):
        curr_val = f" In your latest test, your ALT was **{alt} IU/L**." if alt is not None else ""
        return notice + (
            f"**Alanine Aminotransferase (ALT / SGPT)** is an enzyme found primarily inside liver cells (hepatocytes).{curr_val}\n\n"
            "• **Standard Reference Range:** 7 to 56 IU/L.\n"
            "• **Why it matters:** When liver cells become inflamed, stressed, or injured, ALT leaks into the bloodstream.\n"
            "• **Common reasons for elevated ALT:** Non-alcoholic fatty liver disease (NAFLD), alcohol consumption, viral hepatitis, certain medications (like statins, NSAIDs, or high-dose paracetamol), or vigorous weight lifting.\n\n"
            "*Reminder: Moderately elevated ALT alone does not confirm permanent disease. A physician will review your entire clinical picture.*"
        )

    # 3. AST / SGOT Questions
    if any(k in p_lower for k in ["ast", "sgot", "aspartate"]):
        curr_val = f" In your latest test, your AST was **{ast} IU/L**." if ast is not None else ""
        return notice + (
            f"**Aspartate Aminotransferase (AST / SGOT)** is an enzyme found in liver cells, but also in heart muscle, skeletal muscle, and kidneys.{curr_val}\n\n"
            "• **Standard Reference Range:** 10 to 40 IU/L.\n"
            "• **AST vs ALT Ratio:** Doctors often look at the AST-to-ALT ratio. An AST significantly higher than ALT (ratio > 2) is sometimes associated with alcohol-related injury or advanced fibrosis, whereas ALT higher than AST is typical of early fatty liver.\n"
            "• **Action:** Always verify AST elevations with a physician in conjunction with liver-specific markers."
        )

    # 4. Bilirubin Questions
    if any(k in p_lower for k in ["bilirubin", "jaundice", "yellow"]):
        curr_val = f" In your latest report, your Total Bilirubin was **{bili} mg/dL**." if bili is not None else ""
        return notice + (
            f"**Bilirubin** is a yellowish compound produced during the natural breakdown of aged red blood cells.{curr_val}\n\n"
            "• **Reference Range:** Total Bilirubin is normally 0.1 to 1.2 mg/dL (Direct/Conjugated: 0.0 to 0.3 mg/dL).\n"
            "• **How the liver handles it:** The healthy liver filters bilirubin from the blood, conjugates it to make it water-soluble, and excretes it via bile into the digestive tract.\n"
            "• **Elevated levels:** High bilirubin causes jaundice (yellowing of the skin and whites of the eyes). Causes include liver inflammation, bile duct gallstones, or benign conditions like Gilbert's syndrome."
        )

    # 5. Albumin & Proteins
    if any(k in p_lower for k in ["albumin", "protein", "globulin", "a/g"]):
        curr_val = f" In your latest report, your Albumin was **{alb} g/dL**." if alb is not None else ""
        return notice + (
            f"**Albumin** is the main protein produced by the liver, making up over 50% of total plasma protein.{curr_val}\n\n"
            "• **Reference Range:** 3.5 to 5.5 g/dL (A/G Ratio: 0.8 to 2.0).\n"
            "• **Primary Functions:** It maintains osmotic pressure (keeping fluid inside blood vessels rather than leaking into tissues) and transports hormones, vitamins, and drugs throughout the body.\n"
            "• **Low Albumin:** Can reflect chronic liver impairment, poor dietary protein intake, or kidney protein leakage."
        )

    # 6. What Should I Do Next / Recommendations
    if any(k in p_lower for k in ["next", "do next", "what should i do", "advice", "steps", "doctor"]):
        return notice + (
            "Here is the recommended general guidance following a liver health screening:\n\n"
            "1. **Consult a Healthcare Provider:** Share your official lab report with your doctor. They may order confirmatory tests such as an Abdominal Ultrasound, Hepatitis serologies, or a repeat LFT.\n"
            "2. **Medication Review:** Discuss all prescription drugs, over-the-counter pills (especially pain relievers), and supplements with your doctor or pharmacist to avoid hepatotoxicity.\n"
            "3. **Eliminate Alcohol:** Refrain from alcoholic beverages to allow liver cells to regenerate and rest.\n"
            "4. **Prioritize Hydration:** Drink 2 to 2.5 liters of clean water daily to support waste clearance.\n"
            "5. **Nutritious Whole Foods:** Focus on green leafy vegetables, healthy fats (olive oil, avocados), and lean proteins."
        )

    # 7. Diet and Maintaining Healthy Liver
    if any(k in p_lower for k in ["diet", "food", "lifestyle", "maintain", "healthy liver", "prevent", "exercise"]):
        return notice + (
            "**Evidence-Based Habits for Optimal Liver Health:**\n\n"
            "• **Mediterranean-Style Nutrition:** Rich in colorful vegetables, berries, olive oil, nuts, legumes, and omega-3 fatty acids (salmon, chia seeds).\n"
            "• **Minimize Added Sugars & High Fructose Corn Syrup:** Excess fructose directly stimulates hepatic de novo lipogenesis (fat accumulation in liver cells).\n"
            "• **Moderate Coffee Intake:** Clinical studies consistently demonstrate that 2-3 cups of black or lightly milked coffee daily provides protective polyphenols that reduce liver fibrosis risk.\n"
            "• **Physical Activity:** Aim for at least 150 minutes of moderate aerobic activity (brisk walking, cycling, swimming) weekly to lower visceral and liver fat.\n"
            "• **Safe Medication Use:** Never exceed recommended doses of acetaminophen/paracetamol."
        )

    # Default general response
    return notice + (
        "Hello! I am your **LiverLens AI Health Assistant**. I can help you understand your liver screening results and general liver biology:\n\n"
        "• Ask me: *'What does my latest prediction mean?'*\n"
        "• Ask me: *'Why is my ALT or AST elevated?'*\n"
        "• Ask me: *'What is bilirubin and why does it matter?'*\n"
        "• Ask me: *'What foods and habits support liver health?'*\n"
        "• Ask me: *'What should I do next after this test?'*\n\n"
        "*Disclaimer: I am an educational screening tool and do not provide medical diagnoses or prescriptions. Always consult a physician.*"
    )


def ask_assistant(user_prompt: str, user_report: dict = None) -> dict:
    context_str = ""
    if user_report:
        context_str = json.dumps({
            "age": user_report.get("patient_age"),
            "gender": user_report.get("patient_gender"),
            "prediction": user_report.get("prediction_label"),
            "confidence": user_report.get("confidence_percentage"),
            "parameters": user_report.get("parameter_analysis"),
            "date": str(user_report.get("created_at")),
        }, default=str)

    # Try external LLM first if key exists
    gemini_reply = call_gemini_api(user_prompt, context_str)
    if gemini_reply:
        return {
            "reply": gemini_reply,
            "source": "gemini_api",
            "api_configured": True,
        }

    # Otherwise use robust educational rule & context engine
    fallback_reply = generate_educational_fallback(user_prompt, user_report)
    return {
        "reply": fallback_reply,
        "source": "educational_engine",
        "api_configured": bool(Config.GEMINI_API_KEY or Config.LLM_API_KEY),
    }
