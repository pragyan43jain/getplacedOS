import { loadBundledJson, queryGeminiText, extractJsonFromText } from "./pyProxyHelper.js";

const SHEET_CATEGORIES = [
  { id: "dsa_sheets", title: "DSA Sheets", description: "Curated interview prep & mastery sheets by Striver", badge: "Core" },
  { id: "dsa_playlists", title: "DSA Topic Playlists", description: "Focused deep-dive pathways by algorithmic topic", badge: "Playlists" },
  { id: "tuf_plus_courses", title: "TUF+ Comprehensive Courses", description: "Full end-to-end curriculums for DSA, LLD, OOPS, SQL & Core CS", badge: "Mastery" },
  { id: "core_cs_subjects", title: "Core CS Subjects", description: "Operating Systems, DBMS, and Computer Networks interview questions", badge: "CS Fundamentals" },
  { id: "system_design", title: "System Design", description: "Complete High Level Design (HLD) roadmap with architecture deep-dives", badge: "Architecture" },
  { id: "competitive_programming", title: "Competitive Programming", description: "Advanced CP patterns and constructive problem solving", badge: "Advanced" },
];

let cachedProblemSlugs = null;

function getRunnableSlugs() {
  if (cachedProblemSlugs) return cachedProblemSlugs;
  const problems = loadBundledJson("problemsFallback.json", []);
  cachedProblemSlugs = new Set((problems || []).map((p) => String(p.task_id || "").toLowerCase()).filter(Boolean));
  return cachedProblemSlugs;
}

function extractLeetcodeSlug(url) {
  if (!url || url === "$undefined" || !String(url).includes("leetcode.com/problems/")) return null;
  const part = String(url).split("leetcode.com/problems/")[1] || "";
  const slug = part.replace(/^\/+/, "").split("?")[0].split("/")[0].trim();
  return slug || null;
}

function normalizeSheetProblem(p, runnableSlugs) {
  const diffRaw = String(p.difficulty || "Medium");
  const diff = diffRaw === "$undefined" ? "Medium" : diffRaw.charAt(0).toUpperCase() + diffRaw.slice(1).toLowerCase();
  const lcSlug = extractLeetcodeSlug(p.leetcode_url);
  const isRunnable = Boolean(lcSlug && runnableSlugs.has(lcSlug.toLowerCase()));
  const practiceLink = p.practice_url || p.link || (p.leetcode_url !== "$undefined" ? p.leetcode_url : null);

  return {
    problem_id: p.problem_id,
    problemId: p.problem_id,
    problem_name: p.problem_name,
    problemName: p.problem_name,
    title: p.problem_name,
    difficulty: diff,
    article_slug: p.article_slug && p.article_slug !== "$undefined" ? p.article_slug : null,
    articleSlug: p.article_slug && p.article_slug !== "$undefined" ? p.article_slug : null,
    has_article: Boolean(p.article_slug && p.article_slug !== "$undefined"),
    hasArticle: Boolean(p.article_slug && p.article_slug !== "$undefined"),
    youtube_url: p.youtube_url === "$undefined" ? null : p.youtube_url,
    youtubeUrl: p.youtube_url === "$undefined" ? null : p.youtube_url,
    leetcode_url: p.leetcode_url === "$undefined" ? null : p.leetcode_url,
    leetcodeUrl: p.leetcode_url === "$undefined" ? null : p.leetcode_url,
    leetcode_slug: lcSlug,
    leetcodeSlug: lcSlug,
    is_ide_runnable: isRunnable,
    isIdeRunnable: isRunnable,
    codeforces_url: p.codeforces_url === "$undefined" ? null : p.codeforces_url,
    practice_url: practiceLink,
    practiceUrl: practiceLink,
    problem_url: practiceLink,
    plus_url: p.plus_url === "$undefined" ? null : p.plus_url,
    editorial_url: p.editorial_url === "$undefined" ? null : p.editorial_url,
    problem_type: p.problem_type || "problem",
  };
}

