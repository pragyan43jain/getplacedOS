import asyncHandler from "express-async-handler";
import {
  queryConsultants,
  getMyConsultations,
  generatePreConsultBrief,
  startOrSendAdvisorChat,
  bookConsultation,
  updateConsultation,
  syncConsultationActionItems,
} from "../services/consultService.js";

// @desc    Get gap-ranked consultants & user's free chat quota
// @route   GET /api/consult/consultants
// @access  Public / Optional Auth
export const getConsultantsList = asyncHandler(async (req, res) => {
  const result = await queryConsultants(req.query, req.user?._id || null, req.user || null);
  res.status(200).json(result);
});

// @desc    Get user's consultation bookings, chats, and quota
// @route   GET /api/consult/my
// @access  Private
export const getMyConsultationsHandler = asyncHandler(async (req, res) => {
  const result = await getMyConsultations(req.user._id);
  res.status(200).json(result);
});

// @desc    Generate pre-consult readiness brief & starter questions
// @route   POST /api/consult/brief-preview
// @access  Private / Optional Auth
export const getBriefPreview = asyncHandler(async (req, res) => {
  const { consultantId, topic } = req.body || {};
  const brief = await generatePreConsultBrief(req.user?._id || null, consultantId, topic);
  res.status(200).json(brief);
});

// @desc    Start or continue an Advisor Chat thread (First Chat Free)
// @route   POST /api/consult/chat
// @access  Private
export const sendAdvisorChat = asyncHandler(async (req, res) => {
  try {
    const result = await startOrSendAdvisorChat(req.user._id, req.body);
    res.status(200).json(result);
  } catch (error) {
    if (error.statusCode === 402) {
      return res.status(402).json({
        message: error.message,
        ...(error.upgradePayload || {}),
      });
    }
    throw error;
  }
});

// @desc    Book a Live 1:1 Call or Async Portfolio Audit
// @route   POST /api/consult/book
// @access  Private
export const createConsultationBooking = asyncHandler(async (req, res) => {
  try {
    const result = await bookConsultation(req.user._id, req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.statusCode === 402) {
      return res.status(402).json({
        message: error.message,
        ...(error.upgradePayload || {}),
      });
    }
    throw error;
  }
});

// @desc    Update consultation status (reschedule, cancel, complete, notes)
// @route   PATCH /api/consult/:id
// @access  Private
export const patchConsultation = asyncHandler(async (req, res) => {
  try {
    const consultation = await updateConsultation(req.user._id, req.params.id, req.body);
    res.status(200).json({ consultation });
  } catch (error) {
    res.status(error.statusCode || 400);
    throw error;
  }
});

// @desc    Sync consultation action items into Progress / Roadmap log
// @route   POST /api/consult/:id/sync-actions
// @access  Private
export const syncConsultActions = asyncHandler(async (req, res) => {
  try {
    const result = await syncConsultationActionItems(req.user._id, req.params.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 400);
    throw error;
  }
});

// @desc    Submit an alumni / mentor application
// @route   POST /api/consult/apply-mentor
// @access  Public / Optional Auth
export const applyAsConsultant = asyncHandler(async (req, res) => {
  const { name, company, headline, email, specialties } = req.body || {};
  if (!name || !company || !email) {
    res.status(400);
    throw new Error("Name, company, and email are required.");
  }
  res.status(201).json({
    success: true,
    message: `Thank you ${String(name).trim()}! Your ${String(company).trim()} mentor profile application is queued for verification.`,
    application: {
      name: String(name).trim(),
      company: String(company).trim(),
      headline: String(headline || "").trim(),
      specialties: specialties || [],
      status: "pending_review",
    },
  });
});
