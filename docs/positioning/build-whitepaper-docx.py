#!/usr/bin/env python3
"""Build the Helix OS white paper as a polished Word (.docx) document.
Warmer, more human voice than the markdown source. Self-contained content.
Run: python3 docs/positioning/build-whitepaper-docx.py
"""
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import os

# ---- palette ----
NAVY   = RGBColor(0x0B, 0x12, 0x20)
INK    = RGBColor(0x0F, 0x17, 0x2A)
EMER   = RGBColor(0x04, 0x78, 0x57)
EMERBR = RGBColor(0x10, 0xB9, 0x81)
SKY    = RGBColor(0x03, 0x69, 0xA1)
PURP   = RGBColor(0x7E, 0x22, 0xCE)
AMBER  = RGBColor(0xB4, 0x53, 0x09)
SLATE  = RGBColor(0x47, 0x55, 0x69)
PAPER  = RGBColor(0xE2, 0xE8, 0xF0)
MUTED  = RGBColor(0x94, 0xA3, 0xB8)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)

BODY_FONT = "Georgia"
SANS_FONT = "Calibri"

doc = Document()

# ---- base styles ----
normal = doc.styles["Normal"]
normal.font.name = BODY_FONT
normal.font.size = Pt(11)
normal.font.color.rgb = INK
pf = normal.paragraph_format
pf.line_spacing = 1.32
pf.space_after = Pt(8)

def set_cell_bg(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)

def add_shading(paragraph, hexcolor):
    pPr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hexcolor)
    pPr.append(shd)

def left_border(paragraph, hexcolor, size=24):
    pPr = paragraph._p.get_or_add_pPr()
    pbdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single"); left.set(qn("w:sz"), str(size))
    left.set(qn("w:space"), "10"); left.set(qn("w:color"), hexcolor)
    pbdr.append(left); pPr.append(pbdr)

def para(text="", *, size=11, color=INK, bold=False, italic=False, font=BODY_FONT,
         align=None, before=0, after=8, spacing=1.32):
    p = doc.add_paragraph()
    if align is not None: p.alignment = align
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = spacing
    if text:
        r = p.add_run(text)
        r.font.name = font; r.font.size = Pt(size); r.font.bold = bold
        r.font.italic = italic; r.font.color.rgb = color
    return p

def runs(p, parts):
    """parts: list of (text, dict)"""
    for text, opt in parts:
        r = p.add_run(text)
        r.font.name = opt.get("font", BODY_FONT)
        r.font.size = Pt(opt.get("size", 11))
        r.font.bold = opt.get("bold", False)
        r.font.italic = opt.get("italic", False)
        r.font.color.rgb = opt.get("color", INK)
    return p

