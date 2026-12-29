import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type {
  AccentTheme,
  ChatMessage,
  CheckInEntry,
  Conversation,
  FamilyProfile,
  GuidanceCard,
  HealthContext,
  Language,
  MedicationMealTiming,
  MedicationSchedule,
  MedicationSlot,
  ProfileRelation,
  QuietHoursConfig,
  RecoveryCycle,
  RecoverySummary,
  ThemeMode,
} from "../types";

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (cleaned.length >= 1 && VALID_ID_RE.test(cleaned)) return cleaned;
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function clampStr(raw: unknown, maxLen: number): string {
  return typeof raw === "string" ? raw.trim().slice(0, maxLen) : "";
}

function sanitizeAge(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const digits = raw.replace(/[^0-9]/g, "").slice(0, 3);
  if (!digits) return "";
  const n = Number(digits);
  if (!Number.isFinite(n) || n < 0 || n > 120) return "";
  return String(n);
}

function sanitizeStringList(raw: unknown, maxItems: number): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      out.push(item.trim().slice(0, 80));
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

function tsToIso(val: unknown, fallback = new Date().toISOString()): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val.trim()) return val;
  return fallback;
}

function sanitizeQuietHours(qh: QuietHoursConfig): QuietHoursConfig {
  const start = Number.isInteger(qh.startHour)
    ? Math.max(0, Math.min(23, qh.startHour))
    : 22;
  const end = Number.isInteger(qh.endHour)
    ? Math.max(0, Math.min(23, qh.endHour))
    : 7;
  return {
    enabled: Boolean(qh.enabled),
    startHour: start,
    endHour: end,
  };
}

function sanitizeRelation(raw: unknown): ProfileRelation {
  if (
    raw === "self" ||
    raw === "spouse" ||
    raw === "child" ||
    raw === "parent" ||
    raw === "sibling" ||
    raw === "other"
  ) {
    return raw;
  }
  return "other";
}

function sanitizeSex(raw: unknown): FamilyProfile["sex"] {
  if (raw === "female" || raw === "male" || raw === "other") return raw;
  return "";
}

function sanitizePregnancyStatus(
  raw: unknown
): FamilyProfile["pregnancyStatus"] {
  if (raw === "pregnant" || raw === "breastfeeding" || raw === "none") {
    return raw;
  }
  return "not_applicable";
}

function sanitizeIsoTimestamp(raw: unknown): string {
  if (typeof raw === "string") {
    const trimmed = raw.trim().slice(0, 40);
    if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.\-+Z]+$/.test(trimmed)) {
      return trimmed;
    }
  }
  return new Date().toISOString();
}

function sanitizeBoundedStringList(
  raw: unknown,
  maxItems: number,
  maxItemLen = 400
): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      out.push(item.trim().slice(0, maxItemLen));
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

function sanitizeGuidanceCard(
  raw: GuidanceCard | null | undefined
): GuidanceCard | null {
  if (!raw || typeof raw !== "object") return null;
  const triageLevel =
    raw.triageLevel === "urgent_care" || raw.triageLevel === "consult_doctor"
      ? raw.triageLevel
      : "self_care";
  const otcOptions = Array.isArray(raw.otcOptions)
    ? raw.otcOptions
        .filter((o) => Boolean(o) && typeof o === "object")
        .slice(0, 12)
        .map((o) => ({
          genericName: clampStr(o.genericName, 120),
          drugClass: clampStr(o.drugClass, 120),
          purpose: clampStr(o.purpose, 240),
          caution: clampStr(o.caution, 320),
        }))
        .filter((o) => o.genericName.length > 0)
    : [];
  return {
    title: clampStr(raw.title, 180) || "Pharmacist guidance",
    triageLevel,
    summary: clampStr(raw.summary, 1000),
    otcOptions,
    safetyChecks: sanitizeBoundedStringList(raw.safetyChecks, 12, 400),
    precautions: sanitizeBoundedStringList(raw.precautions, 12, 400),
    expectedRelief: clampStr(raw.expectedRelief, 500),
    redFlags: sanitizeBoundedStringList(raw.redFlags, 12, 400),
  };
}

