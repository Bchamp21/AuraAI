from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
import os

OUT = os.path.dirname(__file__)

# ── Colour palettes ──────────────────────────────────────────────────────────
SAGE   = HexColor("#A8B5A2")
CREAM  = HexColor("#FDF6EC")
LATTE  = HexColor("#C8A882")
DARK   = HexColor("#2E2E2E")
LIGHT  = HexColor("#F5F5F0")
BLUSH  = HexColor("#E8C5B0")
MINT   = HexColor("#B8D4C8")
LILAC  = HexColor("#C9C0D3")
WHITE  = colors.white
SOFT   = HexColor("#8A8A8A")

W, H = A4  # 595 x 842 pt


def line(c, x1, y1, x2, y2, color=SOFT, width=0.4):
    c.setStrokeColor(color)
    c.setLineWidth(width)
    c.line(x1, y1, x2, y2)


def rect_fill(c, x, y, w, h, fill, stroke=None):
    c.setFillColor(fill)
    if stroke:
        c.setStrokeColor(stroke)
        c.rect(x, y, w, h, fill=1, stroke=1)
    else:
        c.rect(x, y, w, h, fill=1, stroke=0)


def label(c, text, x, y, size=8, color=DARK, bold=False, align="left"):
    font = "Helvetica-Bold" if bold else "Helvetica"
    c.setFont(font, size)
    c.setFillColor(color)
    if align == "center":
        c.drawCentredString(x, y, text)
    elif align == "right":
        c.drawRightString(x, y, text)
    else:
        c.drawString(x, y, text)


def write_lines(c, n, x, y, w, gap=14, color=SOFT):
    for i in range(n):
        line(c, x, y - i * gap, x + w, y - i * gap, color=color)


# ══════════════════════════════════════════════════════════════════════════════
# 1. DAILY PLANNER
# ══════════════════════════════════════════════════════════════════════════════
def daily_planner():
    path = os.path.join(OUT, "Daily_Planner.pdf")
    c = canvas.Canvas(path, pagesize=A4)

    # Background
    rect_fill(c, 0, 0, W, H, CREAM)

    # Top accent bar
    rect_fill(c, 0, H - 55, W, 55, SAGE)

    # Title
    label(c, "DAILY PLANNER", W / 2, H - 32, size=22, color=WHITE, bold=True, align="center")
    label(c, "Plan · Focus · Achieve", W / 2, H - 46, size=9, color=HexColor("#E8F0E5"), align="center")

    # Date row
    rect_fill(c, 28, H - 85, W - 56, 22, LIGHT)
    label(c, "DATE:", 38, H - 70, size=8, color=SOFT)
    line(c, 68, H - 70, 200, H - 70)
    label(c, "DAY:", 210, H - 70, size=8, color=SOFT)
    line(c, 234, H - 70, 310, H - 70)
    label(c, "MOOD:", 320, H - 70, size=8, color=SOFT)
    moods = ["😊", "😐", "😴", "💪", "😰"]
    for i, m in enumerate(moods):
        label(c, m, 356 + i * 22, H - 70, size=11)

    # ── LEFT COLUMN ──────────────────────────────────────────────────────────
    lx, ly = 28, H - 110
    col_w = 250

    # Top 3 Priorities
    rect_fill(c, lx, ly - 18, col_w, 18, SAGE)
    label(c, "TOP 3 PRIORITIES", lx + 8, ly - 7, size=9, color=WHITE, bold=True)
    for i, n in enumerate(["1.", "2.", "3."]):
        label(c, n, lx + 6, ly - 30 - i * 18, size=8, color=DARK)
        line(c, lx + 20, ly - 30 - i * 18, lx + col_w - 6, ly - 30 - i * 18)

    # Schedule
    rect_fill(c, lx, ly - 90, col_w, 18, SAGE)
    label(c, "SCHEDULE", lx + 8, ly - 79, size=9, color=WHITE, bold=True)

    hours = [f"{h}:00 {'AM' if h < 12 else 'PM'}" if h != 12 else "12:00 PM"
             for h in list(range(6, 12)) + list(range(12, 22))]
    for i, h in enumerate(hours):
        yy = ly - 112 - i * 20
        if i % 2 == 0:
            rect_fill(c, lx, yy - 4, col_w, 20, LIGHT)
        label(c, h, lx + 6, yy + 4, size=7.5, color=SOFT)
        line(c, lx + 52, yy + 4, lx + col_w - 6, yy + 4)

    # ── RIGHT COLUMN ─────────────────────────────────────────────────────────
    rx = lx + col_w + 16
    ry = ly
    col_w2 = W - rx - 28

    # To-Do List
    rect_fill(c, rx, ry - 18, col_w2, 18, LATTE)
    label(c, "TO-DO LIST", rx + 8, ry - 7, size=9, color=WHITE, bold=True)
    for i in range(10):
        yy = ry - 36 - i * 18
        rect_fill(c, rx + 6, yy - 1, 10, 10, WHITE, SOFT)
        line(c, rx + 22, yy + 6, rx + col_w2 - 6, yy + 6)

    # Notes
    rect_fill(c, rx, ry - 228, col_w2, 18, LATTE)
    label(c, "NOTES", rx + 8, ry - 217, size=9, color=WHITE, bold=True)
    write_lines(c, 8, rx + 6, ry - 240, col_w2 - 12, gap=16)

    # Habit Tracker
    rect_fill(c, rx, ry - 390, col_w2, 18, MINT)
    label(c, "HABIT TRACKER", rx + 8, ry - 379, size=9, color=DARK, bold=True)
    habits = ["Water (8 cups)", "Exercise", "Meditation", "Reading", "Sleep 8hrs"]
    for i, h in enumerate(habits):
        yy = ry - 412 - i * 18
        label(c, h, rx + 6, yy + 4, size=7.5, color=DARK)
        for j in range(4):
            rect_fill(c, rx + col_w2 - 80 + j * 18, yy - 1, 13, 13, WHITE, SOFT)

    # Water tracker
    rect_fill(c, rx, ry - 514, col_w2, 18, BLUSH)
    label(c, "WATER INTAKE", rx + 8, ry - 503, size=9, color=DARK, bold=True)
    for j in range(8):
        rect_fill(c, rx + 6 + j * 22, ry - 532, 16, 16, WHITE, SAGE)
        label(c, "💧", rx + 7 + j * 22, ry - 529, size=9)

    # Gratitude
    rect_fill(c, rx, ry - 562, col_w2, 18, LILAC)
    label(c, "GRATITUDE", rx + 8, ry - 551, size=9, color=DARK, bold=True)
    write_lines(c, 3, rx + 6, ry - 578, col_w2 - 12, gap=16)

    # Footer
    rect_fill(c, 0, 0, W, 22, SAGE)
    label(c, "© Your Planner Shop  |  Not for redistribution", W / 2, 7,
          size=7, color=WHITE, align="center")

    c.save()
    print(f"✓ {path}")


