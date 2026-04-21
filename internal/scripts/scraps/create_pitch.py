from pptx import Presentation

def create_helix_os_pitch():
    prs = Presentation()

    # --- Slide 1: Title Slide ---
    title_slide_layout = prs.slide_layouts[0]
    slide1 = prs.slides.add_slide(title_slide_layout)
    slide1.shapes.title.text = "Helix OS: The Pharma Data Operating System for the AI Era"
    slide1.placeholders[1].text = "Bridging the Gap from Data Wealth to AI Value\nPrepared by Qin | ZS Associates"
    
    slide1.notes_slide.notes_text_frame.text = (
        "Good morning/afternoon, everyone. Thank you for your time. Today, we are here to discuss "
        "the most critical bottleneck facing our industry. In 2026, the race is no longer about who "
        "has the most data; it's about who can trust their data to power Agentic AI. Today, we present "
        "Helix OS: The Pharma Data Operating System for the AI Era—your strategy for bridging the gap "
        "from data wealth to AI value."
    )

    # --- Slide 2: The Paradox of Pharma Data ---
    bullet_slide_layout = prs.slide_layouts[1]
    slide2 = prs.slides.add_slide(bullet_slide_layout)
    slide2.shapes.title.text = "The Paradox of Pharma Data"
    tf2 = slide2.placeholders[1].text_frame
    tf2.text = "Data Rich, But AI Poor"
    p2 = tf2.add_paragraph()
    p2.text = "Fragmented patient data sources: EHRs, Claims, Trials, Labs"
    p2.level = 1
    p2 = tf2.add_paragraph()
    p2.text = "The 'Pharma Data Tax': 80% of AI team time spent finding and trusting data"
    p2.level = 1
    p2 = tf2.add_paragraph()
    p2.text = "6-week lead time just to deliver a 'Gold Standard' dataset"
    p2.level = 1

    slide2.notes_slide.notes_text_frame.text = (
        "Here is the current reality. We have spent billions acquiring data wealth. We are data rich. "
        "Yet, our expensive AI teams still spend 80% of their time just finding, standardizing, and "
        "trying to trust that data. This is the 'Pharma Data Tax' killing our pipelines. This inefficiency "
        "creates a standard 6-week lead time to deliver a simple 'Gold Standard' Oncology dataset for AI. "
        "This latency is the single greatest barrier to scaling AI innovation."
    )

    # --- Slide 3: The Strategic Shift ---
    slide3 = prs.slides.add_slide(bullet_slide_layout)
    slide3.shapes.title.text = "The Strategic Shift: Catalog vs. OS"
    tf3 = slide3.placeholders[1].text_frame
    tf3.text = "From Passive Record to Active Engine"
    p3 = tf3.add_paragraph()
    p3.text = "Legacy Point Solutions (Catalogs): Utility-first, passive, fragmented UIs"
    p3.level = 1
    p3 = tf3.add_paragraph()
    p3.text = "Helix OS Command Center: Signal-first, active, centralized observability"
    p3.level = 1

    slide3.notes_slide.notes_text_frame.text = (
        "This bottleneck exists because we are using the wrong tools. Traditional tools—like static "
        "Data Catalogs—act as passive records of the past. They are utility-first, focusing on isolated tasks. "
        "Helix OS is the first unified Operating System for the Chief Data Office—a signal-first engine built "
        "for sustained cost savings and executive outcomes. We don’t just list your data; we govern, observe, "
        "and provision it in real-time."
    )

    # --- Slide 4: Operationalizing FAIR Data ---
    slide4 = prs.slides.add_slide(bullet_slide_layout)
    slide4.shapes.title.text = "Operationalizing FAIR Data"
    tf4 = slide4.placeholders[1].text_frame
    tf4.text = "Agentic AI Readiness"
    p4 = tf4.add_paragraph()
    p4.text = "Findable & Accessible: Autonomous discovery and access provisioning"
    p4.level = 1
    p4 = tf4.add_paragraph()
    p4.text = "Interoperable & Reusable: Continuous monitoring and trust scoring"
    p4.level = 1
    p4 = tf4.add_paragraph()
    p4.text = "Unified lifecycle maximizes enterprise data ROI"
    p4.level = 1

    slide4.notes_slide.notes_text_frame.text = (
        "For years, the FAIR principles have been a theoretical aspiration. We unify the entire data lifecycle "
        "into a cohesive engine powered by Agentic AI. We shift FAIR from a passive compliance framework to an "
        "automated operational reality. By collapsing governance, quality, and access provisioning into one unified "
        "platform, Helix OS translates raw patient-level data directly into immediate, compliant AI readiness."
    )

    # --- Slide 5: The Hero: VoltAgent Ecosystem ---
    slide5 = prs.slides.add_slide(bullet_slide_layout)
    slide5.shapes.title.text = "The Hero: VoltAgent Ecosystem"
    tf5 = slide5.placeholders[1].text_frame
    tf5.text = "Your Army of Autonomous Stewards"
    p5 = tf5.add_paragraph()
    p5.text = "Monitors health and evaluates policy 24/7"
    p5.level = 1
    p5 = tf5.add_paragraph()
    p5.text = "Manages access approvals and cleans data automatically"
    p5.level = 1
    p5 = tf5.add_paragraph()
    p5.text = "Governance moves from a manual checkpoint to a software background process"
    p5.level = 1

    slide5.notes_slide.notes_text_frame.text = (
        "Humans don’t scale to the volume of modern pharma data. We can no longer hire our way out of this "
        "problem. Helix OS introduces an army of autonomous agents—the VoltAgent Ecosystem—that monitor health, "
        "manage access approvals, evaluate policy compliance, and clean your data 24/7. Governance is no longer "
        "a manual checkpoint; it is a software background process running at the speed of software."
    )

    # --- Slide 6: The Flywheel of AI Readiness ---
    slide6 = prs.slides.add_slide(bullet_slide_layout)
    slide6.shapes.title.text = "The Flywheel of AI Readiness"
    tf6 = slide6.placeholders[1].text_frame
    tf6.text = "Modular Deep Dive"
    p6 = tf6.add_paragraph()
    p6.text = "EASL: Context & Memory to eliminate hallucinations"
    p6.level = 1
    p6 = tf6.add_paragraph()
    p6.text = "Agentic Marketplace: Zero-friction discovery to fulfillment"
    p6.level = 1
    p6 = tf6.add_paragraph()
    p6.text = "Autonomous Governance: Policy & Compliance as active code"
    p6.level = 1
    p6 = tf6.add_paragraph()
    p6.text = "Data Fit Assessment: Mathematically proven quality & trust"
    p6.level = 1

    slide6.notes_slide.notes_text_frame.text = (
        "To understand this engine, let's walk through the modular flywheel: 1. EASL guarantees context, "
        "eliminating hallucinations. 2. The Agentic Marketplace leverages that context for intent-based, "
        "zero-friction discovery, slashing acquisition cycles from weeks to minutes. 3. This is always protected "
        "by Autonomous Governance, which translates PDFs into active, executable code. 4. Finally, Data Fit "
        "Assessment quantitatively scores this data for regulatory use, feeding trusted signals back into the "
        "semantic layer, accelerating the entire system."
    )

    # --- Slide 7: The Proof: CDO Command Center ---
    slide7 = prs.slides.add_slide(bullet_slide_layout)
    slide7.shapes.title.text = "The Proof: CDO Command Center"
    tf7 = slide7.placeholders[1].text_frame
    tf7.text = "Total Central Data Observability"
    p7 = tf7.add_paragraph()
    p7.text = "Single pane of glass for estate health"
    p7.level = 1
    p7 = tf7.add_paragraph()
    p7.text = "Actionable signals on clinical data pipeline drifts"
    p7.level = 1
    p7 = tf7.add_paragraph()
    p7.text = "Elevates CDO to an 'Insight Accelerator'"
    p7.level = 1

    slide7.notes_slide.notes_text_frame.text = (
        "This architecture delivers true central data observability. For the first time, you have a 'single pane "
        "of glass' to view the health of your entire data estate. When a critical clinical pipeline drifts, you don't "
        "hear about it weeks later in a meeting—you see it immediately as an actionable signal. This elevates the CDO "
        "from a compliance warden to an 'Insight Accelerator.'"
    )

    # --- Slide 8: Payoff & Roadmap ---
    slide8 = prs.slides.add_slide(bullet_slide_layout)
    slide8.shapes.title.text = "Payoff & Roadmap: 90 Days to Value"
    tf8 = slide8.placeholders[1].text_frame
    tf8.text = "Accelerated Blockbuster Discovery"
    p8 = tf8.add_paragraph()
    p8.text = "Land: Prove immediate ROI (e.g., Data Fit Assessment or Policy-as-Code)"
    p8.level = 1
    p8 = tf8.add_paragraph()
    p8.text = "Expand: Drive enterprise adoption via the Agentic Marketplace"
    p8.level = 1
    p8 = tf8.add_paragraph()
    p8.text = "Transform: Lock in the architecture with EASL"
    p8.level = 1

    slide8.notes_slide.notes_text_frame.text = (
        "Helix OS offers a de-risked, 90-day roadmap to transform from data chaos to AI clarity. This isn’t just "
        "about operational efficiency; it’s about pipeline velocity. The Land-and-Expand motion proves immediate ROI, "
        "getting life-saving therapies to patients faster. Helix OS: Govern the Lifecycle. Scale the Insight. "
        "Ready the Future. Thank you, and I look forward to your questions."
    )

    # Save the presentation
    prs.save('Helix_OS_Executive_Pitch.pptx')
    print("Presentation created successfully as 'Helix_OS_Executive_Pitch.pptx'")

if __name__ == "__main__":
    create_helix_os_pitch()