def h1(text, n=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(20)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    label = f"{n}.  {text}" if n else text
    r = p.add_run(label)
    r.font.name = SANS_FONT; r.font.size = Pt(17); r.font.bold = True; r.font.color.rgb = INK
    # bottom rule
    pPr = p._p.get_or_add_pPr()
    pbdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single"); bottom.set(qn("w:sz"), "12")
    bottom.set(qn("w:space"), "4"); bottom.set(qn("w:color"), "10B981")
    pbdr.append(bottom); pPr.append(pbdr)
    return p

def h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.font.name = SANS_FONT; r.font.size = Pt(12.5); r.font.bold = True; r.font.color.rgb = SKY
    return p

def bullet(text, parts=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.25
    if parts:
        runs(p, parts)
    else:
        r = p.add_run(text); r.font.name = BODY_FONT; r.font.size = Pt(11); r.font.color.rgb = INK
    return p

def numbered(text, parts=None):
    p = doc.add_paragraph(style="List Number")
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.25
    if parts:
        runs(p, parts)
    else:
        r = p.add_run(text); r.font.name = BODY_FONT; r.font.size = Pt(11); r.font.color.rgb = INK
    return p

# ============================ COVER ============================
# Top spacer
for _ in range(2):
    para(after=2)

eb = para("HELIX OS  ·  WHITE PAPER", size=10, color=SLATE, font=SANS_FONT, bold=True, after=10)
eb.runs[0].font.name = SANS_FONT
# letter-spacing via field is overkill; keep simple

title = doc.add_paragraph()
title.paragraph_format.space_after = Pt(6)
tr = title.add_run("Governed Context")
tr.font.name = SANS_FONT; tr.font.size = Pt(34); tr.font.bold = True; tr.font.color.rgb = INK

sub = doc.add_paragraph()
sub.paragraph_format.space_after = Pt(18)
sr = sub.add_run("Making AI trustworthy for the decisions that actually matter")
sr.font.name = BODY_FONT; sr.font.size = Pt(15); sr.font.italic = True; sr.font.color.rgb = SLATE

# three-color rule
rule = doc.add_paragraph()
rpr = rule._p.get_or_add_pPr()
pbdr = OxmlElement("w:pBdr")
bottom = OxmlElement("w:bottom")
bottom.set(qn("w:val"), "single"); bottom.set(qn("w:sz"), "18"); bottom.set(qn("w:space"), "1"); bottom.set(qn("w:color"), "10B981")
pbdr.append(bottom); rpr.append(pbdr)
rule.paragraph_format.space_after = Pt(14)

para("A plain-spoken guide to where the durable value in enterprise AI is moving — and why, "
     "in regulated industries, it isn't the model.", size=12.5, color=SLATE, italic=True, after=4)
meta = para("June 2026", size=10.5, color=MUTED, font=SANS_FONT, before=10)

doc.add_page_break()

# ============================ EXEC SUMMARY ============================
h1("Executive summary")
para("Here's the short version. Foundational AI models have gotten genuinely good — good enough that, "
     "for most companies, the question has quietly changed. It used to be \u201ccan we get our hands on a "
     "capable model?\u201d Now it's \u201ccan we actually trust one with a decision we'll have to defend later?\u201d")
para("In regulated industries — pharma, financial services, healthcare, energy — that second question is "
     "where most AI projects quietly stall. Not because the models aren't smart enough. They are. They stall "
     "because a model dropped on top of fragmented, governed, high-stakes data has no reliable way to know what "
     "it's allowed to use, what the data really means, or how to leave a trail that holds up under scrutiny. And "
     "in a regulated setting, an answer you can't trace is an answer you can't use.")
para("Our argument is simple: the lasting value in enterprise AI is moving down a layer — away from the model "
     "itself and toward the trustworthy foundation it reasons over. We call that foundation a governed context "
     "substrate, and it comes down to three things working together. A layer that understands what your data "
     "means. A layer that assembles it across systems without breaking any of the rules. And a layer that "
     "remembers every decision, with the reasoning behind it.")
p = para()
runs(p, [
    ("And here's the part that surprises people: ", {}),
    ("model progress makes this foundation more valuable, not less.", {"bold": True, "color": INK}),
    (" The better the models get, the more every regulated company needs a trustworthy place to put them to "
     "work. We close with a practical idea — the verdict boundary — for keeping AI fast and helpful without "
     "ever letting it quietly make the call, and a way to get started that pays off on day one.", {}),
])

# ============================ 1 ============================
h1("The moment we're in", 1)
para("Every software vendor is an AI vendor now. The pitches all blur together — copilots, agents, assistants, "
     "\u201cAI-powered\u201d everything. But underneath the noise there's a real and important fact: the models "
     "genuinely have become remarkable, and they're improving faster than the tooling, processes, and governance "
     "around them can keep up.")
para("That gap — between what the models can do and what an organization is actually ready to let them do — is "
     "the real story of this period. Raw capability is becoming a commodity; several providers now offer "
     "frontier-class reasoning, and the distance between them shrinks with every release. Readiness is not a "
     "commodity. It's specific to your data, your rules, your risk tolerance, and the decisions you actually have "
     "to make.")
para("For a chief data officer or chief medical officer in a regulated company, that changes the question worth "
     "asking. The hard problem is no longer getting hold of intelligence. It's making that intelligence safe to "
     "act on — safe enough to rest a six- or seven-figure decision on, and defensible enough to explain to a "
     "regulator, an auditor, or the board months later. This paper is about that second problem, and about an "
     "answer to it that doesn't depend on betting right on any one model.")

# ============================ 2 ============================
h1("Why capable models stall in regulated settings", 2)
para("It's worth being precise about why a state-of-the-art model, handed a real regulated decision, so often "
     "fails to deliver in production. Four reasons come up again and again.")

h2("The data is scattered, and it speaks different languages")
para("In a large pharma company, the information needed for a single licensing or evidence decision lives across "
     "dozens of systems — health records, claims feeds, trial repositories, registries, CRM, procurement. Each "
     "was built at a different time, by a different team, for a different reason. The same idea — a patient "
     "cohort, a therapeutic area, a usage right — shows up differently in each one. A model with no grounding in "
     "what those representations mean can't reliably connect them. It guesses. And here, guesses don't fly.")

h2("The data carries rules about who can use what, and for what")
para("Regulated data never travels alone. It comes wrapped in permissions, contractual usage rights, consent "
     "terms, privacy obligations, and lineage requirements. A dataset licensed for one therapeutic area may be "
     "strictly off-limits for another. A model that assembles context without honoring those constraints doesn't "
     "just risk a wrong answer — it can create a compliance incident. The governance is part of the data, and "
     "most AI tooling treats it as an afterthought.")

h2("The reasoning has to be reconstructable")
para("In a GxP world, \u201cthe model said so\u201d is not a defensible reason for anything. When a regulator or "
     "auditor asks why a choice was made and what it rested on, you have to be able to reconstruct the answer "
     "with confidence. A model that improvises its reasoning leaves no durable, inspectable trail behind. The "
     "decision becomes un-auditable — and an un-auditable decision, in this setting, is effectively unusable.")

h2("Generic copilots can quietly make it worse")
para("There's a subtle trap here. Bolting a powerful, improvising assistant onto ungoverned data can actually "
     "raise your risk while looking like it's raising your capability. It produces confident, fluent "
     "recommendations that feel authoritative but can't be traced, constrained, or reproduced. The smarter the "
     "model, the more convincing — and the more dangerous — an ungoverned recommendation becomes.")
p = para()
runs(p, [
    ("Notice the common thread: ", {}),
    ("the bottleneck was never the model's intelligence.", {"bold": True}),
    (" It was the trustworthiness of the context the model works from, and the defensibility of how it reasons.", {}),
])

# ============================ 3 ============================
h1("What a regulated decision really involves", 3)
para("To see what a trustworthy foundation has to provide, take a concrete, everyday decision: \u201cShould we "
     "license this external dataset, reuse one we already have, or retire one we no longer need?\u201d")
para("It looks mundane. It's anything but. Done properly, it means knowing several things at once:")
bullet("", [("Do we already have this? ", {"bold": True}),
            ("Has another team licensed a substantially similar feed? Companies routinely pay twice for "
             "overlapping data simply because nobody checked a shared ledger.", {})])
bullet("", [("Does the data even fit? ", {"bold": True}),
            ("A costly dataset can turn out to be structurally wrong for the study it was bought for — found out "
             "far too late, after the money is gone.", {})])
bullet("", [("Are we allowed to use it this way? ", {"bold": True}),
            ("Usage rights, consent terms, and contractual scope all bear on whether a given use is even "
             "permitted.", {})])
bullet("", [("How does it rank against everything else? ", {"bold": True}),
            ("The biggest unmet need should win the budget — but only if someone has ranked it consistently "
             "against the rest of the portfolio.", {})])
bullet("", [("Can we show our work? ", {"bold": True}),
            ("Whatever gets decided, you have to be able to show who decided, what, why, and on what basis.", {})])
para("A model can help draft the thinking for each of these. But notice that every one of them depends on "
     "context the model doesn't have on its own — context that lives across systems, carries rules, and has to be "
     "assembled faithfully. And that last requirement, the trail, isn't about intelligence at all. It's about "
     "discipline and good record-keeping. This shape — trustworthy assembled context, plus a defensible record — "
     "is what almost every consequential decision in a regulated industry looks like.")

# ============================ 4 ============================
h1("The governed context substrate", 4)
para("We use the phrase governed context substrate for the foundation that sits between powerful models and an "
     "organization's real, regulated world. It isn't a model, and it isn't a generic data catalog. It's the "
     "connective tissue that makes AI safe to act on — and it has three layers that only work together.")

h2("It understands what the data means")
para("The first layer encodes meaning. It knows what a cohort is, what makes a study fit-for-purpose, what a "
     "usage right entails, what a safety signal represents — and, crucially, how all of those relate to one "
     "another. That's the difference between a system that shuffles strings and one that genuinely understands "
     "concepts. Without this layer, everything above it is guessing.")

h2("It assembles context without breaking the rules")
para("The second layer does the connecting. It reaches across siloed systems to gather the right context for a "
     "given question — and it does so with permissions, lineage, masking, and audit fully intact. Nothing leaks. "
     "Nothing gets used outside its allowed scope. The result is decision-grade context: pulled from many "
     "sources, but compliant by construction. This is the layer most AI efforts skip, which is exactly why so "
     "many of them never make it out of the demo.")

h2("It remembers how decisions were made")
para("The third layer records. Every consequential decision is captured alongside the reasoning and evidence "
     "behind it — who, what, why, and on what basis. Over time, that becomes something an organization has never "
     "really had: a growing, inspectable record of how it actually makes decisions. Today's decision becomes "
     "tomorrow's institutional memory, and the next similar question starts from a reasoned precedent instead of "
     "a blank page.")

h2("Why all three have to interlock")
para("These aren't three features you pick from a menu. They reinforce each other, and pulling any one out "
     "collapses the trust:")
bullet("Without the semantic layer, the assembly layer is connecting fields it doesn't understand.")
bullet("Without governed assembly, that understanding never reaches real, compliant data.")
bullet("Without decision memory, every decision is a one-off and the organization learns nothing it can reuse "
       "or defend.")
para("Together, they make a model's output trustworthy enough to act on. That interlock — not any single layer, "
     "and certainly not the model — is where the lasting value lives.")

# ============================ 5 ============================
h1("Why model progress is a tailwind, not a threat", 5)
para("There's a natural worry, especially for anyone investing in AI infrastructure: won't the next model "
     "release just make today's work obsolete? For a governed context substrate, it's the opposite — and the "
     "reasoning is worth spelling out.")
para("A smarter model working from ungoverned, disconnected, un-remembered context is still flying blind. It can "
     "reason beautifully about the wrong inputs, or about inputs it was never allowed to touch, and it still "
     "leaves no defensible trail. Making the model smarter fixes none of that, because the things that stall AI "
     "in regulated settings were never about intelligence in the first place.")
para("So think about what a stronger model actually changes for a company that has this foundation versus one "
     "that doesn't:")

tbl = doc.add_table(rows=1, cols=2)
tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
tbl.style = "Table Grid"
hdr = tbl.rows[0].cells
for i, txt in enumerate(["Without a governed foundation", "With a governed foundation"]):
    set_cell_bg(hdr[i], "0B1220")
    pp = hdr[i].paragraphs[0]; pp.paragraph_format.space_after = Pt(2)
    r = pp.add_run(txt); r.font.name = SANS_FONT; r.font.size = Pt(10.5); r.font.bold = True; r.font.color.rgb = WHITE
rows = [
    ("Every model upgrade is another scramble to re-establish trust, re-check outputs, re-audit behavior.",
     "Every model upgrade just makes the foundation you already trust work harder."),
    ("More capability means a more convincing recommendation you still can't audit.",
     "More capability means faster, better-drafted decisions that are still governed."),
    ("You're betting on a model.",
     "You're investing in the foundation every model needs to be useful here."),
]
for a, b in rows:
    cells = tbl.add_row().cells
    for j, txt in enumerate((a, b)):
        if j == 1: set_cell_bg(cells[j], "ECFDF5")
        pp = cells[j].paragraphs[0]; pp.paragraph_format.space_after = Pt(2)
        r = pp.add_run(txt); r.font.name = BODY_FONT; r.font.size = Pt(10)
        r.font.color.rgb = EMER if j == 1 else SLATE
para()
p = para()
runs(p, [
    ("The reframe is simple but it matters: ", {}),
    ("the better foundational models get, the more every regulated company needs a trustworthy place to put "
     "them to work.", {"bold": True}),
    (" The substrate is that place. Build on it, and you're effectively hedged against the model market — you "
     "benefit from every advance without being captive to any single provider.", {}),
])

# ============================ 6 ============================
h1("Governed context in practice", 6)
para("Come back to that licensing decision and watch what a governed substrate actually produces. For "
     "\u201cbuy, reuse, or retire?\u201d, the team gets three things back, every single time:")
numbered("", [("A clear recommendation", {"bold": True}),
              (" — buy, reuse, or retire — decided by consistent, inspectable rules rather than by whoever "
               "happens to be in the room that day.", {})])
numbered("", [("The dollar figure behind it", {"bold": True}),
              (" — the real money at stake, so the business and finance are looking at the same number, from "
               "the same basis.", {})])
numbered("", [("A complete audit trail", {"bold": True}),
              (" — who, what, why, and what it rested on — ready the day a regulator or the board asks.", {})])
para("The model's role here is real but bounded. It helps draft the analysis, surfaces the relevant context, and "
     "explains the reasoning in plain language. What it does not do is make the call by improvising. The "
     "recommendation comes from your own governed rules — logic you can inspect, version, and certify — applied "
     "to context that was gathered compliantly. Same inputs, same answer, every time. That consistency, the kind "
     "you can point to, is what makes the output defensible. It's the difference between an assistant that's "
     "impressive in a demo and one that's trustworthy enough to actually act on.")

# ============================ 7 ============================
h1("The verdict boundary", 7)
para("The practice behind that last section is worth naming, because it applies to anyone building AI for "
     "high-stakes use. We call it the verdict boundary, and the idea fits in one line:")

q = doc.add_paragraph()
left_border(q, "F59E0B")
add_shading(q, "FFFBEB")
q.paragraph_format.space_before = Pt(8); q.paragraph_format.space_after = Pt(10)
q.paragraph_format.left_indent = Inches(0.1)
qr = q.add_run("The model proposes. Governed, deterministic logic decides.")
qr.font.name = SANS_FONT; qr.font.size = Pt(14); qr.font.bold = True; qr.font.color.rgb = INK

para("On the model's side of that line live the things models are genuinely great at: reading messy inputs, "
     "drafting analysis, summarizing, explaining, surfacing what matters, and making the whole thing feel fast "
     "and natural. On the other side live the things that have to be trustworthy: the actual decision on any "
     "regulated matter, made by rules you can inspect and certify — not by a model improvising in the moment.")
para("That boundary buys you three things a regulated decision needs:")
bullet("", [("Inspectable", {"bold": True, "color": EMER}),
            (" — you can see exactly why every decision was made.", {})])
bullet("", [("Consistent", {"bold": True, "color": SKY}),
            (" — the same inputs produce the same answer, reliably.", {})])
bullet("", [("Defensible", {"bold": True, "color": PURP}),
            (" — it's built, from the start, for the day someone asks you to prove it.", {})])
para("And it doesn't slow you down or blunt what the model brings. The AI still does the heavy lifting of "
     "drafting and explaining; it just never gets to quietly decide. You move faster and keep the trust. This "
     "isn't really a constraint on AI — it's the design that lets you use AI at all in places where being wrong, "
     "or being unable to explain, carries real consequences.")

# ============================ 8 ============================
h1("How it compounds", 8)
para("The three layers earn their keep right away — better decisions, faster, with a trail. But the "
     "decision-memory layer sets up something rarer: an advantage that compounds.")
para("Picture the trajectory. Early on, you win on semantic depth and governed assembly — encoded domain meaning "
     "and compliant context, both of which you can show off without years of accumulated history. Then, as real "
     "decisions start flowing through the system, each one gets recorded with its reasoning and evidence. That "
     "growing record isn't something a competitor can buy or a model can reconstruct, because it is your own "
     "accumulated judgment. The next decision starts from precedent. The system gets more valuable the more it's "
     "used.")
para("That's the quiet difference between a tool and an asset. A tool helps you do today's work. An asset "
     "accumulates. A governed decision record turns the ordinary act of deciding into durable institutional "
     "memory — memory that stays with the organization instead of walking out the door with the people who "
     "happened to make the calls.")

# ============================ 9 ============================
h1("A practical way to get started", 9)
para("None of this needs a multi-year platform program before anything pays off. The sensible path is "
     "incremental, and it mirrors how trust actually gets earned inside an organization.")
para("", after=2)
p = para(after=4); runs(p, [("Start. ", {"bold": True, "color": EMER}),
    ("Pick one decision you make a lot and genuinely care about. Data buy/reuse/retire calls are a natural first "
     "home — visible value, bounded risk, a clear dollar impact. Prove the substrate on that single decision in "
     "weeks, not quarters.", {})])
p = para(after=4); runs(p, [("Grow. ", {"bold": True, "color": SKY}),
    ("The same foundation — understanding, governed assembly, decision memory — extends to neighboring "
     "decisions: study design and evidence, safety monitoring, portfolio prioritization. Nothing gets rebuilt "
     "from scratch; the trust you established in the first area carries straight into the next.", {})])
p = para(after=8); runs(p, [("Compound. ", {"bold": True, "color": PURP}),
    ("As decisions pile up across areas, the record becomes a real, organization-specific asset. The advantage "
     "stops being just speed or governance on one workflow and becomes an accruing memory of how your "
     "organization thinks — uniquely yours.", {})])
para("Every step earns its keep on its own terms, and quietly makes the next one easier. That's the opposite of "
     "a big-bang platform bet, and it's far more likely to survive contact with reality.")

# ============================ 10 ============================
h1("How to evaluate a governed-context approach", 10)
para("If you're sizing up whether a given platform — or an internal build — genuinely provides a governed "
     "context substrate rather than a thin assistant over ungoverned data, a few questions cut straight to the "
     "core:")
numbered("", [("Does it understand your domain, or just your fields? ", {"bold": True}),
              ("Does it reason in your language (cohorts, fit-for-purpose, usage rights, signals), or just "
               "shuffle raw columns?", {})])
numbered("", [("Is governance enforced during assembly, or bolted on after? ", {"bold": True}),
              ("Permissions, lineage, and masking should shape what context gets gathered in the first place — "
               "not get checked as an afterthought.", {})])
numbered("", [("Are decisions reproducible? ", {"bold": True}),
              ("Same inputs, same conclusion, every time, by rules you can inspect?", {})])
numbered("", [("Is there a real audit trail? ", {"bold": True}),
              ("Can you reconstruct who decided, what, why, and on what basis — months later, for a regulator?", {})])
numbered("", [("Does it remember? ", {"bold": True}),
              ("Does each decision build into reusable memory, or evaporate the moment it's made?", {})])
numbered("", [("Where's the verdict boundary? ", {"bold": True}),
              ("Is the final call on regulated matters made by inspectable logic, or by an improvising model?", {})])
para("A system that answers these well is building on the substrate. One that can't is most likely a capable "
     "model sitting on top of ungoverned data — impressive in a demo, fragile in production.")

# ============================ 11 ============================
h1("In closing", 11)
para("The center of gravity in enterprise AI is shifting. As models get more capable and more interchangeable, "
     "the durable advantage moves away from the model and toward the trustworthy foundation it reasons over. In "
     "regulated industries, that foundation is a governed context substrate: a layer that understands meaning, a "
     "layer that connects systems with governance intact, and a layer that turns every decision into defensible, "
     "reusable knowledge.")
para("The strategic point is that this foundation doesn't compete with model progress — it compounds with it. So "
     "let the models get as good as they're going to get. The organizations that win will be the ones that built "
     "the trustworthy place to put that capability to work, kept the decision firmly on the side of inspectable "
     "rules, and let every decision they make become memory they can stand behind.")
para("That's the work worth doing. And once it's done, it only grows more valuable with every model release and "
     "every decision recorded.")

# ============================ GLOSSARY ============================
doc.add_page_break()
h1("Appendix — a quick glossary")
def gloss(term, definition):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(6); p.paragraph_format.line_spacing = 1.25
    runs(p, [(term + " — ", {"bold": True, "color": INK}), (definition, {"color": SLATE})])
gloss("Governed context substrate", "The trustworthy foundation between powerful models and an organization's "
      "regulated data — the semantic, governed-assembly, and decision-memory layers working as one.")
gloss("Semantic layer", "The part that encodes what your data means and how its concepts relate, so the "
      "reasoning happens in your domain language rather than in raw fields.")
gloss("Governed assembly", "Gathering the right context across siloed systems while keeping permissions, "
      "lineage, masking, and audit intact — producing compliant, decision-grade context.")
gloss("Decision memory", "A growing, inspectable record of consequential decisions captured with their "
      "reasoning and evidence, which becomes reusable institutional knowledge.")
gloss("Verdict boundary", "The principle that the model proposes while governed, deterministic, inspectable "
      "logic decides — keeping AI fast and helpful without letting it quietly make regulated decisions.")
gloss("Fit-for-purpose", "Whether a dataset is structurally and contractually suitable for the specific study "
      "or use it's being considered for.")
gloss("GxP", "The family of \u201cgood practice\u201d quality regulations (good clinical, manufacturing, and "
      "laboratory practice, and others) that govern regulated life-sciences work and demand traceable, "
      "defensible decisions.")

# closing line
para()
foot = para("Helix OS is a governed operating system for the office of the Chief Data Officer in regulated "
            "industries. This paper describes a general architectural pattern; specific implementations vary. To "
            "walk these ideas through a decision your team makes regularly, get in touch with the Helix OS team.",
            size=9.5, color=MUTED, italic=True, before=10)

out = os.path.join(os.path.dirname(__file__), "governed-context-whitepaper.docx")
doc.save(out)
print("WROTE", out)
