import axios from "axios";
import VtopProfile from "../models/vtopProfileModel.js";
import AcademicProfile from "../models/academicProfileModel.js";
import User from "../models/userModel.js";
import { computeVtopPlacementImpact } from "./vtopService.js";
import { getStudyMaterialUrl } from "./vtopStudyMaterialService.js";

const VTOP_BASE_URLS = {
  vellore: "https://vtop.vit.ac.in/vtop",
  chennai: "https://vtopcc.vit.ac.in/vtop",
};
const DEFAULT_VTOP_CAMPUS = "vellore";

function getPythonBaseUrl() {
  if (process.env.PY_API_URL && process.env.PY_API_URL.trim()) {
    return process.env.PY_API_URL.trim().replace(/\/$/, "");
  }
  if (process.env.NODE_ENV === "production") {
    return "";
  }
  return "http://127.0.0.1:8000";
}

// Tracks ownership (userId -> active Python sessionId & metadata)
const activeSessions = new Map();
const SESSION_TTL_MS = 20 * 60 * 1000;

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [key, value] of activeSessions.entries()) {
    const updated = value.updatedAt || value.createdAt || 0;
    if (now - updated > SESSION_TTL_MS) {
      activeSessions.delete(key);
    }
  }
}

function normalizeAttendanceStatus(percentage, rawStatus) {
  const s = String(rawStatus || "").toLowerCase();
  if (s === "safe" || s === "warning" || s === "debarred" || s === "not_recorded") {
    return s;
  }
  if (percentage === null || percentage === undefined || isNaN(Number(percentage))) {
    return "not_recorded";
  }
  const pct = Number(percentage);
  if (pct < 75) return "debarred";
  if (pct < 80) return "warning";
  return "safe";
}

function mapCoursesToVtopSchema(pyCourses = []) {
  if (!Array.isArray(pyCourses)) return [];
  return pyCourses.map((c) => {
    const att = c.attendance || {};
    const attended = att.attended ?? null;
    const total = att.total ?? null;
    const absent =
      attended !== null && total !== null ? Math.max(0, Number(total) - Number(attended)) : null;
    const percentage = att.percentage ?? null;

    const marks = Array.isArray(c.marks)
      ? c.marks.map((m) => ({
          title: m.title || "Assessment",
          assessmentType: m.type || m.assessmentType || "",
          score: m.scored ?? m.score ?? null,
          maxScore: m.maxMarks ?? m.maxScore ?? null,
          weightage: m.weightage ?? null,
          maxWeightage: m.maxWeightage ?? null,
          average: m.classAverage ?? m.average ?? null,
          status: m.status || null,
        }))
      : [];

    const grade = c.grade ? String(c.grade).trim().toUpperCase() : "";

    return {
      code: c.code || "COURSE",
      title: c.title || "Course",
      type: c.typeKey || (c.type || "theory").toLowerCase(),
      credits: c.credits !== undefined && c.credits !== null ? Number(c.credits) : null,
      slot: c.slot || "",
      slots: Array.isArray(c.slots) ? c.slots : [],
      venue: c.venue || "",
      faculty: c.faculty || "",
      attendance: {
        attended,
        total,
        absent,
        percentage,
        status: normalizeAttendanceStatus(percentage, att.status),
        safeBunks: att.safeToMiss ?? att.safeBunks ?? null,
        requiredToRecover: att.needToAttend ?? att.requiredToRecover ?? null,
      },
      marks,
      grade,
      gradePoint: grade ? getGradePoints(grade) : null,
      studyMaterialUrl: getStudyMaterialUrl(c.code || "", c.title || ""),
    };
  });
}

