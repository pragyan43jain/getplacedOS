import { SAMPLE_CANDIDATE_SNAPSHOT } from "@/data/sampleCandidateSnapshot";
import { DEMO_CONSULTANTS } from "@/data/demoConsultants";

const DEMO_REPOS = [
  {
    id: 9001,
    name: "distributed-task-queue",
    fullName: "aarav-dev/distributed-task-queue",
    htmlUrl: "https://github.com/aarav-dev/distributed-task-queue",
    homepage: "https://queue-demo.vercel.app",
    description: "Fault-tolerant Redis & Node.js worker queue with exponential backoff, dead-letter queues, and Prometheus metrics.",
    language: "TypeScript",
    stargazersCount: 42,
    forksCount: 9,
    fork: false,
    topics: ["typescript", "redis", "nodejs", "distributed-systems"],
    updatedAt: "2026-11-22T10:00:00Z",
    pushedAt: "2026-11-22T10:00:00Z",
    size: 480,
  },
  {
    id: 9002,
    name: "realtime-code-collab",
    fullName: "aarav-dev/realtime-code-collab",
    htmlUrl: "https://github.com/aarav-dev/realtime-code-collab",
    homepage: "https://collab-ide-demo.vercel.app",
    description: "CRDT-powered collaborative interview IDE using WebSockets, React 19, Monaco Editor, and sandboxed Docker execution.",
    language: "JavaScript",
    stargazersCount: 31,
    forksCount: 6,
    fork: false,
    topics: ["react", "websockets", "crdt", "monaco-editor"],
    updatedAt: "2026-11-18T14:20:00Z",
    pushedAt: "2026-11-18T14:20:00Z",
    size: 620,
  },
  {
    id: 9003,
    name: "ats-resume-nlp-engine",
    fullName: "aarav-dev/ats-resume-nlp-engine",
    htmlUrl: "https://github.com/aarav-dev/ats-resume-nlp-engine",
    homepage: "https://ats-engine-demo.onrender.com",
    description: "FastAPI semantic resume parser & XYZ-impact analyzer comparing lexical TF-IDF baselines against weighted skill graphs.",
    language: "Python",
    stargazersCount: 27,
    forksCount: 5,
    fork: false,
    topics: ["python", "fastapi", "nlp", "ats"],
    updatedAt: "2026-11-10T09:15:00Z",
    pushedAt: "2026-11-10T09:15:00Z",
    size: 310,
  },
  {
    id: 9004,
    name: "rate-limiter-gateway",
    fullName: "aarav-dev/rate-limiter-gateway",
    htmlUrl: "https://github.com/aarav-dev/rate-limiter-gateway",
    homepage: "",
    description: "Token-bucket & sliding-window API gateway middleware in Java Spring Boot benchmarked at 14k req/s.",
    language: "Java",
    stargazersCount: 19,
    forksCount: 3,
    fork: false,
    topics: ["java", "spring-boot", "rate-limiter"],
    updatedAt: "2026-10-29T16:40:00Z",
    pushedAt: "2026-10-29T16:40:00Z",
    size: 290,
  },
];

let demoGithubUsername = "aarav-dev";
let demoLeetcodeUsername = "aarav_dsa";
const demoCompletedRoadmapTasks = new Set(["task-1", "task-2"]);
const demoCompletedActions = new Set();
const demoSavedJobs = new Set(["job-1"]);

const demoSheetProgress = [
  {
    sheetId: "striver-sde-sheet",
    problemId: "Two Sum",
    problemName: "Two Sum",
    difficulty: "Easy",
    solved: true,
    bookmarked: false,
    solvedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    bookmarkedAt: null,
    leetcodeSlug: "two-sum",
  },
  {
    sheetId: "striver-sde-sheet",
    problemId: "Course Schedule",
    problemName: "Course Schedule",
    difficulty: "Medium",
    solved: true,
    bookmarked: true,
    solvedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    bookmarkedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    leetcodeSlug: "course-schedule",
  },
];

let demoBehavioralStories = [
  {
    id: "story-1",
    title: "Distributed Redis Caching Layer for Flash Traffic",
    project: "CloudPay Checkout Microservice",
    techStack: "Node.js, Python FastAPI, Redis Cluster, Docker",
    competencies: ["Technical Execution", "Scalability", "Dive Deep"],
    situation: "During peak campus fest traffic, checkout API latency surged from 180ms to 950ms due to DB connection contention.",
    task: "Reduce p95 latency below 200ms while preserving zero double-charges across concurrent workers.",
    action: "Profiled query locks, introduced 2-tier Redis lookaside caching with idempotent keys, and added circuit-breaker fallbacks.",
    result: "Reduced p95 latency by 42% across 120k daily requests with 99.98% request success.",
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];
const demoBehavioralBookmarks = new Set(["hr-1", "hr-3"]);
const demoBehavioralPractice = {
  "hr-1": {
    score: 84,
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
    evaluationSummary: { verdict: "Strong", starScore: 86, commScore: 82 },
  },
};

let demoGithubConnected = true;
let demoLeetcodeConnected = true;
let demoVtopActiveSemesterId = "SEM6";
let demoConsultFreeRemaining = 1;
let demoConsultations = [
  {
    _id: "demo-consult-1",
    consultantSlug: "priya-subramanian-uber-bar-raiser",
    consultantSnapshot: {
      name: "Priya Subramanian",
      headline: "Staff Technical Recruiter & Campus Bar-Raiser Specialist",
      company: "Uber",
      roleCategory: "Resume & HR",
      avatarInitials: "PS",
      sessionDurationMins: 30,
    },
    sessionType: "async_review",
    topic: "Resume & ATS Audit",
    status: "completed",
    pricingTier: "pro_pass",
    listPriceInr: 199,
    discountInr: 0,
    finalPriceInr: 199,
    scheduledDate: "Completed Sample Review",
    timeSlot: "Async 48h Audit",
    mentorFeedback:
      "Strong Distributed Task Queue metrics! Quantify p99 throughput in bullet 1 of your realtime-code-collab project and move Cloud/Docker skills higher in your top Skills row.",
    actionItems: [
      {
        title: "Add latency/throughput numbers to top 2 GitHub bullets in Resume",
        category: "resume",
        syncedToRoadmap: false,
      },
      {
        title: "Prepare 2 STAR stories around production trade-offs",
        category: "hr",
        syncedToRoadmap: false,
      },
    ],
  },
];
const demoEnrolledChallenges = new Set(["chal-dp-sprint"]);
const demoWorkspaceSolved = {
  "two-sum": {
    solvedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    runtimeMs: 4,
    beatsPct: 96.4,
    difficulty: "Easy",
    title: "Two Sum",
  },
};
const demoWorkspaceDrafts = {};
const demoWorkspaceSubmissions = {
  "two-sum": [
    {
      id: 1700000001,
      timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
      status: "Accepted",
      runtime_ms: 4,
      memory_mb: 16.4,
      beats_runtime_pct: 96.4,
      passed_count: 57,
      total_count: 57,
    },
  ],
};
let demoSquad = {
  name: "VIT Tier-1 Placement Squad (Demo)",
  description: "Daily DSA + System Design + Mock Interview accountability squad.",
  code: "VIT-DEMO1",
  targetTier: "Tier-1",
  aggregateReadiness: 79,
  members: [
    { userId: "demo-user-1", name: "Aarav Sharma (Demo)", readinessScore: 81, streak: 6 },
    { userId: "demo-user-2", name: "Ananya Nair (Sample)", readinessScore: 78, streak: 11 },
  ],
  messages: [
    {
      senderId: "demo-user-2",
      senderName: "Ananya Nair (Sample)",
      text: "Completed Dijkstra + Bellman-Ford drills today — pushing for 82% readiness!",
      type: "cheer",
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },
  ],
};
const demoExtraActivities = [];

function buildDemoGithubProfile(username = demoGithubUsername) {
  const clean = username.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/.*$/, "").trim() || "aarav-dev";
  const repos = DEMO_REPOS.map((r) => ({
    ...r,
    fullName: `${clean}/${r.name}`,
    htmlUrl: `https://github.com/${clean}/${r.name}`,
  }));

  return {
    _id: "demo-github-1",
    username: clean,
    profileUrl: `https://github.com/${clean}`,
    avatarUrl: "",
    name: clean === "aarav-dev" ? "Aarav Sharma (Sample)" : `@${clean} (Demo Preview)`,
    bio: "Full-Stack & Distributed Systems · B.Tech CSE '26 (Sample Candidate)",
    publicReposCount: 18,
    originalReposCount: 15,
    forkedReposCount: 3,
    followers: 64,
    following: 28,
    totalStars: 119,
    totalForks: 23,
    projectScore: 82,
    scoreTier: "Strong",
    topLanguage: { languageName: "TypeScript", percentage: 38, repoCount: 7 },
    languages: [
      { languageName: "TypeScript", percentage: 38, repoCount: 7 },
      { languageName: "Python", percentage: 26, repoCount: 5 },
      { languageName: "JavaScript", percentage: 20, repoCount: 4 },
      { languageName: "Java", percentage: 16, repoCount: 2 },
    ],
    topRepositories: repos,
    repositories: repos,
    repositoriesCount: repos.length,
    syncStatus: "synced",
    lastSyncedAt: new Date().toISOString(),
  };
}

