#!/usr/bin/env python3
"""Analyze Stitch reference screenshots: palette + ASCII layout map."""
from PIL import Image
from collections import Counter

FILES = [
    ("01_role_management", "Role Mgmt Overview"),
    ("02_admin_dashboard", "Admin Dashboard"),
    ("03_team_list", "Team Management List"),
    ("04_add_employee_modal", "Add Employee Modal"),
    ("05_company_settings", "Company Settings"),
    ("06_security_settings", "Security Settings"),
]
BASE = "D:/hermes_workspace/BatePontosPadrao/qa/refs/"

def classify(r, g, b):
    lum = 0.299*r + 0.587*g + 0.114*b
    mx, mn = max(r, g, b), min(r, g, b)
    sat = mx - mn
    if sat > 40:  # strongly colored
        if b > r and b > g and b - max(r, g) > 20:
            return "B"  # blue
        if g > r and g > b:
            return "G"  # green
        if r > max(g, b) and r - max(g, b) > 20:
            return "R"  # red/orange
        return "C"  # other colored
    if lum > 240: return " "
    if lum > 205: return "."
    if lum > 160: return "-"
    if lum > 110: return "="
    if lum > 60:  return "o"
    return "#"

def layout_map(img, w=64, h=36):
    im = img.resize((w, h), Image.LANCZOS)
    px = im.load()
    rows = []
    for y in range(h):
        rows.append("".join(classify(*px[x, y][:3]) for x in range(w)))
    return rows

def palette(img, n=8):
    small = img.resize((96, 54), Image.LANCZOS).convert("RGB")
    q = small.quantize(colors=n, method=Image.MEDIANCUT)
    pal = q.getpalette()
    counts = Counter(q.getdata())
    total = sum(counts.values())
    res = []
    for idx, c in counts.most_common(n):
        r, g, b = pal[idx*3:idx*3+3]
        res.append(f"#{r:02x}{g:02x}{b:02x} {100*c//total}%")
    return ", ".join(res)

def col_profile(rows):
    # per-column dominant class -> char
    w = len(rows[0]); h = len(rows)
    out = []
    for x in range(w):
        cnt = Counter(rows[y][x] for y in range(h))
        out.append(cnt.most_common(1)[0][0])
    return "".join(out)

def row_profile(rows):
    out = []
    for y, r in enumerate(rows):
        cnt = Counter(r)
        out.append(f"{y:2d} {cnt.most_common(1)[0][0]}  {r}")
    return out

for fname, label in FILES:
    img = Image.open(BASE + fname + ".png").convert("RGB")
    print(f"\n{'='*70}\n{fname} — {label}  ({img.size[0]}x{img.size[1]})")
    print(f"PALETTE: {palette(img)}")
    rows = layout_map(img)
    print("MAP (legend: ' 'white .light -=mid =gray odark #black Bblue Ggreen Rred/orange):")
    for r in rows:
        print(r)
    print("COLS (dominant per column):")
    print(col_profile(rows))