function applyCampusOsSyncToVtopDoc(payload, vtop, requestedSemesterId = null, campus = DEFAULT_VTOP_CAMPUS) {
  const student = payload?.student || {};
  const selectedSemester = payload?.selectedSemester || {};
  const availableSemesters = Array.isArray(payload?.semesters) ? payload.semesters : [];
  const gradeHistoryObj = payload?.gradeHistory || {};
  const pyCourses = Array.isArray(payload?.courses) ? payload.courses : [];
  const pyExams = Array.isArray(payload?.examsList) ? payload.examsList : [];
  const odData = payload?.od || {};
  const receipts = Array.isArray(payload?.receipts) ? payload.receipts : [];
  const dues = payload?.dues || {};

  const campusKey = String(campus || DEFAULT_VTOP_CAMPUS).toLowerCase() === "chennai" ? "chennai" : "vellore";
  if (student.regNo) vtop.regNo = String(student.regNo).trim().toUpperCase();
  if (student.name) vtop.studentName = student.name;
  vtop.campus = campusKey === "chennai" ? "VIT Chennai" : "VIT Vellore";
  if (student.program) vtop.program = student.program;
  if (student.branch) vtop.branch = student.branch;
  if (student.school) vtop.school = student.school;
  if (student.gender) vtop.gender = student.gender;
  if (student.email) vtop.email = student.email;
  if (student.semester) vtop.currentSemester = student.semester;

  if (student.cgpa !== null && student.cgpa !== undefined) {
    vtop.currentCgpa = Number(student.cgpa);
  }
  if (student.creditsEarned !== null && student.creditsEarned !== undefined) {
    vtop.totalCreditsEarned = Number(student.creditsEarned);
  }
  if (student.registeredCredits !== null && student.registeredCredits !== undefined) {
    vtop.totalCreditsRegistered = Number(student.registeredCredits);
  }

  const proctor = payload?.proctor || student.proctor;
  if (proctor && typeof proctor === "object") {
    vtop.proctor = {
      name: proctor.name || "",
      email: proctor.email || "",
      mobile: proctor.mobile || "",
      cabin: proctor.cabin || "",
      department: proctor.department || proctor.school || "",
    };
  }

  const overallAtt = student.overallAttendance || {};
  if (overallAtt.hasValidData || overallAtt.total) {
    vtop.overallAttendancePercentage = overallAtt.percentage ?? vtop.overallAttendancePercentage;
    vtop.totalClassesAttended = overallAtt.attended ?? vtop.totalClassesAttended;
    vtop.totalClassesConducted = overallAtt.total ?? vtop.totalClassesConducted;
  }

  if (availableSemesters.length > 0) {
    vtop.availableSemesters = availableSemesters.map((s) => ({
      id: s.id,
      name: s.name || s.id,
    }));
  }

  // Flatten CampusOS gradeHistory into gradeRecords & arrear counters
  const flatGrades = [];
  let activeArrears = 0;
  let historyArrears = 0;
  const semHistoryList = Array.isArray(gradeHistoryObj.semesterHistory)
    ? gradeHistoryObj.semesterHistory
    : [];

  for (const semEntry of semHistoryList) {
    const semLabel = semEntry.semester || "Semester";
    for (const c of semEntry.courses || []) {
      const g = String(c.grade || "").trim().toUpperCase();
      if (!c.code && !c.courseCode) continue;
      const isArrear = g === "F" || g === "N";
      if (isArrear) {
        activeArrears++;
        historyArrears++;
      }
      flatGrades.push({
        courseCode: String(c.code || c.courseCode).toUpperCase(),
        courseTitle: c.title || c.courseTitle || "",
        courseType: c.type || c.courseType || "Theory",
        credits: c.credits !== undefined && c.credits !== null ? Number(c.credits) : null,
        grade: g || "—",
        gradePoint: getGradePoints(g),
        semester: semLabel,
        isArrear,
      });
    }
  }

  if (flatGrades.length > 0) {
    vtop.gradeHistory = flatGrades;
    vtop.activeBacklogs = activeArrears;
    vtop.historyOfBacklogs = Math.max(historyArrears, activeArrears);
  } else if (vtop.activeBacklogs === null || vtop.activeBacklogs === undefined) {
    vtop.activeBacklogs = 0;
    vtop.historyOfBacklogs = vtop.historyOfBacklogs ?? 0;
  }

  const mappedCourses = mapCoursesToVtopSchema(pyCourses);
  const activeSemId = requestedSemesterId || selectedSemester.id || availableSemesters[0]?.id || "";
  const activeSemName =
    selectedSemester.name ||
    vtop.availableSemesters?.find((s) => s.id === activeSemId)?.name ||
    activeSemId;

  if (activeSemId) {
    vtop.activeSemesterId = activeSemId;
  }

  const semGPAData = computeSemesterWiseGPA(flatGrades);
  const mergedSemesters = [...(semGPAData?.semesters || [])];

  if (activeSemId && mappedCourses.length > 0) {
    const existingIdx = mergedSemesters.findIndex(
      (s) => s.semesterId === activeSemId || s.semesterName === activeSemName
    );
    const earnedCredits = mappedCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    if (existingIdx >= 0) {
      mergedSemesters[existingIdx].semesterId = activeSemId;
      mergedSemesters[existingIdx].courses = mappedCourses;
      if (!mergedSemesters[existingIdx].creditsEarned) {
        mergedSemesters[existingIdx].creditsEarned = earnedCredits;
      }
    } else {
      mergedSemesters.unshift({
        semesterId: activeSemId,
        semesterName: activeSemName || activeSemId,
        sgpa: null,
        runningCgpa: vtop.currentCgpa ?? null,
        creditsEarned: earnedCredits,
        courses: mappedCourses,
      });
    }
  }

  if (mergedSemesters.length > 0) {
    vtop.semesters = mergedSemesters;
  }

  if (pyExams.length > 0) {
    vtop.exams = pyExams.map((ex, i) => ({
      id: i + 1,
      examType: ex.examType || ex.type || "",
      title: ex.title || ex.courseTitle || "",
      courseCode: ex.courseCode || "",
      courseTitle: ex.courseTitle || "",
      slot: ex.slot || "",
      date: ex.date || null,
      startTime: ex.startTime || null,
      endTime: ex.endTime || null,
      venue: ex.venue || null,
      roomNumber: ex.roomNumber || null,
      block: ex.block || null,
      seatLocation: ex.seatLocation || null,
      seatNumber: ex.seatNumber ?? null,
    }));
  }

  if (odData && (odData.hasValidData || Array.isArray(odData.records))) {
    vtop.onDuty = {
      totalHours: odData.totalOdHours ?? odData.odHours ?? null,
      approvedHours: odData.approvedHours ?? null,
      pendingHours: odData.pendingHours ?? null,
      rejectedHours: odData.rejectedHours ?? null,
      applications: Array.isArray(odData.records)
        ? odData.records.map((r) => ({
            title: r.title || r.event || "",
            date: r.date || "",
            hours: r.hours ?? null,
            status: r.status || "",
            type: r.type || "",
            approvedBy: r.approvedBy || "",
          }))
        : [],
    };
  }

  if (receipts.length > 0) {
    vtop.paymentReceipts = receipts.map((r, i) => ({
      number: Number(r.receiptNo || r.number) || i + 1,
      amount: r.amount !== undefined && r.amount !== null ? Number(r.amount) : null,
      date: r.date || "",
    }));
  }
  if (typeof dues.hasDues === "boolean") {
    vtop.feeDuesStatus = dues.hasDues;
  }

  return { mappedCourses, activeSemId, activeSemName };
}

