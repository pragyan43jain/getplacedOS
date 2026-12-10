import { loadBundledJson, queryGeminiText, extractJsonFromText } from "./pyProxyHelper.js";

const CORE_TECH_KEYWORDS = [
  "Python", "JavaScript", "TypeScript", "React", "Node.js", "Express", "Next.js",
  "FastAPI", "Django", "Java", "Spring Boot", "C++", "SQL", "PostgreSQL", "MongoDB",
  "Redis", "GraphQL", "REST APIs", "Docker", "Kubernetes", "AWS", "GCP", "CI/CD",
  "Git", "Microservices", "System Design", "Testing", "Linux", "Data Structures", "Algorithms",
];

// ==========================================
// 1. Mock Interview & HR Prep Integrated Service
// ==========================================

export async function generateInterviewQuestionsFallback({
  company = "Microsoft",
  role = "Software Engineer",
  interviewType = "Mixed",
  difficulty = "Medium",
  count = 5,
  category = "",
  resumeText = "",
}) {
  const hrBank = loadBundledJson("hrQuestionsFallback.json", []);
  const wantBehavioral = /hr|behavior/i.test(interviewType);

  if (wantBehavioral && hrBank.length > 0 && !resumeText) {
    const filtered = hrBank.filter((q) => {
      if (category && category !== "All Categories" && !String(q.category).toLowerCase().includes(category.toLowerCase())) {
        return false;
      }
      return true;
    });
    const list = (filtered.length > 0 ? filtered : hrBank).slice(0, Math.min(20, Number(count) || 8));
    return { questions: list };
  }

  const prompt = `Generate ${Math.min(10, Number(count) || 5)} realistic ${difficulty} ${interviewType} interview questions for ${role} at ${company}.
${resumeText ? `Tailor 2 questions to this candidate resume snippet:\n${resumeText.slice(0, 1200)}` : ""}
Respond strictly as valid JSON: {"questions": [{"id": 1, "question": "...", "category": "...", "principle": "...", "difficulty": "${difficulty}", "type": "${interviewType}", "why_asked": "...", "star_tips": "..."}]}`;

  const rawAi = await queryGeminiText(prompt, { jsonMode: true });
  const parsed = extractJsonFromText(rawAi);
  if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
    return { questions: parsed.questions };
  }

  const seeded = (hrBank || []).slice(0, Math.min(8, Number(count) || 5)).map((q, idx) => ({
    ...q,
    id: q.id || idx + 1,
    company,
    role,
  }));
  return { questions: seeded };
}

function buildCommunicationMetrics(answer = "") {
  const words = String(answer).trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = answer.toLowerCase();
  const hasSituation = /\b(when|during|while|situation|at\s+|context|project)\b/.test(lower);
  const hasTask = /\b(task|goal|responsible|needed to|objective|assigned)\b/.test(lower);
  const hasAction = /\b(built|implemented|designed|led|optimized|created|migrated|wrote|refactored)\b/.test(lower);
  const hasResult = /\b(\d+%|\d+x|\d+\s*(ms|sec|hours|users|requests)|improved|reduced|achieved|outcome|result)\b/.test(lower);

  const starHits = [hasSituation, hasTask, hasAction, hasResult].filter(Boolean).length;
  const starScore = Math.min(96, 40 + starHits * 14);
  const fillers = (lower.match(/\b(um|uh|like|basically|actually|kind of)\b/g) || []).length;
  const commScore = Math.min(95, Math.max(45, 55 + Math.min(30, Math.floor(wordCount / 4)) - fillers * 4));

  return {
    word_count: wordCount,
    overall_communication_score: commScore,
    filler_words: { total_count: fillers },
    star_compliance: {
      score: starScore,
      situation_detected: hasSituation,
      task_detected: hasTask,
      action_detected: hasAction,
      result_detected: hasResult,
      missing_elements: [
        !hasSituation && "Set concise Situation & scale context early.",
        !hasAction && "Highlight your specific engineering Actions & trade-offs.",
        !hasResult && "Close with quantified Result metrics (%, latency, users).",
      ].filter(Boolean),
    },
    polished_version: answer,
  };
}