function buildDemoLeetcodeProfile(username = demoLeetcodeUsername) {
  const clean = username.replace(/^https?:\/\/(www\.)?leetcode\.com\/(u\/)?/i, "").replace(/\/.*$/, "").trim() || "aarav_dsa";
  return {
    _id: "demo-lc-1",
    username: clean,
    profileUrl: `https://leetcode.com/u/${clean}`,
    dsaScore: 82,
    dsaLevel: 8.2,
    problemsSolved: { total: 312, easy: 120, medium: 152, hard: 40 },
    totalSolved: 312,
    easySolved: 120,
    mediumSolved: 152,
    hardSolved: 40,
    submissions: { total: 468, accepted: 312, rejected: 156, acceptanceRate: 66.7 },
    contest: { rating: 1742, globalRank: 34210, contestsAttended: 14, totalParticipants: 520000, topPercentage: 11.4, badge: "Knight" },
    activeDays: 94,
    streak: 14,
    efficiencyRatio: 66.7,
    consistencyArchetype: "Steady Grinder",
    primaryLanguage: { name: "Java", solved: 198 },
    languages: [
      { languageName: "Java", problemsSolved: 198 },
      { languageName: "Python3", problemsSolved: 84 },
      { languageName: "C++", problemsSolved: 30 },
    ],
    topicBreakdown: SAMPLE_CANDIDATE_SNAPSHOT.dsaData.topics.map((t) => ({
      topic: t.name,
      problemsSolved: t.problemsSolved.total,
      level: t.currentLevel,
    })),
    syncStatus: "synced",
    lastSyncedAt: new Date().toISOString(),
  };
}

const DEMO_SEMESTER_COURSES = [
  { code: "BCSE301L", title: "Software Engineering", credits: 3, grade: "S", gradePoint: 10, attendancePct: 92, faculty: "Dr. R. Karthikeyan", type: "ETH", slot: "A1", venue: "SJT 304" },
  { code: "BCSE302L", title: "Database Systems", credits: 4, grade: "A", gradePoint: 9, attendancePct: 89, faculty: "Dr. S. Meenakshi", type: "ETL", slot: "B1", venue: "SJT 412" },
  { code: "BCSE303L", title: "Operating Systems", credits: 4, grade: "A", gradePoint: 9, attendancePct: 91, faculty: "Dr. K. Anand", type: "ETL", slot: "C1", venue: "SJT 508" },
  { code: "BCSE304L", title: "Computer Networks", credits: 3, grade: "S", gradePoint: 10, attendancePct: 94, faculty: "Dr. P. Ramesh", type: "TH", slot: "D1", venue: "TT 201" },
  { code: "BCSE305L", title: "Design & Analysis of Algorithms", credits: 4, grade: "A", gradePoint: 9, attendancePct: 90, faculty: "Dr. V. Lakshmi", type: "TH", slot: "E1", venue: "SJT 311" },
];

const DEMO_ACADEMIC_PROFILE = {
  currentCgpa: 8.85,
  targetCgpa: 9.0,
  tenthPercentage: 93.4,
  twelfthPercentage: 91.2,
  activeBacklogs: 0,
  historyOfBacklogs: 0,
  branch: "Computer Science & Engineering",
  totalCreditsEarned: 132,
  semesters: [
    { semesterNumber: 1, semesterId: "SEM1", semesterName: "Fall Semester 2023-24", sgpa: 8.65, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 2, semesterId: "SEM2", semesterName: "Winter Semester 2023-24", sgpa: 8.78, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 3, semesterId: "SEM3", semesterName: "Fall Semester 2024-25", sgpa: 8.91, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 4, semesterId: "SEM4", semesterName: "Winter Semester 2024-25", sgpa: 8.86, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 5, semesterId: "SEM5", semesterName: "Fall Semester 2025-26", sgpa: 9.04, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 6, semesterId: "SEM6", semesterName: "Winter Semester 2025-26", sgpa: 8.88, credits: 22, isCompleted: true, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 7, semesterId: "SEM7", semesterName: "Ongoing Semester", sgpa: null, credits: 18, isCompleted: false, courses: DEMO_SEMESTER_COURSES },
    { semesterNumber: 8, semesterId: "SEM8", semesterName: "Final Capstone", sgpa: null, credits: 12, isCompleted: false, courses: [] },
  ],
};

const DEMO_ROADMAP = {
  targetCompany: "Microsoft",
  targetRole: "Software Development Engineer",
  timelineWeeks: 8,
  completionPercentage: 42,
  phases: [
    {
      id: "phase-1",
      phaseNumber: 1,
      durationWeeks: 4,
      name: "Foundation",
      title: "Core DSA & Profile Calibration",
      description: "Lock down sliding window, hashing, trees, graph shortest paths, and quantified project proofs.",
      weeks: [
        {
          weekNumber: 1,
          title: "Arrays, Hashing & Two-Pointers",
          tasks: [
            { id: "task-1", title: "Solve 8 Medium Sliding Window problems", type: "dsa", completed: true, estimatedMinutes: 120, impactScore: 4, actionRoute: "/app/dsa" },
            { id: "task-2", title: "Audit Resume ATS keywords against Microsoft SDE JD", type: "resume", completed: true, estimatedMinutes: 45, impactScore: 5, actionRoute: "/app/resume" },
          ],
        },
        {
          weekNumber: 2,
          title: "Graphs, Shortest Path & Trees",
          tasks: [
            { id: "task-3", title: "Complete Topological Sort + Dijkstra patterns", type: "dsa", completed: false, estimatedMinutes: 150, impactScore: 5, actionRoute: "/app/dsa" },
            { id: "task-4", title: "Add quantified latency metrics to top 2 GitHub projects", type: "project", completed: false, estimatedMinutes: 60, impactScore: 3, actionRoute: "/app/development" },
          ],
        },
      ],
    },
    {
      id: "phase-2",
      phaseNumber: 2,
      durationWeeks: 4,
      name: "Acceleration",
      title: "Dynamic Programming & System Design",
      description: "Bridge remaining Microsoft SDE DP gaps and benchmark timed STAR behavioral interviews.",
      weeks: [
        {
          weekNumber: 3,
          title: "1D/2D DP & Memoization",
          tasks: [
            { id: "task-5", title: "Solve 6 Classic DP problems (Knapsack, LIS, Edit Distance)", type: "dsa", completed: false, estimatedMinutes: 180, impactScore: 6, actionRoute: "/app/dsa" },
            { id: "task-6", title: "Complete 1 AI Behavioral STAR Mock Interview", type: "interview", completed: false, estimatedMinutes: 40, impactScore: 4, actionRoute: "/app/interview" },
          ],
        },
      ],
    },
  ],
};

const DEMO_RESUME_TEXT =
  "Aarav Sharma — B.Tech Computer Science (CGPA 8.85) · VIT Vellore\n" +
  "EXPERIENCE\n" +
  "Software Engineering Intern — CloudPay (May 2025 - Aug 2025)\n" +
  "- Architected Node.js and Python FastAPI microservices with Redis caching, reducing p95 API latency by 42% across 120k daily requests.\n" +
  "- Containerized CI/CD pipelines using Docker and AWS ECS, improving deployment velocity by 3x.\n" +
  "PROJECTS\n" +
  "Distributed Task Queue — Built fault-tolerant Redis worker engine in TypeScript & Node.js.\n" +
  "Realtime Code Collab — Collaborative browser IDE using React, WebSockets, and Monaco Editor.\n" +
  "SKILLS\n" +
  "Java, Python, TypeScript, React, Node.js, MongoDB, PostgreSQL, Docker, System Design, Git";

const DEMO_RESUME_ANALYSIS = {
  ats_score: 86,
  atsScore: 86,
  score_tier: "Strong (Tier 1 Ready)",
  scoreTier: "Strong (Tier 1 Ready)",
  summary_critique:
    "Strong quantified internship impact and full-stack depth; adding Kubernetes orchestration and explicit unit-test coverage metrics will push ATS alignment past 92.",
  category_scores: {
    formatting_structure: 88,
    keyword_relevance: 85,
    impact_metrics: 90,
    skills_alignment: 84,
    experience_relevance: 83,
  },
  categoryScores: {
    formatting_structure: 88,
    keyword_relevance: 85,
    impact_metrics: 90,
    skills_alignment: 84,
    experience_relevance: 83,
  },
  matched_keywords: [
    { keyword: "React", category: "Frameworks" },
    { keyword: "Node.js", category: "Frameworks" },
    { keyword: "Python", category: "Languages" },
    { keyword: "Docker", category: "Cloud & DevOps" },
    { keyword: "MongoDB", category: "Databases" },
    { keyword: "System Design", category: "Architecture" },
  ],
  missing_keywords: [
    { keyword: "Kubernetes", importance: "Medium", reason: "Frequently requested for Tier-1 cloud/backend SDE teams." },
    { keyword: "GraphQL", importance: "Low", reason: "Helpful secondary API keyword for full-stack roles." },
  ],
  missing_critical_skills: ["Kubernetes"],
  strengths: [
    "Strong quantifiable impact metrics (42% p95 latency reduction, 120k daily requests).",
    "Clear action verbs across experience and distributed systems projects.",
  ],
  weaknesses: [
    "Add automated test coverage % and Kubernetes orchestration keywords where accurate.",
  ],
  structured_actions: [
    {
      id: "act-k8s-bullet",
      title: "Add Automated Test Coverage & Container Orchestration Metrics",
      category: "Measurable Impact",
      impact: "HIGH",
      impactPoints: "+5 ATS pts",
      reason: "Tier-1 SDE roles screen for production reliability testing and orchestration experience.",
      targetSection: "EXPERIENCE",
      actionType: "enhance_bullet",
      suggestion: "Include end-to-end test coverage % or Kubernetes health-probe reliability in your CloudPay internship section.",
    },
  ],
};