function collectSheetProblems(sections = []) {
  const list = [];
  for (const sec of sections) {
    if (Array.isArray(sec.subcategories)) {
      for (const sub of sec.subcategories) {
        list.push(...(sub.problems || []));
      }
    }
    if (Array.isArray(sec.problems)) {
      list.push(...sec.problems);
    }
  }
  return list;
}

/**
 * Lists featured tech companies from curated knowledge base.
 */
export function listFeaturedCompanies() {
  const db = loadBundledJson("companyIntelFallback.json", {});
  return Object.values(db).map((c) => ({
    name: c.name,
    slug: c.slug,
    logo_url: c.logo_url,
    tier: c.tier,
    industry: c.industry,
    ctc_range: c.ctc_range,
    min_cgpa: c.min_cgpa,
    avg_package_lpa: c.avg_package_lpa,
    rounds_count: (c.interview_rounds || []).length,
  }));
}

/**
 * Fetches rich company intelligence with optional Gemini synthesis for unlisted firms.
 */
export async function getCompanyIntelligence(companyName = "Google") {
  const db = loadBundledJson("companyIntelFallback.json", {});
  const q = String(companyName || "Google").trim().toLowerCase();

  let matchedKey = db[q] ? q : Object.keys(db).find((k) => {
    const entry = db[k];
    return k.includes(q) || q.includes(k) || String(entry.name || "").toLowerCase().includes(q);
  });

  if (matchedKey) {
    return db[matchedKey];
  }

  const prompt = `Return strictly valid JSON company interview intelligence for "${companyName}" with keys: name, slug, industry, headquarters, tier, ctc_range, min_cgpa (number), max_active_backlogs (0), allowed_branches (array), culture_summary, core_values (array of 3), tech_stack ({frontend, backend, databases, cloud_infra}), recent_highlights (array of 2), interview_rounds (array of {round, title, duration, format, focus, passing_criteria}), dsa_patterns (array of {pattern, frequency, sample_problems}).`;
  const rawAi = await queryGeminiText(prompt, { jsonMode: true });
  const parsed = extractJsonFromText(rawAi);
  if (parsed?.name) return parsed;

  return {
    ...db.google,
    name: companyName,
    slug: q.replace(/[^a-z0-9]+/g, "-"),
    industry: "Software & Technology",
    tier: "Product / Tech",
    ctc_range: "Competitive Market CTC",
    culture_summary: `${companyName} evaluates strong data structures, clean engineering architecture, and ownership.`,
  };
}

/**
 * Returns grouped overview of all 28 curated DSA, Core CS, and System Design sheets.
 */
export function getSheetsOverview() {
  const master = loadBundledJson("sheetsFallback.json", {});
  const runnableSlugs = getRunnableSlugs();

  let totalSheets = 0;
  let totalProblems = 0;
  let totalIdeRunnable = 0;

  const categories = SHEET_CATEGORIES.map((catMeta) => {
    const items = Array.isArray(master?.[catMeta.id]) ? master[catMeta.id] : [];
    const sheets = items.map((item) => {
      const sections = item.sections || [];
      const allProbs = collectSheetProblems(sections);
      let easy = 0;
      let medium = 0;
      let hard = 0;
      let ideRunnableCount = 0;

      for (const p of allProbs) {
        const diff = String(p.difficulty || "").toLowerCase();
        if (diff.includes("easy")) easy += 1;
        else if (diff.includes("medium")) medium += 1;
        else if (diff.includes("hard")) hard += 1;
        const lcSlug = extractLeetcodeSlug(p.leetcode_url);
        if (lcSlug && runnableSlugs.has(lcSlug.toLowerCase())) ideRunnableCount += 1;
      }

      totalSheets += 1;
      totalProblems += allProbs.length;
      totalIdeRunnable += ideRunnableCount;

      return {
        id: item.id,
        title: item.title,
        name: item.title,
        type: item.type || "sheet",
        category_id: catMeta.id,
        categoryId: catMeta.id,
        category_title: catMeta.title,
        categoryTitle: catMeta.title,
        category_name: catMeta.title,
        categoryName: catMeta.title,
        description: item.description || "",
        total_sections: sections.length,
        sections_count: sections.length,
        sectionsCount: sections.length,
        topics_count: sections.length,
        topicsCount: sections.length,
        total_items: allProbs.length,
        total_problems: allProbs.length,
        problems_count: allProbs.length,
        problemsCount: allProbs.length,
        stats: {
          total_problems: allProbs.length,
          total_subsections: sections.length,
          total_sections: sections.length,
          topics_count: sections.length,
          easy,
          medium,
          hard,
        },
        difficulty_breakdown: {
          easy,
          medium,
          hard,
          other: Math.max(0, allProbs.length - (easy + medium + hard)),
        },
        ide_runnable_count: ideRunnableCount,
        ideRunnableCount,
        original_url: item.url,
      };
    });

    return {
      ...catMeta,
      name: catMeta.title,
      sheets_count: sheets.length,
      sheetsCount: sheets.length,
      sheets,
    };
  });

  return {
    summary: {
      total_sheets: totalSheets,
      total_problems_and_topics: totalProblems,
      total_ide_runnable: totalIdeRunnable,
      total_articles: 2088,
    },
    categories,
  };
}