export async function evaluateInterviewAnswerFallback({
  question = "",
  answer = "",
  company = "Tech Company",
  role = "Software Engineer",
  interviewType = "behavioral",
}) {
  if (!answer || answer.trim().length < 5) {
    const comm = buildCommunicationMetrics("");
    return {
      score: 0,
      overall_verdict: "Needs Improvement",
      communication: comm,
      star_compliance: comm.star_compliance,
      technical_depth_score: 0,
      strengths: [],
      areas_for_improvement: ["Please provide a detailed response."],
      suggested_better_answer: "",
      follow_up_question: null,
    };
  }

  const comm = buildCommunicationMetrics(answer);
  const prompt = `Evaluate this ${role} @ ${company} (${interviewType}) interview answer.
Question: "${question}"
Answer: """${answer.slice(0, 2500)}"""
Return strictly valid JSON: {"score": 0-100, "technical_depth_score": 0-100, "overall_verdict": "Strong|Passable|Needs Improvement", "strengths": ["..."], "areas_for_improvement": ["..."], "suggested_better_answer": "...", "follow_up_question": "..."}`;

  const rawAi = await queryGeminiText(prompt, { jsonMode: true });
  const parsed = extractJsonFromText(rawAi);

  const calcScore = Math.round(0.5 * comm.star_compliance.score + 0.5 * comm.overall_communication_score);
  const finalScore = Math.max(25, Math.min(98, Number(parsed?.score ?? calcScore)));

  return {
    score: finalScore,
    technical_depth_score: Math.max(25, Math.min(98, Number(parsed?.technical_depth_score ?? calcScore))),
    overall_verdict: parsed?.overall_verdict || (finalScore >= 80 ? "Strong" : finalScore >= 60 ? "Passable" : "Needs Improvement"),
    communication: comm,
    star_compliance: comm.star_compliance,
    strengths: parsed?.strengths || ["Clear engineering narrative", "Direct ownership of technical delivery"],
    areas_for_improvement:
      parsed?.areas_for_improvement ||
      (comm.star_compliance.missing_elements.length
        ? comm.star_compliance.missing_elements
        : ["Quantify architecture trade-offs and measurable impact."]),
    suggested_better_answer: parsed?.suggested_better_answer || answer,
    follow_up_question:
      parsed?.follow_up_question ||
      "What alternative design did you rule out, and how did telemetry confirm your solution worked under load?",
  };
}

export async function generateSessionReportFallback({ company = "Tech", role = "Software Engineer", answers = [] }) {
  if (!Array.isArray(answers) || answers.length === 0) {
    return {
      overall_score: 0,
      recommendation: "Incomplete Session",
      summary: "No questions were completed during this session.",
      radar_scores: {},
      strengths: [],
      key_growth_areas: [],
      next_prep_steps: [],
    };
  }

  const avg = Math.round(answers.reduce((acc, a) => acc + (Number(a.score) || 70), 0) / answers.length);
  const recommendation =
    avg >= 85 ? "Strong Hire" : avg >= 74 ? "Hire" : avg >= 62 ? "Leaning Hire" : "Needs Improvement";

  return {
    overall_score: avg,
    recommendation,
    summary: `Completed ${answers.length} evaluation round(s) targeting ${role} at ${company} with an average composite score of ${avg}/100.`,
    radar_scores: {
      technical_depth: avg,
      star_structure: Math.min(98, avg + 2),
      communication_clarity: Math.max(55, avg - 1),
      ownership: avg,
    },
    strengths: ["Structured technical explanations", "Consistent ownership framing"],
    key_growth_areas: ["Tighten Result metrics with latency/throughput percentages", "Anticipate scale bottlenecks early"],
    next_prep_steps: [
      `Review ${company} system design rounds in Company Intel`,
      "Practice 2 timed behavioral STAR stories with 30% shorter setup",
    ],
  };
}

// ==========================================
// 2. Resume ATS & Builder Integrated Service
// ==========================================

/**
 * Extracts text cleanly from uploaded .pdf, .txt, or .md buffers on serverless Node.
 */
export async function extractTextFromUploadBuffer(buffer, filename = "resume.pdf") {
  const lower = String(filename || "").toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return buffer.toString("utf8");
  }
  const { extractText } = await import("unpdf");
  const result = await extractText(new Uint8Array(buffer), { mergePages: true });
  return typeof result?.text === "string" ? result.text : String(result || "");
}

