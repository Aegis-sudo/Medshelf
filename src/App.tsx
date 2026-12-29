import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import type {
  AccentTheme,
  ActiveTab,
  ChatApiResponse,
  ChatMessage,
  CheckInEntry,
  Conversation,
  FamilyProfile,
  FeelingLevel,
  GroundedLookupResult,
  HealthContext,
  Language,
  MedicationSchedule,
  MedicationSlot,
  QuietHoursConfig,
  RecoveryCycle,
  RecoverySummary,
  TempUnit,
  ThemeMode,
} from "./types";
import { ACCENT_OPTIONS, LANGUAGE_OPTIONS, UI_COPY } from "./i18n";
import { RECOVERY_COPY } from "./recoveryI18n";
import { FAMILY_COPY } from "./familyI18n";
import { CLARA_COPY } from "./claraI18n";
import type { ClaraMood } from "./claraI18n";
import { ClaraAvatar } from "./components/ClaraAvatar";
import { TABLET_COPY } from "./tabletI18n";
import { ENHANCED_COPY } from "./enhancedI18n";
import { MEDS_COPY } from "./medsI18n";
import { BRIEF_COPY } from "./briefI18n";
import { SEARCH_COPY } from "./searchI18n";
import { TabletScanView } from "./components/TabletScanView";
import { DocumentAnalyzerPanel } from "./components/DocumentAnalyzerPanel";
import { LiveVoiceModal } from "./components/LiveVoiceModal";
import { MedicationsView } from "./components/MedicationsView";
import type { MedicationFormPayload } from "./components/MedicationsView";
import { DoctorBriefModal } from "./components/DoctorBriefModal";
import { HistorySearchModal } from "./components/HistorySearchModal";
import { auth, googleProvider, isQuotaError } from "./firebase";
import { getApiHeaders } from "./utils/apiAuth";
import {
  appendMessageToConversation,
  createConversationWithMessage,
  createMedicationCloud,
  createRecoveryCycleCloud,
  deleteConversationWithMessages,
  deleteFamilyProfile,
  deleteMedicationCloud,
  deleteRecoveryCycleCloud,
  ensureUserAccount,
  importLocalDataToCloud,
  loadCloudConversations,
  loadCloudMedications,
  loadCloudRecoveryCycles,
  loadConversationMessages,
  loadFamilyProfiles,
  profileToHealthContext,
  saveFamilyProfile,
  setDefaultProfileCloud,
  updateMedicationDoseCloud,
  updateMedicationScheduleCloud,
  updateRecoveryCycleCloud,
  updateUserAccountPrefs,
} from "./utils/cloudStore";
import {
  DEFAULT_SLOT_TIMES,
  getLocalDateKey,
  hasHealthContext,
  isInQuietHours,
  loadAccentTheme,
  loadActiveConversationId,
  loadAutoRead,
  loadConversations,
  loadHealthContext,
  loadLanguage,
  loadMedications,
  loadQuietHours,
  loadRecoveryCycles,
  loadThemeMode,
  nextAllowedCheckInTime,
  saveAccentTheme,
  saveActiveConversationId,
  saveAutoRead,
  saveConversations,
  saveHealthContext,
  saveLanguage,
  saveMedications,
  saveQuietHours,
  saveRecoveryCycles,
  saveThemeMode,
} from "./utils/storage";
import { ZeroState } from "./components/ZeroState";
import { GuidanceCardView } from "./components/GuidanceCardView";
import { ContextDrawer } from "./components/ContextDrawer";
import { HistoryRail } from "./components/HistoryRail";
import { Composer } from "./components/Composer";
import { RecoveryView } from "./components/RecoveryView";
import { CheckInModal } from "./components/CheckInModal";
import { FamilyDrawer } from "./components/FamilyDrawer";
import { PranaLogoMark } from "./components/PranaLogoMark";
import {
  Activity,
  AudioLines,
  Bell,
  Check,
  ChevronDown,
  Camera,
  ClipboardPlus,
  Cloud,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  MapPin,
  Menu,
  Moon,
  Palette,
  Pill,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Square,
  Sun,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function makeTitle(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 42) return clean;
  return `${clean.slice(0, 42).trim()}...`;
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function toSafeExternalUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [accentTheme, setAccentTheme] = useState<AccentTheme>(() =>
    loadAccentTheme()
  );
  const [autoRead, setAutoRead] = useState<boolean>(() => loadAutoRead());
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations()
  );
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(() => {
    const initialLang = loadLanguage();
    const savedId = loadActiveConversationId();
    const list = loadConversations();
    if (
      savedId &&
      list.some((c) => c.id === savedId && c.language === initialLang)
    ) {
      return savedId;
    }
    return null;
  });
  const [healthContext, setHealthContext] = useState<HealthContext>(() =>
    loadHealthContext()
  );

  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  // Phase 2: 48-hour recovery tracker & 6-hour check-in state
  const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
  const [recoveryCycles, setRecoveryCycles] = useState<RecoveryCycle[]>(() =>
    loadRecoveryCycles()
  );
  const [medications, setMedications] = useState<MedicationSchedule[]>(() =>
    loadMedications()
  );
  const [dismissedDoseKeys, setDismissedDoseKeys] = useState<string[]>([]);
  const [testDoseReminder, setTestDoseReminder] = useState<{
    medId: string;
    name: string;
    dosage: string;
    slot: MedicationSlot;
    time: string;
    mealLabel: string;
  } | null>(null);
  const notifiedDoseKeysRef = useRef<Set<string>>(new Set());
  const [quietHours, setQuietHours] = useState<QuietHoursConfig>(() =>
    loadQuietHours()
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [checkInModalCycleId, setCheckInModalCycleId] = useState<string | null>(
    null
  );
  const [dismissedBannerCycleId, setDismissedBannerCycleId] = useState<
    string | null
  >(null);
  const [generatingSummaryId, setGeneratingSummaryId] = useState<string | null>(
    null
  );
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "unsupported";
    }
    return Notification.permission;
  });

  // Phase 3: Auth, Family Profiles & Cloud Sync state
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<
    "local" | "syncing" | "synced" | "error"
  >("local");
  const [familyProfiles, setFamilyProfiles] = useState<FamilyProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [familyDrawerOpen, setFamilyDrawerOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [importingLocal, setImportingLocal] = useState(false);
  const [signInError, setSignInError] = useState("");
  const [hasLocalDataToImport, setHasLocalDataToImport] = useState(false);
  const loadedConvIdsRef = useRef<Set<string>>(new Set());
  const switcherRef = useRef<HTMLDivElement | null>(null);

  // Spoken audio state (per-message Play/Stop + cached audio blob URLs)
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [audioErrorById, setAudioErrorById] = useState<Record<string, string>>(
    {}
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const recoveryCyclesRef = useRef<RecoveryCycle[]>(recoveryCycles);
  const autoSummaryTriggeredRef = useRef<Set<string>>(new Set());

  // Clara interactive AI doctor companion state
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [claraHappyBurst, setClaraHappyBurst] = useState(false);
  const [claraPopoverOpen, setClaraPopoverOpen] = useState(false);
  const [claraGreetingIdx, setClaraGreetingIdx] = useState(0);
  const claraPopoverRef = useRef<HTMLDivElement | null>(null);
  const claraHappyTimerRef = useRef<number | null>(null);

  const isCloudActive = Boolean(cloudUser && cloudUser.emailVerified);
  const copy = UI_COPY[language];
  const rcopy = RECOVERY_COPY[language];
  const fcopy = FAMILY_COPY[language];
  const mcopy = MEDS_COPY[language];
  const bcopy = BRIEF_COPY[language];
  const scopy = SEARCH_COPY[language];

  const activeProfile = useMemo(() => {
    if (!isCloudActive || familyProfiles.length === 0) return null;
    return (
      familyProfiles.find((p) => p.id === activeProfileId) ??
      familyProfiles.find((p) => p.isDefault) ??
      familyProfiles[0] ??
      null
    );
  }, [isCloudActive, familyProfiles, activeProfileId]);

  // Show only conversations for the active language (and active family profile when signed in).
  const visibleConversations = useMemo(
    () =>
      conversations.filter((c) => {
        if (c.language !== language) return false;
        if (isCloudActive && activeProfile) {
          return !c.profileId || c.profileId === activeProfile.id;
        }
        return true;
      }),
    [conversations, language, isCloudActive, activeProfile]
  );

  // Show recovery cycles scoped to the active family member when signed in.
  const visibleRecoveryCycles = useMemo(
    () =>
      recoveryCycles.filter((c) => {
        if (isCloudActive && activeProfile) {
          return !c.profileId || c.profileId === activeProfile.id;
        }
        return true;
      }),
    [recoveryCycles, isCloudActive, activeProfile]
  );

  // Show medication schedules scoped to the active family member when signed in.
  const visibleMedications = useMemo(
    () =>
      medications.filter((m) => {
        if (isCloudActive && activeProfile) {
          return !m.profileId || m.profileId === activeProfile.id;
        }
        return true;
      }),
    [medications, isCloudActive, activeProfile]
  );

  const activeConversation = useMemo(
    () =>
      visibleConversations.find((c) => c.id === activeConversationId) ?? null,
    [visibleConversations, activeConversationId]
  );

  const messages = activeConversation?.messages ?? [];

  const latestQuickReplies = useMemo(() => {
    if (messages.length === 0) return [];
    const last = messages[messages.length - 1];
    if (last.role !== "assistant" || last.error) return [];
    return last.followUpChips ?? [];
  }, [messages]);

  const claraCopy = CLARA_COPY[language];
  const tcopy = TABLET_COPY[language];
  const ecopy = ENHANCED_COPY[language];

  const [scanMode, setScanMode] = useState<"tablet" | "document">("tablet");
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lookupLoadingKey, setLookupLoadingKey] = useState<string | null>(null);
  const [lookupErrors, setLookupErrors] = useState<Record<string, string>>({});

  const activeClaraMood = useMemo<ClaraMood>(() => {
    if (playingMessageId !== null || loadingAudioId !== null) return "speaking";
    if (isSending) return "thinking";
    if (isVoiceActive) return "listening";
    if (claraHappyBurst) return "happy";
    if (draft.trim().length > 0 && activeTab === "chat") return "listening";
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === "assistant" && !m.error);
    if (lastAssistant?.triageLevel === "urgent_care") return "urgent";
    if (lastAssistant?.triageLevel === "consult_doctor") return "caring";
    if (lastAssistant?.triageLevel === "self_care") return "happy";
    return "idle";
  }, [
    playingMessageId,
    loadingAudioId,
    isSending,
    isVoiceActive,
    claraHappyBurst,
    draft,
    activeTab,
    messages,
  ]);

  function getMessageClaraMood(msg: ChatMessage, isPlaying: boolean): ClaraMood {
    if (isPlaying) return "speaking";
    if (msg.triageLevel === "urgent_care") return "urgent";
    if (msg.triageLevel === "consult_doctor") return "caring";
    if (msg.triageLevel === "self_care") return "happy";
    return "idle";
  }

  function triggerClaraHappyBurst() {
    setClaraHappyBurst(true);
    setClaraGreetingIdx((i) => (i + 1) % claraCopy.greetings.length);
    if (claraHappyTimerRef.current !== null) {
      window.clearTimeout(claraHappyTimerRef.current);
    }
    claraHappyTimerRef.current = window.setTimeout(() => {
      setClaraHappyBurst(false);
    }, 1800);
  }

  useEffect(() => {
    if (!claraPopoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        claraPopoverRef.current &&
        !claraPopoverRef.current.contains(e.target as Node)
      ) {
        setClaraPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setClaraPopoverOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [claraPopoverOpen]);

  useEffect(() => {
    return () => {
      if (claraHappyTimerRef.current !== null) {
        window.clearTimeout(claraHappyTimerRef.current);
      }
    };
  }, []);

  // Build effective safety memory (profile allergies/meds/conditions + recent chats + active recovery).
  const effectiveHealthContext = useMemo<HealthContext>(() => {
    if (activeProfile) {
      return profileToHealthContext(
        activeProfile,
        conversations,
        recoveryCycles
      );
    }
    const mem: string[] = [];
    const activeCycle = recoveryCycles.find(
      (c) => c.status === "active" || c.status === "paused"
    );
    if (activeCycle) {
      const last = activeCycle.checkIns[activeCycle.checkIns.length - 1];
      mem.push(
        `Active 48h recovery tracker: ${activeCycle.conditionTitle} (${activeCycle.checkIns.length}/${activeCycle.maxCheckIns} check-ins${
          last ? `, latest feeling=${last.feeling}` : ""
        }).`
      );
    }
    conversations.slice(0, 3).forEach((c) => {
      mem.push(`Recent visit topic: ${c.title}`);
    });
    return {
      ...healthContext,
      recentMemory: mem,
    };
  }, [activeProfile, healthContext, conversations, recoveryCycles]);

  const contextActive = hasHealthContext(effectiveHealthContext);

  const contextSummaryText = useMemo(() => {
    const parts: string[] = [];
    if (effectiveHealthContext.age.trim()) {
      parts.push(
        `${effectiveHealthContext.age.trim()} ${copy.contextYearsShort}`
      );
    }
    if (effectiveHealthContext.pregnancyStatus === "pregnant") {
      parts.push(copy.contextPregnancyOptions.pregnant);
    } else if (effectiveHealthContext.pregnancyStatus === "breastfeeding") {
      parts.push(copy.contextPregnancyOptions.breastfeeding);
    }
    if (effectiveHealthContext.allergies.length > 0) {
      parts.push(
        `${effectiveHealthContext.allergies.length} ${copy.contextAllergiesShort}`
      );
    }
    if (effectiveHealthContext.chronicConditions.length > 0) {
      parts.push(
        `${effectiveHealthContext.chronicConditions.length} ${copy.contextConditionsShort}`
      );
    }
    if (effectiveHealthContext.currentMedications.length > 0) {
      parts.push(
        `${effectiveHealthContext.currentMedications.length} ${copy.contextMedsShort}`
      );
    }
    return parts.join(" · ");
  }, [effectiveHealthContext, copy]);

  const activeAccentMeta =
    ACCENT_OPTIONS.find((a) => a.id === accentTheme) ?? ACCENT_OPTIONS[0];

  useEffect(() => {
    saveLanguage(language);
    document.documentElement.lang = language;
    document.documentElement.dataset.lang = language;
  }, [language]);

  useEffect(() => {
    saveThemeMode(themeMode);
    const root = document.documentElement;
    root.classList.toggle("dark", themeMode === "dark");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        themeMode === "dark" ? "#0E1516" : "#F6F8F8"
      );
    }
  }, [themeMode]);

  useEffect(() => {
    saveAccentTheme(accentTheme);
    document.documentElement.setAttribute("data-accent", accentTheme);
  }, [accentTheme]);

  useEffect(() => {
    saveAutoRead(autoRead);
  }, [autoRead]);

  // Persist locally only when not in cloud mode so cloud hydration never clobbers guest records.
  useEffect(() => {
    if (!isCloudActive) {
      saveConversations(conversations);
    }
  }, [conversations, isCloudActive]);

  useEffect(() => {
    if (!isCloudActive) {
      saveActiveConversationId(activeConversationId);
    }
  }, [activeConversationId, isCloudActive]);

  useEffect(() => {
    if (!isCloudActive) {
      saveHealthContext(healthContext);
    }
  }, [healthContext, isCloudActive]);

  useEffect(() => {
    recoveryCyclesRef.current = recoveryCycles;
    if (!isCloudActive) {
      saveRecoveryCycles(recoveryCycles);
    }
  }, [recoveryCycles, isCloudActive]);

  useEffect(() => {
    saveQuietHours(quietHours);
  }, [quietHours]);

  useEffect(() => {
    if (!isCloudActive) {
      saveMedications(medications);
    }
  }, [medications, isCloudActive]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!switcherOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [switcherOpen]);

  useEffect(() => {
    if (!paletteOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        paletteRef.current &&
        !paletteRef.current.contains(e.target as Node)
      ) {
        setPaletteOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaletteOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [paletteOpen]);

  useEffect(() => {
    if (messages.length > 0 || isSending) {
      streamEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages.length, isSending]);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (chatAbortRef.current) {
        chatAbortRef.current.abort();
        chatAbortRef.current = null;
      }
    };
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingMessageId(null);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  const playMessageAudio = useCallback(
    async (msgId: string, text: string, msgLang: Language) => {
      if (playingMessageId === msgId) {
        stopAudio();
        return;
      }

      stopAudio();
      setAudioErrorById((prev) => {
        const next = { ...prev };
        delete next[msgId];
        return next;
      });

      const cacheKey = `${msgId}_${msgLang}`;
      let objectUrl = audioCacheRef.current.get(cacheKey);

      if (!objectUrl) {
        setLoadingAudioId(msgId);
        try {
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: await getApiHeaders(),
            body: JSON.stringify({ text, language: msgLang }),
          });
          const rawText = await res.text();
          let data: {
            audioBase64?: string;
            mimeType?: string;
            error?: string;
          } = {};
          try {
            data = JSON.parse(rawText) as typeof data;
          } catch {
            throw new Error(UI_COPY[msgLang].serverBusyError);
          }
          if (!res.ok || !data.audioBase64) {
            throw new Error(data.error || UI_COPY[msgLang].audioError);
          }
          const byteChars = atob(data.audioBase64);
          const bytes = new Uint8Array(byteChars.length);
          for (let i = 0; i < byteChars.length; i += 1) {
            bytes[i] = byteChars.charCodeAt(i);
          }
          const blob = new Blob([bytes], {
            type: data.mimeType || "audio/wav",
          });
          objectUrl = URL.createObjectURL(blob);
          audioCacheRef.current.set(cacheKey, objectUrl);
        } catch (err) {
          setLoadingAudioId(null);
          setAudioErrorById((prev) => ({
            ...prev,
            [msgId]:
              err instanceof Error ? err.message : UI_COPY[msgLang].audioError,
          }));
          return;
        } finally {
          setLoadingAudioId(null);
        }
      }

      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      setPlayingMessageId(msgId);
      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingMessageId(null);
        }
      };
      audio.onerror = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingMessageId(null);
        }
        setAudioErrorById((prev) => ({
          ...prev,
          [msgId]: UI_COPY[msgLang].audioError,
        }));
      };

      try {
        await audio.play();
      } catch {
        setPlayingMessageId(null);
        setAudioErrorById((prev) => ({
          ...prev,
          [msgId]: UI_COPY[msgLang].audioError,
        }));
      }
    },
    [playingMessageId, stopAudio]
  );

  const stopGeneration = useCallback(
    (showNotice: boolean) => {
      if (chatAbortRef.current) {
        chatAbortRef.current.abort();
        chatAbortRef.current = null;
      }
      setIsSending(false);
      if (showNotice) {
        showToast(copy.responseStoppedToast);
      }
    },
    [copy.responseStoppedToast, showToast]
  );

  const reportCloudError = useCallback(
    (err: unknown) => {
      setSyncStatus("error");
      if (isQuotaError(err)) {
        showToast(fcopy.quotaExceededToast);
      } else {
        showToast(fcopy.syncErrorToast);
      }
    },
    [fcopy.quotaExceededToast, fcopy.syncErrorToast, showToast]
  );

  // Firebase Auth listener & initial cloud hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setCloudUser(nextUser);
      setSignInError("");
      loadedConvIdsRef.current.clear();

      if (!nextUser) {
        setFamilyProfiles([]);
        setActiveProfileId(null);
        setHasLocalDataToImport(false);
        setSyncStatus("local");
        setConversations(loadConversations());
        setRecoveryCycles(loadRecoveryCycles());
        setMedications(loadMedications());
        setHealthContext(loadHealthContext());
        setQuietHours(loadQuietHours());
        setActiveConversationId(null);
        setAuthLoading(false);
        return;
      }

      if (!nextUser.emailVerified) {
        setSyncStatus("local");
        setAuthLoading(false);
        return;
      }

      setSyncStatus("syncing");
      try {
        const account = await ensureUserAccount(
          nextUser.uid,
          nextUser.email || "",
          nextUser.displayName || "",
          {
            language: loadLanguage(),
            themeMode: loadThemeMode(),
            accentTheme: loadAccentTheme(),
            autoRead: loadAutoRead(),
            quietHours: loadQuietHours(),
          }
        );

        const [profiles, cloudConvs, cloudCycles, cloudMeds] =
          await Promise.all([
            loadFamilyProfiles(nextUser.uid),
            loadCloudConversations(nextUser.uid),
            loadCloudRecoveryCycles(nextUser.uid),
            loadCloudMedications(nextUser.uid),
          ]);

        setQuietHours(account.quietHours);

        const localCtx = loadHealthContext();
        const localConvs = loadConversations();
        const localCycles = loadRecoveryCycles();
        const hasLocal =
          hasHealthContext(localCtx) ||
          localConvs.length > 0 ||
          localCycles.length > 0;

        if (profiles.length === 0) {
          if (hasLocal) {
            setHasLocalDataToImport(true);
            setFamilyProfiles([]);
            setActiveProfileId(null);
            setFamilyDrawerOpen(true);
          } else {
            const starter = await saveFamilyProfile(
              nextUser.uid,
              {
                id: createId(),
                name: nextUser.displayName?.split(" ")[0] || "Myself",
                relation: "self",
                age: "",
                sex: "",
                pregnancyStatus: "not_applicable",
                allergies: [],
                chronicConditions: [],
                currentMedications: [],
                notes: "",
                isDefault: true,
              },
              true
            );
            setFamilyProfiles([starter]);
            setActiveProfileId(starter.id);
            await updateUserAccountPrefs(nextUser.uid, {
              activeProfileId: starter.id,
            });
          }
        } else {
          setHasLocalDataToImport(false);
          setFamilyProfiles(profiles);
          const preferred =
            account.activeProfileId &&
            profiles.some((p) => p.id === account.activeProfileId)
              ? account.activeProfileId
              : (profiles.find((p) => p.isDefault)?.id ?? profiles[0].id);
          setActiveProfileId(preferred);
        }

        setConversations(cloudConvs);
        setRecoveryCycles(cloudCycles);
        setMedications(cloudMeds);
        setActiveConversationId(null);
        setSyncStatus("synced");
      } catch (err) {
        reportCloudError(err);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSignIn() {
    setSignInError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setSignInError(fcopy.signInFailed);
    }
  }

  async function handleSignOut() {
    stopGeneration(false);
    stopAudio();
    try {
      await signOut(auth);
      setFamilyDrawerOpen(false);
      setSwitcherOpen(false);
    } catch {
      showToast(fcopy.syncErrorToast);
    }
  }

  async function handleSelectProfile(profileId: string) {
    if (profileId === activeProfileId) {
      setSwitcherOpen(false);
      return;
    }
    stopGeneration(false);
    stopAudio();
    setActiveProfileId(profileId);
    setActiveConversationId(null);
    setDraft("");
    setSwitcherOpen(false);
    const picked = familyProfiles.find((p) => p.id === profileId);
    if (picked) {
      showToast(fcopy.switchedProfileToast(picked.name));
    }
    if (isCloudActive && cloudUser) {
      try {
        await updateUserAccountPrefs(cloudUser.uid, {
          activeProfileId: profileId,
        });
      } catch (err) {
        reportCloudError(err);
      }
    }
  }

  async function handleSaveProfile(
    draftProfile: Omit<FamilyProfile, "ownerId" | "createdAt" | "updatedAt">,
    isNew: boolean
  ) {
    if (!isCloudActive || !cloudUser) return;
    setSyncStatus("syncing");
    try {
      const saved = await saveFamilyProfile(cloudUser.uid, draftProfile, isNew);
      setFamilyProfiles((prev) => {
        if (isNew) return [...prev, saved];
        return prev.map((p) => (p.id === saved.id ? saved : p));
      });
      if (isNew || !activeProfileId) {
        setActiveProfileId(saved.id);
        await updateUserAccountPrefs(cloudUser.uid, {
          activeProfileId: saved.id,
        });
      }
      setSyncStatus("synced");
      showToast(fcopy.profileSavedToast);
    } catch (err) {
      reportCloudError(err);
      throw err;
    }
  }

  async function handleDeleteProfile(profileId: string) {
    if (!isCloudActive || !cloudUser || familyProfiles.length <= 1) return;
    setSyncStatus("syncing");
    try {
      await deleteFamilyProfile(cloudUser.uid, profileId);
      const remaining = familyProfiles.filter((p) => p.id !== profileId);
      setFamilyProfiles(remaining);
      if (activeProfileId === profileId && remaining[0]) {
        setActiveProfileId(remaining[0].id);
        setActiveConversationId(null);
        await updateUserAccountPrefs(cloudUser.uid, {
          activeProfileId: remaining[0].id,
        });
      }
      setSyncStatus("synced");
      showToast(fcopy.profileDeletedToast);
    } catch (err) {
      reportCloudError(err);
    }
  }

  async function handleSetDefaultProfile(profileId: string) {
    if (!isCloudActive || !cloudUser) return;
    setSyncStatus("syncing");
    try {
      await setDefaultProfileCloud(cloudUser.uid, familyProfiles, profileId);
      setFamilyProfiles((prev) =>
        prev.map((p) => ({ ...p, isDefault: p.id === profileId }))
      );
      setActiveProfileId(profileId);
      setSyncStatus("synced");
    } catch (err) {
      reportCloudError(err);
    }
  }

  async function handleImportLocal() {
    if (!isCloudActive || !cloudUser) return;
    setImportingLocal(true);
    setSyncStatus("syncing");
    try {
      const imported = await importLocalDataToCloud(
        cloudUser.uid,
        createId(),
        loadHealthContext(),
        loadConversations(),
        loadRecoveryCycles(),
        cloudUser.displayName?.split(" ")[0] || "Myself"
      );
      const [cloudConvs, cloudCycles] = await Promise.all([
        loadCloudConversations(cloudUser.uid),
        loadCloudRecoveryCycles(cloudUser.uid),
      ]);
      setFamilyProfiles([imported]);
      setActiveProfileId(imported.id);
      setConversations(cloudConvs);
      setRecoveryCycles(cloudCycles);
      setHasLocalDataToImport(false);
      setSyncStatus("synced");
      showToast(fcopy.importDoneToast);
    } catch (err) {
      reportCloudError(err);
    } finally {
      setImportingLocal(false);
    }
  }

  async function ensureActiveCloudProfileId(): Promise<string | null> {
    if (!isCloudActive || !cloudUser) return null;
    if (activeProfile) return activeProfile.id;
    const starter = await saveFamilyProfile(
      cloudUser.uid,
      {
        id: createId(),
        name: cloudUser.displayName?.split(" ")[0] || "Myself",
        relation: "self",
        age: "",
        sex: "",
        pregnancyStatus: "not_applicable",
        allergies: [],
        chronicConditions: [],
        currentMedications: [],
        notes: "",
        isDefault: true,
      },
      true
    );
    setFamilyProfiles([starter]);
    setActiveProfileId(starter.id);
    await updateUserAccountPrefs(cloudUser.uid, { activeProfileId: starter.id });
    return starter.id;
  }

  // Switching language always opens a completely fresh page in that language.
  function handleLanguageChange(nextLang: Language) {
    if (nextLang === language) return;
    stopGeneration(false);
    stopAudio();
    setLanguage(nextLang);
    setActiveConversationId(null);
    setDraft("");
    setMobileHistoryOpen(false);
    setPaletteOpen(false);
    showToast(UI_COPY[nextLang].switchedLanguageToast);
    if (isCloudActive && cloudUser) {
      void updateUserAccountPrefs(cloudUser.uid, { language: nextLang }).catch(
        reportCloudError
      );
    }
  }

  function handleNewChat() {
    stopGeneration(false);
    stopAudio();
    setActiveConversationId(null);
    setDraft("");
    setMobileHistoryOpen(false);
  }

  function handleSelectConversation(id: string) {
    stopGeneration(false);
    stopAudio();
    setActiveConversationId(id);
    setDraft("");

    if (isCloudActive && cloudUser && !loadedConvIdsRef.current.has(id)) {
      const target = conversations.find((c) => c.id === id);
      if (target && target.messages.length === 0 && (target.messageCount ?? 0) > 0) {
        loadedConvIdsRef.current.add(id);
        void loadConversationMessages(cloudUser.uid, id)
          .then((loadedMsgs) => {
            setConversations((prev) =>
              prev.map((c) =>
                c.id === id ? { ...c, messages: loadedMsgs } : c
              )
            );
          })
          .catch((err) => {
            loadedConvIdsRef.current.delete(id);
            reportCloudError(err);
          });
      }
    }
  }

  function handleDeleteConversation(id: string) {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    loadedConvIdsRef.current.delete(id);
    if (activeConversationId === id) {
      stopAudio();
      setActiveConversationId(null);
    }
    if (isCloudActive && cloudUser) {
      void deleteConversationWithMessages(cloudUser.uid, id).catch(
        reportCloudError
      );
    }
  }

  function handleSaveContext(next: HealthContext) {
    if (isCloudActive && cloudUser && activeProfile) {
      const updatedProfile: FamilyProfile = {
        ...activeProfile,
        age: next.age,
        sex: next.sex,
        pregnancyStatus: next.pregnancyStatus,
        allergies: next.allergies,
        chronicConditions: next.chronicConditions,
        currentMedications: next.currentMedications,
        notes: next.notes,
      };
      setFamilyProfiles((prev) =>
        prev.map((p) => (p.id === activeProfile.id ? updatedProfile : p))
      );
      setSyncStatus("syncing");
      void saveFamilyProfile(cloudUser.uid, updatedProfile, false)
        .then(() => setSyncStatus("synced"))
        .catch(reportCloudError);
      showToast(fcopy.profileSavedToast);
      return;
    }
    setHealthContext(next);
    showToast(copy.contextSavedToast);
  }

  function handleQuietHoursChange(next: QuietHoursConfig) {
    setQuietHours(next);
    if (isCloudActive && cloudUser) {
      void updateUserAccountPrefs(cloudUser.uid, { quietHours: next }).catch(
        reportCloudError
      );
    }
  }

  const sendBrowserNotification = useCallback(
    (cycle: RecoveryCycle) => {
      if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
      ) {
        return;
      }
      try {
        const cycleCopy = RECOVERY_COPY[cycle.language] ?? rcopy;
        const n = new Notification("MedShelf", {
          body: cycleCopy.notificationBody(cycle.conditionTitle),
        });
        n.onclick = () => {
          window.focus();
          setCheckInModalCycleId(cycle.id);
          n.close();
        };
      } catch {
        // Ignore browser notification errors in restricted iframes.
      }
    },
    [rcopy]
  );

  const generateSummaryForCycle = useCallback(
    async (
      cycleId: string,
      overrideStatus?: "completed" | "recovered",
      overrideCheckIns?: CheckInEntry[]
    ) => {
      const target = recoveryCyclesRef.current.find((c) => c.id === cycleId);
      if (!target) return;

      const summaryLang = target.language;
      const summaryCopy = RECOVERY_COPY[summaryLang] ?? rcopy;
      setGeneratingSummaryId(cycleId);
      try {
        const res = await fetch("/api/recovery-summary", {
          method: "POST",
          headers: await getApiHeaders(),
          body: JSON.stringify({
            conditionTitle: target.conditionTitle,
            language: summaryLang,
            status:
              overrideStatus ??
              (target.status === "recovered" ? "recovered" : "completed"),
            startedAt: target.startedAt,
            checkIns: overrideCheckIns ?? target.checkIns,
            healthContext: effectiveHealthContext,
          }),
        });

        const rawText = await res.text();
        let data: Partial<RecoverySummary> & { error?: string } = {};
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          throw new Error(UI_COPY[summaryLang].serverBusyError);
        }
        if (!res.ok || typeof data.headline !== "string") {
          throw new Error(
            data.error || "Could not generate recovery summary."
          );
        }

        const summary: RecoverySummary = {
          headline: data.headline,
          overallTrend: data.overallTrend ?? "",
          keyObservations: Array.isArray(data.keyObservations)
            ? data.keyObservations
            : [],
          recommendedNextStep: data.recommendedNextStep ?? "",
          doctorBriefEnglish: data.doctorBriefEnglish ?? "",
          generatedAt: data.generatedAt ?? new Date().toISOString(),
        };

        const nextCycles = recoveryCyclesRef.current.map((c) =>
          c.id === cycleId ? { ...c, summary } : c
        );
        const updatedTarget =
          nextCycles.find((c) => c.id === cycleId) ?? null;
        recoveryCyclesRef.current = nextCycles;
        setRecoveryCycles(nextCycles);
        if (isCloudActive && cloudUser && updatedTarget) {
          void updateRecoveryCycleCloud(cloudUser.uid, updatedTarget, true).catch(
            reportCloudError
          );
        }
        showToast(summaryCopy.cycleCompletedToast);
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : UI_COPY[summaryLang].serverBusyError
        );
      } finally {
        setGeneratingSummaryId((cur) => (cur === cycleId ? null : cur));
      }
    },
    [
      effectiveHealthContext,
      rcopy,
      showToast,
      isCloudActive,
      cloudUser,
      reportCloudError,
    ]
  );

  // Monitor active cycles for 6-hour reminders, quiet-hours shifting, and 48-hour auto-stop.
  useEffect(() => {
    const dueNotifications: RecoveryCycle[] = [];
    const autoCompletedIds: Array<{ id: string; checkIns: CheckInEntry[] }> = [];
    const changedCycles: RecoveryCycle[] = [];
    let changed = false;

    const updated = recoveryCycles.map((cycle) => {
      if (cycle.status !== "active") return cycle;

      const endsAtMs = new Date(cycle.endsAt).getTime();
      if (Number.isFinite(endsAtMs) && nowMs >= endsAtMs) {
        changed = true;
        if (!autoSummaryTriggeredRef.current.has(cycle.id)) {
          autoSummaryTriggeredRef.current.add(cycle.id);
          autoCompletedIds.push({ id: cycle.id, checkIns: cycle.checkIns });
        }
        const completedCycle: RecoveryCycle = {
          ...cycle,
          status: "completed",
          nextCheckInAt: null,
          pendingCheckIn: false,
        };
        changedCycles.push(completedCycle);
        return completedCycle;
      }

      if (cycle.nextCheckInAt && !cycle.pendingCheckIn) {
        const nextMs = new Date(cycle.nextCheckInAt).getTime();
        if (Number.isFinite(nextMs) && nowMs >= nextMs) {
          changed = true;
          if (isInQuietHours(new Date(nowMs), quietHours)) {
            const shiftedCycle: RecoveryCycle = {
              ...cycle,
              nextCheckInAt: nextAllowedCheckInTime(nowMs, 0, quietHours),
            };
            changedCycles.push(shiftedCycle);
            return shiftedCycle;
          }
          dueNotifications.push(cycle);
          const dueCycle: RecoveryCycle = {
            ...cycle,
            pendingCheckIn: true,
            lastNotifiedSlot: Math.min(
              cycle.checkIns.length + 1,
              cycle.maxCheckIns
            ),
          };
          changedCycles.push(dueCycle);
          return dueCycle;
        }
      }

      return cycle;
    });

    if (changed) {
      recoveryCyclesRef.current = updated;
      setRecoveryCycles(updated);
      if (isCloudActive && cloudUser) {
        changedCycles.forEach((c) => {
          void updateRecoveryCycleCloud(cloudUser.uid, c).catch(
            reportCloudError
          );
        });
      }
      if (dueNotifications.length > 0) {
        setDismissedBannerCycleId(null);
        dueNotifications.forEach((c) => sendBrowserNotification(c));
      }
      autoCompletedIds.forEach(({ id, checkIns }) => {
        void generateSummaryForCycle(id, "completed", checkIns);
      });
    }
  }, [
    nowMs,
    quietHours,
    recoveryCycles,
    isCloudActive,
    cloudUser,
    reportCloudError,
    sendBrowserNotification,
    generateSummaryForCycle,
  ]);

  async function handleStartCycle(
    conditionTitle: string,
    sourceConversationId: string | null = null
  ) {
    const clean = conditionTitle.trim();
    if (!clean) return;
    const startedMs = Date.now();
    const intervalHours = 6;
    const maxCheckIns = 8;

    let profileId: string | undefined;
    if (isCloudActive && cloudUser) {
      try {
        profileId = (await ensureActiveCloudProfileId()) ?? undefined;
      } catch (err) {
        reportCloudError(err);
      }
    }

    const newCycle: RecoveryCycle = {
      id: createId(),
      conditionTitle: clean,
      language,
      startedAt: new Date(startedMs).toISOString(),
      endsAt: new Date(startedMs + 48 * 60 * 60 * 1000).toISOString(),
      nextCheckInAt: nextAllowedCheckInTime(
        startedMs,
        intervalHours,
        quietHours
      ),
      intervalHours,
      maxCheckIns,
      status: "active",
      checkIns: [],
      pendingCheckIn: false,
      lastNotifiedSlot: 0,
      summary: null,
      sourceConversationId,
      profileId,
    };

    const closedOlder: RecoveryCycle[] = [];
    // Only keep one live cycle active per profile at a time.
    setRecoveryCycles((prev) => [
      newCycle,
      ...prev.map((c) => {
        const sameProfile = !profileId || !c.profileId || c.profileId === profileId;
        if (sameProfile && (c.status === "active" || c.status === "paused")) {
          const completedOlder: RecoveryCycle = {
            ...c,
            status: "completed",
            nextCheckInAt: null,
            pendingCheckIn: false,
          };
          closedOlder.push(completedOlder);
          return completedOlder;
        }
        return c;
      }),
    ]);

    if (isCloudActive && cloudUser && profileId) {
      setSyncStatus("syncing");
      void Promise.all([
        createRecoveryCycleCloud(cloudUser.uid, profileId, newCycle),
        ...closedOlder.map((old) =>
          updateRecoveryCycleCloud(cloudUser.uid, old, false)
        ),
      ])
        .then(() => setSyncStatus("synced"))
        .catch(reportCloudError);
    }

    setDismissedBannerCycleId(null);
    setActiveTab("recovery");
    showToast(rcopy.cycleStartedToast);
  }

  function handleTriggerTest(cycleId: string) {
    const target = recoveryCycles.find((c) => c.id === cycleId);
    if (!target) return;
    const updatedTarget: RecoveryCycle = {
      ...target,
      pendingCheckIn: true,
      lastNotifiedSlot: Math.min(target.checkIns.length + 1, target.maxCheckIns),
    };
    setRecoveryCycles((prev) =>
      prev.map((c) => (c.id === cycleId ? updatedTarget : c))
    );
    if (isCloudActive && cloudUser) {
      void updateRecoveryCycleCloud(cloudUser.uid, updatedTarget, false).catch(
        reportCloudError
      );
    }
    setDismissedBannerCycleId(null);
    sendBrowserNotification(target);
    setCheckInModalCycleId(cycleId);
    showToast(rcopy.testTriggeredToast);
  }

  function handleTogglePause(cycleId: string) {
    const target = recoveryCycles.find((c) => c.id === cycleId);
    if (!target) return;
    const updatedTarget: RecoveryCycle =
      target.status === "paused"
        ? {
            ...target,
            status: "active",
            nextCheckInAt: nextAllowedCheckInTime(
              Date.now(),
              target.intervalHours,
              quietHours
            ),
          }
        : {
            ...target,
            status: "paused",
          };
    setRecoveryCycles((prev) =>
      prev.map((c) => (c.id === cycleId ? updatedTarget : c))
    );
    if (isCloudActive && cloudUser) {
      void updateRecoveryCycleCloud(cloudUser.uid, updatedTarget, false).catch(
        reportCloudError
      );
    }
  }

  function handleCompleteCycle(cycleId: string, recovered: boolean) {
    const target = recoveryCycles.find((c) => c.id === cycleId);
    if (!target) return;
    const nextStatus = recovered ? "recovered" : "completed";
    autoSummaryTriggeredRef.current.add(cycleId);
    const updatedTarget: RecoveryCycle = {
      ...target,
      status: nextStatus,
      nextCheckInAt: null,
      pendingCheckIn: false,
    };
    const updated = recoveryCycles.map((c) =>
      c.id === cycleId ? updatedTarget : c
    );
    recoveryCyclesRef.current = updated;
    setRecoveryCycles(updated);
    if (dismissedBannerCycleId === cycleId) {
      setDismissedBannerCycleId(null);
    }
    if (isCloudActive && cloudUser) {
      void updateRecoveryCycleCloud(cloudUser.uid, updatedTarget, false).catch(
        reportCloudError
      );
    }
    void generateSummaryForCycle(cycleId, nextStatus, target.checkIns);
  }

  function handleDeleteCycle(cycleId: string) {
    setRecoveryCycles((prev) => prev.filter((c) => c.id !== cycleId));
    if (checkInModalCycleId === cycleId) setCheckInModalCycleId(null);
    if (dismissedBannerCycleId === cycleId) setDismissedBannerCycleId(null);
    if (isCloudActive && cloudUser) {
      void deleteRecoveryCycleCloud(cloudUser.uid, cycleId).catch(
        reportCloudError
      );
    }
  }

  async function handleRequestNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      setNotificationPermission("unsupported");
    }
  }

  async function handleSubmitCheckIn(payload: {
    feeling: FeelingLevel;
    temperature: string;
    tempUnit: TempUnit;
    newSymptoms: string;
    doseTaken: boolean;
    notes: string;
  }): Promise<CheckInEntry | null> {
    if (!checkInModalCycleId) return null;
    const cycle = recoveryCycles.find((c) => c.id === checkInModalCycleId);
    if (!cycle) return null;

    const slotNumber = Math.min(cycle.checkIns.length + 1, cycle.maxCheckIns);
    const reqLang = cycle.language;

    const res = await fetch("/api/checkin-feedback", {
      method: "POST",
      headers: await getApiHeaders(),
      body: JSON.stringify({
        conditionTitle: cycle.conditionTitle,
        language: reqLang,
        feeling: payload.feeling,
        temperature: payload.temperature,
        tempUnit: payload.tempUnit,
        newSymptoms: payload.newSymptoms,
        doseTaken: payload.doseTaken,
        notes: payload.notes,
        slotNumber,
        maxCheckIns: cycle.maxCheckIns,
        previousCheckIns: cycle.checkIns,
        healthContext: effectiveHealthContext,
      }),
    });

    const rawText = await res.text();
    let data: {
      feedback?: string;
      triageLevel?: "self_care" | "consult_doctor" | "urgent_care";
      error?: string;
    } = {};
    try {
      data = JSON.parse(rawText) as typeof data;
    } catch {
      throw new Error(UI_COPY[reqLang].serverBusyError);
    }
    if (!res.ok || typeof data.feedback !== "string") {
      throw new Error(data.error || "Could not save check-in.");
    }

    const entry: CheckInEntry = {
      id: createId(),
      slotNumber,
      timestamp: new Date().toISOString(),
      feeling: payload.feeling,
      temperature: payload.temperature,
      tempUnit: payload.tempUnit,
      newSymptoms: payload.newSymptoms,
      doseTaken: payload.doseTaken,
      notes: payload.notes,
      aiFeedback: data.feedback,
      triageLevel:
        data.triageLevel === "urgent_care" ||
        data.triageLevel === "consult_doctor"
          ? data.triageLevel
          : "self_care",
    };

    const nextCheckIns = [...cycle.checkIns, entry];
    const cycleFinished = nextCheckIns.length >= cycle.maxCheckIns;

    const updatedTarget: RecoveryCycle = {
      ...cycle,
      checkIns: nextCheckIns,
      pendingCheckIn: false,
      status: cycleFinished ? "completed" : cycle.status,
      nextCheckInAt: cycleFinished
        ? null
        : nextAllowedCheckInTime(Date.now(), cycle.intervalHours, quietHours),
    };

    const updated = recoveryCyclesRef.current.map((c) =>
      c.id === cycle.id ? updatedTarget : c
    );

    recoveryCyclesRef.current = updated;
    setRecoveryCycles(updated);
    setDismissedBannerCycleId(null);

    if (isCloudActive && cloudUser) {
      void updateRecoveryCycleCloud(cloudUser.uid, updatedTarget, false).catch(
        reportCloudError
      );
    }

    if (cycleFinished && !autoSummaryTriggeredRef.current.has(cycle.id)) {
      autoSummaryTriggeredRef.current.add(cycle.id);
      void generateSummaryForCycle(cycle.id, "completed", nextCheckIns);
    }

    return entry;
  }

  const activeRecoveryCycle = useMemo(
    () =>
      visibleRecoveryCycles.find(
        (c) => c.status === "active" || c.status === "paused"
      ) ?? null,
    [visibleRecoveryCycles]
  );

  const pendingBannerCycle = useMemo(
    () =>
      visibleRecoveryCycles.find(
        (c) =>
          c.status === "active" &&
          c.pendingCheckIn &&
          dismissedBannerCycleId !== c.id
      ) ?? null,
    [visibleRecoveryCycles, dismissedBannerCycleId]
  );

  const pendingCheckInCount = useMemo(
    () =>
      visibleRecoveryCycles.filter(
        (c) => c.status === "active" && c.pendingCheckIn
      ).length,
    [visibleRecoveryCycles]
  );

  // Compute due medication doses for today (respects quiet hours for banner/notifications).
  const dueDoseItems = useMemo(() => {
    const nowDate = new Date(nowMs);
    const todayKey = getLocalDateKey(nowDate);
    const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
    const out: Array<{
      key: string;
      med: MedicationSchedule;
      slot: MedicationSlot;
      time: string;
    }> = [];
    for (const med of visibleMedications) {
      if (!med.active) continue;
      const isToday = med.takenDate === todayKey;
      const taken = new Set(isToday ? med.takenSlots : []);
      const skipped = new Set(isToday ? med.skippedSlots : []);
      med.slots.forEach((slot, idx) => {
        if (taken.has(slot) || skipped.has(slot)) return;
        const time = med.times[idx] || DEFAULT_SLOT_TIMES[slot];
        const [hRaw, mRaw] = time.split(":");
        const slotMins = Number(hRaw) * 60 + Number(mRaw);
        if (Number.isFinite(slotMins) && nowMins >= slotMins) {
          out.push({
            key: `${med.id}|${slot}|${todayKey}`,
            med,
            slot,
            time,
          });
        }
      });
    }
    return out;
  }, [visibleMedications, nowMs]);

  const dueDoseCount = dueDoseItems.length;

  const activeDoseBanner = useMemo(() => {
    if (testDoseReminder) {
      return {
        isTest: true,
        key: `test|${testDoseReminder.medId}`,
        medId: testDoseReminder.medId,
        name: testDoseReminder.name,
        dosage: testDoseReminder.dosage,
        slot: testDoseReminder.slot,
        time: testDoseReminder.time,
        mealLabel: testDoseReminder.mealLabel,
      };
    }
    if (isInQuietHours(new Date(nowMs), quietHours)) return null;
    const item = dueDoseItems.find((d) => !dismissedDoseKeys.includes(d.key));
    if (!item) return null;
    return {
      isTest: false,
      key: item.key,
      medId: item.med.id,
      name: item.med.name,
      dosage: item.med.dosage,
      slot: item.slot,
      time: item.time,
      mealLabel: mcopy.mealTimingLabels[item.med.mealTiming],
    };
  }, [testDoseReminder, nowMs, quietHours, dueDoseItems, dismissedDoseKeys, mcopy]);

  // Fire a browser notification once per due dose outside quiet hours.
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    if (isInQuietHours(new Date(nowMs), quietHours)) return;
    for (const item of dueDoseItems) {
      if (notifiedDoseKeysRef.current.has(item.key)) continue;
      notifiedDoseKeysRef.current.add(item.key);
      try {
        new Notification(
          mcopy.reminderBannerTitle(item.med.name, item.med.dosage),
          {
            body: mcopy.notificationBody(
              item.med.name,
              item.med.dosage,
              mcopy.mealTimingLabels[item.med.mealTiming]
            ),
            tag: `prana-dose-${item.key}`,
          }
        );
      } catch {
        // Ignore restricted browser notification environments.
      }
    }
  }, [dueDoseItems, nowMs, quietHours, mcopy]);

  async function handleAddMedication(payload: MedicationFormPayload) {
    const nowIso = new Date().toISOString();
    const profileId = isCloudActive
      ? await ensureActiveCloudProfileId()
      : "local";
    const newMed: MedicationSchedule = {
      id: createId(),
      ownerId: isCloudActive && cloudUser ? cloudUser.uid : undefined,
      profileId: profileId ?? undefined,
      name: payload.name,
      dosage: payload.dosage,
      slots: payload.slots,
      times: payload.times,
      mealTiming: payload.mealTiming,
      remainingPills: payload.remainingPills,
      refillAt: payload.refillAt,
      active: true,
      notes: payload.notes,
      takenDate: "",
      takenSlots: [],
      skippedSlots: [],
      adherenceHistory: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setMedications((prev) => [...prev, newMed]);
    showToast(mcopy.addedToast);
    if (isCloudActive && cloudUser && profileId) {
      try {
        await createMedicationCloud(cloudUser.uid, profileId, newMed);
      } catch (err) {
        reportCloudError(err);
      }
    }
  }

  function handleUpdateMedication(
    medId: string,
    payload: MedicationFormPayload
  ) {
    const existing = medications.find((m) => m.id === medId);
    if (!existing) return;
    const allowed = new Set(payload.slots);
    const updatedTarget: MedicationSchedule = {
      ...existing,
      name: payload.name,
      dosage: payload.dosage,
      slots: payload.slots,
      times: payload.times,
      mealTiming: payload.mealTiming,
      remainingPills: payload.remainingPills,
      refillAt: payload.refillAt,
      notes: payload.notes,
      takenSlots: existing.takenSlots.filter((s) => allowed.has(s)),
      skippedSlots: existing.skippedSlots.filter((s) => allowed.has(s)),
      updatedAt: new Date().toISOString(),
    };
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? updatedTarget : m))
    );
    showToast(mcopy.updatedToast);
    if (isCloudActive && cloudUser) {
      void updateMedicationScheduleCloud(cloudUser.uid, updatedTarget).catch(
        reportCloudError
      );
    }
  }

  function handleToggleDoseStatus(
    medId: string,
    slot: MedicationSlot,
    nextStatus: "taken" | "skipped" | "pending"
  ) {
    const existing = medications.find((m) => m.id === medId);
    if (!existing) return;
    const todayKey = getLocalDateKey(new Date(nowMs));
    const isToday = existing.takenDate === todayKey;
    const prevTaken = new Set<MedicationSlot>(
      isToday ? existing.takenSlots : []
    );
    const prevSkipped = new Set<MedicationSlot>(
      isToday ? existing.skippedSlots : []
    );
    const wasTaken = prevTaken.has(slot);

    prevTaken.delete(slot);
    prevSkipped.delete(slot);
    if (nextStatus === "taken") prevTaken.add(slot);
    if (nextStatus === "skipped") prevSkipped.add(slot);

    let nextPills = existing.remainingPills;
    if (nextPills !== null) {
      if (!wasTaken && nextStatus === "taken") {
        nextPills = Math.max(0, nextPills - 1);
      } else if (wasTaken && nextStatus !== "taken") {
        nextPills = Math.min(1000, nextPills + 1);
      }
    }

    const nextHistory = new Set(existing.adherenceHistory);
    if (prevTaken.size > 0) {
      nextHistory.add(todayKey);
    } else {
      nextHistory.delete(todayKey);
    }

    const updatedTarget: MedicationSchedule = {
      ...existing,
      takenDate: todayKey,
      takenSlots: Array.from(prevTaken),
      skippedSlots: Array.from(prevSkipped),
      adherenceHistory: Array.from(nextHistory).sort().slice(-14),
      remainingPills: nextPills,
      updatedAt: new Date().toISOString(),
    };

    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? updatedTarget : m))
    );
    if (nextStatus === "taken") {
      showToast(mcopy.doseTakenToast(updatedTarget.name));
    }
    if (isCloudActive && cloudUser) {
      void updateMedicationDoseCloud(cloudUser.uid, updatedTarget).catch(
        reportCloudError
      );
    }
  }

  function handleToggleMedicationActive(medId: string) {
    const existing = medications.find((m) => m.id === medId);
    if (!existing) return;
    const updatedTarget: MedicationSchedule = {
      ...existing,
      active: !existing.active,
      updatedAt: new Date().toISOString(),
    };
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? updatedTarget : m))
    );
    if (isCloudActive && cloudUser) {
      void updateMedicationScheduleCloud(cloudUser.uid, updatedTarget).catch(
        reportCloudError
      );
    }
  }

  function handleRefillMedication(medId: string, addAmount: number) {
    const existing = medications.find((m) => m.id === medId);
    if (!existing) return;
    const base = existing.remainingPills ?? 0;
    const nextCount = Math.min(1000, Math.max(0, base + addAmount));
    const updatedTarget: MedicationSchedule = {
      ...existing,
      remainingPills: nextCount,
      updatedAt: new Date().toISOString(),
    };
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? updatedTarget : m))
    );
    showToast(mcopy.refilledToast(updatedTarget.name, nextCount));
    if (isCloudActive && cloudUser) {
      void updateMedicationDoseCloud(cloudUser.uid, updatedTarget).catch(
        reportCloudError
      );
    }
  }

  function handleDeleteMedication(medId: string) {
    setMedications((prev) => prev.filter((m) => m.id !== medId));
    showToast(mcopy.deletedToast);
    if (isCloudActive && cloudUser) {
      void deleteMedicationCloud(cloudUser.uid, medId).catch(reportCloudError);
    }
  }

  function handleTestDoseReminder() {
    const sample =
      visibleMedications.find((m) => m.active) ?? visibleMedications[0] ?? null;
    const slot: MedicationSlot = sample?.slots[0] ?? "morning";
    const time = sample?.times[0] ?? DEFAULT_SLOT_TIMES[slot];
    const mealLabel = sample
      ? mcopy.mealTimingLabels[sample.mealTiming]
      : mcopy.mealTimingLabels.after_food;
    setTestDoseReminder({
      medId: sample?.id ?? "sample",
      name: sample?.name ?? "Vitamin D3",
      dosage: sample?.dosage ?? "1 tablet",
      slot,
      time,
      mealLabel,
    });
    showToast(mcopy.testTriggeredToast);
  }

  const modalCycle = useMemo(
    () => recoveryCycles.find((c) => c.id === checkInModalCycleId) ?? null,
    [recoveryCycles, checkInModalCycleId]
  );

  async function handleCopyMessage(msgId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      window.setTimeout(() => {
        setCopiedMsgId((current) => (current === msgId ? null : current));
      }, 1800);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

  async function requestAssistantReply(
    convId: string,
    historyForApi: Array<{ role: "user" | "assistant"; text: string }>,
    lang: Language
  ) {
    if (chatAbortRef.current) {
      chatAbortRef.current.abort();
    }
    const controller = new AbortController();
    chatAbortRef.current = controller;
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: await getApiHeaders(),
        signal: controller.signal,
        body: JSON.stringify({
          messages: historyForApi,
          language: lang,
          healthContext: effectiveHealthContext,
        }),
      });

      const rawText = await res.text();
      let data: Partial<ChatApiResponse> & { error?: string } = {};
      try {
        data = JSON.parse(rawText) as typeof data;
      } catch {
        throw new Error(UI_COPY[lang].serverBusyError);
      }

      if (chatAbortRef.current !== controller) return;

      if (!res.ok || typeof data.reply !== "string") {
        throw new Error(data.error || "Unable to complete request.");
      }

      const assistantMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        text: data.reply,
        timestamp: new Date().toISOString(),
        language: lang,
        triageLevel: data.triageLevel ?? "info_gathering",
        guidanceCard: data.guidanceCard ?? null,
        followUpChips: Array.isArray(data.followUpChips)
          ? data.followUpChips
          : [],
        safetyCheck: data.safetyCheck ?? null,
      };

      const nextCount = historyForApi.length + 1;
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const cleaned = c.messages.filter((m) => !m.error);
          return {
            ...c,
            messages: [...cleaned, assistantMsg],
            messageCount: nextCount,
            lastSummary: assistantMsg.text.slice(0, 240),
            updatedAt: assistantMsg.timestamp,
          };
        })
      );

      if (isCloudActive && cloudUser) {
        void appendMessageToConversation(
          cloudUser.uid,
          convId,
          nextCount,
          assistantMsg,
          assistantMsg.text
        ).catch(reportCloudError);
      }

      if (autoRead) {
        void playMessageAudio(assistantMsg.id, assistantMsg.text, lang);
      }
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === "AbortError")
      ) {
        return;
      }
      const errorText =
        err instanceof Error ? err.message : UI_COPY[lang].serverBusyError;
      const errMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        text: "",
        error: errorText,
        timestamp: new Date().toISOString(),
        language: lang,
      };
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const cleaned = c.messages.filter((m) => !m.error);
          return {
            ...c,
            messages: [...cleaned, errMsg],
            updatedAt: errMsg.timestamp,
          };
        })
      );
    } finally {
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
        setIsSending(false);
      }
    }
  }

  async function handleGroundedLookup(
    targetMsg: ChatMessage,
    mode: "search" | "maps"
  ) {
    if (!activeConversationId || lookupLoadingKey !== null) return;
    const loadingKey = `${targetMsg.id}:${mode}`;
    setLookupLoadingKey(loadingKey);
    setLookupErrors((prev) => {
      const next = { ...prev };
      delete next[targetMsg.id];
      return next;
    });

    try {
      const convMsgs = activeConversation?.messages ?? [];
      const targetIdx = convMsgs.findIndex((m) => m.id === targetMsg.id);
      const precedingUser =
        targetIdx > 0
          ? [...convMsgs.slice(0, targetIdx)]
              .reverse()
              .find((m) => m.role === "user")?.text
          : "";

      const baseQuery =
        mode === "maps"
          ? `${ecopy.nearbyPromptPrefix} ${precedingUser || targetMsg.guidanceCard?.title || targetMsg.text.slice(0, 180)}`
          : precedingUser || targetMsg.guidanceCard?.title || targetMsg.text.slice(0, 220);

      let latitude: number | undefined;
      let longitude: number | undefined;
      if (mode === "maps" && typeof navigator !== "undefined" && navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              latitude = pos.coords.latitude;
              longitude = pos.coords.longitude;
              resolve();
            },
            () => resolve(),
            { timeout: 5000, maximumAge: 120_000, enableHighAccuracy: false }
          );
        });
      }

      const headers = await getApiHeaders();
      const res = await fetch("/api/grounded-lookup", {
        method: "POST",
        headers,
        body: JSON.stringify({
          mode,
          query: baseQuery.slice(0, 420),
          language: targetMsg.language,
          latitude,
          longitude,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || ecopy.lookupError);
      }

      const grounded = data as GroundedLookupResult;
      setConversations((prev) =>
        prev.map((c) =>
          c.id !== activeConversationId
            ? c
            : {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === targetMsg.id ? { ...m, groundedLookup: grounded } : m
                ),
              }
        )
      );
    } catch (err) {
      setLookupErrors((prev) => ({
        ...prev,
        [targetMsg.id]:
          err instanceof Error ? err.message : ecopy.lookupError,
      }));
    } finally {
      setLookupLoadingKey(null);
    }
  }

  async function handleSend(overrideText?: string) {
    const raw = (overrideText ?? draft).trim();
    if (!raw || isSending) return;

    stopAudio();
    const now = new Date().toISOString();
    const userMsg: ChatMessage = {
      id: createId(),
      role: "user",
      text: raw,
      timestamp: now,
      language,
    };

    if (!overrideText) {
      setDraft("");
    }

    let convId = activeConversationId;
    let historyForApi: Array<{ role: "user" | "assistant"; text: string }> = [];

    if (!convId) {
      convId = createId();
      let profileId: string | undefined;
      if (isCloudActive && cloudUser) {
        try {
          profileId = (await ensureActiveCloudProfileId()) ?? undefined;
        } catch (err) {
          reportCloudError(err);
        }
      }
      const newConv: Conversation = {
        id: convId,
        profileId,
        title: makeTitle(raw),
        language,
        messages: [userMsg],
        messageCount: 1,
        lastSummary: raw.slice(0, 240),
        createdAt: now,
        updatedAt: now,
      };
      loadedConvIdsRef.current.add(convId);
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(convId);
      historyForApi = [{ role: "user", text: raw }];

      if (isCloudActive && cloudUser && profileId) {
        void createConversationWithMessage(
          cloudUser.uid,
          profileId,
          { id: convId, title: newConv.title, language },
          userMsg
        ).catch(reportCloudError);
      }
    } else {
      const existing = conversations.find((c) => c.id === convId);
      const validPrior = (existing?.messages ?? []).filter((m) => !m.error);
      const nextCount = validPrior.length + 1;
      historyForApi = [
        ...validPrior.map((m) => ({ role: m.role, text: m.text })),
        { role: "user", text: raw },
      ];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messages: [...c.messages.filter((m) => !m.error), userMsg],
                messageCount: nextCount,
                lastSummary: raw.slice(0, 240),
                updatedAt: now,
                language,
              }
            : c
        )
      );
      if (isCloudActive && cloudUser) {
        void appendMessageToConversation(
          cloudUser.uid,
          convId,
          nextCount,
          userMsg,
          raw
        ).catch(reportCloudError);
      }
    }

    await requestAssistantReply(convId, historyForApi, language);
  }

  function handleRetry() {
    if (!activeConversation || isSending) return;
    const valid = activeConversation.messages.filter((m) => !m.error);
    if (valid.length === 0) return;
    // Remove the stale error card right away so error + thinking never appear together.
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: valid }
          : c
      )
    );
    const historyForApi = valid.map((m) => ({ role: m.role, text: m.text }));
    void requestAssistantReply(activeConversation.id, historyForApi, language);
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Clean single-row Gemini-style Top Bar (never wraps, never crowds Clara) */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 sm:px-5">
        {/* Left: Sidebar toggle + PRANA wordmark */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            aria-label={copy.navHistory}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <Menu size={20} />
          </button>
          <button
            type="button"
            onClick={() => setDesktopHistoryOpen((v) => !v)}
            aria-label={copy.navHistory}
            title={copy.navHistory}
            className="hidden h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] lg:flex"
          >
            <Menu size={20} />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("chat");
              handleNewChat();
            }}
            className="font-display flex shrink-0 items-center gap-2 whitespace-nowrap text-[20px] font-bold tracking-[0.04em] text-[var(--accent-primary)] transition-opacity hover:opacity-85"
          >
            <PranaLogoMark size={24} className="shrink-0" />
            <span>{copy.brand}</span>
          </button>
        </div>

        {/* Right: Compact Language switch, Theme toggle, and Profile/Sign-In */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center gap-0.5 rounded-xl bg-[var(--bg-surface-muted)] p-0.5"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLanguageChange(opt.code)}
                  className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold transition-all active:scale-[0.97] sm:px-3 ${
                    active
                      ? "bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setThemeMode((m) => (m === "light" ? "dark" : "light"))
            }
            aria-label={themeMode === "light" ? copy.themeDark : copy.themeLight}
            title={themeMode === "light" ? copy.themeDark : copy.themeLight}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--text-primary)]"
          >
            {themeMode === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {isCloudActive && familyProfiles.length > 0 ? (
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                aria-expanded={switcherOpen}
                className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 text-[13px] font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)]"
              >
                <Users size={14} />
                <span className="hidden max-w-[96px] truncate sm:inline">
                  {activeProfile?.name || fcopy.navFamily}
                </span>
                <ChevronDown size={13} />
              </button>
              {switcherOpen && (
                <div
                  role="menu"
                  aria-label={fcopy.switcherLabel}
                  className="animate-prana-in absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
                >
                  {familyProfiles.map((p) => {
                    const selected = activeProfile?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitem"
                        onClick={() => void handleSelectProfile(p.id)}
                        className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[13.5px] transition-colors ${
                          selected
                            ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]"
                            : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          {p.name}{" "}
                          <span className="text-[12px] font-normal text-[var(--text-subtle)]">
                            ({fcopy.relationNames[p.relation]})
                          </span>
                        </span>
                        {selected && <Check size={14} className="shrink-0" />}
                      </button>
                    );
                  })}
                  <div className="mt-1 border-t border-[var(--border-hairline)] pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSwitcherOpen(false);
                        setFamilyDrawerOpen(true);
                      }}
                      className="flex min-h-[36px] w-full items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft)]"
                    >
                      <Plus size={14} />
                      <span>{fcopy.addMember}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setFamilyDrawerOpen(true)}
              className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
            >
              {cloudUser ? (
                <Users size={15} className="shrink-0 text-[var(--accent-primary)]" />
              ) : (
                <Cloud size={15} className="shrink-0 text-[var(--text-subtle)]" />
              )}
              <span className="hidden max-w-[96px] truncate sm:inline">
                {cloudUser
                  ? activeProfile?.name || fcopy.navFamily
                  : fcopy.signIn}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Main Gemini-style workspace: collapsible left feature dashboard + calm content canvas */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <HistoryRail
          conversations={visibleConversations}
          activeId={activeConversationId}
          activeTab={activeTab}
          scanMode={scanMode}
          mobileOpen={mobileHistoryOpen}
          desktopOpen={desktopHistoryOpen}
          language={language}
          copy={copy}
          recoveryLabel={rcopy.navRecovery}
          scanLabel={tcopy.navScan}
          docLabel={ecopy.modeDocument}
          medsLabel={mcopy.navMeds}
          briefLabel={bcopy.toolbarBtn}
          familyLabel={fcopy.navFamily}
          pendingCheckInCount={pendingCheckInCount}
          dueDoseCount={dueDoseCount}
          contextActive={contextActive}
          autoRead={autoRead}
          themeMode={themeMode}
          accentTheme={accentTheme}
          activeProfileName={activeProfile?.name}
          onSelectConversation={(id) => {
            setActiveTab("chat");
            handleSelectConversation(id);
          }}
          onNewChat={() => {
            setActiveTab("chat");
            handleNewChat();
          }}
          onDeleteConversation={handleDeleteConversation}
          onNavigateTab={(tab, nextScanMode) => {
            if (nextScanMode) setScanMode(nextScanMode);
            setActiveTab(tab);
          }}
          onOpenBrief={() => setBriefOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenContext={() => setContextOpen(true)}
          onOpenFamily={() => setFamilyDrawerOpen(true)}
          onOpenLive={() => setLiveVoiceOpen(true)}
          onToggleAutoRead={() => {
            const next = !autoRead;
            setAutoRead(next);
            if (!next) stopAudio();
          }}
          onToggleTheme={() =>
            setThemeMode((m) => (m === "light" ? "dark" : "light"))
          }
          onSelectAccent={(accent) => setAccentTheme(accent)}
          onCloseMobile={() => setMobileHistoryOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-canvas)]">

          {/* In-app 6-hour check-in reminder banner */}
          {pendingBannerCycle && (
            <div
              role="status"
              aria-live="polite"
              className="animate-prana-in flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Bell
                  size={16}
                  className="shrink-0 text-[var(--accent-primary)]"
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                    {rcopy.reminderBannerTitle(
                      pendingBannerCycle.conditionTitle
                    )}
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                    {rcopy.reminderBannerSub(
                      Math.min(
                        pendingBannerCycle.checkIns.length + 1,
                        pendingBannerCycle.maxCheckIns
                      ),
                      pendingBannerCycle.maxCheckIns
                    )}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDismissedBannerCycleId(pendingBannerCycle.id)
                  }
                  className="min-h-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {rcopy.reminderDismissBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setCheckInModalCycleId(pendingBannerCycle.id)}
                  className="min-h-[34px] rounded-lg bg-[var(--accent-primary)] px-3.5 text-[12px] font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  {rcopy.reminderOpenBtn}
                </button>
              </div>
            </div>
          )}

          {/* Gentle Medication Dose Reminder Banner */}
          {activeDoseBanner && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <Pill
                  size={16}
                  className="shrink-0 text-[var(--accent-primary)]"
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                    {mcopy.reminderBannerTitle(
                      activeDoseBanner.name,
                      activeDoseBanner.dosage
                    )}
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                    {mcopy.reminderBannerSub(
                      mcopy.slotLabels[activeDoseBanner.slot],
                      activeDoseBanner.time,
                      activeDoseBanner.mealLabel
                    )}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (activeDoseBanner.isTest) {
                      setTestDoseReminder(null);
                    } else {
                      setDismissedDoseKeys((prev) => [
                        ...prev,
                        activeDoseBanner.key,
                      ]);
                    }
                  }}
                  className="min-h-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {mcopy.reminderLater}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeDoseBanner.isTest) {
                      if (
                        visibleMedications.some(
                          (m) => m.id === activeDoseBanner.medId
                        )
                      ) {
                        handleToggleDoseStatus(
                          activeDoseBanner.medId,
                          activeDoseBanner.slot,
                          "taken"
                        );
                      }
                      setTestDoseReminder(null);
                    } else {
                      handleToggleDoseStatus(
                        activeDoseBanner.medId,
                        activeDoseBanner.slot,
                        "taken"
                      );
                    }
                  }}
                  className="min-h-[34px] rounded-lg bg-[var(--accent-primary)] px-3.5 text-[12px] font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  {mcopy.reminderTakeNow}
                </button>
              </div>
            </div>
          )}

          {activeTab === "meds" ? (
            <MedicationsView
              medications={visibleMedications}
              allergies={effectiveHealthContext.allergies}
              quietHours={quietHours}
              notificationPermission={notificationPermission}
              nowMs={nowMs}
              mcopy={mcopy}
              notificationsEnabledLabel={rcopy.notificationsEnabled}
              notificationsEnableLabel={rcopy.notificationsEnable}
              notificationsBlockedLabel={rcopy.notificationsBlocked}
              notificationsUnsupportedLabel={rcopy.notificationsUnsupported}
              quietHoursTitle={rcopy.quietHoursTitle}
              quietHoursToggle={rcopy.quietHoursToggle}
              quietFrom={rcopy.quietFrom}
              quietTo={rcopy.quietTo}
              onAddMedication={(payload) => void handleAddMedication(payload)}
              onUpdateMedication={handleUpdateMedication}
              onToggleDoseStatus={handleToggleDoseStatus}
              onToggleActive={handleToggleMedicationActive}
              onRefill={handleRefillMedication}
              onDeleteMedication={handleDeleteMedication}
              onRequestNotifications={() => void handleRequestNotifications()}
              onChangeQuietHours={handleQuietHoursChange}
              onTestReminder={handleTestDoseReminder}
            />
          ) : activeTab === "scan" ? (
            <div className="prana-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-6">
              <div className="mx-auto max-w-3xl space-y-5">
                {/* Clean mode switcher between Tablet Strip Photo and Lab Report / PDF */}
                <div
                  role="tablist"
                  aria-label="Scan mode"
                  className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scanMode === "tablet"}
                    onClick={() => setScanMode("tablet")}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      scanMode === "tablet"
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Camera size={14} />
                    <span>{ecopy.modeTablet}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scanMode === "document"}
                    onClick={() => setScanMode("document")}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      scanMode === "document"
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <FileText size={14} />
                    <span>{ecopy.modeDocument}</span>
                  </button>
                </div>

                {scanMode === "tablet" ? (
                  <TabletScanView
                    language={language}
                    copy={tcopy}
                    clara={claraCopy}
                    healthContext={effectiveHealthContext}
                    onDiscussInChat={(prompt) => {
                      setActiveTab("chat");
                      void handleSend(prompt);
                    }}
                    onPlayText={(text, msgId, lang) =>
                      void playMessageAudio(msgId, text, lang)
                    }
                    playingAudioId={playingMessageId}
                    loadingAudioId={loadingAudioId}
                  />
                ) : (
                  <DocumentAnalyzerPanel
                    language={language}
                    copy={ecopy}
                    clara={claraCopy}
                    healthContext={effectiveHealthContext}
                    onDiscussInChat={(prompt) => {
                      setActiveTab("chat");
                      void handleSend(prompt);
                    }}
                    onPlayText={(text, msgId, lang) =>
                      void playMessageAudio(msgId, text, lang)
                    }
                    playingAudioId={playingMessageId}
                    loadingAudioId={loadingAudioId}
                    listenLabel={tcopy.listenBtn}
                    copyLabel={tcopy.copyBtn}
                    copiedLabel={tcopy.copiedText}
                  />
                )}
              </div>
            </div>
          ) : activeTab === "recovery" ? (
            <RecoveryView
              cycles={visibleRecoveryCycles}
              quietHours={quietHours}
              notificationPermission={notificationPermission}
              nowMs={nowMs}
              rcopy={rcopy}
              generatingSummaryId={generatingSummaryId}
              onStartCycle={(title) => void handleStartCycle(title, null)}
              onOpenCheckIn={(id) => setCheckInModalCycleId(id)}
              onTriggerTest={handleTriggerTest}
              onTogglePause={handleTogglePause}
              onCompleteCycle={handleCompleteCycle}
              onGenerateSummary={(id) => void generateSummaryForCycle(id)}
              onDeleteCycle={handleDeleteCycle}
              onRequestNotifications={() => void handleRequestNotifications()}
              onChangeQuietHours={handleQuietHoursChange}
            />
          ) : (
            <>
              {/* Scrollable consultation stream */}
              <div className="prana-scroll flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <ZeroState
                key={language}
                language={language}
                copy={copy}
                clara={claraCopy}
                liveMood={activeClaraMood}
                scanLabel={tcopy.navScan}
                docLabel={ecopy.modeDocument}
                medsLabel={mcopy.navMeds}
                recoveryLabel={rcopy.navRecovery}
                dueDoseCount={dueDoseCount}
                pendingCheckInCount={pendingCheckInCount}
                onSelectStarter={(prompt) => void handleSend(prompt)}
                onOpenScan={() => {
                  setScanMode("tablet");
                  setActiveTab("scan");
                }}
                onOpenDocument={() => {
                  setScanMode("document");
                  setActiveTab("scan");
                }}
                onOpenMeds={() => setActiveTab("meds")}
                onOpenRecovery={() => setActiveTab("recovery")}
              />
            ) : (
              <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
                {messages.map((msg, index) => {
                  const isUser = msg.role === "user";
                  const isPlaying = playingMessageId === msg.id;
                  const isLoadingAudio = loadingAudioId === msg.id;
                  const isCopied = copiedMsgId === msg.id;
                  const isLatestAssistant =
                    !isUser && !msg.error && index === messages.length - 1;
                  const msgAudioErr = audioErrorById[msg.id];
                  const msgCopy = UI_COPY[msg.language] ?? copy;

                  if (isUser) {
                    return (
                      <div
                        key={msg.id}
                        className="animate-prana-in flex flex-col items-end"
                      >
                        <div className="mb-1 flex items-center gap-1.5 text-[11.5px] text-[var(--text-subtle)] tabular-nums">
                          <span>{copy.youLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatMessageTime(msg.timestamp)}</span>
                        </div>
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap sm:max-w-[76%]">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  if (msg.error) {
                    return (
                      <div
                        key={msg.id}
                        role="alert"
                        className="animate-prana-in rounded-2xl border p-4"
                        style={{
                          borderColor: "var(--urgent-border)",
                          backgroundColor: "var(--urgent-soft)",
                        }}
                      >
                        <p
                          className="text-[13.5px] font-medium"
                          style={{ color: "var(--urgent-ink)" }}
                        >
                          {copy.errorPrefix} {msg.error}
                        </p>
                        <button
                          type="button"
                          onClick={handleRetry}
                          className="mt-3 flex h-10 items-center gap-1.5 rounded-xl border bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium transition-colors hover:opacity-90"
                          style={{
                            borderColor: "var(--urgent-border)",
                            color: "var(--urgent-ink)",
                          }}
                        >
                          <RotateCcw size={14} />
                          <span>{copy.retry}</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <article key={msg.id} className="animate-prana-in">
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-[11.5px] text-[var(--text-subtle)] tabular-nums">
                          <ClaraAvatar
                            mood={getMessageClaraMood(msg, isPlaying)}
                            size="xs"
                            alt={claraCopy.name}
                          />
                          <span className="font-semibold text-[var(--accent-primary)]">
                            {claraCopy.labelInChat}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{copy.pranaLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatMessageTime(msg.timestamp)}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopyMessage(msg.id, msg.text)
                            }
                            className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 active:scale-[0.97]"
                          >
                            {isCopied ? (
                              <Check
                                size={13}
                                className="text-[var(--accent-primary)]"
                              />
                            ) : (
                              <Copy size={13} />
                            )}
                            <span className="hidden sm:inline">
                              {isCopied ? msgCopy.copied : msgCopy.copyText}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void playMessageAudio(
                                msg.id,
                                msg.text,
                                msg.language
                              )
                            }
                            disabled={isLoadingAudio}
                            className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 active:scale-[0.97] ${
                              isPlaying
                                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {isLoadingAudio ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : isPlaying ? (
                              <Square size={11} fill="currentColor" />
                            ) : (
                              <Volume2 size={14} />
                            )}
                            <span>
                              {isLoadingAudio
                                ? msgCopy.loadingAudio
                                : isPlaying
                                  ? msgCopy.stopAudio
                                  : msgCopy.listen}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl rounded-tl-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 text-[15px] leading-[1.65] text-[var(--text-primary)] whitespace-pre-wrap sm:px-5">
                        {msg.text}
                      </div>

                      {msgAudioErr && (
                        <p
                          className="mt-1.5 text-[12px]"
                          style={{ color: "var(--urgent-ink)" }}
                        >
                          {msgAudioErr}
                        </p>
                      )}

                      {/* Show allergy risk alert only when flagged */}
                      {msg.safetyCheck && msg.safetyCheck.allergyRisk >= 0.55 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--urgent-border)] bg-[var(--urgent-soft)] px-2 py-1 font-semibold text-[var(--urgent-ink)]">
                            <ShieldAlert size={12} />
                            <span>{ecopy.safetyAllergyFlag}</span>
                          </span>
                        </div>
                      )}

                      {msg.guidanceCard && (
                        <GuidanceCardView
                          card={msg.guidanceCard}
                          copy={msgCopy}
                          onStartTracking={(title) =>
                            handleStartCycle(title, activeConversationId)
                          }
                          trackLabel={(RECOVERY_COPY[msg.language] ?? rcopy).startFromCard}
                          trackingActive={
                            activeRecoveryCycle !== null &&
                            activeRecoveryCycle.conditionTitle.toLowerCase() ===
                              msg.guidanceCard.title.toLowerCase()
                          }
                          trackingActiveLabel={(RECOVERY_COPY[msg.language] ?? rcopy).trackingActiveLabel}
                        />
                      )}

                      {/* Grounded Search / Google Maps Care Lookup Card */}
                      {msg.groundedLookup && (
                        <div className="mt-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                          <div className="mb-2 flex items-center gap-2 text-[12.5px] font-semibold text-[var(--accent-ink)]">
                            {msg.groundedLookup.mode === "maps" ? (
                              <MapPin size={14} />
                            ) : (
                              <Globe size={14} />
                            )}
                            <span>
                              {msg.groundedLookup.mode === "maps"
                                ? ecopy.placesHeading
                                : ecopy.sourcesHeading}
                            </span>
                          </div>
                          {msg.groundedLookup.answer && (
                            <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                              {msg.groundedLookup.answer}
                            </p>
                          )}
                          {msg.groundedLookup.places.length > 0 && (
                            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                              {msg.groundedLookup.places.map((place, idx) => {
                                const safeHref = toSafeExternalUrl(place.url);
                                if (!safeHref) return null;
                                return (
                                  <a
                                    key={`${safeHref}-${idx}`}
                                    href={safeHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]/50"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                                        {place.name}
                                      </span>
                                      <ExternalLink
                                        size={13}
                                        className="mt-0.5 shrink-0 text-[var(--text-subtle)] group-hover:text-[var(--accent-ink)]"
                                      />
                                    </div>
                                    {place.reviewSnippets && place.reviewSnippets[0] && (
                                      <p className="mt-1 line-clamp-2 text-[11.5px] text-[var(--text-subtle)]">
                                        “{place.reviewSnippets[0]}”
                                      </p>
                                    )}
                                    <span className="mt-1.5 text-[11px] font-medium text-[var(--accent-ink)]">
                                      {ecopy.openInMaps}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          )}
                          {msg.groundedLookup.sources.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {msg.groundedLookup.sources.map((src, idx) => {
                                const safeHref = toSafeExternalUrl(src.url);
                                if (!safeHref) return null;
                                return (
                                  <a
                                    key={`${safeHref}-${idx}`}
                                    href={safeHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)]"
                                  >
                                    <span className="max-w-[200px] truncate">
                                      {src.title}
                                    </span>
                                    <ExternalLink size={11} className="shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {lookupErrors[msg.id] && (
                        <p className="mt-2 text-[12px] text-[var(--urgent-ink)]">
                          {lookupErrors[msg.id]}
                        </p>
                      )}

                      {isLatestAssistant && !isSending && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleSend(msgCopy.followUpSimplePrompt)
                            }
                            className="min-h-[32px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
                          >
                            {msgCopy.followUpSimple}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleSend(msgCopy.followUpHomeCarePrompt)
                            }
                            className="min-h-[32px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
                          >
                            {msgCopy.followUpHomeCare}
                          </button>
                          <button
                            type="button"
                            disabled={lookupLoadingKey !== null}
                            onClick={() => void handleGroundedLookup(msg, "maps")}
                            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium transition-colors active:scale-[0.98] disabled:opacity-60 ${
                              msg.safetyCheck &&
                              (msg.safetyCheck.needsNearbyCare >= 0.5 ||
                                msg.safetyCheck.urgency === "urgent_care")
                                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)]"
                                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                            }`}
                          >
                            {lookupLoadingKey === `${msg.id}:maps` ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <MapPin size={12} />
                            )}
                            <span>{ecopy.findNearbyBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={lookupLoadingKey !== null}
                            onClick={() => void handleGroundedLookup(msg, "search")}
                            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium transition-colors active:scale-[0.98] disabled:opacity-60 ${
                              msg.safetyCheck && msg.safetyCheck.needsLiveSearch >= 0.5
                                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)]"
                                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                            }`}
                          >
                            {lookupLoadingKey === `${msg.id}:search` ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Globe size={12} />
                            )}
                            <span>{ecopy.searchLatestBtn}</span>
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}

                {isSending && (
                  <div className="animate-prana-in flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-[14px] text-[var(--text-secondary)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <ClaraAvatar
                        mood="thinking"
                        size="sm"
                        alt={claraCopy.name}
                      />
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[var(--accent-ink)]">
                          {claraCopy.name}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[13px] text-[var(--text-secondary)]">
                            {claraCopy.thinkingText}
                          </span>
                          <span
                            className="flex items-center gap-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            <span className="prana-thinking-dot h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                            <span className="prana-thinking-dot h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                            <span className="prana-thinking-dot h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => stopGeneration(true)}
                      className="flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--urgent-border)] hover:bg-[var(--urgent-soft)] hover:text-[var(--urgent-ink)] whitespace-nowrap"
                    >
                      <Square size={11} fill="currentColor" />
                      <span>{copy.stopResponse}</span>
                    </button>
                  </div>
                )}

                <div ref={streamEndRef} />
              </div>
            )}
          </div>

          {/* Bottom-docked free-typing + voice composer */}
          <Composer
            value={draft}
            language={language}
            copy={copy}
            disabled={isSending}
            quickReplies={latestQuickReplies}
            onChange={setDraft}
            onSend={(text) => void handleSend(text)}
            onStop={() => stopGeneration(true)}
            onVoiceActiveChange={setIsVoiceActive}
            onOpenScan={() => setActiveTab("scan")}
            scanLabel={tcopy.scanButtonTitle}
            onOpenLive={() => setLiveVoiceOpen(true)}
            liveLabel={ecopy.liveBtnTitle}
          />
            </>
          )}
        </main>
      </div>

      {/* Optional Health Context Drawer */}
      <ContextDrawer
        open={contextOpen}
        context={effectiveHealthContext}
        copy={copy}
        onClose={() => setContextOpen(false)}
        onSave={handleSaveContext}
      />

      {/* Family Profiles & Cloud Sync Drawer */}
      <FamilyDrawer
        open={familyDrawerOpen}
        user={cloudUser}
        authLoading={authLoading}
        syncStatus={syncStatus}
        profiles={familyProfiles}
        activeProfileId={activeProfile?.id ?? null}
        hasLocalDataToImport={hasLocalDataToImport}
        importingLocal={importingLocal}
        signInError={signInError}
        copy={copy}
        fcopy={fcopy}
        onClose={() => setFamilyDrawerOpen(false)}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onSelectProfile={(id) => void handleSelectProfile(id)}
        onSaveProfile={handleSaveProfile}
        onDeleteProfile={handleDeleteProfile}
        onSetDefault={handleSetDefaultProfile}
        onImportLocal={handleImportLocal}
      />

      {/* 6-Hour Check-In Modal */}
      <CheckInModal
        open={modalCycle !== null}
        cycle={modalCycle}
        rcopy={rcopy}
        onClose={() => setCheckInModalCycleId(null)}
        onSubmit={handleSubmitCheckIn}
      />

      {/* Real-time Live Voice Conversation Modal (gemini-4-live) */}
      <LiveVoiceModal
        open={liveVoiceOpen}
        onClose={() => setLiveVoiceOpen(false)}
        language={language}
        copy={ecopy}
        clara={claraCopy}
        healthContext={effectiveHealthContext}
      />

      {/* Printable Doctor Visit Brief Modal */}
      <DoctorBriefModal
        open={briefOpen}
        onClose={() => setBriefOpen(false)}
        language={language}
        healthContext={effectiveHealthContext}
        activeProfile={activeProfile}
        medications={visibleMedications}
        recoveryCycles={visibleRecoveryCycles}
        conversations={conversations.filter((c) =>
          isCloudActive && activeProfile
            ? !c.profileId || c.profileId === activeProfile.id
            : true
        )}
        onNotify={showToast}
      />

      {/* Smart Health History Search Modal (gemini-embedding-2) */}
      <HistorySearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        language={language}
        conversations={conversations.filter((c) =>
          isCloudActive && activeProfile
            ? !c.profileId || c.profileId === activeProfile.id
            : true
        )}
        recoveryCycles={visibleRecoveryCycles}
        medications={visibleMedications}
        onOpenConversation={(convId, convLang) => {
          if (convLang !== language) {
            setLanguage(convLang);
          }
          setActiveTab("chat");
          void handleSelectConversation(convId);
        }}
        onOpenRecovery={() => setActiveTab("recovery")}
        onOpenMeds={() => setActiveTab("meds")}
        onAskClara={(prompt) => {
          setActiveTab("chat");
          void handleSend(prompt);
        }}
      />

      {/* Quiet completion toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="prana-no-print animate-prana-in pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-4 py-2 text-[13px] font-medium text-[var(--accent-ink)] shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
