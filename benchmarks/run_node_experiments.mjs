/**
 * Reproducible Experimental Benchmark Suite (Node.js)
 *
 * Compares Literature Baselines vs. getPlaced Engines:
 *   Experiment 1: Single-Model LLM Prompt (Baseline) vs. 5-Model Cascade + Bounded Fallback (getPlaced)
 *   Experiment 2: CGPA-Only Screening (Baseline) vs. Multi-Signal Readiness & Eligibility (getPlaced)
 */

import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { runGeminiCoachTurn } from "../backend-Node/services/geminiCoachEngine.js";
import { calculatePlacementReadiness } from "../backend-Node/services/readinessService.js";
import { evaluateAllCompaniesEligibility } from "../backend-Node/services/academicService.js";

async function runSingleModelBaseline(client, prompt, timeoutMs = 60) {
  const start = performance.now();
  try {
    const res = await Promise.race([
      client.models.generateContent({ model: "gemini-3.5-flash", contents: prompt }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Baseline timeout")), timeoutMs)),
    ]);
    return { ok: true, model: "gemini-3.5-flash", latencyMs: performance.now() - start, text: res.text };
  } catch (err) {
    return { ok: false, model: null, latencyMs: performance.now() - start, error: err.message };
  }
}

async function runCoachResilienceExperiment() {
  const scenarios = [
    {
      name: "Healthy Primary Model",
      client: {
        models: {
          generateContent: async () => ({ text: "Calibrated response", functionCalls: [] }),
        },
      },
    },
    {
      name: "Primary 503 Transient Failure",
      client: (() => {
        let calls = 0;
        return {
          models: {
            generateContent: async () => {
              calls += 1;
              if (calls === 1) throw new Error("503 UNAVAILABLE");
              return { text: "Recovered via secondary model", functionCalls: [] };
            },
          },
        };
      })(),
    },
    {
      name: "All 5 Cascade Models Exhausted (503)",
      client: {
        models: {
          generateContent: async () => {
            throw new Error("503 Model overloaded");
          },
        },
      },
    },
    {
      name: "Upstream Client Hang (Timeout Budget)",
      client: {
        models: {
          generateContent: () => new Promise(() => {}),
        },
      },
    },
  ];

  const rows = [];
  for (const s of scenarios) {
    const baseline = await runSingleModelBaseline(s.client, "Check readiness", 60);

    const gpStart = performance.now();
    const gpRes = await runGeminiCoachTurn({
      userMessage: "Check readiness",
      user: { name: "Benchmark Candidate", targetCompany: "Microsoft", targetJobRole: "SDE" },
      injectedClient: s.client,
      isOnboarding: true,
      onboardingStep: 1,
      modelAttemptTimeoutMs: 25,
      responseBudgetMs: 80,
    });
    const gpLatency = performance.now() - gpStart;

    assert.ok(gpRes.replyText && gpRes.replyText.length > 0, `getPlaced failed on ${s.name}`);

    rows.push({
      scenario: s.name,
      baselineSuccess: baseline.ok,
      baselineLatencyMs: Number(baseline.latencyMs.toFixed(2)),
      getPlacedSuccess: true,
      getPlacedModelUsed: gpRes.modelUsed,
      getPlacedLatencyMs: Number(gpLatency.toFixed(2)),
    });
  }

  return rows;
}

function cgpaOnlyBaselineClassify(cgpa, activeBacklogs = 0) {
  if (activeBacklogs > 0) return { label: "Ineligible", tier1Ready: false };
  if (cgpa >= 8.5) return { label: "Tier-1 Ready (CGPA-Only)", tier1Ready: true };
  if (cgpa >= 7.0) return { label: "Tier-2 Ready (CGPA-Only)", tier1Ready: false };
  return { label: "Needs Improvement (CGPA-Only)", tier1Ready: false };
}

async function runMultiSignalSensitivityExperiment() {
  const personas = [
    {
      name: "High-CGPA / Zero-Tech (False Positive Risk)",
      user: {
        name: "Persona A",
        cgpa: 9.2,
        tenthPercentage: 94,
        twelfthPercentage: 93,
        activeBacklogs: 0,
        targetCompany: "Google",
        targetJobRole: "SDE",
      },
      academicProfile: {
        currentCgpa: 9.2,
        tenthPercentage: 94,
        twelfthPercentage: 93,
        activeBacklogs: 0,
        historyOfBacklogs: 0,
        branch: "Computer Science & Engineering",
      },
    },
    {
      name: "Moderate-CGPA / 1-Active-Backlog",
      user: {
        name: "Persona B",
        cgpa: 7.8,
        tenthPercentage: 86,
        twelfthPercentage: 84,
        activeBacklogs: 1,
        targetCompany: "Amazon",
        targetJobRole: "SDE",
      },
      academicProfile: {
        currentCgpa: 7.8,
        tenthPercentage: 86,
        twelfthPercentage: 84,
        activeBacklogs: 1,
        historyOfBacklogs: 1,
        branch: "Computer Science & Engineering",
      },
    },
    {
      name: "Borderline-CGPA / Clean Record",
      user: {
        name: "Persona C",
        cgpa: 6.9,
        tenthPercentage: 78,
        twelfthPercentage: 76,
        activeBacklogs: 0,
        targetCompany: "TCS",
        targetJobRole: "SDE",
      },
      academicProfile: {
        currentCgpa: 6.9,
        tenthPercentage: 78,
        twelfthPercentage: 76,
        activeBacklogs: 0,
        historyOfBacklogs: 0,
        branch: "Computer Science & Engineering",
      },
    },
    {
      name: "Uncalibrated / Incomplete Profile",
      user: {
        name: "Persona D",
      },
      academicProfile: {
        currentCgpa: 0,
        tenthPercentage: 0,
        twelfthPercentage: 0,
        activeBacklogs: 0,
        historyOfBacklogs: 0,
        branch: "Computer Science & Engineering",
      },
    },
  ];

  const rows = [];
  for (const p of personas) {
    const baseline = cgpaOnlyBaselineClassify(p.academicProfile.currentCgpa, p.academicProfile.activeBacklogs);
    const readiness = await calculatePlacementReadiness(p.user);
    const eligibility = evaluateAllCompaniesEligibility(p.academicProfile);

    rows.push({
      persona: p.name,
      cgpa: p.academicProfile.currentCgpa,
      baselineVerdict: baseline.label,
      getPlacedReadinessScore: readiness.overallScore,
      getPlacedCalibrationState: readiness.overallStatus?.label || readiness.overallStatus?.code || "Not Calibrated",
      eligibleCompanies: `${eligibility.eligibleCount}/${eligibility.totalEvaluated} (${eligibility.eligibilityRatePct}%)`,
    });
  }

  return rows;
}

const origWarn = console.warn;
console.warn = () => {};

try {
  const coachRows = await runCoachResilienceExperiment();
  const personaRows = await runMultiSignalSensitivityExperiment();

  console.log("=== EXPERIMENT 1: AI COACH FAULT RESILIENCE & LATENCY ===");
  console.table(coachRows);

  console.log("\n=== EXPERIMENT 2: CGPA-ONLY BASELINE VS. MULTI-SIGNAL CALIBRATION ===");
  console.table(personaRows);
} finally {
  console.warn = origWarn;
}
