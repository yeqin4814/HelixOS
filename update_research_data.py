import os
import re

dir_path = "/Users/nan/Desktop/helix-os_research_2026-04-25"

# Data mapping
pharma_data = {
    "johnson-johnson.md": ("Unifying immunology evidence into a single agentic discovery OS.", "Global Head of Innovative Medicine Data Science"),
    "roche.md": ("Unifying diagnostic and therapeutic evidence into a single agentic discovery OS.", "Global Head of Personalized Healthcare"),
    "novo-nordisk.md": ("Automating the massive GLP-1 evidence expansion from literature to label.", "SVP of Digital Science & Innovation"),
    "lundbeck.md": ("The agentic brain for your 'Bionic' CNS research mission.", "Chief Digital Officer"),
    "ipsen.md": ("Accelerating the rare-disease evidence-to-asset pipeline with agentic synthesis.", "SVP of R&D Digital Data & AI"),
    "astrazeneca.md": ("A unified evidence mesh for oncology that bridges literature to clinical protocol design.", "Head of Data Science R&D"),
    "novartis.md": ("The agentic engine for your Real-World Evidence (RWE) and immunology pipelines.", "Global Head of Evidence Synthesis"),
    "eli-lilly.md": ("Scale your Alzheimer's evidence synthesis with autonomous appraiser agents.", "VP of Clinical Innovation"),
    "gsk.md": ("The 'OS' for your AI-Native R&D group to unify literature and lab discovery.", "Head of AI/ML in R&D"),
    "regeneron.md": ("Agentic reasoning for your Genetics Center to map millions of data points to evidence.", "Director of Biomedical Informatics"),
    "bristol-myers-squibb.md": ("Optimizing oncology combination trials through autonomous literature monitoring.", "Head of Digital Health & Oncology Ops"),
    "sanofi.md": ("Modernizing the immunology evidence-to-asset lifecycle with agentic synthesis.", "Head of Digital R&D"),
    "pfizer.md": ("Scaling vaccine and oncology evidence reviews with autonomous agents.", "VP of Digital R&D"),
    "abbvie.md": ("The agentic backbone for your immunology and neuroscience evidence mesh.", "Head of Data Science"),
    "merck-kgaa.md": ("Unifying electronics and life-science evidence into a single agentic mesh.", "Head of Digital Innovation"),
    "takeda.md": ("The agentic engine for your 'Data-Driven' R&D transformation.", "Chief Data & AI Officer"),
    "boehringer-ingelheim.md": ("Accelerating cardio-metabolic evidence synthesis with agentic appraisal.", "Head of R&D IT"),
    "amgen.md": ("The agentic bridge between genomic data and clinical evidence synthesis.", "VP of Research Data Strategy"),
    "gilead.md": ("Automating virology and oncology evidence reviews for rapid label expansion.", "Head of Clinical Data Science"),
    "bayer.md": ("The agentic OS for your Crop Science and Pharma evidence mesh.", "Head of Digital Transformation"),
}

competitor_data = {
    "iqvia.md": "Helix OS is a private, agentic OS for internal R&D, not a manual service bureau.",
    "evidence-partners.md": "Helix OS is agentic and end-to-end; Distiller is a manual review workflow tool.",
    "epistemic.md": "Helix OS focuses on evidence synthesis (GRADE/PICO) and clinical integration, not just mapping.",
    "synthesa.md": "Helix OS provides a 'Roundtable' of specialized agents, not just a synthesis tool.",
    "biolevate.md": "Helix OS is an orchestration layer, not just a literature search box.",
    "inquisite.md": "Helix OS is deeply focused on the scientific/clinical lifecycle vs. market intel.",
    "weave-bio.md": "Helix OS is an end-to-end OS; Weave is a knowledge graph visualization tool.",
    "bio-infox.md": "Helix OS is agentic and provides automated appraisal; Bio-Infox is a database.",
}

def update_file(filename):
    path = os.path.join(dir_path, filename)
    if not os.path.exists(path):
        return
    
    with open(path, 'r') as f:
        content = f.read()
    
    # Extract existing frontmatter
    fm_match = re.match(r'^---\n(.*?)\n---', content, re.DOTALL)
    if not fm_match:
        return
    
    fm_text = fm_match.group(1)
    body = content[fm_match.end():]
    
    # Add new fields
    if filename in pharma_data:
        pitch, person = pharma_data[filename]
        fm_text += f'\none_line_pitch: "{pitch}"'
        fm_text += f'\nkey_target_person: "{person}"'
        fm_text += f'\ncategory: "pharma"'
    elif filename in competitor_data:
        diff = competitor_data[filename]
        fm_text += f'\nkey_differentiation: "{diff}"'
        fm_text += f'\ncategory: "competitor"'
    else:
        fm_text += f'\ncategory: "pharma"' # Default
        
    new_content = f"---\n{fm_text.strip()}\n---{body}"
    
    with open(path, 'w') as f:
        f.write(new_content)

for filename in os.listdir(dir_path):
    if filename.endswith(".md"):
        update_file(filename)

print("Done updating markdown files.")
