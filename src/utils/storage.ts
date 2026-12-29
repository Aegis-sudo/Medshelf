import type {
  AccentTheme,
  Conversation,
  HealthContext,
  Language,
  MedicationSchedule,
  MedicationSlot,
  QuietHoursConfig,
  RecoveryCycle,
  ThemeMode,
} from "../types";

const KEYS = {
  conversations: "prana_v1_conversations",
  activeId: "prana_v1_active_conversation_id",
  language: "prana_v1_language",
  autoRead: "prana_v1_auto_read",
  healthContext: "prana_v1_health_context",
  themeMode: "prana_v1_theme_mode",
  accentTheme: "prana_v1_accent_theme",
  recoveryCycles: "prana_v2_recovery_cycles",
  quietHours: "prana_v2_quiet_hours",
  medications: "prana_v5_medications",
} as const;

export const DEFAULT_SLOT_TIMES: Record<MedicationSlot, string> = {
  morning: "08:00",
  afternoon: "13:00",
  evening: "18:00",
  night: "21:00",
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const EMPTY_HEALTH_CONTEXT: HealthContext = {
  age: "",
  sex: "",
  pregnancyStatus: "not_applicable",
  allergies: [],
  chronicConditions: [],
  currentMedications: [],
  notes: "",
};

export const DEFAULT_QUIET_HOURS: QuietHoursConfig = {
  enabled: true,
  startHour: 22,
  endHour: 7,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function loadConversations(): Conversation[] {
  const data = safeRead<Conversation[]>(KEYS.conversations, []);
  return Array.isArray(data) ? data : [];
}

export function saveConversations(conversations: Conversation[]): void {
  safeWrite(KEYS.conversations, conversations);
}

export function loadActiveConversationId(): string | null {
  return safeRead<string | null>(KEYS.activeId, null);
}

export function saveActiveConversationId(id: string | null): void {
  safeWrite(KEYS.activeId, id);
}

export function loadLanguage(): Language {
  const lang = safeRead<string>(KEYS.language, "en");
  return lang === "te" || lang === "hi" ? lang : "en";
}

export function saveLanguage(lang: Language): void {
  safeWrite(KEYS.language, lang);
}

export function loadAutoRead(): boolean {
  return safeRead<boolean>(KEYS.autoRead, false);
}

export function saveAutoRead(enabled: boolean): void {
  safeWrite(KEYS.autoRead, enabled);
}

export function loadThemeMode(): ThemeMode {
  const mode = safeRead<string>(KEYS.themeMode, "light");
  return mode === "dark" ? "dark" : "light";
}

export function saveThemeMode(mode: ThemeMode): void {
  safeWrite(KEYS.themeMode, mode);
}

export function loadAccentTheme(): AccentTheme {
  const accent = safeRead<string>(KEYS.accentTheme, "teal");
  if (accent === "sapphire" || accent === "emerald" || accent === "plum") {
    return accent;
  }
  return "teal";
}

export function saveAccentTheme(accent: AccentTheme): void {
  safeWrite(KEYS.accentTheme, accent);
}

export function loadHealthContext(): HealthContext {
  const stored = safeRead<Partial<HealthContext>>(KEYS.healthContext, {});
  return {
    age: typeof stored.age === "string" ? stored.age : "",
    sex:
      stored.sex === "female" || stored.sex === "male" || stored.sex === "other"
        ? stored.sex
        : "",
    pregnancyStatus:
      stored.pregnancyStatus === "pregnant" ||
      stored.pregnancyStatus === "breastfeeding" ||
      stored.pregnancyStatus === "none"
        ? stored.pregnancyStatus
        : "not_applicable",
    allergies: Array.isArray(stored.allergies) ? stored.allergies : [],
    chronicConditions: Array.isArray(stored.chronicConditions)
      ? stored.chronicConditions
      : [],
    currentMedications: Array.isArray(stored.currentMedications)
      ? stored.currentMedications
      : [],
    notes: typeof stored.notes === "string" ? stored.notes : "",
  };
}

export function saveHealthContext(ctx: HealthContext): void {
  safeWrite(KEYS.healthContext, ctx);
}

export function hasHealthContext(ctx: HealthContext): boolean {
  return (
    ctx.age.trim().length > 0 ||
    ctx.pregnancyStatus === "pregnant" ||
    ctx.pregnancyStatus === "breastfeeding" ||
    ctx.allergies.length > 0 ||
    ctx.chronicConditions.length > 0 ||
    ctx.currentMedications.length > 0 ||
    ctx.notes.trim().length > 0
  );
}

export function loadRecoveryCycles(): RecoveryCycle[] {
  const data = safeRead<RecoveryCycle[]>(KEYS.recoveryCycles, []);
  return Array.isArray(data) ? data : [];
}

export function saveRecoveryCycles(cycles: RecoveryCycle[]): void {
  safeWrite(KEYS.recoveryCycles, cycles);
}

export function loadQuietHours(): QuietHoursConfig {
  const stored = safeRead<Partial<QuietHoursConfig>>(KEYS.quietHours, {});
  const startHour =
    typeof stored.startHour === "number" &&
    stored.startHour >= 0 &&
    stored.startHour <= 23
      ? stored.startHour
      : DEFAULT_QUIET_HOURS.startHour;
  const endHour =
    typeof stored.endHour === "number" &&
    stored.endHour >= 0 &&
    stored.endHour <= 23
      ? stored.endHour
      : DEFAULT_QUIET_HOURS.endHour;
  return {
    enabled:
      typeof stored.enabled === "boolean"
        ? stored.enabled
        : DEFAULT_QUIET_HOURS.enabled,
    startHour,
    endHour,
  };
}

export function saveQuietHours(config: QuietHoursConfig): void {
  safeWrite(KEYS.quietHours, config);
}

export function isInQuietHours(
  date: Date,
  config: QuietHoursConfig
): boolean {
  if (!config.enabled) return false;
  const h = date.getHours();
  if (config.startHour === config.endHour) return false;
  if (config.startHour < config.endHour) {
    return h >= config.startHour && h < config.endHour;
  }
  // Overnight wrap (e.g., 22:00 -> 07:00)
  return h >= config.startHour || h < config.endHour;
}

export function nextAllowedCheckInTime(
  baseMs: number,
  intervalHours: number,
  quietHours: QuietHoursConfig
): string {
  const target = new Date(baseMs + intervalHours * 60 * 60 * 1000);
  if (!isInQuietHours(target, quietHours)) {
    return target.toISOString();
  }
  // Shift forward to the end of quiet hours so we don't wake a resting user.
  const shifted = new Date(target.getTime());
  if (quietHours.startHour > quietHours.endHour && target.getHours() >= quietHours.startHour) {
    shifted.setDate(shifted.getDate() + 1);
  }
  shifted.setHours(quietHours.endHour, 0, 0, 0);
  return shifted.toISOString();
}

export function loadMedications(): MedicationSchedule[] {
  const data = safeRead<MedicationSchedule[]>(KEYS.medications, []);
  return Array.isArray(data) ? data : [];
}

export function saveMedications(meds: MedicationSchedule[]): void {
  safeWrite(KEYS.medications, meds);
}

