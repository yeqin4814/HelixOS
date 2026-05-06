# Evidence Center V3 Implementation Tasks

- [x] Task 1: Create EvidenceHubLandingV3 Base Structure
- [x] Task 2: Implement Contextual Focus Bar
- [x] Task 3: Implement Intelligence Panel (Strategic Context)
- [x] Task 4: Implement Intelligence Console (Agentic Drawer)
- [x] Task 5: Final Polish & Strategy Alignment Signaling

## Infrastructure Follow-ups

- [ ] Finish gbrain Ollama embeddings rollout: confirm the intended host (`ollama.clinivisa.com` vs `ollama.clinivsia.com`) and expose an embedding-capable model/gateway path that is OpenAI-compatible. Local gbrain config-backed wiring is complete, but `gbrain embed` still fails upstream with `Pooling type 'none' is not OAI compatible` for `qwen3.6-35b-blackwell`.