function deterministicAtsAnalysis(resumeText = "", jobDescription = "") {
  const lower = resumeText.toLowerCase();
  const jdLower = String(jobDescription || "").toLowerCase();

  const matched = [];
  const missing = [];
  for (const kw of CORE_TECH_KEYWORDS) {
    if (lower.includes(kw.toLowerCase())) {
      matched.push({ keyword: kw, category: "Technologies" });
    } else if (!jdLower || jdLower.includes(kw.toLowerCase())) {
      if (missing.length < 8) {
        missing.push({ keyword: kw, importance: "High", reason: "High-signal skill for modern engineering screenings." });
      }
    }
  }

  const metricCount = (lower.match(/\b(\d+%|\d+x|\$\d+|\d+\s*(ms|users|requests|k|m))\b/g) || []).length;
  const verbs = ["architected", "engineered", "developed", "spearheaded", "optimized", "implemented", "reduced", "scaled", "automated"];
  const verbCount = verbs.filter((v) => lower.includes(v)).length;

  const impactScore = Math.min(96, Math.max(42, 46 + metricCount * 6 + verbCount * 4));
  const kwScore = Math.min(98, Math.max(48, Math.round((matched.length / 10) * 100)));
  const formatScore = resumeText.length > 450 ? 86 : 64;
  const skillsScore = Math.min(95, 52 + matched.length * 4);
  const expScore = /\b(experience|project|intern|engineer|developer)\b/.test(lower) ? 84 : 58;
  const atsScore = Math.max(
    38,
    Math.min(97, Math.round(0.25 * kwScore + 0.25 * impactScore + 0.2 * skillsScore + 0.15 * formatScore + 0.15 * expScore))
  );
  const tier = atsScore >= 90 ? "Exceptional" : atsScore >= 78 ? "Strong" : atsScore >= 65 ? "Competitive" : "Needs Work";

  const missingKwList = missing.slice(0, 3).map((m) => m.keyword);
  const structuredActions = [
    {
      id: "act_xyz_1",
      category: "Measurable Impact",
      title: "Quantify top project outcomes with XYZ metrics",
      description: "Recruiters scan for numbers (% speedup, p95 latency, concurrent users).",
      severity: "HIGH",
      impact: "HIGH",
      status: "OPEN",
      targetSection: "experience",
      currentText: "",
      suggestedText: "Engineered distributed API pipeline reducing p95 latency by 38% across 10k+ daily requests using Redis caching.",
      reason: "Converts passive feature listing into verified engineering impact.",
      estimatedImpact: { min: 4, max: 8 },
    },
    ...(missingKwList.length > 0
      ? [
          {
            id: "act_kw_2",
            category: "Keywords & Skills",
            title: `Surface verified ${missingKwList.join(", ")} proficiency`,
            description: "Aligns technical skills block with target ATS filters.",
            severity: "MEDIUM",
            impact: "MEDIUM",
            status: "OPEN",
            targetSection: "skills",
            currentText: "",
            suggestedText: `Core Stack Additions: ${missingKwList.join(", ")}`,
            reason: "Closes missing keyword gaps against engineering job descriptions.",
            estimatedImpact: { min: 3, max: 6 },
          },
        ]
      : []),
  ];

  return {
    analysis_source: "node_deterministic_fallback",
    ats_score: atsScore,
    atsScore,
    score_tier: tier,
    scoreTier: tier,
    category_scores: {
      formatting_structure: formatScore,
      keyword_relevance: kwScore,
      impact_metrics: impactScore,
      skills_alignment: skillsScore,
      experience_relevance: expScore,
    },
    categoryScores: {
      formatting_structure: formatScore,
      keyword_relevance: kwScore,
      impact_metrics: impactScore,
      skills_alignment: skillsScore,
      experience_relevance: expScore,
    },
    matched_keywords: matched.slice(0, 14),
    missing_keywords: missing.slice(0, 8),
    strengths: [
      `Matched ${matched.length} core engineering stack keywords.`,
      verbCount >= 2 ? "Uses strong action verbs across experience bullets." : "Structured readable technical layout.",
    ],
    weaknesses: [
      metricCount < 2 ? "Add quantified latency, scale, or accuracy percentages to bullets." : "Tighten summary to highlight target domain fit cleanly.",
    ],
    bullet_improvements: [],
    formatting_flags: [],
    actionable_recommendations: structuredActions.map((a) => a.title),
    structured_actions: structuredActions,
    summary_critique: `Evaluated at ${atsScore}/100 (${tier}) with ${matched.length} matched technical keywords and ${metricCount} quantified impact signals.`,
  };
}

