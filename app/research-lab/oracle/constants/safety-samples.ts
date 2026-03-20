export const SAFETY_SAMPLES: Record<string, any> = {
  "Rosiglitazone": {
    name: "Rosiglitazone (Avandia)",
    smiles: "CN(CC1=CC=C(C=C1)OCC2=NC=CC=C2)C(=O)C3=CC=CC=C3",
    score: 42,
    class: "TZD / PPAR-gamma Agonist",
    findings: [
      { component: "PPAR-gamma Mechanism", risk: "Critical", prediction: "Potent fluid retention signal via renal sodium reabsorption. High risk of NYHA Class III/IV exacerbation.", status: "negative" },
      { component: "Cardiovascular Profile", risk: "High", prediction: "Meta-analysis (Nissen et al) suggests 43% increase in MI risk. Black box warning recommended.", status: "negative" },
      { component: "Metabolic Pathway", risk: "Low", prediction: "Standard hepatic processing via CYP2C8. No significant reactive metabolite risk predicted.", status: "positive" }
    ]
  },
  "Thalidomide": {
    name: "Thalidomide",
    smiles: "C1CC(=O)NC(=O)C1N2C(=O)C3=CC=CC=C3C2=O",
    score: 15,
    class: "IMiD (Immunomodulatory)",
    findings: [
      { component: "Cereblon (CRBN) Binding", risk: "Critical", prediction: "Recruits CRL4-CRBN ligase to degrade SALL4 transcription factor. Potent teratogenic signal.", status: "negative" },
      { component: "Phocomelia Link", risk: "Critical", prediction: "Predicted disruption of limb bud development via Fgf8/Fgf10 downregulation.", status: "negative" },
      { component: "TNF-alpha Inhibition", risk: "Low", prediction: "Effective anti-inflammatory properties through cytokine modulation.", status: "positive" }
    ]
  },
  "Vioxx": {
    name: "Rofecoxib (Vioxx)",
    smiles: "CS(=O)(=O)C1=CC=C(C=C1)C2=C(C(=O)OC2)C3=CC=CC=C3",
    score: 28,
    class: "Cox-2 Selective Inhibitor",
    findings: [
      { component: "Cox-2/Cox-1 Ratio", risk: "Critical", prediction: "Extreme selectivity (0.01) suppresses PGI2 without affecting TXA2. Pro-thrombotic imbalance.", status: "negative" },
      { component: "VIGOR Study Signal", risk: "Critical", prediction: "Predicted 5.0x relative risk for thrombotic events vs. Naproxen.", status: "negative" },
      { component: "GI Safety", risk: "Low", prediction: "Significant reduction in gastric ulceration relative to non-selective NSAIDs.", status: "positive" }
    ]
  }
}
