import mongoose from "mongoose";
import Consultant from "../models/consultantModel.js";
import Consultation from "../models/consultationModel.js";
import User from "../models/userModel.js";
import LeetCodeProfile from "../models/leetcodeProfileModel.js";
import GitHubProfile from "../models/githubProfileModel.js";
import Progress from "../models/progressModel.js";
import { SEED_CONSULTANTS } from "../data/consultantSeedData.js";
import { calculatePlacementReadiness } from "./readinessService.js";

const PROMO_FREE_PASS_CODE = "CAMPUS100";
const CONSULT_CHAT_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"];

/**
 * Ensures verified seed consultants exist in MongoDB on startup or when empty.
 */
export async function seedConsultantsIfNeeded() {
  if (mongoose.connection?.readyState !== 1) {
    return { success: false, message: "Database not connected" };
  }

  try {
    const existingCount = await Consultant.countDocuments();
    if (existingCount === 0) {
      await Consultant.insertMany(SEED_CONSULTANTS);
      return { success: true, count: SEED_CONSULTANTS.length, seeded: true };
    }
    return { success: true, count: existingCount, seeded: false };
  } catch (error) {
    console.error("Error checking/seeding consultants:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Loads all active consultants from MongoDB or the curated seed list fallback.
 */
async function loadActiveConsultants() {
  if (mongoose.connection?.readyState === 1) {
    try {
      let docs = await Consultant.find({ isActive: true }).lean();
      if (docs.length === 0) {
        await seedConsultantsIfNeeded();
        docs = await Consultant.find({ isActive: true }).lean();
      }
      if (docs.length > 0) return docs;
    } catch (error) {
      console.warn("Falling back to curated seed consultants:", error.message);
    }
  }
  return SEED_CONSULTANTS.map((item, idx) => ({ ...item, _id: `seed-${idx + 1}` }));
}

/**
 * Resolves a single consultant document by Mongo ID or slug.
 */
async function findConsultantByIdOrSlug(identifier) {
  if (!identifier) return null;
  const key = String(identifier).trim();

  if (mongoose.connection?.readyState === 1) {
    try {
      const query = mongoose.isValidObjectId(key) ? { _id: key } : { slug: key };
      const doc = await Consultant.findOne(query).lean();
      if (doc) return doc;
    } catch {
      // Fallback below
    }
  }

  const idx = SEED_CONSULTANTS.findIndex(
    (c, index) => c.slug === key || `seed-${index + 1}` === key
  );
  return idx >= 0 ? { ...SEED_CONSULTANTS[idx], _id: `seed-${idx + 1}` } : null;
}

/**
 * Builds candidate readiness metrics and weakest pillar tags for mentor matching.
 */
export async function buildCandidateTelemetrySnapshot(userId = null, existingUser = null) {
  let user = existingUser;
  let leetcode = null;
  let github = null;

  if (mongoose.connection?.readyState === 1 && userId && mongoose.isValidObjectId(userId)) {
    const [loadedUser, loadedLc, loadedGh] = await Promise.all([
      user ? Promise.resolve(user) : User.findById(userId).select("-password").lean(),
      LeetCodeProfile.findOne({ userId }).lean(),
      GitHubProfile.findOne({ userId }).lean(),
    ]);
    user = loadedUser;
    leetcode = loadedLc;
    github = loadedGh;
  }

  if (!user) {
    return {
      targetRole: "Software Engineer",
      targetCompany: "Tier-1 Product",
      cgpa: null,
      resumeScore: null,
      leetcodeSolved: 0,
      githubRepos: 0,
      overallReadinessScore: 55,
      topGaps: ["dsa", "system_design", "resume"],
      consultFreeChatsRemaining: 1,
      consultProCredits: 0,
    };
  }

  let overallReadinessScore = 60;
  try {
    const readiness = await calculatePlacementReadiness(user);
    if (Number.isFinite(readiness?.overallScore)) {
      overallReadinessScore = readiness.overallScore;
    }
  } catch {
    // Keep safe baseline if sub-profiles are incomplete
  }

  const leetcodeSolved = Number(leetcode?.totalSolved ?? user.leetcodeSolved ?? 0);
  const githubRepos = Number(github?.publicReposCount ?? user.githubRepos ?? 0);
  const resumeScore = user.resumeScore ?? null;
  const cgpa = user.cgpa ?? null;

  const gaps = [];
  if (leetcodeSolved < 120) gaps.push("dsa");
  if (githubRepos < 4) gaps.push("projects");
  if (resumeScore === null || resumeScore < 75) gaps.push("resume");
  if (cgpa !== null && cgpa < 7.8) gaps.push("academics");
  gaps.push("system_design");
  if (gaps.length < 3) gaps.push("hr");

  return {
    targetRole: user.targetJobRole || "Software Engineer",
    targetCompany: user.targetCompany || "Product Engineering",
    cgpa,
    resumeScore,
    leetcodeSolved,
    githubRepos,
    overallReadinessScore,
    topGaps: [...new Set(gaps)].slice(0, 4),
    consultFreeChatsRemaining:
      typeof user.consultFreeChatsRemaining === "number" ? user.consultFreeChatsRemaining : 1,
    consultProCredits: typeof user.consultProCredits === "number" ? user.consultProCredits : 0,
  };
}

/**
 * Scores how strongly a consultant matches a candidate's target role and readiness gaps.
 */
export function scoreConsultantMatch(consultant, telemetry) {
  const targetRole = String(telemetry?.targetRole || "").toLowerCase();
  const targetCompany = String(telemetry?.targetCompany || "").toLowerCase();
  const candidateGaps = new Set(telemetry?.topGaps || []);

  let score = 58;
  const matchReasons = [];

  const matchedGaps = (consultant.addressesGaps || []).filter((gap) => candidateGaps.has(gap));
  if (matchedGaps.length > 0) {
    score += Math.min(24, matchedGaps.length * 10);
    matchReasons.push(`Addresses your ${matchedGaps.slice(0, 2).join(" & ")} priority gap`);
  }

  const roleHit = (consultant.targetRoles || []).some((role) => {
    const normalized = role.toLowerCase();
    return targetRole && (targetRole.includes(normalized) || normalized.includes(targetRole));
  });
  if (roleHit) {
    score += 11;
    matchReasons.push(`Aligned with ${telemetry.targetRole}`);
  }

  if (targetCompany && consultant.company.toLowerCase().includes(targetCompany)) {
    score += 7;
    matchReasons.push(`Direct bar insight for ${consultant.company}`);
  }

  if (consultant.isAlumni && matchReasons.length < 3) {
    score += 4;
    matchReasons.push(`Campus Alumni (${consultant.almaMater})`);
  }

  if (matchReasons.length === 0) {
    matchReasons.push(`Specialized in ${consultant.specialties.slice(0, 2).join(" & ")}`);
  }

  return {
    matchScore: Math.min(98, Math.max(52, score)),
    matchReasons: matchReasons.slice(0, 3),
  };
}

/**
 * Computes transparent freemium/pro pricing with First-Chat-Free and promo handling.
 */
export function computeSessionPricing({
  consultant,
  sessionType = "live_call",
  freeChatsRemaining = 1,
  proCredits = 0,
  promoCode = "",
  confirmProPass = false,
  existingFreeThread = false,
}) {
  const isAsync = sessionType === "async_review";
  const listPriceInr = isAsync
    ? Number(consultant?.asyncAuditPriceInr ?? 299)
    : Number(consultant?.liveCallPriceInr ?? 499);

  if (existingFreeThread) {
    return {
      requiresUpgrade: false,
      pricingTier: "first_chat_free",
      listPriceInr,
      discountInr: listPriceInr,
      finalPriceInr: 0,
      consumesFreeQuota: false,
      consumesProCredit: false,
      promoCodeApplied: "",
    };
  }

  if (freeChatsRemaining > 0) {
    return {
      requiresUpgrade: false,
      pricingTier: "first_chat_free",
      listPriceInr,
      discountInr: listPriceInr,
      finalPriceInr: 0,
      consumesFreeQuota: true,
      consumesProCredit: false,
      promoCodeApplied: "",
    };
  }

  const normalizedPromo = String(promoCode || "").trim().toUpperCase();
  if (normalizedPromo === PROMO_FREE_PASS_CODE) {
    return {
      requiresUpgrade: false,
      pricingTier: "promo_unlock",
      listPriceInr,
      discountInr: listPriceInr,
      finalPriceInr: 0,
      consumesFreeQuota: false,
      consumesProCredit: false,
      promoCodeApplied: PROMO_FREE_PASS_CODE,
    };
  }

  if (proCredits > 0 || confirmProPass) {
    return {
      requiresUpgrade: false,
      pricingTier: "pro_pass",
      listPriceInr,
      discountInr: 0,
      finalPriceInr: listPriceInr,
      consumesFreeQuota: false,
      consumesProCredit: proCredits > 0,
      promoCodeApplied: "",
    };
  }

  return {
    requiresUpgrade: true,
    pricingTier: "pro_pass",
    listPriceInr,
    discountInr: 0,
    finalPriceInr: listPriceInr,
    consumesFreeQuota: false,
    consumesProCredit: false,
    promoCodeApplied: "",
  };
}

/**
 * Generates deterministic high-leverage pre-consult questions grounded in candidate telemetry.
 */
function buildFallbackQuestions(consultant, telemetry, topic) {
  const role = telemetry.targetRole || "Software Engineer";
  const resumeLabel =
    telemetry.resumeScore !== null ? `${telemetry.resumeScore}/100 ATS score` : "unscanned resume";

  return [
    `Given my ${telemetry.leetcodeSolved} LeetCode solved and ${githubReposLabel(telemetry.githubRepos)}, what is my biggest bottleneck for ${role} at ${telemetry.targetCompany}?`,
    `Focusing on ${topic}, how should I tighten my ${resumeLabel} and project framing before interviews?`,
    consultant.sampleStarterPrompts?.[0] ||
      `What 2-week action plan in ${consultant.specialties[0] || consultant.roleCategory} moves the needle fastest?`,
  ];
}

function githubReposLabel(count) {
  return `${count} GitHub repo${count === 1 ? "" : "s"}`;
}

/**
 * Optional Gemini text helper reusing backend-Node's active Gemini client and cascade.
 */
async function tryGeminiText(prompt) {
  const { getActiveAiClient } = await import("./geminiCoachEngine.js");
  const aiClient = getActiveAiClient();
  if (!aiClient) return null;

  for (const model of CONSULT_CHAT_MODELS) {
    try {
      const response = await aiClient.models.generateContent({
        model,
        contents: prompt,
      });
      const text = response?.text?.trim();
      if (text) return text;
    } catch {
      // Try next fallback model silently
    }
  }
  return null;
}

/**
 * Compiles the Pre-Consult Readiness Brief preview and smart starter questions.
 */
export async function generatePreConsultBrief(userId, consultantIdentifier, topic = "Career Strategy") {
  const [consultant, telemetry] = await Promise.all([
    findConsultantByIdOrSlug(consultantIdentifier),
    buildCandidateTelemetrySnapshot(userId),
  ]);

  if (!consultant) {
    throw new Error("Consultant not found");
  }

  const questions = buildFallbackQuestions(consultant, telemetry, topic);
  return {
    consultantSlug: consultant.slug,
    consultantName: consultant.name,
    topic,
    readinessSnapshot: {
      targetRole: telemetry.targetRole,
      targetCompany: telemetry.targetCompany,
      cgpa: telemetry.cgpa,
      resumeScore: telemetry.resumeScore,
      leetcodeSolved: telemetry.leetcodeSolved,
      githubRepos: telemetry.githubRepos,
      overallReadinessScore: telemetry.overallReadinessScore,
      topGaps: telemetry.topGaps,
    },
    suggestedQuestions: questions,
  };
}

/**
 * Lists and ranks consultants against optional filters and candidate readiness.
 */
export async function queryConsultants(filters = {}, userId = null, user = null) {
  const [consultants, telemetry] = await Promise.all([
    loadActiveConsultants(),
    buildCandidateTelemetrySnapshot(userId, user),
  ]);

  const category = String(filters.category || "ALL").trim();
  const mode = String(filters.mode || "ALL").trim();
  const search = String(filters.search || "").trim().toLowerCase();
  const alumniOnly = filters.alumniOnly === "true" || filters.alumniOnly === true;

  const enriched = consultants
    .filter((c) => {
      if (category !== "ALL" && c.roleCategory !== category) return false;
      if (mode !== "ALL" && !(c.modeSupported || []).includes(mode)) return false;
      if (alumniOnly && !c.isAlumni) return false;
      if (search) {
        const haystack = [c.name, c.headline, c.company, c.roleCategory, ...(c.specialties || [])]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    })
    .map((c) => {
      const { matchScore, matchReasons } = scoreConsultantMatch(c, telemetry);
      return {
        ...c,
        matchScore,
        matchReasons,
        firstChatEligible: telemetry.consultFreeChatsRemaining > 0,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || b.rating - a.rating);

  return {
    consultants: enriched,
    quota: {
      freeChatsRemaining: telemetry.consultFreeChatsRemaining,
      proCredits: telemetry.consultProCredits,
      firstChatFree: telemetry.consultFreeChatsRemaining > 0,
    },
    candidateSnapshot: telemetry,
  };
}

/**
 * Returns user quota, active advisor chat threads, and booked consultations.
 */
export async function getMyConsultations(userId) {
  const telemetry = await buildCandidateTelemetrySnapshot(userId);
  let consultations = [];

  if (mongoose.connection?.readyState === 1 && userId && mongoose.isValidObjectId(userId)) {
    consultations = await Consultation.find({ user: userId }).sort({ updatedAt: -1 }).lean();
  }

  return {
    quota: {
      freeChatsRemaining: telemetry.consultFreeChatsRemaining,
      proCredits: telemetry.consultProCredits,
      firstChatFree: telemetry.consultFreeChatsRemaining > 0,
    },
    consultations,
    candidateSnapshot: telemetry,
  };
}

/**
 * Generates an expert domain-grounded reply for the Advisor Chat drawer.
 */
async function buildConsultantChatReply(consultant, telemetry, studentMessage, topic) {
  const prompt = `You are ${consultant.name}, ${consultant.headline} at ${consultant.company} (${consultant.yearsExperience} yrs exp).
Respond to this student in a crisp, actionable, authentic 1:1 mentor tone (3-5 concise bullets or short paragraphs, no fluff).
Candidate verified telemetry: Target=${telemetry.targetRole} @ ${telemetry.targetCompany}, CGPA=${telemetry.cgpa ?? "N/A"}, ATS Resume=${telemetry.resumeScore ?? "N/A"}/100, LeetCode=${telemetry.leetcodeSolved} solved, GitHub=${telemetry.githubRepos} repos, Gaps=${(telemetry.topGaps || []).join(", ")}.
Topic: ${topic}.
Student message: "${studentMessage}"`;

  const aiReply = await tryGeminiText(prompt);
  if (aiReply) return aiReply;

  const focusArea = consultant.specialties[0] || consultant.roleCategory;
  const gapHint = telemetry.topGaps[0] || "system_design";
  return `Thanks for sharing your prep context (${telemetry.leetcodeSolved} LeetCode solved, ${telemetry.githubRepos} repos, targeting ${telemetry.targetRole} @ ${telemetry.targetCompany}).\n\nHere is how I'd approach your question from a ${consultant.company} bar:\n• Prioritize closing **${gapHint}** first — tighten one benchmarked ${focusArea} artifact this week.\n• Structure your proof around measurable latency, scale, or accuracy numbers rather than feature lists.\n• If you want a deeper 30-min teardown, book a 1:1 slot or share your artifact link in your brief.`;
}

/**
 * Starts or continues an Advisor Chat thread with First-Chat-Free quota enforcement.
 */
export async function startOrSendAdvisorChat(userId, payload = {}) {
  const { consultantId, message, topic = "Career Strategy", promoCode = "", confirmProPass = false } = payload;
  const trimmed = String(message || "").trim();
  if (!trimmed) throw new Error("Message cannot be empty");

  const [consultant, telemetry] = await Promise.all([
    findConsultantByIdOrSlug(consultantId),
    buildCandidateTelemetrySnapshot(userId),
  ]);
  if (!consultant) throw new Error("Consultant not found");

  let thread = await Consultation.findOne({
    user: userId,
    consultantSlug: consultant.slug,
    sessionType: "advisor_chat",
    status: "active_chat",
  });

  const pricing = computeSessionPricing({
    consultant,
    sessionType: "advisor_chat",
    freeChatsRemaining: telemetry.consultFreeChatsRemaining,
    proCredits: telemetry.consultProCredits,
    promoCode,
    confirmProPass,
    existingFreeThread: Boolean(thread),
  });

  if (pricing.requiresUpgrade) {
    const err = new Error("Free introductory chat already used. Apply Pro Pass or promo code to start a new mentor chat.");
    err.statusCode = 402;
    err.upgradePayload = {
      requiresUpgrade: true,
      listPriceInr: pricing.listPriceInr,
      promoHint: PROMO_FREE_PASS_CODE,
    };
    throw err;
  }

  const replyText = await buildConsultantChatReply(consultant, telemetry, trimmed, topic);

  if (!thread) {
    thread = await Consultation.create({
      user: userId,
      consultant: mongoose.isValidObjectId(consultant._id) ? consultant._id : null,
      consultantSlug: consultant.slug,
      consultantSnapshot: {
        name: consultant.name,
        headline: consultant.headline,
        company: consultant.company,
        roleCategory: consultant.roleCategory,
        avatarInitials: consultant.avatarInitials,
        sessionDurationMins: consultant.sessionDurationMins,
      },
      sessionType: "advisor_chat",
      topic,
      status: "active_chat",
      pricingTier: pricing.pricingTier,
      listPriceInr: pricing.listPriceInr,
      discountInr: pricing.discountInr,
      finalPriceInr: pricing.finalPriceInr,
      promoCodeApplied: pricing.promoCodeApplied,
      attachReadinessBrief: true,
      readinessSnapshot: telemetry,
      messages: [
        { sender: "student", content: trimmed },
        { sender: "consultant", content: replyText },
      ],
      actionItems: [
        {
          title: `Review ${consultant.name}'s ${consultant.specialties[0] || "mentor"} advice & apply to ${telemetry.targetRole} prep`,
          category: telemetry.topGaps[0] || "general",
          syncedToRoadmap: false,
        },
      ],
    });

    if (pricing.consumesFreeQuota) {
      await User.findByIdAndUpdate(userId, {
        $set: { consultFreeChatsRemaining: Math.max(0, telemetry.consultFreeChatsRemaining - 1) },
      });
    } else if (pricing.consumesProCredit) {
      await User.findByIdAndUpdate(userId, {
        $set: { consultProCredits: Math.max(0, telemetry.consultProCredits - 1) },
      });
    }
  } else {
    thread.messages.push(
      { sender: "student", content: trimmed },
      { sender: "consultant", content: replyText }
    );
    await thread.save();
  }

  const updatedQuota = await buildCandidateTelemetrySnapshot(userId);
  return {
    consultation: thread.toObject(),
    quota: {
      freeChatsRemaining: updatedQuota.consultFreeChatsRemaining,
      proCredits: updatedQuota.consultProCredits,
      firstChatFree: updatedQuota.consultFreeChatsRemaining > 0,
    },
  };
}

/**
 * Books a Live 1:1 Video Call or Async Portfolio Audit.
 */
export async function bookConsultation(userId, payload = {}) {
  const {
    consultantId,
    sessionType = "live_call",
    topic = "Career Strategy",
    scheduledDate = "",
    timeSlot = "",
    artifactUrl = "",
    studentNotes = "",
    agendaQuestions = [],
    attachReadinessBrief = true,
    promoCode = "",
    confirmProPass = false,
  } = payload;

  if (!["live_call", "async_review"].includes(sessionType)) {
    throw new Error("Invalid session type");
  }

  const [consultant, telemetry] = await Promise.all([
    findConsultantByIdOrSlug(consultantId),
    buildCandidateTelemetrySnapshot(userId),
  ]);
  if (!consultant) throw new Error("Consultant not found");

  const pricing = computeSessionPricing({
    consultant,
    sessionType,
    freeChatsRemaining: telemetry.consultFreeChatsRemaining,
    proCredits: telemetry.consultProCredits,
    promoCode,
    confirmProPass,
  });

  if (pricing.requiresUpgrade) {
    const err = new Error("Free introductory consult already redeemed. Confirm Pro Pass or enter promo code CAMPUS100.");
    err.statusCode = 402;
    err.upgradePayload = {
      requiresUpgrade: true,
      listPriceInr: pricing.listPriceInr,
      promoHint: PROMO_FREE_PASS_CODE,
    };
    throw err;
  }

  const slotFallback = consultant.availableSlots?.[0] || { dayLabel: "Tomorrow", timeSlot: "07:30 PM IST" };
  const roomToken = `${consultant.slug.split("-")[0]}-${Date.now().toString(36).slice(-5)}`;
  const isLive = sessionType === "live_call";

  const consultation = await Consultation.create({
    user: userId,
    consultant: mongoose.isValidObjectId(consultant._id) ? consultant._id : null,
    consultantSlug: consultant.slug,
    consultantSnapshot: {
      name: consultant.name,
      headline: consultant.headline,
      company: consultant.company,
      roleCategory: consultant.roleCategory,
      avatarInitials: consultant.avatarInitials,
      sessionDurationMins: consultant.sessionDurationMins,
    },
    sessionType,
    topic,
    status: isLive ? "scheduled" : "awaiting_review",
    pricingTier: pricing.pricingTier,
    listPriceInr: pricing.listPriceInr,
    discountInr: pricing.discountInr,
    finalPriceInr: pricing.finalPriceInr,
    promoCodeApplied: pricing.promoCodeApplied,
    scheduledDate: isLive ? scheduledDate || slotFallback.dayLabel : "Within 48 hrs",
    timeSlot: isLive ? timeSlot || slotFallback.timeSlot : "Async Turnaround",
    meetingUrl: isLive ? `https://meet.jit.si/getplaced-consult-${roomToken}` : "",
    artifactUrl: String(artifactUrl || "").trim(),
    studentNotes: String(studentNotes || "").trim(),
    agendaQuestions: Array.isArray(agendaQuestions) ? agendaQuestions.filter(Boolean).slice(0, 5) : [],
    attachReadinessBrief: Boolean(attachReadinessBrief),
    readinessSnapshot: attachReadinessBrief ? telemetry : null,
    actionItems: [
      {
        title: `Prepare 2 concrete questions on ${consultant.specialties[0] || topic} before your session`,
        category: telemetry.topGaps[0] || "general",
        syncedToRoadmap: false,
      },
      {
        title: `Quantify 2 resume/GitHub impact bullets aligned to ${telemetry.targetCompany}`,
        category: "resume",
        syncedToRoadmap: false,
      },
    ],
  });

  if (pricing.consumesFreeQuota) {
    await User.findByIdAndUpdate(userId, {
      $set: { consultFreeChatsRemaining: Math.max(0, telemetry.consultFreeChatsRemaining - 1) },
    });
  } else if (pricing.consumesProCredit) {
    await User.findByIdAndUpdate(userId, {
      $set: { consultProCredits: Math.max(0, telemetry.consultProCredits - 1) },
    });
  }

  const updatedQuota = await buildCandidateTelemetrySnapshot(userId);
  return {
    consultation: consultation.toObject(),
    quota: {
      freeChatsRemaining: updatedQuota.consultFreeChatsRemaining,
      proCredits: updatedQuota.consultProCredits,
      firstChatFree: updatedQuota.consultFreeChatsRemaining > 0,
    },
  };
}

/**
 * Updates consultation lifecycle (cancel, reschedule, complete, or update notes).
 */
export async function updateConsultation(userId, consultationId, payload = {}) {
  const consultation = await Consultation.findOne({ _id: consultationId, user: userId });
  if (!consultation) {
    const err = new Error("Consultation not found");
    err.statusCode = 404;
    throw err;
  }

  const action = String(payload.action || "").trim();
  if (action === "cancel") {
    consultation.status = "cancelled";
  } else if (action === "reschedule") {
    if (payload.scheduledDate) consultation.scheduledDate = String(payload.scheduledDate).trim();
    if (payload.timeSlot) consultation.timeSlot = String(payload.timeSlot).trim();
    consultation.status = "scheduled";
  } else if (action === "complete") {
    consultation.status = "completed";
    if (!consultation.mentorFeedback) {
      const cName = consultation.consultantSnapshot?.name || "Mentor";
      const company = consultation.consultantSnapshot?.company || "Target Co";
      consultation.mentorFeedback = `${cName} (${company}) review completed: Strong foundation in core fundamentals. Prioritize measurable system metrics and timed medium-hard drills over the next 14 days.`;
    }
    if (!consultation.actionItems || consultation.actionItems.length === 0) {
      consultation.actionItems = [
        {
          title: `Complete 12 timed problems covering ${consultation.topic} weak patterns`,
          category: "dsa",
          syncedToRoadmap: false,
        },
        {
          title: "Rewrite top project bullet with latency/throughput benchmark metrics",
          category: "resume",
          syncedToRoadmap: false,
        },
      ];
    }
  } else if (payload.studentNotes !== undefined) {
    consultation.studentNotes = String(payload.studentNotes).trim();
  }

  await consultation.save();
  return consultation.toObject();
}

/**
 * Exports unsynced consultation action items into candidate's Progress activity log.
 */
export async function syncConsultationActionItems(userId, consultationId) {
  const consultation = await Consultation.findOne({ _id: consultationId, user: userId });
  if (!consultation) {
    const err = new Error("Consultation not found");
    err.statusCode = 404;
    throw err;
  }

  const pendingItems = (consultation.actionItems || []).filter((item) => !item.syncedToRoadmap);
  if (pendingItems.length === 0) {
    return { syncedCount: 0, consultation: consultation.toObject() };
  }

  if (mongoose.connection?.readyState === 1 && mongoose.isValidObjectId(userId)) {
    let progress = await Progress.findOne({ userId });
    if (!progress) {
      progress = await Progress.create({ userId, snapshots: [], activityLog: [] });
    }
    for (const item of pendingItems) {
      progress.activityLog.push({
        type: "roadmap_task",
        title: `[Consult Action] ${item.title}`,
        xp: 20,
        metadata: { consultationId: String(consultation._id), category: item.category || "general" },
      });
    }
    await progress.save();
  }

  consultation.actionItems = consultation.actionItems.map((item) => ({
    ...item.toObject(),
    syncedToRoadmap: true,
  }));
  await consultation.save();

  return {
    syncedCount: pendingItems.length,
    consultation: consultation.toObject(),
  };
}