function sanitizeSummary(
  raw: RecoverySummary | null | undefined
): RecoverySummary | null {
  if (!raw || typeof raw !== "object") return null;
  return {
    headline: clampStr(raw.headline, 220) || "Recovery summary",
    overallTrend: clampStr(raw.overallTrend, 600),
    keyObservations: sanitizeBoundedStringList(raw.keyObservations, 10, 400),
    recommendedNextStep: clampStr(raw.recommendedNextStep, 800),
    doctorBriefEnglish: clampStr(raw.doctorBriefEnglish, 2000),
    generatedAt: sanitizeIsoTimestamp(raw.generatedAt),
  };
}

function sanitizeCheckIns(raw: CheckInEntry[]): CheckInEntry[] {
  return raw.slice(0, 16).map((c) => ({
    id: sanitizeId(c.id || String(Date.now())),
    slotNumber: Math.max(1, Math.min(16, Math.round(Number(c.slotNumber) || 1))),
    timestamp: sanitizeIsoTimestamp(c.timestamp),
    feeling: c.feeling === "better" || c.feeling === "worse" ? c.feeling : "same",
    temperature: clampStr(c.temperature, 16),
    tempUnit: c.tempUnit === "C" ? "C" : "F",
    newSymptoms: clampStr(c.newSymptoms, 300),
    doseTaken: Boolean(c.doseTaken),
    notes: clampStr(c.notes, 300),
    aiFeedback: clampStr(c.aiFeedback, 1200),
    triageLevel:
      c.triageLevel === "urgent_care" || c.triageLevel === "consult_doctor"
        ? c.triageLevel
        : "self_care",
  }));
}

export interface CloudUserAccount {
  ownerId: string;
  email: string;
  displayName: string;
  activeProfileId: string | null;
  language: Language;
  themeMode: ThemeMode;
  accentTheme: AccentTheme;
  autoRead: boolean;
  quietHours: QuietHoursConfig;
}

