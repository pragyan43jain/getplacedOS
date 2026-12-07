import os
from typing import Optional, Generator
from dotenv import load_dotenv
from google import genai
from google.genai import types
from services.gemini_client import MODELS_PRIORITY, get_request_timeout_ms

load_dotenv(override=True)
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"), override=True)

_SYSTEM_INSTRUCTION = "You are an elite DSA interviewer and coding mentor at a top tech company."


def clean_ai_text(text: str) -> str:
    if not text:
        return ""
    return text.strip()


def _build_coding_prompt(
    problem_title: str,
    problem_description: str,
    user_code: str,
    query_type: str = "hint",
    error_message: Optional[str] = None,
) -> str:
    if query_type == "hint":
        return f"""
Problem: {problem_title}
Description:
{problem_description}

Current Student Code:
```python
{user_code}
```

Task: Provide 2-3 progressive, intuitive hints to nudge the student in the right direction.
Do NOT give away the full code solution. Focus on intuition, patterns, or data structures that can help them solve it themselves.
"""
    if query_type == "explain":
        return f"""
Problem: {problem_title}
Description:
{problem_description}

Task: Provide a crystal clear, structured explanation of the optimal approach:
1. Core Intuition & Pattern (e.g. Two Pointers, Monotonic Stack, Sliding Window, DP)
2. Step-by-step algorithm walkthrough
3. Time Complexity and Space Complexity breakdown with mathematical reasoning
"""
    if query_type == "debug":
        return f"""
Problem: {problem_title}
Description:
{problem_description}

Current Student Code:
```python
{user_code}
```

Failure / Error Information:
{error_message if error_message else "The code fails on some test cases or produces incorrect results."}

Task: Diagnose the student's code.
- Point out the exact line(s) or logical flaw where the bug is occurring.
- Explain why it fails on edge cases.
- Explain how to correct the logic without rewriting the whole code.
"""
    if query_type == "optimize":
        return f"""
Problem: {problem_title}
Description:
{problem_description}

Current Student Code:
```python
{user_code}
```

Task: Review the time and space complexity of this solution.
Identify any inefficiencies, unnecessary allocations, or redundant loops, and describe how to optimize it to reach optimal Big-O bounds.
"""
    return f"""
Problem: {problem_title}
Description:
{problem_description}

Code:
```python
{user_code}
```

Provide helpful guidance on how to solve or improve this problem.
"""


def _deterministic_coding_fallback(
    problem_title: str,
    problem_description: str,
    user_code: str,
    query_type: str = "hint",
    error_message: Optional[str] = None,
) -> str:
    desc_lower = f"{problem_title} {problem_description}".lower()
    patterns = []
    if any(k in desc_lower for k in ("subarray", "substring", "window", "contiguous")):
        patterns.append("Sliding Window / Prefix Sum")
    if any(k in desc_lower for k in ("sorted", "pair", "two sum", "target", "duplicate")):
        patterns.append("Hash Map Lookup or Two Pointers")
    if any(k in desc_lower for k in ("graph", "tree", "node", "course", "island", "path")):
        patterns.append("BFS / DFS Traversal or Topological Sort")
    if any(k in desc_lower for k in ("maximum", "minimum", "ways", "subsequence", "knapsack")):
        patterns.append("Dynamic Programming / Memoization")
    if not patterns:
        patterns.append("Decomposition into Input Constraints, Invariants & Linear Scan")

    pattern_str = ", ".join(patterns)
    has_pass_or_empty = "pass" in (user_code or "") or len((user_code or "").strip()) < 25

    if query_type == "debug":
        err_line = f"\n- **Observed Error / Failure:** `{error_message}`" if error_message else ""
        return (
            f"### Offline Mentor Debug Checklist — {problem_title}\n"
            f"{err_line}\n"
            f"- **Check Signature & Empty Cases:** Verify return types for empty inputs, single-element arrays, and duplicate values.\n"
            f"- **Inspect Boundary Indexing:** Watch off-by-one loop bounds (`range(len(...))`) and uninitialized accumulator states.\n"
            f"- **Recommended Pattern Check:** Re-verify whether your state updates preserve the **{pattern_str}** invariant."
        )
    if query_type == "optimize":
        return (
            f"### Offline Complexity Optimization — {problem_title}\n"
            f"- **Eliminate Nested Scans:** Replace `O(N^2)` pairwise checks with `O(1)` average hash lookups or two-pointer sweeps where monotonic.\n"
            f"- **Suggested Optimal Family:** **{pattern_str}** (`O(N)` or `O(N log N)` time).\n"
            f"- **Memory Budget:** Reuse in-place variables or rolling 1D DP rows instead of rebuilding slices inside tight loops."
        )
    if query_type == "explain":
        return (
            f"### Structured Approach Overview — {problem_title}\n"
            f"1. **Core Pattern:** **{pattern_str}**.\n"
            f"2. **Walkthrough:** Parse constraints first (`N <= 10^5` typically requires `O(N)` or `O(N log N)`), maintain state cleanly in one pass, and validate edge cases.\n"
            f"3. **Complexity Target:** Aim for linear time `O(N)` (or `O(N log N)` if sorting is required) with minimal auxiliary space."
        )
    return (
        f"### Progressive Hints — {problem_title}\n"
        f"1. **Identify the Bottleneck:** {'Implement a small working baseline first instead of an empty stub, then optimize. ' if has_pass_or_empty else ''}"
        f"Notice what information each step needs from previously visited elements.\n"
        f"2. **Candidate Pattern:** Consider **{pattern_str}** so repeated lookups drop from `O(N)` to `O(1)`.\n"
        f"3. **Edge-Case Check:** Trace minimum constraints, negative/zero values, and ties cleanly on paper before submitting."
    )


