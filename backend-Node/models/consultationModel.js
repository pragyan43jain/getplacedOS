import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ["student", "consultant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const actionItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: "general" },
    syncedToRoadmap: { type: Boolean, default: false },
  },
  { _id: false }
);

const consultationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    consultant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Consultant",
      default: null,
    },
    consultantSlug: {
      type: String,
      required: true,
      trim: true,
    },
    consultantSnapshot: {
      name: String,
      headline: String,
      company: String,
      roleCategory: String,
      avatarInitials: String,
      sessionDurationMins: Number,
    },
    sessionType: {
      type: String,
      enum: ["advisor_chat", "live_call", "async_review"],
      required: true,
    },
    topic: {
      type: String,
      default: "Career Strategy",
      trim: true,
    },
    status: {
      type: String,
      enum: ["active_chat", "scheduled", "awaiting_review", "completed", "cancelled"],
      default: "scheduled",
    },
    pricingTier: {
      type: String,
      enum: ["first_chat_free", "pro_pass", "promo_unlock"],
      default: "first_chat_free",
    },
    listPriceInr: {
      type: Number,
      default: 499,
    },
    discountInr: {
      type: Number,
      default: 499,
    },
    finalPriceInr: {
      type: Number,
      default: 0,
    },
    promoCodeApplied: {
      type: String,
      default: "",
    },
    scheduledDate: {
      type: String,
      default: "",
    },
    timeSlot: {
      type: String,
      default: "",
    },
    meetingUrl: {
      type: String,
      default: "",
    },
    artifactUrl: {
      type: String,
      default: "",
    },
    studentNotes: {
      type: String,
      default: "",
    },
    agendaQuestions: {
      type: [String],
      default: [],
    },
    attachReadinessBrief: {
      type: Boolean,
      default: true,
    },
    readinessSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    messages: {
      type: [chatMessageSchema],
      default: [],
    },
    mentorFeedback: {
      type: String,
      default: "",
    },
    actionItems: {
      type: [actionItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Consultation = mongoose.model("Consultation", consultationSchema);

export default Consultation;
