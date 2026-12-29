export type Language = "en" | "te" | "hi";

export type ThemeMode = "light" | "dark";

export type AccentTheme = "teal" | "sapphire" | "emerald" | "plum";

export type ActiveTab = "chat" | "recovery" | "scan" | "meds";

export type TriageLevel =
  | "info_gathering"
  | "self_care"
  | "consult_doctor"
  | "urgent_care";

export type PregnancyStatus =
  | "not_applicable"
  | "pregnant"
  | "breastfeeding"
  | "none";

export interface OtcOption {
  genericName: string;
  drugClass: string;
  purpose: string;
  caution: string;
}

export interface GuidanceCard {
  title: string;
  triageLevel: Exclude<TriageLevel, "info_gathering">;
  summary: string;
  otcOptions: OtcOption[];
  safetyChecks: string[];
  precautions: string[];
  expectedRelief: string;
  redFlags: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  language: Language;
  triageLevel?: TriageLevel;
  guidanceCard?: GuidanceCard | null;
  followUpChips?: string[];
  safetyCheck?: SafetyDecisionResult | null;
  groundedLookup?: GroundedLookupResult | null;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  language: Language;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  profileId?: string;
  messageCount?: number;
  lastSummary?: string;
}

export type ProfileRelation =
  | "self"
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "other";

export interface HealthContext {
  age: string;
  sex: "" | "female" | "male" | "other";
  pregnancyStatus: PregnancyStatus;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  notes: string;
  profileName?: string;
  relation?: ProfileRelation;
  recentMemory?: string[];
}

export interface FamilyProfile {
  id: string;
  ownerId: string;
  name: string;
  relation: ProfileRelation;
  age: string;
  sex: "" | "female" | "male" | "other";
  pregnancyStatus: PregnancyStatus;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  notes: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatApiResponse {
  reply: string;
  triageLevel: TriageLevel;
  guidanceCard: GuidanceCard | null;
  followUpChips: string[];
  safetyCheck?: SafetyDecisionResult | null;
}

export interface SafetyDecisionResult {
  urgency: "self_care" | "consult_doctor" | "urgent_care";
  urgencyConfidence: number; // 0..1
  severityScore: number; // 0..3
  severityMax: number; // 3
  severityLabel: string;
  allergyRisk: number; // 0..1 probability
  needsLiveSearch: number; // 0..1 probability
  needsNearbyCare: number; // 0..1 probability
}

export interface GroundedSource {
  title: string;
  url: string;
}

export interface GroundedPlace {
  name: string;
  url: string;
  reviewSnippets?: string[];
}

export interface GroundedLookupResult {
  mode: "search" | "maps";
  query: string;
  answer: string;
  sources: GroundedSource[];
  places: GroundedPlace[];
  locationUsed?: boolean;
}

export type FeelingLevel = "better" | "same" | "worse";

export type TempUnit = "F" | "C";

export type RecoveryStatus = "active" | "paused" | "completed" | "recovered";

export interface QuietHoursConfig {
  enabled: boolean;
  startHour: number; // 0-23, default 22 (10 PM)
  endHour: number; // 0-23, default 7 (7 AM)
}

export interface CheckInEntry {
  id: string;
  slotNumber: number;
  timestamp: string;
  feeling: FeelingLevel;
  temperature: string;
  tempUnit: TempUnit;
  newSymptoms: string;
  doseTaken: boolean;
  notes: string;
  aiFeedback: string;
  triageLevel: Exclude<TriageLevel, "info_gathering">;
}

export interface RecoverySummary {
  headline: string;
  overallTrend: string;
  keyObservations: string[];
  recommendedNextStep: string;
  doctorBriefEnglish: string;
  generatedAt: string;
}

export interface RecoveryCycle {
  id: string;
  conditionTitle: string;
  language: Language;
  startedAt: string;
  endsAt: string;
  nextCheckInAt: string | null;
  intervalHours: number;
  maxCheckIns: number;
  status: RecoveryStatus;
  checkIns: CheckInEntry[];
  pendingCheckIn: boolean;
  lastNotifiedSlot: number;
  summary: RecoverySummary | null;
  sourceConversationId: string | null;
  profileId?: string;
}

export interface TabletIngredient {
  name: string;
  strength: string;
  role: string;
}

export interface TabletAnalysisResult {
  isMedicineStrip: boolean;
  readability: "clear" | "partial" | "unreadable";
  brandName: string;
  activeIngredients: TabletIngredient[];
  drugClass: string;
  rxStatus: "otc" | "rx_only" | "unknown";
  expiryInfo: string;
  primaryUses: string;
  howGenerallyTaken: string;
  safetyAlerts: string[];
  commonSideEffects: string[];
  triageLevel: Exclude<TriageLevel, "info_gathering">;
  claraNote: string;
  redFlags: string[];
  followUpQuestions: string[];
}

export interface DocumentKeyFinding {
  label: string;
  value: string;
  status: "normal" | "low" | "high" | "attention" | "info";
  note: string;
}

export interface DocumentAnalysisResult {
  documentType: string;
  title: string;
  summary: string;
  keyFindings: DocumentKeyFinding[];
  medicationsFound: string[];
  safetyAlerts: string[];
  questionsForDoctor: string[];
  triageLevel: Exclude<TriageLevel, "info_gathering">;
  claraNote: string;
  redFlags: string[];
  followUpQuestions: string[];
}

export type MedicationSlot = "morning" | "afternoon" | "evening" | "night";

export type MedicationMealTiming =
  | "before_food"
  | "after_food"
  | "with_food"
  | "anytime";

export interface MedicationSchedule {
  id: string;
  ownerId?: string;
  profileId?: string;
  name: string;
  dosage: string;
  slots: MedicationSlot[];
  times: string[]; // HH:MM aligned with slots
  mealTiming: MedicationMealTiming;
  remainingPills: number | null;
  refillAt: number;
  active: boolean;
  notes: string;
  takenDate: string; // YYYY-MM-DD (local date)
  takenSlots: MedicationSlot[];
  skippedSlots: MedicationSlot[];
  adherenceHistory: string[]; // bounded list (max 14) of YYYY-MM-DD dates with at least one dose taken
  createdAt: string;
  updatedAt: string;
}