/**
 * Returns full section/problem hierarchy for a single curated sheet.
 */
export function getSheetDetails(sheetId) {
  const master = loadBundledJson("sheetsFallback.json", {});
  const runnableSlugs = getRunnableSlugs();

  let found = null;
  let catMetaFound = SHEET_CATEGORIES[0];
  for (const catMeta of SHEET_CATEGORIES) {
    const list = Array.isArray(master?.[catMeta.id]) ? master[catMeta.id] : [];
    const match = list.find((s) => s.id === sheetId);
    if (match) {
      found = match;
      catMetaFound = catMeta;
      break;
    }
  }
  if (!found) return null;

  let totalProblems = 0;
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let ideRunnable = 0;

  const sections = (found.sections || []).map((sec) => {
    const out = {
      section_id: sec.section_id,
      section_name: sec.section_name,
      sectionName: sec.section_name,
    };

    if (Array.isArray(sec.subcategories)) {
      out.subcategories = sec.subcategories.map((sub) => {
        const probs = (sub.problems || []).map((p) => {
          const norm = normalizeSheetProblem(p, runnableSlugs);
          totalProblems += 1;
          const d = norm.difficulty.toLowerCase();
          if (d.includes("easy")) easy += 1;
          else if (d.includes("medium")) medium += 1;
          else if (d.includes("hard")) hard += 1;
          if (norm.is_ide_runnable) ideRunnable += 1;
          return norm;
        });
        return {
          subcategory_id: sub.subcategory_id,
          subcategory_name: sub.subcategory_name,
          subcategoryName: sub.subcategory_name,
          problems_count: probs.length,
          problemsCount: probs.length,
          problems: probs,
        };
      });
      out.problems_count = out.subcategories.reduce((acc, s) => acc + s.problems_count, 0);
      out.problemsCount = out.problems_count;
    } else if (Array.isArray(sec.problems)) {
      out.problems = sec.problems.map((p) => {
        const norm = normalizeSheetProblem(p, runnableSlugs);
        totalProblems += 1;
        const d = norm.difficulty.toLowerCase();
        if (d.includes("easy")) easy += 1;
        else if (d.includes("medium")) medium += 1;
        else if (d.includes("hard")) hard += 1;
        if (norm.is_ide_runnable) ideRunnable += 1;
        return norm;
      });
      out.problems_count = out.problems.length;
      out.problemsCount = out.problems.length;
    }

    return out;
  });

  return {
    id: found.id,
    title: found.title,
    name: found.title,
    type: found.type || "sheet",
    description: found.description || "",
    category_id: catMetaFound.id,
    categoryId: catMetaFound.id,
    category_title: catMetaFound.title,
    categoryTitle: catMetaFound.title,
    total_problems: totalProblems,
    problems_count: totalProblems,
    ide_runnable_count: ideRunnable,
    stats: { total_problems: totalProblems, total_sections: sections.length, easy, medium, hard },
    sections,
  };
}

/**
 * Searches problems across all sheets in memory.
 */
