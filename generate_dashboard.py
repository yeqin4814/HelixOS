import os
import re

dir_path = "/Users/nan/Desktop/helix-os_research_2026-04-25"

def parse_frontmatter(content):
    fm_match = re.match(r'^---\n(.*?)\n---', content, re.DOTALL)
    if not fm_match: return None
    fields = {}
    for line in fm_match.group(1).split('\n'):
        if ':' in line:
            key, val = line.split(':', 1)
            fields[key.strip()] = val.strip().strip('"').strip("'")
    return fields

companies = []
for filename in os.listdir(dir_path):
    if filename.endswith(".md"):
        with open(os.path.join(dir_path, filename), 'r') as f:
            fields = parse_frontmatter(f.read())
            if fields:
                fields['slug'] = filename.replace('.md', '')
                companies.append(fields)

pharma = [c for c in companies if c.get('category') == 'pharma']
competitors = [c for c in companies if c.get('category') == 'competitor']

pharma.sort(key=lambda x: int(x.get('icp_fit_score', 0)), reverse=True)
competitors.sort(key=lambda x: int(x.get('icp_fit_score', 0)), reverse=True)

html_template = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Helix OS Market Assessment Dashboard</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;800&display=swap" rel="stylesheet">
    <style>
        :root {{
            --bg: #0f172a;
            --card: #1e293b;
            --text: #f8fafc;
            --muted: #94a3b8;
            --accent: #3b82f6;
            --amber: #f59e0b;
            --border: rgba(255,255,255,0.1);
        }}
        body {{
            background: var(--bg);
            color: var(--text);
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 40px;
        }}
        h1, h2 {{
            font-family: 'Outfit', sans-serif;
            font-weight: 800;
        }}
        .header {{
            margin-bottom: 40px;
        }}
        .stats {{
            display: flex;
            gap: 20px;
            margin-bottom: 40px;
        }}
        .stat-card {{
            background: var(--card);
            padding: 20px;
            border-radius: 12px;
            flex: 1;
            border: 1px solid var(--border);
        }}
        .stat-value {{ font-size: 2em; font-weight: 800; color: var(--amber); }}
        .table-container {{
            background: var(--card);
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid var(--border);
            margin-bottom: 60px;
        }}
        table {{
            width: 100%;
            border-collapse: collapse;
            text-align: left;
        }}
        th, td {{
            padding: 16px 20px;
            border-bottom: 1px solid var(--border);
        }}
        th {{
            background: rgba(255,255,255,0.05);
            font-weight: 600;
            text-transform: uppercase;
            font-size: 0.75rem;
            letter-spacing: 1px;
            color: var(--muted);
        }}
        tr:hover {{ background: rgba(255,255,255,0.02); }}
        .score {{
            display: inline-block;
            width: 32px;
            height: 32px;
            line-height: 32px;
            text-align: center;
            border-radius: 6px;
            font-weight: 800;
            font-size: 0.85rem;
        }}
        .high {{ background: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid #22c55e; }}
        .medium {{ background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #f59e0b; }}
        a {{ color: var(--accent); text-decoration: none; }}
        a:hover {{ text-decoration: underline; }}
        .pitch {{ font-size: 0.9rem; color: var(--muted); max-width: 300px; }}
        .person {{ font-size: 0.85rem; font-weight: 500; color: var(--amber); }}
    </style>
</head>
<body>
    <div class="header">
        <h1>Helix OS <span style="color:var(--amber)">Market Assessment</span></h1>
        <p style="color:var(--muted)">Comprehensive research of Top 40 Pharma and Competitive Landscape</p>
    </div>

    <div class="stats">
        <div class="stat-card">
            <div class="stat-value">{total}</div>
            <div style="color:var(--muted)">Total Profiles</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">{high_fit}</div>
            <div style="color:var(--muted)">High Fit Targets (9-10)</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">{comp_count}</div>
            <div style="color:var(--muted)">Strategic Competitors</div>
        </div>
    </div>

    <h2>Top Pharma Targets</h2>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Score</th>
                    <th>Company</th>
                    <th>One Line Pitch</th>
                    <th>Key Target Person</th>
                    <th>Industry</th>
                </tr>
            </thead>
            <tbody>
                {pharma_rows}
            </tbody>
        </table>
    </div>

    <h2>Competitive & Strategic Partners</h2>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Score</th>
                    <th>Competitor</th>
                    <th>Key Differentiation</th>
                    <th>Product Description</th>
                </tr>
            </thead>
            <tbody>
                {comp_rows}
            </tbody>
        </table>
    </div>

    <p style="text-align:center; color:var(--muted); font-size:0.8rem;">
        Generated on {date} · Helix OS Intelligence Suite
    </p>
</body>
</html>
"""

pharma_rows = ""
for c in pharma:
    sc = "high" if int(c.get('icp_fit_score', 0)) >= 8 else "medium"
    pharma_rows += f"""
    <tr>
        <td><span class="score {sc}">{c.get('icp_fit_score', '—')}</span></td>
        <td>
            <a href="companies/{c.get('slug')}.html"><strong>{c.get('company_name')}</strong></a><br>
            <span style="font-size:0.7rem; color:var(--muted);">{c.get('website', '')}</span>
        </td>
        <td class="pitch">{c.get('one_line_pitch', '—')}</td>
        <td class="person">{c.get('key_target_person', '—')}</td>
        <td>{c.get('industry', '—')}</td>
    </tr>
    """

comp_rows = ""
for c in competitors:
    sc = "high" if int(c.get('icp_fit_score', 0)) >= 8 else "medium"
    comp_rows += f"""
    <tr>
        <td><span class="score {sc}">{c.get('icp_fit_score', '—')}</span></td>
        <td>
            <a href="companies/{c.get('slug')}.html"><strong>{c.get('company_name')}</strong></a>
        </td>
        <td class="pitch">{c.get('key_differentiation', '—')}</td>
        <td>{c.get('product_description', '—')}</td>
    </tr>
    """

from datetime import datetime
date_str = datetime.now().strftime("%B %d, %Y")

final_html = html_template.format(
    total=len(companies),
    high_fit=len([c for c in pharma if int(c.get('icp_fit_score', 0)) >= 9]),
    comp_count=len(competitors),
    pharma_rows=pharma_rows,
    comp_rows=comp_rows,
    date=date_str
)

with open(os.path.join(dir_path, "index.html"), "w") as f:
    f.write(final_html)

print("Updated index.html successfully.")