# ══════════════════════════════════════════════════════════════════════════════
# 2. WEEKLY PLANNER
# ══════════════════════════════════════════════════════════════════════════════
def weekly_planner():
    path = os.path.join(OUT, "Weekly_Planner.pdf")
    c = canvas.Canvas(path, pagesize=A4)

    rect_fill(c, 0, 0, W, H, CREAM)
    rect_fill(c, 0, H - 55, W, 55, LATTE)

    label(c, "WEEKLY PLANNER", W / 2, H - 30, size=22, color=WHITE, bold=True, align="center")
    label(c, "Week of ___________________   to  ___________________", W / 2, H - 46,
          size=8.5, color=HexColor("#FDF6EC"), align="center")

    # Goals banner
    rect_fill(c, 28, H - 85, W - 56, 22, LIGHT)
    label(c, "WEEKLY GOAL:", 36, H - 70, size=8, color=SOFT, bold=True)
    line(c, 106, H - 70, W - 36, H - 70)

    # Day columns
    days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
    day_colors = [SAGE, MINT, LATTE, BLUSH, LILAC, HexColor("#D4E8D0"), HexColor("#E8D4C0")]
    n = len(days)
    pad = 28
    col_w = (W - pad * 2) / n
    top_y = H - 100
    box_h = 580

    for i, (d, col) in enumerate(zip(days, day_colors)):
        x = pad + i * col_w
        # Day header
        rect_fill(c, x + 1, top_y - 22, col_w - 2, 22, col)
        label(c, d, x + col_w / 2, top_y - 13, size=9, color=WHITE if i < 5 else DARK,
              bold=True, align="center")
        # Date bubble
        rect_fill(c, x + col_w / 2 - 10, top_y - 42, 20, 18, WHITE)
        line(c, x + col_w / 2 - 10, top_y - 42, x + col_w / 2 + 10, top_y - 42, color=col, width=1)

        # Lines
        write_lines(c, 26, x + 3, top_y - 52, col_w - 6, gap=20, color=HexColor("#CCCCCC"))

    # Bottom sections
    by = top_y - box_h - 10
    third = (W - 56) / 3

    sections = [
        ("MEAL PLANNER", MINT, ["Breakfast", "Lunch", "Dinner", "Snack"]),
        ("TOP PRIORITIES", SAGE, ["1.", "2.", "3.", "4."]),
        ("NOTES & IDEAS", LATTE, None),
    ]

    for i, (title, col, items) in enumerate(sections):
        sx = 28 + i * third
        rect_fill(c, sx, by - 18, third - 6, 18, col)
        label(c, title, sx + 8, by - 7, size=9, color=WHITE, bold=True)
        if items:
            for j, item in enumerate(items):
                label(c, item, sx + 6, by - 32 - j * 18, size=8, color=DARK)
                line(c, sx + (22 if item[1] == '.' else 6), by - 32 - j * 18,
                     sx + third - 12, by - 32 - j * 18)
        else:
            write_lines(c, 5, sx + 6, by - 32, third - 18, gap=16)

    rect_fill(c, 0, 0, W, 22, LATTE)
    label(c, "© Your Planner Shop  |  Not for redistribution", W / 2, 7,
          size=7, color=WHITE, align="center")

    c.save()
    print(f"✓ {path}")