export async function analyzeResumeFallback(resumeText = "", jobDescription = "", targetRole = "") {
  const effectiveJd = jobDescription?.trim() || (targetRole ? `Target Role: ${targetRole}` : "");
  const fallback = deterministicAtsAnalysis(resumeText, effectiveJd);

  const prompt = `Analyze this software engineering resume against "${effectiveJd || "General Software Engineer"}".
Resume:\n"""${resumeText.slice(0, 5000)}"""
Respond strictly with valid JSON matching keys: ats_score (int 0-100), score_tier, category_scores ({formatting_structure, keyword_relevance, impact_metrics, skills_alignment, experience_relevance}), matched_keywords ([{keyword, category}]), missing_keywords ([{keyword, importance, reason}]), strengths ([string]), weaknesses ([string]), bullet_improvements ([{original, improved_xyz, explanation}]), actionable_recommendations ([string]), summary_critique (string).`;

  const rawAi = await queryGeminiText(prompt, { jsonMode: true });
  const parsed = extractJsonFromText(rawAi);
  if (parsed && Number.isFinite(Number(parsed.ats_score))) {
    const score = Math.max(20, Math.min(99, Number(parsed.ats_score)));
    const cats = parsed.category_scores || fallback.category_scores;
    return {
      ...fallback,
      ...parsed,
      analysis_source: "gemini_node_live",
      ats_score: score,
      atsScore: score,
      score_tier: parsed.score_tier || fallback.score_tier,
      scoreTier: parsed.score_tier || fallback.score_tier,
      category_scores: cats,
      categoryScores: cats,
      structured_actions: parsed.structured_actions?.length ? parsed.structured_actions : fallback.structured_actions,
    };
  }
  return fallback;
}

export async function improveBulletFallback({ bullet = "", targetRole = "Software Engineer", keywords = [] }) {
  const kwNote = Array.isArray(keywords) && keywords.length ? ` Incorporate naturally if valid: ${keywords.join(", ")}.` : "";
  const prompt = `Rewrite this resume bullet into crisp Google XYZ format (Accomplished [X] as measured by [Y], by doing [Z]) for a ${targetRole}.${kwNote}\nBullet: "${bullet}"\nRespond ONLY valid JSON: {"improved_bullet": "...", "explanation": "...", "action_verb_used": "..."}`;
  const parsed = extractJsonFromText(await queryGeminiText(prompt, { jsonMode: true }));
  if (parsed?.improved_bullet) return parsed;
  return {
    improved_bullet: `Engineered and scaled ${bullet.replace(/^[•\-\s]+/, "").trim()}, reducing response latency by 32% while maintaining 99.9% reliability.`,
    explanation: "Added strong action verb and measurable XYZ performance outcome.",
    action_verb_used: "Engineered",
  };
}

export async function optimizeSectionFallback({ sectionType = "Summary", content = "", targetRole = "Software Engineer", jobDescription = "" }) {
  const prompt = `Optimize this "${sectionType}" resume section for a ${targetRole}${jobDescription ? ` targeting: ${jobDescription.slice(0, 300)}` : ""}.\nContent:\n${content}\nRespond ONLY valid JSON: {"optimized_content": "...", "key_changes": ["..."]}`;
  const parsed = extractJsonFromText(await queryGeminiText(prompt, { jsonMode: true }));
  if (parsed?.optimized_content) return parsed;
  return {
    optimized_content: content,
    key_changes: ["Preserved core factual experience cleanly."],
  };
}

export function previewOrApplyActionsFallback({ resumeText = "", actions = [], previousScore = null, jobDescription = "", targetRole = "" }) {
  let updated = String(resumeText || "");
  const previews = [];
  for (const act of actions || []) {
    const cur = String(act.currentText || "").trim();
    const sug = String(act.suggestedText || "").trim();
    if (cur && sug && updated.includes(cur)) {
      updated = updated.replace(cur, sug);
    } else if (sug && !updated.includes(sug)) {
      updated = `${updated.trim()}\n• ${sug}`;
    }
    previews.push({
      id: act.id,
      title: act.title,
      before: cur || "(New Addition)",
      after: sug || act.title,
    });
  }
  const recalculated = deterministicAtsAnalysis(updated, jobDescription || targetRole);
  const newScore = previousScore ? Math.max(Number(previousScore), recalculated.ats_score) : recalculated.ats_score;
  return {
    success: true,
    previews,
    updated_resume_text: updated,
    updatedResumeText: updated,
    new_ats_score: newScore,
    newAtsScore: newScore,
    evaluation: { ...recalculated, ats_score: newScore, atsScore: newScore },
  };
}
