import express from "express";
import multer from "multer";
import asyncHandler from "express-async-handler";
import { tryProxyJson } from "../services/pyProxyHelper.js";
import {
  listFeaturedCompanies,
  getCompanyIntelligence,
  getSheetsOverview,
  getSheetDetails,
  searchSheetsProblems,
  getSheetArticleFallback,
} from "../services/integratedCompanySheetsService.js";
import {
  listProblemsFallback,
  getProblemTagsFallback,
  getProblemStatsFallback,
  getRandomProblemFallback,
  getProblemBySlugFallback,
  getProblemSolutionFallback,
  executeProblemCodeFallback,
  getProblemAiAssistFallback,
} from "../services/integratedProblemsService.js";
import {
  generateInterviewQuestionsFallback,
  evaluateInterviewAnswerFallback,
  generateSessionReportFallback,
  extractTextFromUploadBuffer,
  analyzeResumeFallback,
  improveBulletFallback,
  optimizeSectionFallback,
  previewOrApplyActionsFallback,
} from "../services/integratedCareerPyService.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

async function withProxy(req, res, fallbackFn) {
  const proxied = await tryProxyJson(req, req.originalUrl);
  if (proxied) {
    return res.status(proxied.status).json(proxied.data);
  }
  const payload = await fallbackFn();
  return res.status(200).json(payload);
}

// ==========================================
// Company Intelligence
// ==========================================
router.get(
  "/api/company/featured",
  asyncHandler((req, res) => withProxy(req, res, () => ({ companies: listFeaturedCompanies() })))
);

router.get(
  "/api/company/intelligence",
  asyncHandler((req, res) =>
    withProxy(req, res, () => getCompanyIntelligence(req.query.company || "Google"))
  )
);

// ==========================================
// Study Sheets (28 Curated TUF / CS Sheets)
// ==========================================
router.get(
  "/api/sheets",
  asyncHandler((req, res) => withProxy(req, res, () => getSheetsOverview()))
);

router.get(
  "/api/sheets/search",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      searchSheetsProblems({
        q: req.query.q,
        difficulty: req.query.difficulty,
        sheetId: req.query.sheet_id,
        page: req.query.page,
        pageSize: req.query.page_size,
      })
    )
  )
);

router.get(
  "/api/sheets/articles/:slugOrId",
  asyncHandler((req, res) =>
    withProxy(req, res, () => getSheetArticleFallback(req.params.slugOrId))
  )
);

router.get(
  "/api/sheets/:sheetId",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const sheet = getSheetDetails(req.params.sheetId);
    if (!sheet) return res.status(404).json({ detail: `Sheet '${req.params.sheetId}' not found.` });
    return res.status(200).json(sheet);
  })
);

// ==========================================
// Coding IDE & Problems Sandbox
// ==========================================
router.get(
  "/api/problems",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      listProblemsFallback({
        page: req.query.page,
        pageSize: req.query.page_size,
        search: req.query.search,
        difficulty: req.query.difficulty,
        tag: req.query.tag,
        sortBy: req.query.sort_by,
        sortOrder: req.query.sort_order,
      })
    )
  )
);

router.get(
  "/api/problems/tags",
  asyncHandler((req, res) => withProxy(req, res, () => ({ tags: getProblemTagsFallback() })))
);

router.get(
  "/api/problems/stats",
  asyncHandler((req, res) => withProxy(req, res, () => getProblemStatsFallback()))
);

router.get(
  "/api/problems/random",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const prob = getRandomProblemFallback({ difficulty: req.query.difficulty, tag: req.query.tag });
    if (!prob) return res.status(404).json({ detail: "No matching problem found." });
    return res.status(200).json(prob);
  })
);

router.get(
  "/api/problems/:slugOrId",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const prob = getProblemBySlugFallback(req.params.slugOrId);
    if (!prob) return res.status(404).json({ detail: `Problem '${req.params.slugOrId}' not found.` });
    return res.status(200).json(prob);
  })
);

router.get(
  "/api/problems/:slugOrId/solution",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const sol = getProblemSolutionFallback(req.params.slugOrId);
    if (!sol) return res.status(404).json({ detail: "Solution not found." });
    return res.status(200).json(sol);
  })
);

router.post(
  "/api/problems/:slugOrId/run",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl, 8000);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const result = await executeProblemCodeFallback(
      req.params.slugOrId,
      req.body?.code || "",
      req.body?.custom_cases,
      false
    );
    if (!result) return res.status(404).json({ detail: "Problem not found." });
    return res.status(200).json(result);
  })
);

router.post(
  "/api/problems/:slugOrId/submit",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl, 8000);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const result = await executeProblemCodeFallback(req.params.slugOrId, req.body?.code || "", null, true);
    if (!result) return res.status(404).json({ detail: "Problem not found." });
    return res.status(200).json(result);
  })
);

router.post(
  "/api/problems/:slugOrId/ai-assist",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl, 8000);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const result = await getProblemAiAssistFallback(req.params.slugOrId, {
      queryType: req.body?.query_type || "hint",
      code: req.body?.code || "",
      errorMessage: req.body?.error_message || "",
    });
    if (!result) return res.status(404).json({ detail: "Problem not found." });
    return res.status(200).json(result);
  })
);

