"""
Reproducible Experimental Benchmark Suite (Python ATS Engine)

Compares:
  Baseline (Paper 1): Naive TF-IDF / Keyword-Overlap Scorer
  Proposed (getPlaced): Multi-Factor Weighted ATS Engine (keywords, metrics, action verbs, structure, experience)
"""

import math
import os
import re
import sys
import time
from collections import Counter

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend-Py"))
from services.resume_service import get_fallback_analysis, CORE_TECH_KEYWORDS  # noqa: E402


JOB_DESCRIPTION = (
    "Seeking a Software Development Engineer proficient in Python, Java, React, Node.js, "
    "Docker, Kubernetes, PostgreSQL, MongoDB, Redis, REST APIs, AWS, Git, and System Design. "
    "Experience optimizing latency, building scalable microservices, and writing automated tests."
)

RESUME_FIXTURES = {
    "Strong SWE Resume": (
        "EXPERIENCE\n"
        "Software Engineering Intern — CloudPay (May 2025 - Aug 2025)\n"
        "- Architected a Node.js and Python FastAPI microservice pipeline with Redis caching, reducing p95 latency by 42% across 120k daily requests.\n"
        "- Engineered containerized CI/CD deployments using Docker, Kubernetes, and AWS ECS, improving release velocity by 3x.\n"
        "- Implemented PostgreSQL and MongoDB indexing strategies for REST APIs, cutting query overhead by 55%.\n"
        "PROJECTS\n"
        "Distributed Task Queue — Built with React, TypeScript, Go, GraphQL, and Git with 94% unit test coverage.\n"
        "EDUCATION\n"
        "B.Tech Computer Science, CGPA 8.9/10. Skills: Python, Java, React, Node.js, Docker, Kubernetes, AWS, System Design."
    ),
    "Average SWE Resume": (
        "EXPERIENCE\n"
        "Web Developer Intern — LocalTech\n"
        "- Developed frontend pages in React and connected REST APIs with Node.js and MongoDB.\n"
        "- Used Git for version control and tested endpoints locally.\n"
        "PROJECTS\n"
        "Student Portal — Built using Python, SQL, HTML, CSS.\n"
        "EDUCATION\n"
        "B.Tech CSE. Skills: Python, Java, React, Node.js, SQL, Git."
    ),
    "Weak Resume": (
        "OBJECTIVE\n"
        "Looking for a challenging software role to learn new skills and grow with the team.\n"
        "EDUCATION\n"
        "B.Tech student interested in coding and teamwork. Familiar with basic C++ and MS Office."
    ),
    "Keyword-Stuffed Low-Quality Resume": (
        "SKILLS\n"
        + " ".join(CORE_TECH_KEYWORDS[:22])
        + "\nSUMMARY\nMotivated fresher knowing "
        + ", ".join(CORE_TECH_KEYWORDS[:15])
        + "."
    ),
}


def naive_tfidf_cosine_baseline(resume_text: str, jd_text: str) -> int:
    """Standard lexical TF-IDF + Cosine Similarity baseline (0-100 scale)."""
    tokenize = lambda s: re.findall(r"[a-z0-9\+\#\.]+", s.lower())
    r_tokens = tokenize(resume_text)
    j_tokens = tokenize(jd_text)
    vocab = set(r_tokens) | set(j_tokens)
    r_tf = Counter(r_tokens)
    j_tf = Counter(j_tokens)

    # 2-doc IDF weights
    vec_r, vec_j = {}, {}
    for term in vocab:
        df = (1 if term in r_tf else 0) + (1 if term in j_tf else 0)
        idf = math.log((2 + 1) / (df + 1)) + 1.0
        vec_r[term] = r_tf[term] * idf
        vec_j[term] = j_tf[term] * idf

    dot = sum(vec_r[t] * vec_j[t] for t in vocab)
    norm_r = math.sqrt(sum(v * v for v in vec_r.values()))
    norm_j = math.sqrt(sum(v * v for v in vec_j.values()))
    sim = dot / (norm_r * norm_j) if norm_r and norm_j else 0.0
    return int(round(min(100.0, sim * 100.0)))


def main():
    print("=== EXPERIMENT 3: NAIVE TF-IDF BASELINE VS. GETPLACED MULTI-FACTOR ATS ===")
    print(f"{'Fixture':<36} | {'TF-IDF Base':>11} | {'getPlaced ATS':>13} | {'Impact':>6} | {'Tier':<12} | {'Time(ms)':>8}")
    print("-" * 100)

    scores = {}
    for label, text in RESUME_FIXTURES.items():
        t0 = time.perf_counter()
        base_score = naive_tfidf_cosine_baseline(text, JOB_DESCRIPTION)
        gp = get_fallback_analysis(text, JOB_DESCRIPTION)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0

        gp_score = gp["ats_score"]
        impact = gp["category_scores"]["impact_metrics"]
        tier = gp["score_tier"]
        scores[label] = (base_score, gp_score)

        print(f"{label:<36} | {base_score:>11} | {gp_score:>13} | {impact:>6} | {tier:<12} | {elapsed_ms:>8.2f}")

    assert scores["Strong SWE Resume"][1] > scores["Average SWE Resume"][1] > scores["Weak Resume"][1], (
        "Expected monotonic ATS separation: Strong > Average > Weak"
    )
    assert scores["Strong SWE Resume"][1] > scores["Keyword-Stuffed Low-Quality Resume"][1], (
        "Expected getPlaced ATS to penalize keyword-stuffed resume below Strong SWE Resume"
    )
    print("\nPASS: Monotonic separation (Strong > Average > Weak) and anti-stuffing verified.")


if __name__ == "__main__":
    main()