export async function ensureUserAccount(
  uid: string,
  email: string,
  displayName: string,
  defaults: {
    language: Language;
    themeMode: ThemeMode;
    accentTheme: AccentTheme;
    autoRead: boolean;
    quietHours: QuietHoursConfig;
  }
): Promise<CloudUserAccount> {
  const path = `users/${uid}`;
  const ref = doc(db, "users", uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data() as Partial<CloudUserAccount>;
      return {
        ownerId: uid,
        email: typeof d.email === "string" ? d.email : email,
        displayName:
          typeof d.displayName === "string" ? d.displayName : displayName,
        activeProfileId:
          typeof d.activeProfileId === "string" ? d.activeProfileId : null,
        language: d.language === "te" || d.language === "hi" ? d.language : "en",
        themeMode: d.themeMode === "dark" ? "dark" : "light",
        accentTheme:
          d.accentTheme === "sapphire" ||
          d.accentTheme === "emerald" ||
          d.accentTheme === "plum"
            ? d.accentTheme
            : "teal",
        autoRead: Boolean(d.autoRead),
        quietHours: d.quietHours
          ? sanitizeQuietHours(d.quietHours)
          : defaults.quietHours,
      };
    }

    const qh = sanitizeQuietHours(defaults.quietHours);
    await setDoc(ref, {
      ownerId: uid,
      email: clampStr(email, 200),
      displayName: clampStr(displayName, 100),
      activeProfileId: null,
      language: defaults.language,
      themeMode: defaults.themeMode,
      accentTheme: defaults.accentTheme,
      autoRead: defaults.autoRead,
      quietHours: qh,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ownerId: uid,
      email,
      displayName,
      activeProfileId: null,
      language: defaults.language,
      themeMode: defaults.themeMode,
      accentTheme: defaults.accentTheme,
      autoRead: defaults.autoRead,
      quietHours: qh,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAccountPrefs(
  uid: string,
  patch: Partial<
    Pick<
      CloudUserAccount,
      | "activeProfileId"
      | "language"
      | "themeMode"
      | "accentTheme"
      | "autoRead"
      | "quietHours"
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  const cleanPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if ("activeProfileId" in patch) {
    cleanPatch.activeProfileId = patch.activeProfileId
      ? sanitizeId(patch.activeProfileId)
      : null;
  }
  if (patch.language) cleanPatch.language = patch.language;
  if (patch.themeMode) cleanPatch.themeMode = patch.themeMode;
  if (patch.accentTheme) cleanPatch.accentTheme = patch.accentTheme;
  if (typeof patch.autoRead === "boolean") cleanPatch.autoRead = patch.autoRead;
  if (patch.quietHours) {
    cleanPatch.quietHours = sanitizeQuietHours(patch.quietHours);
  }
  try {
    await updateDoc(doc(db, "users", uid), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadFamilyProfiles(uid: string): Promise<FamilyProfile[]> {
  const path = `users/${uid}/profiles`;
  try {
    const q = query(
      collection(db, "users", uid, "profiles"),
      where("ownerId", "==", uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: uid,
          name: clampStr(d.name, 60) || "Member",
          relation: sanitizeRelation(d.relation),
          age: sanitizeAge(d.age),
          sex: sanitizeSex(d.sex),
          pregnancyStatus: sanitizePregnancyStatus(d.pregnancyStatus),
          allergies: sanitizeStringList(d.allergies, 30),
          chronicConditions: sanitizeStringList(d.chronicConditions, 30),
          currentMedications: sanitizeStringList(d.currentMedications, 30),
          notes: clampStr(d.notes, 600),
          isDefault: Boolean(d.isDefault),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as FamilyProfile;
      })
      .sort((a, b) => {
        if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
        return a.createdAt.localeCompare(b.createdAt);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFamilyProfile(
  uid: string,
  profile: Omit<FamilyProfile, "ownerId" | "createdAt" | "updatedAt">,
  isNew: boolean
): Promise<FamilyProfile> {
  const profileId = sanitizeId(profile.id);
  const path = `users/${uid}/profiles/${profileId}`;
  const cleanPayload = {
    name: clampStr(profile.name, 60) || "Member",
    relation: sanitizeRelation(profile.relation),
    age: sanitizeAge(profile.age),
    sex: sanitizeSex(profile.sex),
    pregnancyStatus: sanitizePregnancyStatus(profile.pregnancyStatus),
    allergies: sanitizeStringList(profile.allergies, 30),
    chronicConditions: sanitizeStringList(profile.chronicConditions, 30),
    currentMedications: sanitizeStringList(profile.currentMedications, 30),
    notes: clampStr(profile.notes, 600),
    isDefault: Boolean(profile.isDefault),
  };

  try {
    const ref = doc(db, "users", uid, "profiles", profileId);
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
    const now = new Date().toISOString();
    return {
      id: profileId,
      ownerId: uid,
      ...cleanPayload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function setDefaultProfileCloud(
  uid: string,
  profiles: FamilyProfile[],
  newDefaultId: string
): Promise<void> {
  const path = `users/${uid}/profiles`;
  try {
    const batch = writeBatch(db);
    profiles.forEach((p) => {
      const shouldBeDefault = p.id === newDefaultId;
      if (p.isDefault !== shouldBeDefault) {
        batch.update(doc(db, "users", uid, "profiles", sanitizeId(p.id)), {
          isDefault: shouldBeDefault,
          updatedAt: serverTimestamp(),
        });
      }
    });
    batch.update(doc(db, "users", uid), {
      activeProfileId: sanitizeId(newDefaultId),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFamilyProfile(
  uid: string,
  profileId: string
): Promise<void> {
  const safeId = sanitizeId(profileId);
  const path = `users/${uid}/profiles/${safeId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "profiles", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudConversations(
  uid: string
): Promise<Conversation[]> {
  const path = `users/${uid}/conversations`;
  try {
    const q = query(
      collection(db, "users", uid, "conversations"),
      where("ownerId", "==", uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          profileId: typeof d.profileId === "string" ? d.profileId : undefined,
          title: clampStr(d.title, 120) || "Consultation",
          language:
            d.language === "te" || d.language === "hi" ? d.language : "en",
          messages: [],
          messageCount:
            typeof d.messageCount === "number" ? d.messageCount : 0,
          lastSummary: clampStr(d.lastSummary, 240),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as Conversation;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 60);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadConversationMessages(
  uid: string,
  convId: string
): Promise<ChatMessage[]> {
  const safeConvId = sanitizeId(convId);
  const path = `users/${uid}/conversations/${safeConvId}/messages`;
  try {
    const q = query(
      collection(db, "users", uid, "conversations", safeConvId, "messages"),
      where("ownerId", "==", uid),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          role: d.role === "assistant" ? "assistant" : "user",
          text: typeof d.text === "string" ? d.text : "",
          language:
            d.language === "te" || d.language === "hi" ? d.language : "en",
          timestamp:
            typeof d.clientTimestamp === "string"
              ? d.clientTimestamp
              : tsToIso(d.createdAt),
          triageLevel: d.triageLevel,
          guidanceCard: d.guidanceCard ?? null,
          followUpChips: Array.isArray(d.followUpChips) ? d.followUpChips : [],
        } as ChatMessage;
      })
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function buildMessagePayload(uid: string, msg: ChatMessage) {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    role: msg.role,
    text: clampStr(msg.text, 4000),
    language: msg.language,
    clientTimestamp: sanitizeIsoTimestamp(msg.timestamp),
    createdAt: serverTimestamp(),
  };
  if (msg.triageLevel) {
    payload.triageLevel = msg.triageLevel;
  }
  const safeCard = sanitizeGuidanceCard(msg.guidanceCard);
  if (safeCard) {
    payload.guidanceCard = safeCard;
  }
  if (Array.isArray(msg.followUpChips) && msg.followUpChips.length > 0) {
    payload.followUpChips = sanitizeStringList(msg.followUpChips, 3);
  }
  return payload;
}

export async function createConversationWithMessage(
  uid: string,
  profileId: string,
  conv: { id: string; title: string; language: Language },
  firstMsg: ChatMessage
): Promise<void> {
  const safeConvId = sanitizeId(conv.id);
  const safeMsgId = sanitizeId(firstMsg.id);
  const safeProfileId = sanitizeId(profileId);
  const path = `users/${uid}/conversations/${safeConvId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "users", uid, "conversations", safeConvId), {
      ownerId: uid,
      profileId: safeProfileId,
      title: clampStr(conv.title, 120) || "Consultation",
      language: conv.language,
      messageCount: 1,
      lastSummary: clampStr(firstMsg.text, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(db, "users", uid, "conversations", safeConvId, "messages", safeMsgId),
      buildMessagePayload(uid, firstMsg)
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function appendMessageToConversation(
  uid: string,
  convId: string,
  nextMessageCount: number,
  msg: ChatMessage,
  summarySnippet: string
): Promise<void> {
  const safeConvId = sanitizeId(convId);
  const safeMsgId = sanitizeId(msg.id);
  const path = `users/${uid}/conversations/${safeConvId}/messages/${safeMsgId}`;
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, "users", uid, "conversations", safeConvId, "messages", safeMsgId),
      buildMessagePayload(uid, msg)
    );
    batch.update(doc(db, "users", uid, "conversations", safeConvId), {
      messageCount: Math.max(0, Math.min(500, Math.round(nextMessageCount))),
      lastSummary: clampStr(summarySnippet, 240),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteConversationWithMessages(
  uid: string,
  convId: string
): Promise<void> {
  const safeConvId = sanitizeId(convId);
  const path = `users/${uid}/conversations/${safeConvId}`;
  try {
    const msgQ = query(
      collection(db, "users", uid, "conversations", safeConvId, "messages"),
      where("ownerId", "==", uid),
      limit(150)
    );
    const snap = await getDocs(msgQ);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, "users", uid, "conversations", safeConvId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudRecoveryCycles(
  uid: string
): Promise<RecoveryCycle[]> {
  const path = `users/${uid}/recoveryCycles`;
  try {
    const q = query(
      collection(db, "users", uid, "recoveryCycles"),
      where("ownerId", "==", uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          profileId: typeof d.profileId === "string" ? d.profileId : undefined,
          conditionTitle: clampStr(d.conditionTitle, 140) || "Recovery cycle",
          language:
            d.language === "te" || d.language === "hi" ? d.language : "en",
          startedAt: tsToIso(d.startedAt),
          endsAt: tsToIso(d.endsAt),
          nextCheckInAt:
            typeof d.nextCheckInAt === "string" ? d.nextCheckInAt : null,
          intervalHours:
            typeof d.intervalHours === "number" ? d.intervalHours : 6,
          maxCheckIns: typeof d.maxCheckIns === "number" ? d.maxCheckIns : 8,
          status:
            d.status === "paused" ||
            d.status === "completed" ||
            d.status === "recovered"
              ? d.status
              : "active",
          checkIns: Array.isArray(d.checkIns) ? d.checkIns : [],
          pendingCheckIn: Boolean(d.pendingCheckIn),
          lastNotifiedSlot:
            typeof d.lastNotifiedSlot === "number" ? d.lastNotifiedSlot : 0,
          summary: d.summary ?? null,
          sourceConversationId:
            typeof d.sourceConversationId === "string"
              ? d.sourceConversationId
              : null,
        } as RecoveryCycle;
      })
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, 40);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createRecoveryCycleCloud(
  uid: string,
  profileId: string,
  cycle: RecoveryCycle
): Promise<void> {
  const safeId = sanitizeId(cycle.id);
  const path = `users/${uid}/recoveryCycles/${safeId}`;
  try {
    await setDoc(doc(db, "users", uid, "recoveryCycles", safeId), {
      ownerId: uid,
      profileId: sanitizeId(profileId),
      conditionTitle: clampStr(cycle.conditionTitle, 140) || "Recovery cycle",
      language: cycle.language,
      startedAt: sanitizeIsoTimestamp(cycle.startedAt),
      endsAt: sanitizeIsoTimestamp(cycle.endsAt),
      nextCheckInAt: cycle.nextCheckInAt
        ? sanitizeIsoTimestamp(cycle.nextCheckInAt)
        : null,
      intervalHours: Math.max(1, Math.min(24, Math.round(cycle.intervalHours))),
      maxCheckIns: Math.max(1, Math.min(16, Math.round(cycle.maxCheckIns))),
      status: cycle.status,
      checkIns: sanitizeCheckIns(cycle.checkIns),
      pendingCheckIn: Boolean(cycle.pendingCheckIn),
      lastNotifiedSlot: Math.max(
        0,
        Math.min(16, Math.round(cycle.lastNotifiedSlot))
      ),
      summary: sanitizeSummary(cycle.summary),
      sourceConversationId: cycle.sourceConversationId
        ? sanitizeId(cycle.sourceConversationId)
        : null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRecoveryCycleCloud(
  uid: string,
  cycle: RecoveryCycle,
  onlySummary = false
): Promise<void> {
  const safeId = sanitizeId(cycle.id);
  const path = `users/${uid}/recoveryCycles/${safeId}`;
  try {
    const patch = onlySummary
      ? {
          summary: sanitizeSummary(cycle.summary),
          updatedAt: serverTimestamp(),
        }
      : {
          nextCheckInAt: cycle.nextCheckInAt
            ? sanitizeIsoTimestamp(cycle.nextCheckInAt)
            : null,
          status: cycle.status,
          checkIns: sanitizeCheckIns(cycle.checkIns),
          pendingCheckIn: Boolean(cycle.pendingCheckIn),
          lastNotifiedSlot: Math.max(
            0,
            Math.min(16, Math.round(cycle.lastNotifiedSlot))
          ),
          summary: sanitizeSummary(cycle.summary),
          updatedAt: serverTimestamp(),
        };
    await updateDoc(doc(db, "users", uid, "recoveryCycles", safeId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRecoveryCycleCloud(
  uid: string,
  cycleId: string
): Promise<void> {
  const safeId = sanitizeId(cycleId);
  const path = `users/${uid}/recoveryCycles/${safeId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "recoveryCycles", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importLocalDataToCloud(
  uid: string,
  profileId: string,
  localContext: HealthContext,
  localConversations: Conversation[],
  localCycles: RecoveryCycle[],
  displayName: string
): Promise<FamilyProfile> {
  const safeProfileId = sanitizeId(profileId);
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    const profileName = clampStr(displayName || "Myself", 60) || "Myself";
    batch.set(doc(db, "users", uid, "profiles", safeProfileId), {
      ownerId: uid,
      name: profileName,
      relation: "self",
      age: sanitizeAge(localContext.age),
      sex: sanitizeSex(localContext.sex),
      pregnancyStatus: sanitizePregnancyStatus(localContext.pregnancyStatus),
      allergies: sanitizeStringList(localContext.allergies, 30),
      chronicConditions: sanitizeStringList(localContext.chronicConditions, 30),
      currentMedications: sanitizeStringList(localContext.currentMedications, 30),
      notes: clampStr(localContext.notes, 600),
      isDefault: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, "users", uid), {
      activeProfileId: safeProfileId,
      updatedAt: serverTimestamp(),
    });

    // Limit import size so a single batch stays well under Firestore's 500-op cap.
    const convSlice = localConversations.slice(0, 12);
    for (const c of convSlice) {
      const safeConvId = sanitizeId(c.id);
      const validMsgs = c.messages.filter((m) => !m.error).slice(-20);
      if (validMsgs.length === 0) continue;
      const last = validMsgs[validMsgs.length - 1];
      batch.set(doc(db, "users", uid, "conversations", safeConvId), {
        ownerId: uid,
        profileId: safeProfileId,
        title: clampStr(c.title, 120) || "Consultation",
        language: c.language,
        messageCount: validMsgs.length,
        lastSummary: clampStr(last.text, 240),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      for (const m of validMsgs) {
        const safeMsgId = sanitizeId(m.id);
        batch.set(
          doc(
            db,
            "users",
            uid,
            "conversations",
            safeConvId,
            "messages",
            safeMsgId
          ),
          buildMessagePayload(uid, m)
        );
      }
    }

    const cycleSlice = localCycles.slice(0, 8);
    for (const r of cycleSlice) {
      const safeCycleId = sanitizeId(r.id);
      batch.set(doc(db, "users", uid, "recoveryCycles", safeCycleId), {
        ownerId: uid,
        profileId: safeProfileId,
        conditionTitle: clampStr(r.conditionTitle, 140) || "Recovery cycle",
        language: r.language,
        startedAt: sanitizeIsoTimestamp(r.startedAt),
        endsAt: sanitizeIsoTimestamp(r.endsAt),
        nextCheckInAt: r.nextCheckInAt
          ? sanitizeIsoTimestamp(r.nextCheckInAt)
          : null,
        intervalHours: Math.max(1, Math.min(24, Math.round(r.intervalHours))),
        maxCheckIns: Math.max(1, Math.min(16, Math.round(r.maxCheckIns))),
        status: r.status,
        checkIns: sanitizeCheckIns(r.checkIns),
        pendingCheckIn: Boolean(r.pendingCheckIn),
        lastNotifiedSlot: Math.max(
          0,
          Math.min(16, Math.round(r.lastNotifiedSlot))
        ),
        summary: sanitizeSummary(r.summary),
        sourceConversationId: r.sourceConversationId
          ? sanitizeId(r.sourceConversationId)
          : null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    const now = new Date().toISOString();
    return {
      id: safeProfileId,
      ownerId: uid,
      name: profileName,
      relation: "self",
      age: sanitizeAge(localContext.age),
      sex: localContext.sex,
      pregnancyStatus: localContext.pregnancyStatus,
      allergies: sanitizeStringList(localContext.allergies, 30),
      chronicConditions: sanitizeStringList(localContext.chronicConditions, 30),
      currentMedications: sanitizeStringList(localContext.currentMedications, 30),
      notes: clampStr(localContext.notes, 600),
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function profileToHealthContext(
  profile: FamilyProfile,
  conversations: Conversation[],
  recoveryCycles: RecoveryCycle[]
): HealthContext {
  const memory: string[] = [];
  const activeCycle = recoveryCycles.find(
    (c) =>
      c.profileId === profile.id &&
      (c.status === "active" || c.status === "paused")
  );
  if (activeCycle) {
    const lastCheck = activeCycle.checkIns[activeCycle.checkIns.length - 1];
    memory.push(
      `Active 48h recovery tracker: ${activeCycle.conditionTitle} (${activeCycle.checkIns.length}/${activeCycle.maxCheckIns} check-ins${
        lastCheck
          ? `, latest feeling=${lastCheck.feeling}${
              lastCheck.temperature
                ? `, temp=${lastCheck.temperature}°${lastCheck.tempUnit}`
                : ""
            }`
          : ""
      }).`
    );
  }

  const recentConvs = conversations
    .filter((c) => c.profileId === profile.id)
    .slice(0, 3);
  for (const c of recentConvs) {
    const snippet = c.lastSummary ? ` — ${c.lastSummary.slice(0, 100)}` : "";
    memory.push(`Recent visit topic: ${c.title}${snippet}`);
  }

  return {
    age: profile.age,
    sex: profile.sex,
    pregnancyStatus: profile.pregnancyStatus,
    allergies: profile.allergies,
    chronicConditions: profile.chronicConditions,
    currentMedications: profile.currentMedications,
    notes: profile.notes,
    profileName: profile.name,
    relation: profile.relation,
    recentMemory: memory,
  };
}

const VALID_MED_SLOTS: MedicationSlot[] = [
  "morning",
  "afternoon",
  "evening",
  "night",
];
const MED_TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const MED_DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

function sanitizeMedSlots(raw: unknown): MedicationSlot[] {
  if (!Array.isArray(raw)) return [];
  const out: MedicationSlot[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      (VALID_MED_SLOTS as string[]).includes(item) &&
      !out.includes(item as MedicationSlot)
    ) {
      out.push(item as MedicationSlot);
      if (out.length >= 4) break;
    }
  }
  return out;
}

function sanitizeMedTimes(raw: unknown, count: number): string[] {
  const defaults = ["08:00", "13:00", "18:00", "21:00"];
  const arr = Array.isArray(raw) ? raw : [];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const val = arr[i];
    if (typeof val === "string" && MED_TIME_RE.test(val.trim())) {
      out.push(val.trim());
    } else {
      out.push(defaults[i] ?? "08:00");
    }
  }
  return out;
}

function sanitizeMealTiming(raw: unknown): MedicationMealTiming {
  if (
    raw === "before_food" ||
    raw === "after_food" ||
    raw === "with_food" ||
    raw === "anytime"
  ) {
    return raw;
  }
  return "after_food";
}

function sanitizeRemainingPills(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(1000, n));
}

function sanitizeRefillAt(raw: unknown): number {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return 5;
  return Math.max(1, Math.min(100, n));
}

function sanitizeTakenDate(raw: unknown): string {
  if (typeof raw === "string" && MED_DATE_RE.test(raw.trim())) {
    return raw.trim();
  }
  return "";
}

function sanitizeAdherenceHistory(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const unique: string[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      MED_DATE_RE.test(item.trim()) &&
      !unique.includes(item.trim())
    ) {
      unique.push(item.trim());
    }
  }
  return unique.sort().slice(-14);
}

export async function loadCloudMedications(
  uid: string
): Promise<MedicationSchedule[]> {
  const path = `users/${uid}/medications`;
  try {
    const q = query(
      collection(db, "users", uid, "medications"),
      where("ownerId", "==", uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const slots = sanitizeMedSlots(d.slots);
        const safeSlots: MedicationSlot[] =
          slots.length > 0 ? slots : ["morning"];
        return {
          id: docSnap.id,
          ownerId: uid,
          profileId: typeof d.profileId === "string" ? d.profileId : undefined,
          name: clampStr(d.name, 100) || "Medication",
          dosage: clampStr(d.dosage, 60),
          slots: safeSlots,
          times: sanitizeMedTimes(d.times, safeSlots.length),
          mealTiming: sanitizeMealTiming(d.mealTiming),
          remainingPills: sanitizeRemainingPills(d.remainingPills),
          refillAt: sanitizeRefillAt(d.refillAt),
          active: Boolean(d.active),
          notes: clampStr(d.notes, 240),
          takenDate: sanitizeTakenDate(d.takenDate),
          takenSlots: sanitizeMedSlots(d.takenSlots),
          skippedSlots: sanitizeMedSlots(d.skippedSlots),
          adherenceHistory: sanitizeAdherenceHistory(d.adherenceHistory),
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        } as MedicationSchedule;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createMedicationCloud(
  uid: string,
  profileId: string,
  med: MedicationSchedule
): Promise<void> {
  const safeId = sanitizeId(med.id);
  const path = `users/${uid}/medications/${safeId}`;
  const slots = sanitizeMedSlots(med.slots);
  const safeSlots: MedicationSlot[] = slots.length > 0 ? slots : ["morning"];
  try {
    await setDoc(doc(db, "users", uid, "medications", safeId), {
      ownerId: uid,
      profileId: sanitizeId(profileId),
      name: clampStr(med.name, 100) || "Medication",
      dosage: clampStr(med.dosage, 60),
      slots: safeSlots,
      times: sanitizeMedTimes(med.times, safeSlots.length),
      mealTiming: sanitizeMealTiming(med.mealTiming),
      remainingPills: sanitizeRemainingPills(med.remainingPills),
      refillAt: sanitizeRefillAt(med.refillAt),
      active: Boolean(med.active),
      notes: clampStr(med.notes, 240),
      takenDate: sanitizeTakenDate(med.takenDate),
      takenSlots: sanitizeMedSlots(med.takenSlots),
      skippedSlots: sanitizeMedSlots(med.skippedSlots),
      adherenceHistory: sanitizeAdherenceHistory(med.adherenceHistory),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMedicationDoseCloud(
  uid: string,
  med: MedicationSchedule
): Promise<void> {
  const safeId = sanitizeId(med.id);
  const path = `users/${uid}/medications/${safeId}`;
  try {
    await updateDoc(doc(db, "users", uid, "medications", safeId), {
      takenDate: sanitizeTakenDate(med.takenDate),
      takenSlots: sanitizeMedSlots(med.takenSlots),
      skippedSlots: sanitizeMedSlots(med.skippedSlots),
      adherenceHistory: sanitizeAdherenceHistory(med.adherenceHistory),
      remainingPills: sanitizeRemainingPills(med.remainingPills),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMedicationScheduleCloud(
  uid: string,
  med: MedicationSchedule
): Promise<void> {
  const safeId = sanitizeId(med.id);
  const path = `users/${uid}/medications/${safeId}`;
  const slots = sanitizeMedSlots(med.slots);
  const safeSlots: MedicationSlot[] = slots.length > 0 ? slots : ["morning"];
  try {
    await updateDoc(doc(db, "users", uid, "medications", safeId), {
      name: clampStr(med.name, 100) || "Medication",
      dosage: clampStr(med.dosage, 60),
      slots: safeSlots,
      times: sanitizeMedTimes(med.times, safeSlots.length),
      mealTiming: sanitizeMealTiming(med.mealTiming),
      remainingPills: sanitizeRemainingPills(med.remainingPills),
      refillAt: sanitizeRefillAt(med.refillAt),
      active: Boolean(med.active),
      notes: clampStr(med.notes, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMedicationCloud(
  uid: string,
  medId: string
): Promise<void> {
  const safeId = sanitizeId(medId);
  const path = `users/${uid}/medications/${safeId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "medications", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