router.post(
  "/api/problems/:slugOrId/ai-assist-stream",
  asyncHandler(async (req, res) => {
    const result = await getProblemAiAssistFallback(req.params.slugOrId, {
      queryType: req.body?.query_type || "hint",
      code: req.body?.code || "",
      errorMessage: req.body?.error_message || "",
    });
    if (!result) return res.status(404).json({ detail: "Problem not found." });
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.write(`data: ${JSON.stringify({ chunk: result.response })}\n\n`);
    res.write("data: [DONE]\n\n");
    return res.end();
  })
);

// ==========================================
// Mock Interview & HR Prep
// ==========================================
router.post(
  "/api/interview/generate-questions",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      generateInterviewQuestionsFallback({
        company: req.body?.company,
        role: req.body?.role,
        interviewType: req.body?.interview_type,
        difficulty: req.body?.difficulty,
        count: req.body?.count,
        category: req.body?.category,
        resumeText: req.body?.resume_text,
      })
    )
  )
);

router.post(
  "/api/interview/evaluate-answer",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      evaluateInterviewAnswerFallback({
        question: req.body?.question,
        answer: req.body?.answer,
        company: req.body?.company,
        role: req.body?.role,
        interviewType: req.body?.interview_type,
      })
    )
  )
);

router.post(
  "/api/interview/session-report",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      generateSessionReportFallback({
        company: req.body?.company,
        role: req.body?.role,
        interviewType: req.body?.interview_type,
        answers: req.body?.answers,
      })
    )
  )
);

// ==========================================
// Resume ATS & Action Center
// ==========================================
async function handleUploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({ detail: "Please upload a PDF, TXT, or MD resume file." });
  }
  const text = await extractTextFromUploadBuffer(req.file.buffer, req.file.originalname);
  if (!text || text.trim().length < 20) {
    return res.status(400).json({
      detail: "Could not extract readable text from file. Ensure selectable text or paste text directly.",
    });
  }
  const analysis = await analyzeResumeFallback(text, req.body?.job_description, req.body?.target_role);
  return res.status(200).json({
    success: true,
    filename: req.file.originalname,
    extracted_text: text,
    evaluation: analysis,
    data: analysis,
    ats_score: analysis.ats_score,
    atsScore: analysis.ats_score,
    score_tier: analysis.score_tier,
    scoreTier: analysis.score_tier,
    category_scores: analysis.category_scores,
    categoryScores: analysis.category_scores,
  });
}

router.post(["/api/resume/analyze-upload", "/api/resume/analyze-upload/"], upload.single("file"), asyncHandler(handleUploadResume));
router.post(["/analyze-resume", "/analyze-resume/"], upload.single("file"), asyncHandler(handleUploadResume));

router.post(
  "/api/resume/analyze-text",
  asyncHandler(async (req, res) => {
    const proxied = await tryProxyJson(req, req.originalUrl, 8000);
    if (proxied) return res.status(proxied.status).json(proxied.data);
    const resumeText = String(req.body?.resume_text || "");
    if (resumeText.trim().length < 20) {
      return res.status(400).json({ detail: "Please enter at least 20 characters of resume text." });
    }
    const analysis = await analyzeResumeFallback(resumeText, req.body?.job_description, req.body?.target_role);
    return res.status(200).json({
      success: true,
      evaluation: analysis,
      data: analysis,
      ats_score: analysis.ats_score,
      atsScore: analysis.ats_score,
      score_tier: analysis.score_tier,
      scoreTier: analysis.score_tier,
      category_scores: analysis.category_scores,
      categoryScores: analysis.category_scores,
    });
  })
);

router.post(
  "/api/resume/improve-bullet",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      improveBulletFallback({
        bullet: req.body?.bullet,
        targetRole: req.body?.target_role,
        keywords: req.body?.keywords,
      })
    )
  )
);

router.post(
  "/api/resume/optimize-section",
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      optimizeSectionFallback({
        sectionType: req.body?.section_type,
        content: req.body?.content,
        targetRole: req.body?.target_role,
        jobDescription: req.body?.job_description,
      })
    )
  )
);

router.post(
  ["/api/resume/actions/preview", "/resume/actions/preview"],
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      previewOrApplyActionsFallback({
        resumeText: req.body?.resume_text,
        actions: req.body?.actions,
        targetRole: req.body?.target_role,
        jobDescription: req.body?.job_description,
      })
    )
  )
);

router.post(
  ["/api/resume/actions/apply", "/api/resume/actions/apply-selected", "/resume/actions/apply"],
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      previewOrApplyActionsFallback({
        resumeText: req.body?.resume_text,
        actions: req.body?.actions,
        previousScore: req.body?.previous_score,
        targetRole: req.body?.target_role,
        jobDescription: req.body?.job_description,
      })
    )
  )
);

router.post(
  ["/api/resume/recalculate-ats", "/resume/recalculate-ats"],
  asyncHandler((req, res) =>
    withProxy(req, res, () =>
      previewOrApplyActionsFallback({
        resumeText: req.body?.resume_text,
        actions: [],
        previousScore: req.body?.previous_score,
        targetRole: req.body?.target_role,
        jobDescription: req.body?.job_description,
      })
    )
  )
);

export default router;