let demoResumeState = {
  resumeScore: 86,
  resumeText: DEMO_RESUME_TEXT,
  resumeAnalysis: DEMO_RESUME_ANALYSIS,
};

let demoCoachMessages = [
  {
    sender: "coach",
    role: "assistant",
    text: "Welcome to the **Sample Candidate Coach Preview**. I'm connected to Aarav's sample profile (`8.85 CGPA`, `82%` Project Score, `312` LeetCode solved, Microsoft SDE target).\n\nTry asking: *\"What are my top 2 readiness gaps for Microsoft?\"*",
    content: "Welcome to the **Sample Candidate Coach Preview**. I'm connected to Aarav's sample profile (`8.85 CGPA`, `82%` Project Score, `312` LeetCode solved, Microsoft SDE target).\n\nTry asking: *\"What are my top 2 readiness gaps for Microsoft?\"*",
    timestamp: new Date().toISOString(),
  },
];

export function shouldBypassDemoAdapter(url = "", method = "get") {
  const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const m = method.toLowerCase();
  if (path.startsWith("/api/health") || path === "/health") return true;
  if (
    path.startsWith("/api/problems") ||
    path.startsWith("/api/sheets") ||
    path.startsWith("/api/interview") ||
    path.startsWith("/api/company") ||
    path.startsWith("/analyze-resume") ||
    path.startsWith("/resume/") ||
    (path.startsWith("/api/resume") && path !== "/api/resume/latest")
  ) {
    return true;
  }
  if (
    path === "/api/users/auth" ||
    path === "/api/users/login" ||
    path === "/api/users/signin" ||
    path === "/api/users/register" ||
    path === "/api/users/signup" ||
    path === "/api/users/logout" ||
    (path === "/api/users/" && m === "post")
  ) {
    return true;
  }
  return false;
}

