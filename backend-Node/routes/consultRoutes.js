import express from "express";
import {
  getConsultantsList,
  getMyConsultationsHandler,
  getBriefPreview,
  sendAdvisorChat,
  createConsultationBooking,
  patchConsultation,
  syncConsultActions,
  applyAsConsultant,
} from "../controllers/consultController.js";
import { protect, optionalAuth } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/consultants", optionalAuth, getConsultantsList);
router.post("/brief-preview", optionalAuth, getBriefPreview);
router.post("/apply-mentor", optionalAuth, applyAsConsultant);

router.get("/my", protect, getMyConsultationsHandler);
router.post("/chat", protect, sendAdvisorChat);
router.post("/book", protect, createConsultationBooking);
router.patch("/:id", protect, patchConsultation);
router.post("/:id/sync-actions", protect, syncConsultActions);

export default router;