def _create_gemini_client() -> Optional[genai.Client]:
    load_dotenv(override=True)
    load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"), override=True)
    api_key = (os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key or api_key == "your_gemini_api_key":
        return None
    timeout_ms = get_request_timeout_ms()
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=timeout_ms,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def stream_ai_code_assistance(
    problem_title: str,
    problem_description: str,
    user_code: str,
    query_type: str = "hint",
    error_message: Optional[str] = None,
) -> Generator[str, None, None]:
    """Streams AI coding guidance across Gemini model cascade with deterministic fallback."""
    client = _create_gemini_client()
    prompt = _build_coding_prompt(problem_title, problem_description, user_code, query_type, error_message)

    if client is not None:
        try:
            config = types.GenerateContentConfig(system_instruction=_SYSTEM_INSTRUCTION)
            for model_name in MODELS_PRIORITY:
                try:
                    yielded = False
                    response = client.models.generate_content_stream(
                        model=model_name,
                        contents=prompt,
                        config=config,
                    )
                    for chunk in response:
                        if hasattr(chunk, "text") and chunk.text:
                            yielded = True
                            yield chunk.text
                        elif hasattr(chunk, "candidates") and chunk.candidates:
                            parts = chunk.candidates[0].content.parts
                            text = "".join(getattr(p, "text", "") for p in parts)
                            if text:
                                yielded = True
                                yield text
                    if yielded:
                        return
                except Exception:
                    continue
        finally:
            client.close()

    yield _deterministic_coding_fallback(problem_title, problem_description, user_code, query_type, error_message)


def get_ai_code_assistance(
    problem_title: str,
    problem_description: str,
    user_code: str,
    query_type: str = "hint",
    error_message: Optional[str] = None,
) -> str:
    """Generates AI coding guidance across Gemini model cascade with deterministic fallback."""
    client = _create_gemini_client()
    prompt = _build_coding_prompt(problem_title, problem_description, user_code, query_type, error_message)

    if client is not None:
        try:
            config = types.GenerateContentConfig(system_instruction=_SYSTEM_INSTRUCTION)
            for model_name in MODELS_PRIORITY:
                try:
                    resp = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=config,
                    )
                    if hasattr(resp, "text") and resp.text:
                        return clean_ai_text(resp.text)
                    if hasattr(resp, "candidates") and resp.candidates:
                        parts = resp.candidates[0].content.parts
                        text = clean_ai_text("".join(getattr(p, "text", "") for p in parts))
                        if text:
                            return text
                except Exception:
                    continue
        finally:
            client.close()

    return _deterministic_coding_fallback(problem_title, problem_description, user_code, query_type, error_message)