export async function getLiveVtopCaptcha(userId, existingSessionId = null, campus = DEFAULT_VTOP_CAMPUS) {
  pruneExpiredSessions();
  const pyUrl = getPythonBaseUrl();
  if (!pyUrl) {
    return {
      success: false,
      sessionId: null,
      campus: DEFAULT_VTOP_CAMPUS,
      captchaImage: "",
      solvedCaptcha: "",
      portalConnected: false,
      error: "Python VTOP engine URL (PY_API_URL) is not configured in this production deployment.",
    };
  }
  const campusKey = String(campus || DEFAULT_VTOP_CAMPUS).toLowerCase() === "chennai" ? "chennai" : "vellore";
  const portalBase = VTOP_BASE_URLS[campusKey] || VTOP_BASE_URLS.vellore;

  let pySessionId = null;
  if (existingSessionId && activeSessions.has(existingSessionId)) {
    const owned = activeSessions.get(existingSessionId);
    if (String(owned.userId) === String(userId) && owned.campus === campusKey) {
      pySessionId = owned.pySessionId || existingSessionId;
    }
  }

  try {
    const res = await axios.get(`${pyUrl}/api/vtop/internal/captcha`, {
      params: pySessionId ? { sessionId: pySessionId, campus: campusKey } : { campus: campusKey },
      timeout: 25000,
    });
    const d = res.data || {};
    if (d.success && d.captchaImage && d.sessionId) {
      activeSessions.set(d.sessionId, {
        pySessionId: d.sessionId,
        campus: campusKey,
        userId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      return {
        success: true,
        sessionId: d.sessionId,
        campus: campusKey,
        captchaImage: d.captchaImage,
        solvedCaptcha: d.solvedCaptcha || "",
        ocrAvailable: Boolean(d.ocrAvailable),
        captchaKind: d.captchaKind || "default",
        portalConnected: true,
        portalUrl: `${portalBase}/login`,
      };
    }

    return {
      success: false,
      sessionId: existingSessionId || null,
      campus: campusKey,
      captchaImage: "",
      solvedCaptcha: "",
      portalConnected: false,
      error: d.error || "Could not establish connection to VTOP portal.",
    };
  } catch (err) {
    console.warn("[VTOP Bridge Captcha] Error:", err.message);
    return {
      success: false,
      sessionId: existingSessionId || null,
      campus: campusKey,
      captchaImage: "",
      solvedCaptcha: "",
      portalConnected: false,
      error: "Could not reach VTOP bridge or portal. Please verify Python engine and network access.",
    };
  }
}

export async function authenticateAndScrapeVtop(userId, credentials) {
  pruneExpiredSessions();
  const { username, password, captchaStr, sessionId, semesterId, campus } = credentials || {};
  const campusKey = String(campus || DEFAULT_VTOP_CAMPUS).toLowerCase() === "chennai" ? "chennai" : "vellore";

  if (!username || !password) {
    return { success: false, error: "Registration number and password are required." };
  }
  if (!captchaStr || !captchaStr.trim()) {
    return { success: false, error: "Please enter the captcha characters shown in the image." };
  }

  const owned = sessionId ? activeSessions.get(sessionId) : null;
  if (owned && String(owned.userId) !== String(userId)) {
    return {
      success: false,
      error: "VTOP session mismatch. Please refresh the captcha and try again.",
    };
  }
  if (!owned && !String(sessionId || "").startsWith("vtop_py_")) {
    return {
      success: false,
      error: "VTOP session expired. Please refresh the captcha and try again.",
    };
  }

  const pyUrl = getPythonBaseUrl();
  if (!pyUrl) {
    return {
      success: false,
      error: "Python VTOP engine URL (PY_API_URL) is not configured in this production deployment.",
    };
  }

  const user = await User.findById(userId);
  let vtop = await VtopProfile.findOne({ userId });
  if (!vtop) {
    vtop = new VtopProfile({
      userId,
      regNo: username.trim().toUpperCase(),
      studentName: user?.name || "",
      syncStatus: "pending",
      lastSyncedAt: new Date(),
    });
  }

  try {
    const res = await axios.post(
      `${pyUrl}/api/vtop/internal/login-sync`,
      {
        sessionId: owned?.pySessionId || sessionId,
        username: username.trim(),
        password,
        captcha: captchaStr.trim(),
        semesterId: semesterId || undefined,
      },
      { timeout: 65000 }
    );

    const pyData = res.data || {};
    if (!pyData.success) {
      if (pyData.sessionId) {
        activeSessions.set(pyData.sessionId, {
          pySessionId: pyData.sessionId,
          campus: owned?.campus || campusKey,
          userId,
          createdAt: owned?.createdAt || Date.now(),
          updatedAt: Date.now(),
        });
      }
      return {
        success: false,
        error: pyData.error || "VTOP authentication failed. Please verify credentials and captcha.",
        newCaptchaImage: pyData.newCaptchaImage || "",
        solvedCaptcha: pyData.solvedCaptcha || "",
        sessionId: pyData.sessionId || sessionId,
      };
    }

    const payload = pyData.data || {};
    const activeCampus = owned?.campus || campusKey;
    applyCampusOsSyncToVtopDoc(payload, vtop, semesterId, activeCampus);

    vtop.lastSyncedAt = new Date();
    vtop.syncStatus = "synced";
    await vtop.save();

    await AcademicProfile.findOneAndUpdate(
      { userId },
      {
        currentCgpa: vtop.currentCgpa,
        activeBacklogs: vtop.activeBacklogs || 0,
        historyOfBacklogs: vtop.historyOfBacklogs || 0,
        college: vtop.campus || "VIT Vellore",
        degree: vtop.program || "B.Tech",
        branch: vtop.branch || "",
      },
      { upsert: true }
    );

    if (vtop.currentCgpa !== null && vtop.currentCgpa !== undefined) {
      await User.findByIdAndUpdate(userId, {
        regNo: vtop.regNo,
        cgpa: vtop.currentCgpa,
        activeBacklogs: vtop.activeBacklogs || 0,
        historyOfBacklogs: vtop.historyOfBacklogs || 0,
      });
    }

    activeSessions.delete(sessionId);
    const userSessionKey = `user_session_${userId}`;
    activeSessions.set(userSessionKey, {
      pySessionId: pyData.sessionId,
      campus: activeCampus,
      userId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const placementImpact = computeVtopPlacementImpact(vtop);
    return {
      success: true,
      message: `Successfully synchronized VTOP data for ${vtop.regNo || username.toUpperCase()}.`,
      vtop,
      placementImpact,
      syncReport: payload.syncReport || null,
    };
  } catch (err) {
    console.error("[VTOP Bridge Auth] Exception:", err.message);
    return {
      success: false,
      error: err.message || "Unexpected error communicating with VTOP engine.",
      sessionId,
    };
  }
}

export async function fetchSemesterDataFromVtop(userId, semesterId) {
  pruneExpiredSessions();
  const vtop = await VtopProfile.findOne({ userId });
  if (!vtop) {
    return {
      success: false,
      error: "No connected VTOP profile found. Please authenticate with VTOP first.",
    };
  }

  const userSessionKey = `user_session_${userId}`;
  const session = activeSessions.get(userSessionKey);

  if (session && session.pySessionId) {
    try {
      const pyUrl = getPythonBaseUrl();
      const res = await axios.post(
        `${pyUrl}/api/vtop/internal/semester-sync`,
        { sessionId: session.pySessionId, semesterId },
        { timeout: 60000 }
      );
      const pyData = res.data || {};
      if (pyData.success && pyData.data) {
        const { mappedCourses, activeSemId, activeSemName } = applyCampusOsSyncToVtopDoc(
          pyData.data,
          vtop,
          semesterId,
          session.campus || DEFAULT_VTOP_CAMPUS
        );
        vtop.lastSyncedAt = new Date();
        await vtop.save();
        session.updatedAt = Date.now();

        const targetSem = vtop.semesters?.find(
          (s) => s.semesterId === activeSemId || s.semesterName === activeSemName
        );
        return {
          success: true,
          fromCache: false,
          semesterId: activeSemId || semesterId,
          semesterName: activeSemName || semesterId,
          sgpa: targetSem?.sgpa ?? null,
          runningCgpa: targetSem?.runningCgpa ?? vtop.currentCgpa,
          creditsEarned: targetSem?.creditsEarned ?? null,
          courses: mappedCourses,
          syncReport: pyData.data.syncReport || null,
        };
      }
      if (pyData.sessionExpired) {
        activeSessions.delete(userSessionKey);
      }
    } catch (err) {
      console.warn("[VTOP Bridge Semester] Live fetch fallback to cached:", err.message);
    }
  }

  const savedSem = vtop.semesters?.find(
    (s) => s.semesterId === semesterId || s.semesterName === semesterId
  );
  if (savedSem) {
    return {
      success: true,
      fromCache: true,
      semesterId: savedSem.semesterId,
      semesterName: savedSem.semesterName,
      sgpa: savedSem.sgpa,
      runningCgpa: savedSem.runningCgpa,
      creditsEarned: savedSem.creditsEarned,
      courses: savedSem.courses,
    };
  }

  return {
    success: false,
    sessionExpired: true,
    error: "VTOP session expired. Please authenticate with VTOP to fetch fresh records for this semester.",
  };
}

export function getGradePoints(grade) {
  if (!grade) return null;
  switch (String(grade).toUpperCase().trim()) {
    case "S":
      return 10.0;
    case "A":
      return 9.0;
    case "B":
      return 8.0;
    case "C":
      return 7.0;
    case "D":
      return 6.0;
    case "E":
      return 5.0;
    case "F":
    case "N":
      return 0.0;
    default:
      return null;
  }
}

export function computeSemesterWiseGPA(gradeRecords) {
  const semMap = new Map();
  for (const c of gradeRecords) {
    const sem = c.semester || "Unknown";
    if (!semMap.has(sem)) semMap.set(sem, []);
    semMap.get(sem).push(c);
  }

  let cumTotalCredits = 0;
  let cumGradedCredits = 0;
  let cumGradePoints = 0;
  let cumEarnedCredits = 0;

  const semesters = [];

  for (const [semName, courses] of semMap.entries()) {
    let semTotalCredits = 0;
    let semGradedCredits = 0;
    let semGradePoints = 0;
    let semEarnedCredits = 0;

    for (const c of courses) {
      const cr = Number(c.credits) || 0;
      semTotalCredits += cr;
      const pts = getGradePoints(c.grade);

      if (c.grade !== "F" && c.grade !== "N") {
        semEarnedCredits += cr;
      }
      if (pts !== null) {
        semGradedCredits += cr;
        semGradePoints += pts * cr;
      }
    }

    const sgpa = semGradedCredits > 0 ? Number((semGradePoints / semGradedCredits).toFixed(2)) : null;

    cumTotalCredits += semTotalCredits;
    cumGradedCredits += semGradedCredits;
    cumGradePoints += semGradePoints;
    cumEarnedCredits += semEarnedCredits;
    const runningCgpa = cumGradedCredits > 0 ? Number((cumGradePoints / cumGradedCredits).toFixed(2)) : null;

    semesters.push({
      semesterId: semName,
      semesterName: semName,
      sgpa,
      runningCgpa,
      creditsEarned: semEarnedCredits,
      courses: courses.map((c) => ({
        code: c.courseCode,
        title: c.courseTitle,
        type: (c.courseType || "theory").toLowerCase().includes("lab") ? "lab" : "theory",
        credits: c.credits,
        grade: c.grade,
        gradePoint: getGradePoints(c.grade),
        studyMaterialUrl: getStudyMaterialUrl(c.courseCode, c.courseTitle),
      })),
    });
  }

  return {
    semesters,
    cumulative: {
      totalRegisteredCredits: cumTotalCredits,
      totalEarnedCredits: cumEarnedCredits,
      totalGradedCredits: cumGradedCredits,
      totalGradePoints: Number(cumGradePoints.toFixed(2)),
      overallCgpa: cumGradedCredits > 0 ? Number((cumGradePoints / cumGradedCredits).toFixed(2)) : null,
    },
  };
}