export function searchSheetsProblems({ q = "", difficulty = "", sheetId = "", page = 1, pageSize = 25 }) {
  const master = loadBundledJson("sheetsFallback.json", {});
  const runnableSlugs = getRunnableSlugs();
  const queryLower = String(q || "").trim().toLowerCase();
  const diffLower = String(difficulty || "").trim().toLowerCase();
  const targetSheet = String(sheetId || "").trim();

  const matches = [];
  for (const catMeta of SHEET_CATEGORIES) {
    const sheets = Array.isArray(master?.[catMeta.id]) ? master[catMeta.id] : [];
    for (const sheet of sheets) {
      if (targetSheet && targetSheet !== "all" && sheet.id !== targetSheet) continue;
      for (const sec of sheet.sections || []) {
        const subGroups = Array.isArray(sec.subcategories)
          ? sec.subcategories
          : [{ subcategory_name: sec.section_name, problems: sec.problems || [] }];

        for (const sub of subGroups) {
          for (const rawProb of sub.problems || []) {
            const norm = normalizeSheetProblem(rawProb, runnableSlugs);
            if (diffLower && diffLower !== "all" && norm.difficulty.toLowerCase() !== diffLower) continue;
            if (queryLower) {
              const hay = `${norm.problem_name} ${sheet.title} ${sec.section_name} ${norm.article_slug || ""}`.toLowerCase();
              if (!hay.includes(queryLower)) continue;
            }
            matches.push({
              ...norm,
              id: norm.problem_id,
              sheet_id: sheet.id,
              sheetId: sheet.id,
              sheet_title: sheet.title,
              sheetTitle: sheet.title,
              sheet_name: sheet.title,
              sheetName: sheet.title,
              section_name: sec.section_name,
              sectionName: sec.section_name,
              subcategory_name: sub.subcategory_name,
              subcategoryName: sub.subcategory_name,
              topic_title: sec.section_name || sub.subcategory_name || "General",
              topicTitle: sec.section_name || sub.subcategory_name || "General",
              category: sec.section_name || catMeta.title,
            });
          }
        }
      }
    }
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeSize = Math.min(100, Math.max(1, Number(pageSize) || 25));
  const offset = (safePage - 1) * safeSize;

  return {
    total: matches.length,
    page: safePage,
    page_size: safeSize,
    total_pages: Math.max(1, Math.ceil(matches.length / safeSize)),
    problems: matches.slice(offset, offset + safeSize),
  };
}

/**
 * Provides editorial guide note for an article slug when Python SQLite DB is offline.
 */
export async function getSheetArticleFallback(slugOrId) {
  const cleanTitle = String(slugOrId || "algorithm-guide")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const problems = loadBundledJson("problemsFallback.json", []);
  const matchedProblem = (problems || []).find((p) => {
    const slug = String(p.task_id || "").toLowerCase();
    return slug === String(slugOrId).toLowerCase() || String(slugOrId).toLowerCase().includes(slug);
  });

  const baseMd =
    matchedProblem?.response ||
    `### Intuition & Optimal Pattern\nBreak **${cleanTitle}** down by identifying invariant state, optimal data structure lookup/ordering, and tight complexity bounds.\n\n### Interview Checklist\n- Clarify input bounds, duplicates, and edge cases first.\n- State brute-force vs optimal Time & Space Big-O cleanly.`;

  return {
    id: slugOrId,
    slug: slugOrId,
    article_slug: slugOrId,
    articleSlug: slugOrId,
    title: cleanTitle,
    problem_title: cleanTitle,
    problemTitle: cleanTitle,
    category: "DSA Study Guide",
    summary: `Structured study guide and optimal complexity walkthrough for ${cleanTitle}.`,
    problem_statement: matchedProblem?.problem_description || `Solve ${cleanTitle} with optimal time and space complexity.`,
    problemStatement: matchedProblem?.problem_description || `Solve ${cleanTitle} with optimal time and space complexity.`,
    content_markdown: baseMd,
    contentMarkdown: baseMd,
    code_snippets: matchedProblem?.starter_code ? [{ language: "Python", code: matchedProblem.starter_code }] : [],
    codeSnippets: matchedProblem?.starter_code ? [{ language: "Python", code: matchedProblem.starter_code }] : [],
    related_problems: [],
    relatedProblems: [],
  };
}
