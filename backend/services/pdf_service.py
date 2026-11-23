"""
PDF Generation Service for LiverLens AI
Generates an official, beautifully styled medical health screening report.
"""

import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether,
)

def generate_prediction_pdf(prediction_record: dict, user_data: dict = None) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36,
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0f766e"), # Brand Teal
    )
    
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#64748b"),
    )
    
    section_heading = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=10,
        spaceAfter=4,
    )
    
    body_style = ParagraphStyle(
        "DocBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
    )
    
    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=7.5,
        leading=10,
        textColor=colors.HexColor("#94a3b8"),
    )

    elements = []

    # 1. Header with Brand & Document Info
    header_data = [
        [
            Paragraph("<b>LiverLens AI</b><br/><font size=8 color='#0d9488'>Liver Disease Prediction & Health Assessment System</font>", title_style),
            Paragraph(
                f"<b>CONFIDENTIAL HEALTH REPORT</b><br/>"
                f"<b>Report ID:</b> {str(prediction_record.get('_id', 'N/A'))[:12]}<br/>"
                f"<b>Date:</b> {datetime.now().strftime('%B %d, %Y')}",
                ParagraphStyle("HeaderMeta", parent=styles["Normal"], fontName="Helvetica", fontSize=8.5, leading=12, alignment=2, textColor=colors.HexColor("#475569"))
            )
        ]
    ]
    t_header = Table(header_data, colWidths=[3.8 * inch, 3.7 * inch])
    t_header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
    ]))
    elements.append(t_header)
    elements.append(Spacer(1, 8))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0d9488"), spaceBefore=2, spaceAfter=10))

    # 2. Patient Profile Box
    user_name = user_data.get("full_name", "Registered Patient") if user_data else "Registered Patient"
    patient_info = [
        [
            Paragraph(f"<b>Patient Name:</b> {user_name}", body_style),
            Paragraph(f"<b>Age:</b> {prediction_record.get('patient_age', 'N/A')} yrs", body_style),
            Paragraph(f"<b>Gender:</b> {prediction_record.get('patient_gender', 'N/A')}", body_style),
        ],
        [
            Paragraph(f"<b>Patient ID:</b> {str(prediction_record.get('user_id', 'N/A'))[:10]}", body_style),
            Paragraph(f"<b>Screening Date:</b> {prediction_record.get('created_at', datetime.now()).strftime('%Y-%m-%d %H:%M') if hasattr(prediction_record.get('created_at', ''), 'strftime') else str(prediction_record.get('created_at', ''))[:16]}", body_style),
            Paragraph(f"<b>Evaluation Engine:</b> {prediction_record.get('model_version', 'RandomForest v1.0')}", body_style),
        ]
    ]
    t_patient = Table(patient_info, colWidths=[2.6 * inch, 2.4 * inch, 2.5 * inch])
    t_patient.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f1f5f9")),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    elements.append(t_patient)
    elements.append(Spacer(1, 10))

    # 3. Assessment & Model Result
    pred_code = prediction_record.get("prediction_code", 0)
    is_risk = (pred_code == 1)
    
    badge_bg = colors.HexColor("#fff1f2") if is_risk else colors.HexColor("#f0fdf4")
    badge_border = colors.HexColor("#f43f5e") if is_risk else colors.HexColor("#22c55e")
    badge_color = "#e11d48" if is_risk else "#16a34a"
    
    status_headline = "LIVER DISEASE PATTERN DETECTED (ELEVATED RISK)" if is_risk else "NORMAL / LOW RISK PATTERN DETECTED"
    conf = prediction_record.get("confidence_percentage", 0)
    
    summary_text = prediction_record.get("summary_explanation", "")

    result_box = [
        [
            Paragraph(
                f"<font size=11 color='{badge_color}'><b>OVERALL SCREENING ASSESSMENT:</b></font><br/>"
                f"<font size=13 color='{badge_color}'><b>{status_headline}</b></font><br/>"
                f"<font size=8.5 color='#475569'>Confidence Score: <b>{conf}%</b> | Risk Classification: <b>{prediction_record.get('risk_level', 'Standard')}</b></font><br/><br/>"
                f"<font size=9 color='#1e293b'>{summary_text}</font>",
                body_style
            )
        ]
    ]
    t_result = Table(result_box, colWidths=[7.5 * inch])
    t_result.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), badge_bg),
        ("BOX", (0, 0), (-1, -1), 1, badge_border),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
    ]))
    elements.append(t_result)
    elements.append(Spacer(1, 10))

    # 4. Liver Function Test Parameters Table
    elements.append(Paragraph("<b>Liver Function Test (LFT) Parameter Breakdown</b>", section_heading))
    elements.append(Paragraph(
        "<font color='#64748b' size=7.5>*Standard reference intervals may vary depending on individual laboratory techniques and equipment.</font>",
        subtitle_style
    ))
    elements.append(Spacer(1, 4))

    table_rows = [
        [
            Paragraph("<b>Test Parameter</b>", styles["Normal"]),
            Paragraph("<b>Patient Value</b>", styles["Normal"]),
            Paragraph("<b>Reference Range</b>", styles["Normal"]),
            Paragraph("<b>Status</b>", styles["Normal"]),
        ]
    ]

    params = prediction_record.get("parameter_analysis", {})
    for key, p in params.items():
        st = p.get("status", "normal")
        val_str = f"{p.get('value')} {p.get('unit')}"
        ref_str = p.get("reference_range", "N/A")
        
        if st == "elevated":
            st_cell = "<font color='#dc2626'><b>HIGH</b></font>"
        elif st == "low":
            st_cell = "<font color='#d97706'><b>LOW</b></font>"
        else:
            st_cell = "<font color='#16a34a'><b>NORMAL</b></font>"

        table_rows.append([
            Paragraph(f"<b>{p.get('name')}</b>", body_style),
            Paragraph(val_str, body_style),
            Paragraph(ref_str, body_style),
            Paragraph(st_cell, body_style),
        ])

    t_params = Table(table_rows, colWidths=[2.8 * inch, 1.5 * inch, 1.8 * inch, 1.4 * inch])
    t_params.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f766e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 4),
        ("TOPPADDING", (0, 0), (-1, 0), 4),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
        ("TOPPADDING", (0, 1), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 3),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    elements.append(t_params)
    elements.append(Spacer(1, 10))

    # 5. What Should You Do Next? Recommendations
    recs = prediction_record.get("recommendations", [])
    if recs:
        rec_paragraphs = ["<b>Recommended Next Steps & Clinical Guidance:</b><br/>"]
        for r in recs:
            rec_paragraphs.append(f"• {r}<br/>")
        
        rec_box = [[Paragraph("".join(rec_paragraphs), body_style)]]
        t_rec = Table(rec_box, colWidths=[7.5 * inch])
        t_rec.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f0fdfa")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#99f6e4")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ]))
        elements.append(t_rec)
        elements.append(Spacer(1, 8))

    # 6. Medical Disclaimer and Educational Notice
    disclaimer_text = (
        "<b>IMPORTANT MEDICAL DISCLAIMER:</b> LiverLens AI is an educational screening software system "
        "designed to interpret biometric patterns using machine learning algorithms trained on the Indian Liver Patient Dataset. "
        "This report DOES NOT constitute a medical diagnosis, clinical opinion, or treatment plan. "
        "Never alter, initiate, or discontinue any medical medication or therapeutic regimen without the direct instruction "
        "and supervision of a licensed physician or gastroenterologist."
    )
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#cbd5e1"), spaceBefore=4, spaceAfter=4))
    elements.append(Paragraph(disclaimer_text, disclaimer_style))

    doc.build(elements)
    buffer.seek(0)
    return buffer