export function resolveDemoApiResponse(config) {
  const rawUrl = config?.url || "";
  const method = (config?.method || "get").toLowerCase();
  const pathOnly = rawUrl.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  let body = {};
  if (config?.data && typeof config.data === "string") {
    try {
      body = JSON.parse(config.data);
    } catch {
      body = {};
    }
  } else if (config?.data && typeof config.data === "object") {
    body = config.data;
  }

  let data = null;

  // 1. User Profile
  if (pathOnly === "/api/users/profile" || pathOnly === "/api/users/get") {
    data = {
      _id: "demo-user-1",
      name: SAMPLE_CANDIDATE_SNAPSHOT.userProfile.name,
      email: "aarav.sharma.demo@vitstudent.ac.in",
      college: "VIT Vellore",
      degree: "B.Tech",
      branch: "Computer Science & Engineering",
      graduationYear: 2026,
      cgpa: 8.85,
      tenthPercentage: 93.4,
      twelfthPercentage: 91.2,
      activeBacklogs: 0,
      historyOfBacklogs: 0,
      targetCompany: "Microsoft",
      targetJobRole: "Software Development Engineer (SDE)",
      locationPreference: "Bengaluru, Hyderabad",
      skills: SAMPLE_CANDIDATE_SNAPSHOT.userProfile.skills,
      resumeScore: demoResumeState.resumeScore,
      resumeText: demoResumeState.resumeText,
      resumeAnalysis: demoResumeState.resumeAnalysis,
      onboardingCompleted: true,
    };
  } else if (pathOnly === "/api/users/resume/latest") {
    data = {
      success: true,
      name: "Aarav Sharma (Sample)",
      email: "aarav.sharma.demo@vitstudent.ac.in",
      targetRole: "Software Development Engineer (SDE)",
      resumeScore: demoResumeState.resumeScore,
      resumeText: demoResumeState.resumeText,
      resumeAnalysis: demoResumeState.resumeAnalysis,
      updatedAt: new Date().toISOString(),
    };
  }
  // 2. Readiness & Gap Analysis & DSA
  else if (pathOnly === "/api/readiness") {
    data = { readiness: SAMPLE_CANDIDATE_SNAPSHOT.readiness };
  } else if (pathOnly === "/api/gap-analysis") {
    data = { gapAnalysis: SAMPLE_CANDIDATE_SNAPSHOT.gapData };
  } else if (pathOnly === "/api/dsa/topics" || pathOnly === "/api/dsa/analysis") {
    data = SAMPLE_CANDIDATE_SNAPSHOT.dsaData;
  } else if (pathOnly === "/api/dsa/readiness-comparison") {
    data = {
      targetCompany: "Microsoft",
      targetJobRole: "Software Development Engineer (SDE)",
      hasTarget: true,
      tier: "Tier-1",
      tierLabel: "Tier-1 Product",
      isConnected: true,
      leetcodeUser: {
        username: demoLeetcodeUsername,
        profileUrl: `https://leetcode.com/u/${demoLeetcodeUsername}`,
        ranking: 112450,
        totalSolved: 312,
        easySolved: 112,
        mediumSolved: 162,
        hardSolved: 38,
        acceptanceRate: 64.2,
        lastSyncedAt: new Date().toISOString(),
      },
      overallReadiness: {
        currentReadiness: 79,
        requiredReadiness: 82,
        netGap: -3,
        netGapFormatted: "-3%",
        improvementNeeded: 3,
        status: "needs_improvement",
        statusLabel: "Near Target Bar",
        dynamicMessage: "You need approximately +3% improvement in DSA readiness to meet Microsoft's expectations.",
      },
      difficulties: [
        { key: "easy", difficulty: "Easy", userValue: 112, requiredValue: 80, gap: 32, gapFormatted: "+32", status: "above", statusLabel: "Ahead", percentage: 100, color: "emerald", description: "Foundational arrays, strings & hash maps." },
        { key: "medium", difficulty: "Medium", userValue: 162, requiredValue: 180, gap: -18, gapFormatted: "-18", status: "near", statusLabel: "Close", percentage: 90, color: "amber", description: "Core technical interview difficulty: Trees, Graphs, DP & Sliding Window." },
        { key: "hard", difficulty: "Hard", userValue: 38, requiredValue: 50, gap: -12, gapFormatted: "-12", status: "needs_work", statusLabel: "Priority Gap", percentage: 76, color: "rose", description: "Advanced 2D DP, Shortest Path & Segment Trees." },
      ],
      totalComparison: { userTotal: 312, requiredTotal: 310, gap: 2, gapFormatted: "+2", status: "above", statusLabel: "On Track", percentage: 100 },
      roadmap: {
        milestones: [
          { id: "solve_medium", difficulty: "Medium", targetCount: 18, title: "Solve ~18 More Medium Problems", description: "Focus on Graph Shortest Path & 2D DP transitions for Microsoft SDE.", priority: "High", badgeColor: "amber" },
          { id: "solve_hard", difficulty: "Hard", targetCount: 12, title: "Solve ~12 More Hard Problems", description: "Master DAG DP and Union-Find edge cases.", priority: "Medium", badgeColor: "rose" },
        ],
        priorityTopics: [
          { id: "graphs", name: "Graphs & Shortest Path", category: "Core DSA", currentLevel: 7.2, requiredLevel: 8.5, gap: -1.3, status: "gap", statusLabel: "Priority Gap" },
          { id: "dp", name: "Dynamic Programming", category: "Optimization", currentLevel: 7.4, requiredLevel: 8.5, gap: -1.1, status: "gap", statusLabel: "Priority Gap" },
        ],
        actionItems: [
          "Solve ~18 more Medium problems on LeetCode.",
          "Focus on priority topic gaps: Graphs & Shortest Path, Dynamic Programming.",
        ],
      },
      lastCalculatedAt: new Date().toISOString(),
    };
  } else if (pathOnly === "/api/dsa/progress") {
    if (method === "post") {
      const items = Array.isArray(body?.sheetProgress)
        ? body.sheetProgress
        : body?.problemId
        ? [body]
        : [];
      items.forEach((item) => {
        if (!item?.problemId) return;
        const idx = demoSheetProgress.findIndex((p) => p.problemId === item.problemId);
        if (idx >= 0) {
          if (item.solved !== undefined) {
            demoSheetProgress[idx].solved = Boolean(item.solved);
            demoSheetProgress[idx].solvedAt = item.solved ? (item.solvedAt || new Date().toISOString()) : null;
          }
          if (item.bookmarked !== undefined) {
            demoSheetProgress[idx].bookmarked = Boolean(item.bookmarked);
            demoSheetProgress[idx].bookmarkedAt = item.bookmarked ? (item.bookmarkedAt || new Date().toISOString()) : null;
          }
        } else {
          demoSheetProgress.push({
            sheetId: item.sheetId || "",
            problemId: item.problemId,
            problemName: item.problemName || item.problemId,
            difficulty: item.difficulty || "",
            solved: Boolean(item.solved),
            bookmarked: Boolean(item.bookmarked),
            solvedAt: item.solved ? new Date().toISOString() : null,
            bookmarkedAt: item.bookmarked ? new Date().toISOString() : null,
            leetcodeSlug: item.leetcodeSlug || "",
          });
        }
      });
    }
    data = {
      success: true,
      completedLectures: [],
      completedAssignments: [],
      watchProgress: {},
      sheetProgress: [...demoSheetProgress],
    };
  }
  // 3. GitHub
  else if (pathOnly === "/api/github/profile") {
    data = demoGithubConnected
      ? { connected: true, profile: buildDemoGithubProfile() }
      : { connected: false, profile: null };
  } else if (pathOnly === "/api/github/connect") {
    demoGithubUsername = body?.username || demoGithubUsername;
    demoGithubConnected = true;
    const profile = buildDemoGithubProfile(demoGithubUsername);
    data = {
      success: true,
      connected: true,
      profile,
      message: `Demo preview loaded for @${profile.username} (Sign in for live GitHub API sync).`,
    };
  } else if (pathOnly === "/api/github/sync") {
    demoGithubConnected = true;
    data = {
      success: true,
      connected: true,
      profile: buildDemoGithubProfile(),
      message: "Sample GitHub portfolio snapshot refreshed.",
    };
  } else if (pathOnly === "/api/github/disconnect") {
    demoGithubConnected = false;
    data = { success: true, connected: false, message: "GitHub disconnected in demo session." };
  } else if (pathOnly === "/api/github/repositories") {
    const profile = buildDemoGithubProfile();
    data = {
      connected: demoGithubConnected,
      totalCount: profile.repositories.length,
      filteredCount: profile.repositories.length,
      languages: profile.languages,
      repositories: profile.repositories,
    };
  } else if (pathOnly === "/api/github/verify-live") {
    const queryStr = rawUrl.includes("?") ? rawUrl.split("?")[1] : "";
    const qs = new URLSearchParams(queryStr);
    const targetUrl = qs.get("url") || "";
    data = {
      isLive: Boolean(targetUrl && targetUrl.startsWith("http")),
      statusCode: 200,
      responseTimeMs: 42,
      url: targetUrl,
      message: "Verified live demo preview endpoint (HTTP 200 OK · 42ms).",
    };
  }
  // 4. LeetCode & Coding Workspace
  else if (pathOnly === "/api/leetcode/profile") {
    data = demoLeetcodeConnected
      ? { connected: true, profile: buildDemoLeetcodeProfile() }
      : { connected: false, profile: null };
  } else if (
    (pathOnly === "/api/leetcode" || pathOnly === "/api/leetcode/connect") &&
    method === "post"
  ) {
    demoLeetcodeUsername = body?.username || demoLeetcodeUsername;
    demoLeetcodeConnected = true;
    const profile = buildDemoLeetcodeProfile(demoLeetcodeUsername);
    data = {
      success: true,
      connected: true,
      profile,
      message: `Demo LeetCode preview loaded for @${profile.username}.`,
    };
  } else if (pathOnly === "/api/leetcode/sync") {
    demoLeetcodeConnected = true;
    const profile = buildDemoLeetcodeProfile();
    data = {
      success: true,
      connected: true,
      profile,
      message: `Synced sample stats for @${profile.username}.`,
    };
  } else if (pathOnly === "/api/leetcode/disconnect") {
    demoLeetcodeConnected = false;
    data = { success: true, connected: false, message: "LeetCode disconnected in demo session." };
  } else if (
    pathOnly === "/api/leetcode/submissions-analysis" ||
    pathOnly === "/api/leetcode/submission-analysis"
  ) {
    const lc = buildDemoLeetcodeProfile();
    data = {
      connected: demoLeetcodeConnected,
      analysis: {
        profile: {
          username: lc.username,
          realName: "Aarav Sharma (Sample)",
          profileUrl: lc.profileUrl,
          ranking: lc.ranking,
          lastSyncedAt: lc.lastSyncedAt,
        },
        overview: {
          totalSolved: 312,
          totalQuestions: 3250,
          solvedPercentage: 9.6,
          totalSubmissions: 486,
          acceptedSubmissions: 312,
          rejectedSubmissions: 174,
          overallAcceptanceRate: 64.2,
          efficiencyRatio: 1.56,
          efficiencyLabel: "Clean First-Pass Solver",
          efficiencyDescription: "High ratio of accepted to total attempts across medium problems.",
        },
        difficultyBreakdown: {
          easy: { difficulty: "Easy", solved: 112, acceptedSubmissions: 112, totalSubmissions: 138, acceptanceRate: 81.2, efficiencyRatio: 1.23 },
          medium: { difficulty: "Medium", solved: 162, acceptedSubmissions: 162, totalSubmissions: 254, acceptanceRate: 63.8, efficiencyRatio: 1.57 },
          hard: { difficulty: "Hard", solved: 38, acceptedSubmissions: 38, totalSubmissions: 94, acceptanceRate: 40.4, efficiencyRatio: 2.47 },
        },
        consistency: {
          activeDays: 94,
          streak: 6,
          archetype: "Regular Coder",
          archetypeDescription: "Consistent weekly cadence with strong graph & DP progression.",
          archetypeBadge: "Consistent Coder",
          archetypeColor: "sky",
          activitySummary: { totalCalendarSubmissions: 486, activeCalendarDaysCount: 94, recent30DaysActiveDays: 18, recent30DaysSubmissions: 52, lastActiveDate: new Date().toISOString() },
          calendarMap: {},
        },
        recentSubmissionsAnalysis: {
          totalRecent: 3,
          acceptedCount: 2,
          rejectedCount: 1,
          passRate: 67,
          verdictDistribution: { accepted: 2, wrongAnswer: 1, timeLimitExceeded: 0, runtimeError: 0, compileError: 0, memoryLimitExceeded: 0, other: 0 },
          recentList: [
            { title: "Course Schedule", titleSlug: "course-schedule", statusDisplay: "Accepted", isAccepted: true, lang: "python3", formattedDate: new Date(Date.now() - 86400000).toISOString() },
            { title: "Two Sum", titleSlug: "two-sum", statusDisplay: "Accepted", isAccepted: true, lang: "python3", formattedDate: new Date(Date.now() - 86400000 * 5).toISOString() },
          ],
          qualityAssessment: { level: "Solid", comment: "Good pass rate with reliable constraint handling." },
        },
        languageDistribution: lc.languages,
        insights: [
          "Primary implementation language is Java/Python across core DSA drills.",
          "Medium problem efficiency ratio is 1.57 attempts per solve.",
        ],
      },
    };
  } else if (pathOnly === "/api/leetcode/workspace") {
    data = {
      success: true,
      solvedProblems: { ...demoWorkspaceSolved },
      drafts: { ...demoWorkspaceDrafts },
      submissions: { ...demoWorkspaceSubmissions },
    };
  } else if (pathOnly === "/api/leetcode/draft" && method === "post") {
    if (body?.slug) demoWorkspaceDrafts[body.slug] = body.code || "";
    data = { success: true, slug: body?.slug, code: body?.code || "" };
  } else if (pathOnly === "/api/leetcode/submission" && method === "post") {
    if (body?.slug && body?.subData) {
      const existing = demoWorkspaceSubmissions[body.slug] || [];
      const entry = { id: Date.now(), timestamp: new Date().toISOString(), ...body.subData };
      demoWorkspaceSubmissions[body.slug] = [entry, ...existing].slice(0, 30);
    }
    data = {
      success: true,
      slug: body?.slug,
      submissions: demoWorkspaceSubmissions[body?.slug] || [],
    };
  } else if (pathOnly === "/api/leetcode/solved" && method === "post") {
    if (body?.slug) {
      demoWorkspaceSolved[body.slug] = {
        solvedAt: new Date().toISOString(),
        runtimeMs: body.details?.runtime_ms || body.details?.runtimeMs,
        beatsPct: body.details?.beats_runtime_pct || body.details?.beatsPct,
        difficulty: body.details?.difficulty || "",
        title: body.details?.title || "",
      };
    }
    data = { success: true, slug: body?.slug, solvedProblems: { ...demoWorkspaceSolved } };
  }
  // 5. Academics & VTOP
  else if (pathOnly === "/api/academics/profile") {
    data = { academic: DEMO_ACADEMIC_PROFILE };
  } else if (pathOnly === "/api/academics/calculate-target" && method === "post") {
    const curr = Number(body?.currentCgpa ?? 8.85);
    const done = Number(body?.completedSemesters ?? 6);
    const total = Number(body?.totalSemesters ?? 8);
    const target = Number(body?.targetCgpa ?? 9.0);
    const rem = Math.max(0, total - done);
    const requiredSgpa = rem > 0 ? Number(((target * total - curr * done) / rem).toFixed(2)) : curr;
    data = {
      currentCgpa: curr,
      completedSemesters: done,
      totalSemesters: total,
      remainingSemesters: rem,
      targetCgpa: target,
      requiredAverageSgpa: requiredSgpa,
      isAchievable: requiredSgpa <= 10.0,
      statusMessage:
        rem <= 0
          ? "All semesters completed."
          : requiredSgpa <= 10.0
          ? `Average ${requiredSgpa.toFixed(2)} SGPA across remaining ${rem} semesters to reach ${target.toFixed(2)} CGPA.`
          : `Requires ${requiredSgpa.toFixed(2)} SGPA (>10.0 cap) across remaining ${rem} semesters.`,
    };
  } else if (pathOnly === "/api/academics/eligibility") {
    const companies = [
      { company: "Google", tier: "Tier-1 Product", avgPackageLpa: 45, minCgpa: 7.5, minTenthPct: 75, minTwelfthPct: 75 },
      { company: "Microsoft", tier: "Tier-1 Product", avgPackageLpa: 44, minCgpa: 7.5, minTenthPct: 75, minTwelfthPct: 75 },
      { company: "Amazon", tier: "Tier-1 Product", avgPackageLpa: 40, minCgpa: 7.0, minTenthPct: 70, minTwelfthPct: 70 },
      { company: "Atlassian", tier: "Tier-1 Product", avgPackageLpa: 52, minCgpa: 7.5, minTenthPct: 75, minTwelfthPct: 75 },
      { company: "DE Shaw", tier: "Tier-1 Product", avgPackageLpa: 58, minCgpa: 8.5, minTenthPct: 80, minTwelfthPct: 80 },
      { company: "Visa", tier: "FinTech Core", avgPackageLpa: 32, minCgpa: 7.5, minTenthPct: 75, minTwelfthPct: 75 },
      { company: "Razorpay", tier: "FinTech Startup", avgPackageLpa: 30, minCgpa: 7.0, minTenthPct: 70, minTwelfthPct: 70 },
      { company: "PayPal", tier: "FinTech Core", avgPackageLpa: 31, minCgpa: 7.5, minTenthPct: 75, minTwelfthPct: 75 },
      { company: "Nvidia", tier: "Tier-1 Hardware / AI", avgPackageLpa: 36, minCgpa: 8.0, minTenthPct: 80, minTwelfthPct: 80 },
      { company: "SAP Labs", tier: "Enterprise Tech", avgPackageLpa: 18, minCgpa: 7.5, minTenthPct: 70, minTwelfthPct: 70 },
    ].map((c) => ({
      company: c.company,
      tier: c.tier,
      avgPackageLpa: c.avgPackageLpa,
      status: "Eligible",
      isEligible: true,
      isBorderline: false,
      criteria: {
        minCgpa: c.minCgpa,
        preferredCgpa: c.minCgpa + 0.5,
        minTenthPct: c.minTenthPct,
        minTwelfthPct: c.minTwelfthPct,
        maxActiveBacklogs: 0,
        allowedBranches: ["CSE", "IT", "ECE"],
      },
      userValues: {
        cgpa: 8.85,
        tenth: 93.4,
        twelfth: 91.2,
        activeBacklogs: 0,
        branch: "Computer Science & Engineering",
      },
      passFlags: { cgpa: true, tenth: true, twelfth: true, backlogs: true, branch: true },
      gaps: [],
      notes: `Standard campus cutoff verified for ${c.company}. Zero active backlogs satisfied.`,
    }));
    data = {
      totalEvaluated: companies.length,
      eligibleCount: companies.length,
      borderlineCount: 0,
      ineligibleCount: 0,
      eligibilityRatePct: 100,
      companies,
    };
  } else if (pathOnly === "/api/vtop/profile") {
    data = {
      success: true,
      connected: true,
      vtop: {
        regNo: "22BCE0142 (Sample)",
        studentName: "Aarav Sharma",
        program: "B.Tech. Computer Science & Engineering",
        campus: "VIT Vellore",
        currentCgpa: 8.85,
        cgpa: 8.85,
        totalCreditsEarned: 132,
        totalCredits: 132,
        activeBacklogs: 0,
        historyOfBacklogs: 0,
        syncStatus: "synced",
        activeSemesterId: demoVtopActiveSemesterId,
        availableSemesters: DEMO_ACADEMIC_PROFILE.semesters.slice(0, 6).map((s) => ({
          id: s.semesterId,
          name: s.semesterName,
        })),
        lastSyncedAt: new Date().toISOString(),
        semesters: DEMO_ACADEMIC_PROFILE.semesters.slice(0, 6),
      },
    };
  } else if (pathOnly.startsWith("/api/vtop/semesters/")) {
    data = { success: true, courses: DEMO_SEMESTER_COURSES };
  } else if (pathOnly === "/api/vtop/active-semester" && method === "put") {
    if (body?.semesterId) demoVtopActiveSemesterId = body.semesterId;
    data = { success: true, activeSemesterId: demoVtopActiveSemesterId };
  } else if (pathOnly === "/api/vtop/course-update" && method === "put") {
    data = { success: true, message: "Course attendance/marks updated in Demo preview." };
  } else if (pathOnly === "/api/vtop/placement-impact") {
    data = {
      success: true,
      cgpa: 8.85,
      activeBacklogs: 0,
      tierUnlockSummary: "Eligible for 36/36 campus benchmarks including Super Dream.",
    };
  } else if (pathOnly === "/api/vtop/sync" || pathOnly === "/api/vtop/live-login") {
    data = {
      success: true,
      message: "Sample VTOP academic profile loaded (Sign in for live campus portal sync).",
      vtop: {
        regNo: body?.username || "22BCE0142 (Sample)",
        studentName: "Aarav Sharma",
        program: "B.Tech. Computer Science & Engineering",
        campus: "VIT Vellore",
        currentCgpa: 8.85,
        cgpa: 8.85,
        totalCreditsEarned: 132,
        activeBacklogs: 0,
        syncStatus: "synced",
        activeSemesterId: demoVtopActiveSemesterId,
        semesters: DEMO_ACADEMIC_PROFILE.semesters.slice(0, 6),
      },
    };
  } else if (pathOnly === "/api/vtop/live-captcha") {
    data = {
      success: false,
      demoMode: true,
      message: "Live VTOP portal CAPTCHA requires a signed-in session connected to campus/VTOP network. Sample VTOP data is already preloaded in Demo Mode.",
    };
  }
  // 6. Recommendations, Roadmap, Milestones, Progress, Arena
  else if (pathOnly === "/api/recommendations/next-actions") {
    data = { recommendations: [], streakDays: 6, completedTaskIds: Array.from(demoCompletedActions) };
  } else if (pathOnly === "/api/recommendations/complete-task") {
    if (body?.taskId) demoCompletedActions.add(body.taskId);
    data = { success: true };
  } else if (pathOnly === "/api/roadmap" || pathOnly === "/api/roadmap/generate") {
    data = {
      ...DEMO_ROADMAP,
      phases: DEMO_ROADMAP.phases.map((p) => ({
        ...p,
        weeks: p.weeks.map((w) => ({
          ...w,
          tasks: w.tasks.map((t) => ({ ...t, completed: demoCompletedRoadmapTasks.has(t.id) })),
        })),
      })),
    };
  } else if (pathOnly === "/api/roadmap/toggle-task") {
    const id = body?.taskId;
    if (id) {
      if (demoCompletedRoadmapTasks.has(id)) demoCompletedRoadmapTasks.delete(id);
      else demoCompletedRoadmapTasks.add(id);
    }
    data = { success: true };
  } else if (pathOnly === "/api/milestones") {
    data = {
      totalXp: 1450,
      currentTier: "Gold",
      milestones: [
        { id: "m-1", title: "DSA Momentum: 300+ Solved", category: "dsa", tier: "Gold", xpReward: 400, unlocked: true, claimed: true, icon: "Code2", description: "Solved 312 algorithmic problems across arrays, trees, graphs, and DP." },
        { id: "m-2", title: "Live Production Builder", category: "projects", tier: "Gold", xpReward: 350, unlocked: true, claimed: true, icon: "Terminal", description: "Published verified GitHub repos with live deployment links." },
        { id: "m-3", title: "ATS Benchmark 85+", category: "resume", tier: "Silver", xpReward: 250, unlocked: true, claimed: false, icon: "FileCheck", description: "Achieved 86/100 quantified ATS score." },
        { id: "m-4", title: "Zero-Backlog 8.5+ CGPA", category: "academics", tier: "Platinum", xpReward: 450, unlocked: true, claimed: true, icon: "GraduationCap", description: "Maintained 8.85 CGPA across 6 semesters." },
      ],
    };
  } else if (pathOnly.startsWith("/api/milestones/claim/")) {
    data = { success: true, claimed: true };
  } else if (pathOnly === "/api/progress/analytics" || pathOnly === "/api/progress/history") {
    const baseActivities = [
      { id: "act-1", title: "Completed Shortest Path Graph Drill", type: "dsa_solved", minutes: 55, xp: 40, createdAt: new Date().toISOString() },
      { id: "act-2", title: "Optimized Resume Action Verbs (ATS 86)", type: "resume_audit", minutes: 30, xp: 30, createdAt: new Date().toISOString() },
    ];
    const timeline = [
      { date: "Nov 10", overallScore: 68, dsaScore: 66, projectScore: 74, resumeScore: 72, interviewScore: 65 },
      { date: "Nov 17", overallScore: 73, dsaScore: 72, projectScore: 78, resumeScore: 79, interviewScore: 70 },
      { date: "Nov 24", overallScore: 77, dsaScore: 78, projectScore: 80, resumeScore: 84, interviewScore: 74 },
      { date: "Dec 01", overallScore: 81, dsaScore: 82, projectScore: 82, resumeScore: 86, interviewScore: 79 },
    ];
    data =
      pathOnly === "/api/progress/history"
        ? { snapshots: timeline, weeklyVelocityPct: 12, monthlyVelocityPct: 18 }
        : {
            streakDays: 6,
            dailyStreak: 6,
            totalXp: 1450 + demoExtraActivities.reduce((a, b) => a + (b.xp || 0), 0),
            weeklyMinutes: 420 + demoExtraActivities.reduce((a, b) => a + (b.minutes || 0), 0),
            weeklyVelocityPct: 12,
            monthlyVelocityPct: 18,
            timeline,
            snapshots: timeline,
            recentActivities: [...demoExtraActivities, ...baseActivities],
          };
  } else if (pathOnly === "/api/progress/log-activity" && method === "post") {
    const entry = {
      id: `act-${Date.now()}`,
      title: body?.title || "Completed placement activity",
      type: body?.type || "study",
      minutes: Number(body?.studyMinutes || 30),
      xp: Number(body?.xp || 25),
      createdAt: new Date().toISOString(),
    };
    demoExtraActivities.unshift(entry);
    data = { success: true, activity: entry };
  } else if (pathOnly === "/api/arena/challenges") {
    data = {
      challenges: [
        { id: "chal-dp-sprint", title: "Sprint: 5 Medium Dynamic Programming Problems", description: "Solve 5 DP questions before Sunday.", category: "dsa", xpReward: 300, targetCount: 5, currentProgress: 3, unit: "problems", badgeReward: "DP Sprint Ace", icon: "Cpu", endsInDays: 4, enrolled: demoEnrolledChallenges.has("chal-dp-sprint") },
        { id: "chal-ats-polish", title: "ATS Polish: Achieve 85%+ AI Resume ATS Score", description: "Refine resume bullets with quantified metrics.", category: "resume", xpReward: 200, targetCount: 1, currentProgress: 1, unit: "audit", badgeReward: "ATS Terminator", icon: "FileCheck", endsInDays: 5, enrolled: demoEnrolledChallenges.has("chal-ats-polish") },
      ],
    };
  } else if (/^\/api\/arena\/challenges\/[^/]+\/(enroll|join)$/.test(pathOnly)) {
    const chalId = pathOnly.split("/")[4];
    if (chalId) demoEnrolledChallenges.add(chalId);
    data = { success: true, challengeId: chalId, message: "Enrolled in challenge (Demo preview)!" };
  } else if (pathOnly === "/api/arena/squads/my-squad") {
    data = demoSquad;
  } else if (pathOnly === "/api/arena/squads/create" && method === "post") {
    demoSquad = {
      name: body?.name || "Custom Demo Squad",
      description: body?.description || "Placement sprint squad",
      code: "VIT-NEW9",
      targetTier: body?.targetTier || "Tier-1",
      aggregateReadiness: 81,
      members: [{ userId: "demo-user-1", name: "Aarav Sharma (Demo)", readinessScore: 81, streak: 6 }],
      messages: [],
    };
    data = demoSquad;
  } else if (pathOnly === "/api/arena/squads/join" && method === "post") {
    demoSquad = {
      ...demoSquad,
      code: (body?.code || "VIT-DEMO1").toUpperCase(),
    };
    data = demoSquad;
  } else if (pathOnly === "/api/arena/squads/message" && method === "post") {
    const msg = {
      senderId: "demo-user-1",
      senderName: "Aarav Sharma (Demo)",
      text: body?.text || "",
      type: body?.type || "chat",
      createdAt: new Date().toISOString(),
    };
    demoSquad = {
      ...demoSquad,
      messages: [msg, ...(demoSquad.messages || [])],
    };
    data = { success: true, message: msg };
  } else if (pathOnly === "/api/arena/leaderboard") {
    data = {
      leaderboard: [
        { rank: 1, name: "Aarav Sharma (Demo)", college: "VIT Vellore", targetRole: "SDE · Microsoft", problemsSolved: 312, streakDays: 14, readinessScore: 81, isCurrentUser: true },
        { rank: 2, name: "Ananya Nair (Sample)", college: "VIT Vellore", targetRole: "Backend · Amazon", problemsSolved: 285, streakDays: 11, readinessScore: 78 },
        { rank: 3, name: "Rohan Verma (Sample)", college: "VIT Chennai", targetRole: "Full Stack · Atlassian", problemsSolved: 240, streakDays: 9, readinessScore: 74 },
      ],
    };
  }
  // 7. Resume & Jobs & Behavioral
  else if (pathOnly === "/api/resume/latest") {
    data = {
      success: true,
      name: "Aarav Sharma (Sample)",
      email: "aarav.sharma.demo@vitstudent.ac.in",
      targetRole: "Software Development Engineer (SDE)",
      resumeScore: demoResumeState.resumeScore,
      resumeText: demoResumeState.resumeText,
      resumeAnalysis: demoResumeState.resumeAnalysis,
      updatedAt: new Date().toISOString(),
    };
  } else if (pathOnly === "/api/jobs" || pathOnly === "/api/jobs/recommendations") {
    const queryStr = rawUrl.includes("?") ? rawUrl.split("?")[1] : "";
    const qs = new URLSearchParams(queryStr);
    const searchQ = (qs.get("search") || "").toLowerCase().trim();
    const cat = qs.get("category") || "all";
    const workFilter = qs.get("workMode") || "ALL";
    const baseJobs = [
      { _id: "job-1", title: "Software Engineer I (University Grad)", company: "Microsoft", location: "Hyderabad / Bengaluru", workMode: "Hybrid", employmentType: "Full-time", salaryMinLpa: 28, salaryMaxLpa: 44, skills: ["Java", "Python", "System Design", "React", "Docker"], matchScore: 86, fitStatus: "Best Fit", calibrated: true, applyUrl: "https://careers.microsoft.com" },
      { _id: "job-2", title: "SDE Intern (Backend Systems)", company: "Razorpay", location: "Bengaluru", workMode: "On-site", employmentType: "Internship", salaryMinLpa: 12, salaryMaxLpa: 18, skills: ["Node.js", "MongoDB", "Docker", "Git"], matchScore: 84, fitStatus: "Best Fit", calibrated: true, applyUrl: "https://razorpay.com/jobs" },
      { _id: "job-3", title: "Software Engineer, University Graduate", company: "Google", location: "Bengaluru / Hyderabad", workMode: "Hybrid", employmentType: "Full-time", salaryMinLpa: 32, salaryMaxLpa: 48, skills: ["DSA", "Java", "Python", "Distributed Systems"], matchScore: 78, fitStatus: "Good Match", calibrated: true, applyUrl: "https://careers.google.com" },
      { _id: "job-4", title: "Software Engineer (Full Stack)", company: "Atlassian", location: "Bengaluru", workMode: "Remote", employmentType: "Full-time", salaryMinLpa: 36, salaryMaxLpa: 52, skills: ["React", "TypeScript", "Java", "System Design"], matchScore: 82, fitStatus: "Best Fit", calibrated: true, applyUrl: "https://atlassian.com/company/careers" },
      { _id: "job-5", title: "Platform Infrastructure Engineer", company: "PhonePe", location: "Bengaluru", workMode: "On-site", employmentType: "Full-time", salaryMinLpa: 24, salaryMaxLpa: 35, skills: ["Java", "Kafka", "Kubernetes", "Redis"], matchScore: 69, fitStatus: "Stretch Role", calibrated: true, applyUrl: "https://phonepe.com/careers" },
    ].map((j) => ({ ...j, isSaved: demoSavedJobs.has(j._id) }));

    const filtered = baseJobs.filter((j) => {
      if (searchQ && !(`${j.title} ${j.company} ${j.skills.join(" ")}`).toLowerCase().includes(searchQ)) return false;
      if (workFilter !== "ALL" && j.workMode.toLowerCase() !== workFilter.toLowerCase()) return false;
      if (cat === "best_fit" && (j.matchScore ?? 0) < 80) return false;
      if (cat === "stretch" && (j.matchScore ?? 0) >= 80) return false;
      if (cat === "internships" && j.employmentType !== "Internship") return false;
      if (cat === "remote" && j.workMode !== "Remote") return false;
      if (cat === "saved" && !j.isSaved) return false;
      return true;
    });

    data = {
      success: true,
      jobs: filtered,
      total: filtered.length,
      meta: {
        targetCompany: "Microsoft",
        targetRole: "Software Development Engineer (SDE)",
        savedCount: demoSavedJobs.size,
        userReadiness: SAMPLE_CANDIDATE_SNAPSHOT.readiness.overallScore,
      },
    };
  } else if (pathOnly.startsWith("/api/jobs/saved/") || pathOnly.startsWith("/api/jobs/toggle-save/")) {
    const jobId = decodeURIComponent(pathOnly.split("/").pop() || "");
    if (jobId) {
      if (demoSavedJobs.has(jobId)) demoSavedJobs.delete(jobId);
      else demoSavedJobs.add(jobId);
    }
    data = {
      success: true,
      isSaved: demoSavedJobs.has(jobId),
      savedCount: demoSavedJobs.size,
    };
  } else if (pathOnly === "/api/jobs/seed") {
    data = { success: true, message: "Sample job listings already active in Demo Mode." };
  } else if (pathOnly === "/api/users/behavioral-stories") {
    if (method === "post" && body?.title) {
      const storyId = body.id || `story-${Date.now()}`;
      const saved = { ...body, id: storyId, updatedAt: new Date().toISOString() };
      const idx = demoBehavioralStories.findIndex((s) => s.id === storyId);
      if (idx >= 0) demoBehavioralStories[idx] = saved;
      else demoBehavioralStories = [saved, ...demoBehavioralStories];
      data = { success: true, stories: demoBehavioralStories, story: saved };
    } else {
      data = { success: true, stories: demoBehavioralStories };
    }
  } else if (pathOnly.startsWith("/api/users/behavioral-stories/") && method === "delete") {
    const deleteId = decodeURIComponent(pathOnly.split("/").pop() || "");
    demoBehavioralStories = demoBehavioralStories.filter((s) => s.id !== deleteId);
    data = { success: true, stories: demoBehavioralStories };
  } else if (pathOnly === "/api/users/behavioral-bookmarks") {
    if (method === "post" && body?.questionId !== undefined) {
      const qId = String(body.questionId);
      if (demoBehavioralBookmarks.has(qId)) demoBehavioralBookmarks.delete(qId);
      else demoBehavioralBookmarks.add(qId);
    }
    data = { success: true, bookmarks: Array.from(demoBehavioralBookmarks) };
  } else if (pathOnly === "/api/users/behavioral-practice") {
    if (method === "post" && body?.questionId !== undefined) {
      const qId = String(body.questionId);
      const score = body.score ?? 0;
      const ev = body.evaluation || {};
      demoBehavioralPractice[qId] = {
        score,
        timestamp: new Date().toISOString(),
        evaluationSummary: {
          verdict: ev.overall_verdict || (score >= 80 ? "Strong" : score >= 60 ? "Passable" : "Needs Improvement"),
          starScore: ev.star_compliance?.score,
          commScore: ev.communication?.overall_communication_score,
        },
      };
    }
    data = { success: true, history: { ...demoBehavioralPractice } };
  }
  // 8. Coach Session & Chat
  else if (pathOnly === "/api/coach/session") {
    data = {
      session: {
        messages: demoCoachMessages,
        onboardingStep: 6,
        isCompleted: true,
        extractedProfile: SAMPLE_CANDIDATE_SNAPSHOT.userProfile,
        connectedProfiles: { github: { connected: true }, leetcode: { connected: true }, vtop: { connected: true } },
        readinessSnapshot: SAMPLE_CANDIDATE_SNAPSHOT.readiness,
        profileCompletion: 100,
      },
      messages: demoCoachMessages,
      onboardingStep: 6,
      isCompleted: true,
      profileCompletion: 100,
    };
  } else if (pathOnly === "/api/coach/quick-suggestions") {
    data = {
      suggestions: [
        "What are my top 2 gaps for Microsoft SDE?",
        "How do I push my Graph & DP score past 8.5?",
        "Am I eligible for Super Dream campus drives?",
      ],
    };
  } else if (pathOnly === "/api/coach/message" && method === "post") {
    const userMsg = body?.message || body?.text || "Check my readiness";
    const assistantText =
      `### Coach Preview Analysis (Sample Profile)\n\n` +
      `Based on Aarav's calibrated signals (**Readiness: 81%**, **CGPA: 8.85**, **ATS: 86/100**, **GitHub: 82%**):\n` +
      `- **Top Gap 1 — Graphs & Shortest Path:** Currently \`7.2/10\` vs \`8.5/10\` target (\`-1.3\`). Focus on Dijkstra, Topological Sort, and Union-Find.\n` +
      `- **Top Gap 2 — Dynamic Programming:** Currently \`7.4/10\` vs \`8.5/10\` target (\`-1.1\`). Complete 5 medium 2D-DP patterns.\n\n` +
      `[Open Gap Dashboard](/app) · [Practice Graphs & DP](/app/dsa)`;

    const demoToolCalls = [
      {
        name: "get_placement_readiness",
        args: { targetCompany: "Microsoft", targetRole: "Software Development Engineer (SDE)" },
        status: "SUCCESS",
        summary: "Calculated 7-Dimension Readiness: 81/100 (Interview Ready · High Confidence)",
      },
      {
        name: "get_company_gap_analysis",
        args: { targetCompany: "Microsoft" },
        status: "SUCCESS",
        summary: "Analyzed level gaps across GitHub API, LeetCode GraphQL, ATS Engine, and VTOP Sync",
      },
    ];

    const demoActionCards = [
      { label: "Open Gap Dashboard", url: "/app", type: "general" },
      { label: "Practice Graphs & DP", url: "/app/dsa", type: "dsa" },
    ];

    demoCoachMessages = [
      ...demoCoachMessages,
      { sender: "user", role: "user", text: userMsg, content: userMsg, timestamp: new Date().toISOString() },
      {
        sender: "coach",
        role: "assistant",
        text: assistantText,
        content: assistantText,
        metadata: {
          toolCalls: demoToolCalls,
          actionCards: demoActionCards,
          modelUsed: "gemini-3.5-flash (demo)",
        },
        timestamp: new Date().toISOString(),
      },
    ];
    data = {
      session: { messages: demoCoachMessages },
      messages: demoCoachMessages,
      latestReply: assistantText,
      reply: assistantText,
      toolCalls: demoToolCalls,
      actionCards: demoActionCards,
      modelUsed: "gemini-3.5-flash (demo)",
      readinessSnapshot: SAMPLE_CANDIDATE_SNAPSHOT.readiness,
    };
  } else if (pathOnly === "/api/coach/clear-chat") {
    demoCoachMessages = [demoCoachMessages[0]];
    data = {
      success: true,
      message: "Chat history cleared",
      session: { messages: demoCoachMessages },
    };
  } else if (pathOnly === "/api/coach/apply-onboarding" || pathOnly === "/api/coach/apply-profile") {
    data = {
      success: true,
      onboardingCompleted: true,
      extractedProfile: SAMPLE_CANDIDATE_SNAPSHOT.userProfile,
      readinessSnapshot: SAMPLE_CANDIDATE_SNAPSHOT.readiness,
    };
  } else if (pathOnly === "/api/coach/connect-github") {
    demoGithubUsername = body?.username || demoGithubUsername;
    demoGithubConnected = true;
    data = { success: true, connected: true, profile: buildDemoGithubProfile(demoGithubUsername) };
  } else if (pathOnly === "/api/coach/connect-leetcode") {
    demoLeetcodeUsername = body?.username || demoLeetcodeUsername;
    demoLeetcodeConnected = true;
    data = { success: true, connected: true, profile: buildDemoLeetcodeProfile(demoLeetcodeUsername) };
  } else if (pathOnly === "/api/coach/connect-vtop") {
    data = { success: true, connected: true, message: "Sample VTOP synced in Coach preview." };
  } else if (pathOnly === "/api/coach/save-resume-analysis") {
    demoResumeState = {
      resumeScore: body?.resumeScore ?? demoResumeState.resumeScore,
      resumeText: body?.resumeText ?? demoResumeState.resumeText,
      resumeAnalysis: body?.resumeAnalysis ?? demoResumeState.resumeAnalysis,
    };
    data = {
      success: true,
      resumeScore: demoResumeState.resumeScore,
      resumeAnalysis: demoResumeState.resumeAnalysis,
    };
  } else if (pathOnly === "/api/consult/consultants") {
    const qStr = rawUrl.includes("?") ? rawUrl.split("?")[1] : "";
    const qp = new URLSearchParams(qStr);
    const cat = qp.get("category") || "ALL";
    const mode = qp.get("mode") || "ALL";
    const alumniOnly = qp.get("alumniOnly") === "true";
    const search = (qp.get("search") || "").trim().toLowerCase();

    const filtered = DEMO_CONSULTANTS.filter((c) => {
      if (cat !== "ALL" && c.roleCategory !== cat) return false;
      if (mode !== "ALL" && !(c.modeSupported || []).includes(mode)) return false;
      if (alumniOnly && !c.isAlumni) return false;
      if (search) {
        const blob = [c.name, c.headline, c.company, c.roleCategory, ...(c.specialties || [])]
          .join(" ")
          .toLowerCase();
        if (!blob.includes(search)) return false;
      }
      return true;
    }).map((c) => ({
      ...c,
      firstChatEligible: demoConsultFreeRemaining > 0,
    }));

    data = {
      consultants: filtered,
      quota: {
        freeChatsRemaining: demoConsultFreeRemaining,
        proCredits: 0,
        firstChatFree: demoConsultFreeRemaining > 0,
      },
      candidateSnapshot: {
        targetRole: "Software Development Engineer (SDE)",
        targetCompany: "Microsoft",
        cgpa: 8.64,
        resumeScore: 84,
        leetcodeSolved: 312,
        githubRepos: 18,
        overallReadinessScore: 81,
        topGaps: ["system_design", "resume"],
      },
    };
  } else if (pathOnly === "/api/consult/my") {
    data = {
      quota: {
        freeChatsRemaining: demoConsultFreeRemaining,
        proCredits: 0,
        firstChatFree: demoConsultFreeRemaining > 0,
      },
      consultations: demoConsultations,
      candidateSnapshot: {
        targetRole: "Software Development Engineer (SDE)",
        targetCompany: "Microsoft",
        overallReadinessScore: 81,
        topGaps: ["system_design", "resume"],
      },
    };
  } else if (pathOnly === "/api/consult/brief-preview") {
    const mentor =
      DEMO_CONSULTANTS.find((c) => c._id === body?.consultantId || c.slug === body?.consultantId) ||
      DEMO_CONSULTANTS[0];
    data = {
      consultantSlug: mentor.slug,
      consultantName: mentor.name,
      topic: body?.topic || "Career Strategy",
      readinessSnapshot: {
        targetRole: "Software Development Engineer (SDE)",
        targetCompany: "Microsoft",
        cgpa: 8.64,
        resumeScore: 84,
        leetcodeSolved: 312,
        githubRepos: 18,
        overallReadinessScore: 81,
        topGaps: ["system_design", "resume"],
      },
      suggestedQuestions: mentor.sampleStarterPrompts || [
        "Which system design or LLD gap matters most before Microsoft SDE loops?",
      ],
    };
  } else if (pathOnly === "/api/consult/chat") {
    const mentor =
      DEMO_CONSULTANTS.find((c) => c._id === body?.consultantId || c.slug === body?.consultantId) ||
      DEMO_CONSULTANTS[0];
    const msgText = String(body?.message || "").trim();
    const existing = demoConsultations.find(
      (c) => c.consultantSlug === mentor.slug && c.sessionType === "advisor_chat" && c.status === "active_chat"
    );
    const promoValid = String(body?.promoCode || "").trim().toUpperCase() === "CAMPUS100";

    if (!existing && demoConsultFreeRemaining <= 0 && !promoValid && !body?.confirmProPass) {
      return Promise.reject({
        response: {
          status: 402,
          data: {
            message: "Free introductory chat already used. Apply Pro Pass or enter promo code CAMPUS100.",
            requiresUpgrade: true,
            listPriceInr: mentor.liveCallPriceInr || 499,
            promoHint: "CAMPUS100",
          },
        },
      });
    }

    const mentorReply = `Reviewed your Readiness Brief (81/100 score, 312 LeetCode solved, targeting Microsoft SDE).\n\nKey advice from ${mentor.company}:\n• Focus on **${mentor.specialties[0]}** this week — turn your distributed-task-queue into a benchmarked LLD/scale walkthrough.\n• Quantify p95/throughput trade-offs cleanly in your opening 90-second project pitch.`;

    if (!existing) {
      const usedFree = demoConsultFreeRemaining > 0;
      if (usedFree) demoConsultFreeRemaining = 0;
      const newThread = {
        _id: `demo-chat-${Date.now()}`,
        consultantSlug: mentor.slug,
        consultantSnapshot: {
          name: mentor.name,
          headline: mentor.headline,
          company: mentor.company,
          roleCategory: mentor.roleCategory,
          avatarInitials: mentor.avatarInitials,
          sessionDurationMins: mentor.sessionDurationMins,
        },
        sessionType: "advisor_chat",
        topic: body?.topic || "Career Strategy",
        status: "active_chat",
        pricingTier: usedFree ? "first_chat_free" : promoValid ? "promo_unlock" : "pro_pass",
        listPriceInr: mentor.liveCallPriceInr,
        discountInr: usedFree || promoValid ? mentor.liveCallPriceInr : 0,
        finalPriceInr: usedFree || promoValid ? 0 : mentor.liveCallPriceInr,
        messages: [
          { sender: "student", content: msgText },
          { sender: "consultant", content: mentorReply },
        ],
        actionItems: [
          {
            title: `Apply ${mentor.name}'s ${mentor.specialties[0]} benchmark framing to your top repo`,
            category: "projects",
            syncedToRoadmap: false,
          },
        ],
      };
      demoConsultations = [newThread, ...demoConsultations];
      data = {
        consultation: newThread,
        quota: { freeChatsRemaining: demoConsultFreeRemaining, proCredits: 0, firstChatFree: demoConsultFreeRemaining > 0 },
      };
    } else {
      existing.messages = [
        ...(existing.messages || []),
        { sender: "student", content: msgText },
        { sender: "consultant", content: mentorReply },
      ];
      data = {
        consultation: existing,
        quota: { freeChatsRemaining: demoConsultFreeRemaining, proCredits: 0, firstChatFree: demoConsultFreeRemaining > 0 },
      };
    }
  } else if (pathOnly === "/api/consult/book") {
    const mentor =
      DEMO_CONSULTANTS.find((c) => c._id === body?.consultantId || c.slug === body?.consultantId) ||
      DEMO_CONSULTANTS[0];
    const isLive = body?.sessionType !== "async_review";
    const listPrice = isLive ? mentor.liveCallPriceInr : mentor.asyncAuditPriceInr;
    const usedFree = demoConsultFreeRemaining > 0;
    const promoValid = String(body?.promoCode || "").trim().toUpperCase() === "CAMPUS100";
    if (usedFree) demoConsultFreeRemaining = 0;

    const created = {
      _id: `demo-book-${Date.now()}`,
      consultantSlug: mentor.slug,
      consultantSnapshot: {
        name: mentor.name,
        headline: mentor.headline,
        company: mentor.company,
        roleCategory: mentor.roleCategory,
        avatarInitials: mentor.avatarInitials,
        sessionDurationMins: mentor.sessionDurationMins,
      },
      sessionType: isLive ? "live_call" : "async_review",
      topic: body?.topic || "Career Strategy",
      status: isLive ? "scheduled" : "awaiting_review",
      pricingTier: usedFree ? "first_chat_free" : promoValid ? "promo_unlock" : "pro_pass",
      listPriceInr: listPrice,
      discountInr: usedFree || promoValid ? listPrice : 0,
      finalPriceInr: usedFree || promoValid ? 0 : listPrice,
      scheduledDate: isLive ? body?.scheduledDate || "Tomorrow" : "Within 48 hrs",
      timeSlot: isLive ? body?.timeSlot || "07:30 PM IST" : "Async Turnaround",
      meetingUrl: isLive ? `https://meet.jit.si/getplaced-consult-demo-${Date.now().toString(36)}` : "",
      artifactUrl: body?.artifactUrl || "",
      studentNotes: body?.studentNotes || "",
      actionItems: [
        {
          title: `Prepare 2 concrete ${mentor.specialties[0]} architecture questions`,
          category: "system_design",
          syncedToRoadmap: false,
        },
      ],
    };
    demoConsultations = [created, ...demoConsultations];
    data = {
      consultation: created,
      quota: { freeChatsRemaining: demoConsultFreeRemaining, proCredits: 0, firstChatFree: demoConsultFreeRemaining > 0 },
    };
  } else if (pathOnly.startsWith("/api/consult/") && pathOnly.endsWith("/sync-actions")) {
    const id = pathOnly.replace("/api/consult/", "").replace("/sync-actions", "");
    let syncedCount = 0;
    let updated = null;
    demoConsultations = demoConsultations.map((c) => {
      if (c._id !== id) return c;
      const items = (c.actionItems || []).map((item) => {
        if (!item.syncedToRoadmap) syncedCount += 1;
        return { ...item, syncedToRoadmap: true };
      });
      updated = { ...c, actionItems: items };
      return updated;
    });
    data = { syncedCount, consultation: updated };
  } else if (pathOnly.startsWith("/api/consult/") && method === "patch") {
    const id = pathOnly.replace("/api/consult/", "");
    let updated = null;
    demoConsultations = demoConsultations.map((c) => {
      if (c._id !== id) return c;
      if (body?.action === "cancel") {
        updated = { ...c, status: "cancelled" };
      } else if (body?.action === "complete") {
        updated = {
          ...c,
          status: "completed",
          mentorFeedback:
            c.mentorFeedback ||
            `${c.consultantSnapshot?.name} review completed: Crisp fundamentals; focus on quantified latency & 10 timed system problems over the next 2 weeks.`,
        };
      } else {
        updated = c;
      }
      return updated;
    });
    data = { consultation: updated };
  } else if (pathOnly === "/api/consult/apply-mentor") {
    data = {
      success: true,
      message: `Thank you ${body?.name || "Mentor"}! Your application is queued in Demo Mode.`,
    };
  }

  if (data === null) {
    data = { success: true, demoPreview: true };
  }

  return Promise.resolve({
    data,
    status: 200,
    statusText: "OK (Demo Preview)",
    headers: { "x-getplaced-demo": "true" },
    config,
  });
}
