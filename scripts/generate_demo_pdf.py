from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "sample-data" / "pulseops-demo-orders.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

rows = [
    ["id", "customer", "region", "owner", "amount", "status", "dueDate", "lastUpdate"],
    ["ORD-2041", "Aster Labs", "West", "", "42500", "Pending", "2026-12-05", "2026-11-28"],
    ["ORD-2042", "BluePeak Foods", "South", "Riya Shah", "8900", "Processing", "2026-12-12", "2026-12-06"],
    ["ORD-2043", "Cobalt Freight", "East", "Arjun Rao", "19500", "Blocked", "2026-12-10", "2026-12-03"],
    ["ORD-2044", "Delta Health", "North", "Meera Iyer", "6200", "Completed", "2026-12-02", "2026-12-02"],
    ["ORD-2045", "Evergreen Retail", "West", "Kabir Sen", "31000", "Processing", "2026-12-18", "2026-12-05"],
    ["ORD-2046", "Fable Studio", "EMEA", "Sara Khan", "12750", "Pending", "2026-12-04", "2026-12-04"],
]

doc = SimpleDocTemplate(
    str(OUTPUT), pagesize=landscape(A4), rightMargin=16 * mm, leftMargin=16 * mm,
    topMargin=14 * mm, bottomMargin=14 * mm,
    title="PulseOps Demo Orders", author="PulseOps",
)
styles = getSampleStyleSheet()
story = [
    Paragraph("PulseOps Demo Operations Dataset", styles["Title"]),
    Paragraph("Text-based PDF table for demonstrating exception detection and human review.", styles["BodyText"]),
    Spacer(1, 7 * mm),
]

table = Table(rows, repeatRows=1, colWidths=[25*mm, 37*mm, 22*mm, 28*mm, 23*mm, 27*mm, 29*mm, 29*mm])
table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#172B38")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ("FONTSIZE", (0, 0), (-1, -1), 8),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F3F7F6")]),
    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5D1")),
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("TOPPADDING", (0, 0), (-1, -1), 7),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ("ALIGN", (4, 1), (4, -1), "RIGHT"),
]))
story.extend([table, Spacer(1, 6 * mm), Paragraph(
    "Expected signals include: missing owner, stale update, blocked order, overdue record, and high-value review.",
    styles["BodyText"],
)])
doc.build(story)
print(OUTPUT)
