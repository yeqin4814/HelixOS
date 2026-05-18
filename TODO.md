# Evidence Center V3 Implementation Tasks

- [x] Task 1: Create EvidenceHubLandingV3 Base Structure
- [x] Task 2: Implement Contextual Focus Bar
- [x] Task 3: Implement Intelligence Panel (Strategic Context)
- [x] Task 4: Implement Intelligence Console (Agentic Drawer)
- [x] Task 5: Final Polish & Strategy Alignment Signaling

## Infrastructure Follow-ups

- [ ] Finish gbrain Ollama embeddings rollout: confirm the intended host (`ollama.clinivisa.com` vs `ollama.clinivsia.com`) and expose an embedding-capable model/gateway path that is OpenAI-compatible. Local gbrain config-backed wiring is complete, but `gbrain embed` still fails upstream with `Pooling type 'none' is not OAI compatible` for `qwen3.6-35b-blackwell`.

## Safety FAERS Signal Detection

- [ ] Add an internal server-side FAERS signal service that computes disproportionality metrics for ranked drug-event pairs instead of only returning raw top-term counts.
- [ ] Add cached/background FAERS scan orchestration so Discovery and Review can reuse signal outputs without doing full openFDA multi-query scans inline.
- [ ] Compare `patient.drug.medicinalproduct` versus `patient.drug.openfda.generic_name` and `brand_name` query strategies on representative monitored drugs before locking the production FAERS search builder.
- [ ] Convert the FAERScope browser research findings into a Helix backend spec covering signal metrics, thresholds, trend detection, and review-surface output shape.
