import mongoose from "mongoose";

const availableSlotSchema = new mongoose.Schema(
  {
    dayLabel: { type: String, required: true },
    timeSlot: { type: String, required: true },
    timezone: { type: String, default: "IST" },
  },
  { _id: false }
);

const consultantSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    companyTier: {
      type: String,
      enum: ["Tier-1 / FAANG", "Product Unicorn", "Consulting / Quant", "Research / Global"],
      default: "Tier-1 / FAANG",
    },
    roleCategory: {
      type: String,
      enum: ["SDE & Systems", "ML & AI", "Product & Consulting", "Resume & HR", "Higher Studies"],
      required: true,
      index: true,
    },
    yearsExperience: {
      type: Number,
      default: 4,
    },
    almaMater: {
      type: String,
      trim: true,
      default: "",
    },
    isAlumni: {
      type: Boolean,
      default: false,
    },
    avatarInitials: {
      type: String,
      trim: true,
      default: "MC",
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    specialties: {
      type: [String],
      default: [],
    },
    targetRoles: {
      type: [String],
      default: [],
    },
    addressesGaps: {
      type: [String],
      default: [],
    },
    languages: {
      type: [String],
      default: ["English"],
    },
    responseSlaHours: {
      type: Number,
      default: 24,
    },
    firstChatFree: {
      type: Boolean,
      default: true,
    },
    liveCallPriceInr: {
      type: Number,
      default: 499,
    },
    asyncAuditPriceInr: {
      type: Number,
      default: 299,
    },
    sessionDurationMins: {
      type: Number,
      default: 30,
    },
    rating: {
      type: Number,
      default: 4.9,
    },
    sessionsCompleted: {
      type: Number,
      default: 40,
    },
    modeSupported: {
      type: [String],
      enum: ["advisor_chat", "live_call", "async_review"],
      default: ["advisor_chat", "live_call", "async_review"],
    },
    availableSlots: {
      type: [availableSlotSchema],
      default: [],
    },
    sampleStarterPrompts: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Consultant = mongoose.model("Consultant", consultantSchema);

export default Consultant;