# ══════════════════════════════════════════════════════════════════════════════
# 3. BUDGET PLANNER
# ══════════════════════════════════════════════════════════════════════════════
def budget_planner():
    path = os.path.join(OUT, "Budget_Planner.pdf")
    c = canvas.Canvas(path, pagesize=A4)

    rect_fill(c, 0, 0, W, H, CREAM)
    rect_fill(c, 0, H - 55, W, 55, HexColor("#6B8F71"))

    label(c, "MONTHLY BUDGET PLANNER", W / 2, H - 30, size=20, color=WHITE, bold=True, align="center")
    label(c, "Month: _______________   Year: _______", W / 2, H - 46,
          size=8.5, color=HexColor("#D4E8D0"), align="center")

    col_l = 28
    col_r = W / 2 + 10
    col_w = W / 2 - 38

    def section(x, y, title, rows, col, row_h=20):
        rect_fill(c, x, y, col_w, 20, col)
        label(c, title, x + 8, y + 7, size=9, color=WHITE, bold=True)
        for j, row in enumerate(rows):
            yy = y - row_h * (j + 1)
            bg = LIGHT if j % 2 == 0 else WHITE
            rect_fill(c, x, yy, col_w, row_h, bg)
            label(c, row, x + 8, yy + 6, size=8, color=DARK)
            line(c, x + col_w - 80, yy + 6, x + col_w - 6, yy + 6, color=HexColor("#AAAAAA"))
            label(c, "$", x + col_w - 82, yy + 6, size=8, color=SOFT)
        # Total row
        yy = y - row_h * (len(rows) + 1)
        rect_fill(c, x, yy, col_w, row_h, col)
        label(c, "TOTAL", x + 8, yy + 6, size=8, color=WHITE, bold=True)
        label(c, "$", x + col_w - 82, yy + 6, size=8, color=WHITE)
        line(c, x + col_w - 80, yy + 6, x + col_w - 6, yy + 6, color=WHITE, width=0.6)
        return y - row_h * (len(rows) + 2) - 12

    income_rows = ["Salary / Wages", "Freelance / Side Hustle", "Investments", "Other Income"]
    fixed_rows = ["Rent / Mortgage", "Car Payment", "Insurance", "Subscriptions", "Loan Payment"]
    variable_rows = ["Groceries", "Dining Out", "Entertainment", "Clothing", "Personal Care", "Transport"]
    saving_rows = ["Emergency Fund", "Vacation Fund", "Investment / Stocks", "Other Savings"]

    y1 = section(col_l, H - 80, "INCOME", income_rows, HexColor("#6B8F71"))
    y2 = section(col_l, y1 - 10, "FIXED EXPENSES", fixed_rows, HexColor("#8FA68F"))

    y3 = section(col_r, H - 80, "VARIABLE EXPENSES", variable_rows, HexColor("#C8956B"))
    y4 = section(col_r, y3 - 10, "SAVINGS GOALS", saving_rows, HexColor("#B07D5A"))

    # Summary box
    sum_y = min(y2, y4) - 14
    rect_fill(c, 28, sum_y - 70, W - 56, 70, LIGHT)
    rect_fill(c, 28, sum_y - 70, W - 56, 18, HexColor("#3D5A40"))
    label(c, "MONTHLY SUMMARY", W / 2, sum_y - 61, size=10, color=WHITE, bold=True, align="center")

    summaries = [
        ("Total Income", col_l + 20),
        ("Total Expenses", col_l + 140),
        ("Total Savings", col_l + 270),
        ("Balance Remaining", col_l + 390),
    ]
    for text, x in summaries:
        label(c, text, x, sum_y - 84, size=7.5, color=SOFT)
        label(c, "$", x, sum_y - 100, size=9, color=DARK)
        line(c, x + 12, sum_y - 100, x + 110, sum_y - 100)

    # Notes
    notes_y = sum_y - 98
    rect_fill(c, 28, notes_y - 18, W - 56, 18, HexColor("#8FA68F"))
    label(c, "NOTES", 36, notes_y - 7, size=9, color=WHITE, bold=True)
    write_lines(c, 3, 34, notes_y - 30, W - 68, gap=16)

    rect_fill(c, 0, 0, W, 22, HexColor("#6B8F71"))
    label(c, "© Your Planner Shop  |  Not for redistribution", W / 2, 7,
          size=7, color=WHITE, align="center")

    c.save()
    print(f"✓ {path}")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    daily_planner()
    weekly_planner()
    budget_planner()
    print("\nAll 3 planners created!")
