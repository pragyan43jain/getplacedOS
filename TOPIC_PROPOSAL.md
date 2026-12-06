# One-Page Topic Proposal — BCSE404L

**1. Assessment Category & Tentative Title**
- **Selected Category:** Individual Mini Project (BCSE404L)
- **Tentative Title:** *getPlaced: A Multi-Signal Placement Readiness Calibration & Agentic Career Intelligence System*

---

**2. Problem Statement & Course Relevance**
Campus placement preparation is currently fragmented across disconnected platforms: coding practice trackers (LeetCode), source-code repositories (GitHub), static ATS resume checkers, and university academic portals (VTOP). Meanwhile, 2025–2026 employability studies (*India Skills Report*, *Mercer-Mettl India Graduate Skill Index*) highlight a structural gap between academic pass rates and "day-zero" engineering readiness, as mass IT recruitment slows and product/GCC employers filter on verified multi-dimensional competence rather than CGPA or self-written resumes alone.

`getPlaced` addresses this by unifying live academic records, verified GitHub project evidence, DSA topic proficiency, and weighted ATS resume analysis into a single company-calibrated 0–10 readiness engine powered by a tool-calling AI coach. This directly applies core `BCSE404L` software engineering and intelligent systems principles: polyglot microservice design, automated testing, fault-tolerant LLM orchestration, and empirical baseline-vs-proposed evaluation.

---

**3. Brief Explanation of the Research Component**
The research component investigates three limitations identified in prior literature:
1. **Single-Signal Placement Prediction:** Classical academic predictors rely heavily on CGPA, producing false positives when practical coding and project depth are absent. We evaluate a **5-signal composite readiness & 35+ company eligibility model** against a CGPA-only baseline.
2. **Lexical ATS Vulnerability:** Naive TF-IDF/cosine resume matchers are easily gamed by keyword stuffing and fail to evaluate measurable impact. We compare a **multi-factor ATS engine** (keywords, quantified impact, action verbs, structure, experience) against a standard TF-IDF baseline.
3. **LLM Agent Reliability:** Single-model prompt wrappers fail under transient API outages (`503`) or network hangs. We benchmark a **18-tool ReAct-style Gemini coach** with a **5-model fallback cascade, bounded timeout budget, and deterministic fallback** against a single-model baseline.

---

**4. Initial References**
1. V. Hegde et al., *"Predicting Student Placement using PCA and Machine Learning Technique,"* 14th International Conference on Computing Communication and Networking Technologies (ICCCNT), IEEE, 2023.
2. N. Kathirisetty et al., *"Student Placement Probabilistic Assessment Using Emotional Quotient With Machine Learning,"* IEEE Access, 2023.
3. K. V. Kumar et al., *"Performance Analysis of Placement Prediction System using Support Vector Machine over Random Forest Algorithm,"* 14th International Conference on MACS, IEEE, 2022.
4. S. Yao et al., *"ReAct: Synergizing Reasoning and Acting in Language Models,"* International Conference on Learning Representations (ICLR), 2023.
5. Wheebox / AICTE / CII, *India Skills Report* & Mercer-Mettl, *India Graduate Skill Index* (2025–2026 Employability & Skills Gap Benchmarks).

---

**5. Expected Outcome**
- **Working Prototype:** Full-stack polyglot web application (React 19 + Node.js/Express + MongoDB + Python FastAPI) with live VTOP session/CAPTCHA integration, GitHub/LeetCode sync, ATS resume analyzer, 18-tool AI coach, and 1-click Sample Candidate Demo Mode.
- **Experimental Analysis:** Reproducible benchmark suite (`benchmarks/`) reporting measured latency, fault-recovery rate, ATS tier separation, and multi-signal readiness sensitivity against literature-derived baselines.
