import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type {
  MedicationMealTiming,
  MedicationSchedule,
  MedicationSlot,
  QuietHoursConfig,
} from "../types";
import type { MedsStrings } from "../medsI18n";
import {
  DEFAULT_SLOT_TIMES,
  getLocalDateKey,
  isInQuietHours,
} from "../utils/storage";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  Clock,
  Moon,
  Pause,
  Pencil,
  Pill,
  Play,
  Plus,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  X,
} from "lucide-react";

const ALL_SLOTS: MedicationSlot[] = ["morning", "afternoon", "evening", "night"];
const ALL_MEAL_TIMINGS: MedicationMealTiming[] = [
  "before_food",
  "after_food",
  "with_food",
  "anytime",
];

function formatDisplayTime(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

function formatHourLabel(h: number): string {
  const period = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${period}`;
}

function getSlotIcon(slot: MedicationSlot) {
  switch (slot) {
    case "morning":
      return Sunrise;
    case "afternoon":
      return Sun;
    case "evening":
      return Sunset;
    case "night":
      return Moon;
  }
}

function findMatchingAllergy(name: string, allergies: string[]): string | null {
  const cleanName = name.trim().toLowerCase();
  if (cleanName.length < 3) return null;
  for (const allergen of allergies) {
    const cleanAllergen = allergen.trim().toLowerCase();
    if (cleanAllergen.length < 3) continue;
    if (
      cleanName.includes(cleanAllergen) ||
      cleanAllergen.includes(cleanName)
    ) {
      return allergen.trim();
    }
  }
  return null;
}

function getLast7DateKeys(nowMs: number): Array<{ key: string; label: string }> {
  const base = new Date(nowMs);
  const out: Array<{ key: string; label: string }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
    out.push({
      key: getLocalDateKey(d),
      label: d.toLocaleDateString(undefined, { weekday: "narrow" }),
    });
  }
  return out;
}

function isSlotDueNow(timeHHMM: string, nowDate: Date): boolean {
  const [hRaw, mRaw] = timeHHMM.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
  const slotMinutes = h * 60 + m;
  return nowMinutes >= slotMinutes;
}

export interface MedicationFormPayload {
  name: string;
  dosage: string;
  slots: MedicationSlot[];
  times: string[];
  mealTiming: MedicationMealTiming;
  remainingPills: number | null;
  refillAt: number;
  notes: string;
}

interface MedicationsViewProps {
  medications: MedicationSchedule[];
  allergies: string[];
  quietHours: QuietHoursConfig;
  notificationPermission: NotificationPermission | "unsupported";
  nowMs: number;
  mcopy: MedsStrings;
  notificationsEnabledLabel: string;
  notificationsEnableLabel: string;
  notificationsBlockedLabel: string;
  notificationsUnsupportedLabel: string;
  quietHoursTitle: string;
  quietHoursToggle: string;
  quietFrom: string;
  quietTo: string;
  onAddMedication: (payload: MedicationFormPayload) => void;
  onUpdateMedication: (id: string, payload: MedicationFormPayload) => void;
  onToggleDoseStatus: (
    medId: string,
    slot: MedicationSlot,
    status: "taken" | "skipped" | "pending"
  ) => void;
  onToggleActive: (medId: string) => void;
  onRefill: (medId: string, addAmount: number) => void;
  onDeleteMedication: (medId: string) => void;
  onRequestNotifications: () => void;
  onChangeQuietHours: (next: QuietHoursConfig) => void;
  onTestReminder: () => void;
}

export function MedicationsView({
  medications,
  allergies,
  quietHours,
  notificationPermission,
  nowMs,
  mcopy,
  notificationsEnabledLabel,
  notificationsEnableLabel,
  notificationsBlockedLabel,
  notificationsUnsupportedLabel,
  quietHoursTitle,
  quietHoursToggle,
  quietFrom,
  quietTo,
  onAddMedication,
  onUpdateMedication,
  onToggleDoseStatus,
  onToggleActive,
  onRefill,
  onDeleteMedication,
  onRequestNotifications,
  onChangeQuietHours,
  onTestReminder,
}: MedicationsViewProps) {
  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayKey = useMemo(() => getLocalDateKey(nowDate), [nowDate]);
  const last7Days = useMemo(() => getLast7DateKeys(nowMs), [nowMs]);
  const quietNow = useMemo(
    () => isInQuietHours(nowDate, quietHours),
    [nowDate, quietHours]
  );

  // Add / edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [selectedSlots, setSelectedSlots] = useState<MedicationSlot[]>([
    "morning",
  ]);
  const [slotTimes, setSlotTimes] = useState<Record<MedicationSlot, string>>({
    ...DEFAULT_SLOT_TIMES,
  });
  const [mealTiming, setMealTiming] =
    useState<MedicationMealTiming>("after_food");
  const [remainingInput, setRemainingInput] = useState("");
  const [refillAtInput, setRefillAtInput] = useState("5");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const liveAllergyMatch = useMemo(
    () => findMatchingAllergy(name, allergies),
    [name, allergies]
  );

  function resetForm() {
    setEditingId(null);
    setName("");
    setDosage("");
    setSelectedSlots(["morning"]);
    setSlotTimes({ ...DEFAULT_SLOT_TIMES });
    setMealTiming("after_food");
    setRemainingInput("");
    setRefillAtInput("5");
    setNotes("");
    setFormError("");
    setFormOpen(false);
  }

  function openNewForm() {
    setEditingId(null);
    setName("");
    setDosage("");
    setSelectedSlots(["morning"]);
    setSlotTimes({ ...DEFAULT_SLOT_TIMES });
    setMealTiming("after_food");
    setRemainingInput("");
    setRefillAtInput("5");
    setNotes("");
    setFormError("");
    setFormOpen(true);
  }

  function openEditForm(med: MedicationSchedule) {
    setEditingId(med.id);
    setName(med.name);
    setDosage(med.dosage);
    setSelectedSlots(med.slots.length > 0 ? [...med.slots] : ["morning"]);
    const nextTimes = { ...DEFAULT_SLOT_TIMES };
    med.slots.forEach((slot, idx) => {
      if (med.times[idx]) nextTimes[slot] = med.times[idx];
    });
    setSlotTimes(nextTimes);
    setMealTiming(med.mealTiming);
    setRemainingInput(
      med.remainingPills !== null ? String(med.remainingPills) : ""
    );
    setRefillAtInput(String(med.refillAt));
    setNotes(med.notes);
    setFormError("");
    setFormOpen(true);
  }

  function toggleSlot(slot: MedicationSlot) {
    setSelectedSlots((prev) => {
      if (prev.includes(slot)) {
        return prev.filter((s) => s !== slot);
      }
      return ALL_SLOTS.filter((s) => s === slot || prev.includes(s));
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError(mcopy.nameRequired);
      return;
    }
    if (selectedSlots.length === 0) {
      setFormError(mcopy.slotRequired);
      return;
    }
    const orderedSlots = ALL_SLOTS.filter((s) => selectedSlots.includes(s));
    const orderedTimes = orderedSlots.map(
      (s) => slotTimes[s] || DEFAULT_SLOT_TIMES[s]
    );
    const parsedRemaining = remainingInput.trim()
      ? Math.max(0, Math.min(1000, Math.round(Number(remainingInput))))
      : null;
    const safeRemaining =
      parsedRemaining !== null && Number.isFinite(parsedRemaining)
        ? parsedRemaining
        : null;
    const parsedRefillAt = Math.round(Number(refillAtInput));
    const safeRefillAt =
      Number.isFinite(parsedRefillAt) && parsedRefillAt >= 1
        ? Math.min(100, parsedRefillAt)
        : 5;

    const payload: MedicationFormPayload = {
      name: trimmedName.slice(0, 100),
      dosage: dosage.trim().slice(0, 60),
      slots: orderedSlots,
      times: orderedTimes,
      mealTiming,
      remainingPills: safeRemaining,
      refillAt: safeRefillAt,
      notes: notes.trim().slice(0, 240),
    };

    if (editingId) {
      onUpdateMedication(editingId, payload);
    } else {
      onAddMedication(payload);
    }
    resetForm();
  }

  // Compute daily stats & grouped schedule
  const { dueCount, takenCount, totalTodayDoses, lowStockCount, slotGroups } =
    useMemo(() => {
      let due = 0;
      let taken = 0;
      let total = 0;
      let lowStock = 0;
      const groups: Record<
        MedicationSlot,
        Array<{
          med: MedicationSchedule;
          time: string;
          status: "taken" | "skipped" | "pending";
          dueNow: boolean;
          allergyMatch: string | null;
        }>
      > = {
        morning: [],
        afternoon: [],
        evening: [],
        night: [],
      };

      for (const med of medications) {
        if (
          med.active &&
          med.remainingPills !== null &&
          med.remainingPills <= med.refillAt
        ) {
          lowStock += 1;
        }
        if (!med.active) continue;

        const isToday = med.takenDate === todayKey;
        const takenSet = new Set(isToday ? med.takenSlots : []);
        const skippedSet = new Set(isToday ? med.skippedSlots : []);
        const allergyMatch = findMatchingAllergy(med.name, allergies);

        med.slots.forEach((slot, idx) => {
          total += 1;
          const time = med.times[idx] || DEFAULT_SLOT_TIMES[slot];
          const status: "taken" | "skipped" | "pending" = takenSet.has(slot)
            ? "taken"
            : skippedSet.has(slot)
              ? "skipped"
              : "pending";
          if (status === "taken") taken += 1;
          const dueNow = status === "pending" && isSlotDueNow(time, nowDate);
          if (dueNow) due += 1;

          groups[slot].push({
            med,
            time,
            status,
            dueNow,
            allergyMatch,
          });
        });
      }

      ALL_SLOTS.forEach((s) => {
        groups[s].sort((a, b) => a.time.localeCompare(b.time));
      });

      return {
        dueCount: due,
        takenCount: taken,
        totalTodayDoses: total,
        lowStockCount: lowStock,
        slotGroups: groups,
      };
    }, [medications, todayKey, nowDate, allergies]);

  const allDoneToday = totalTodayDoses > 0 && takenCount === totalTodayDoses;

  return (
    <div className="prana-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-7">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--accent-ink)]">
              {mcopy.pageEyebrow}
            </p>
            <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
              {mcopy.pageTitle}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
              {mcopy.pageSubtitle}
            </p>
          </div>
          {!formOpen && (
            <button
              type="button"
              onClick={openNewForm}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Plus size={16} />
              <span>{mcopy.addMedBtn}</span>
            </button>
          )}
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
            <p className="text-[12px] font-medium text-[var(--text-subtle)]">
              {mcopy.statDue}
            </p>
            <p
              className={`mt-1 text-[24px] font-semibold tabular-nums ${
                dueCount > 0
                  ? "text-[var(--accent-ink)]"
                  : "text-[var(--text-primary)]"
              }`}
            >
              {dueCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
            <p className="text-[12px] font-medium text-[var(--text-subtle)]">
              {mcopy.statTaken}
            </p>
            <p className="mt-1 text-[24px] font-semibold text-[var(--text-primary)] tabular-nums">
              {takenCount}
              <span className="text-[14px] font-normal text-[var(--text-subtle)]">
                /{totalTodayDoses}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
            <p className="text-[12px] font-medium text-[var(--text-subtle)]">
              {mcopy.statRefill}
            </p>
            <p
              className={`mt-1 text-[24px] font-semibold tabular-nums ${
                lowStockCount > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-[var(--text-primary)]"
              }`}
            >
              {lowStockCount}
            </p>
          </div>
        </div>

        {/* Inline Add / Edit Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-surface)] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {editingId ? mcopy.editMedTitle : mcopy.addMedTitle}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label={mcopy.cancelBtn}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="med-name-input"
                  className="block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  {mcopy.nameLabel}
                </label>
                <input
                  id="med-name-input"
                  type="text"
                  value={name}
                  maxLength={100}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder={mcopy.namePlaceholder}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="med-dosage-input"
                  className="block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  {mcopy.dosageLabel}
                </label>
                <input
                  id="med-dosage-input"
                  type="text"
                  value={dosage}
                  maxLength={60}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder={mcopy.dosagePlaceholder}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            {/* Instant Allergy Cross-Check */}
            {liveAllergyMatch && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] text-rose-700 dark:text-rose-300">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">{mcopy.allergyAlertTitle}</p>
                  <p className="mt-0.5 opacity-95">
                    {mcopy.allergyAlertBody(liveAllergyMatch)}
                  </p>
                </div>
              </div>
            )}

            {/* Slot toggles + custom time pickers */}
            <div className="space-y-2">
              <span className="block text-[12.5px] font-medium text-[var(--text-secondary)]">
                {mcopy.slotsLabel}
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ALL_SLOTS.map((slot) => {
                  const Icon = getSlotIcon(slot);
                  const active = selectedSlots.includes(slot);
                  return (
                    <div
                      key={slot}
                      className={`rounded-xl border p-2.5 transition-colors ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        className="flex w-full items-center gap-1.5 text-left text-[13px] font-medium text-[var(--text-primary)]"
                      >
                        <Icon
                          size={14}
                          className={
                            active
                              ? "text-[var(--accent-primary)]"
                              : "text-[var(--text-subtle)]"
                          }
                        />
                        <span className="truncate">
                          {mcopy.slotLabels[slot]}
                        </span>
                      </button>
                      {active && (
                        <input
                          type="time"
                          aria-label={`${mcopy.slotLabels[slot]} time`}
                          value={slotTimes[slot]}
                          onChange={(e) =>
                            setSlotTimes((prev) => ({
                              ...prev,
                              [slot]: e.target.value || DEFAULT_SLOT_TIMES[slot],
                            }))
                          }
                          className="mt-2 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[12.5px] text-[var(--text-primary)] tabular-nums outline-none focus:border-[var(--accent-primary)]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Meal timing */}
            <div className="space-y-2">
              <span className="block text-[12.5px] font-medium text-[var(--text-secondary)]">
                {mcopy.mealTimingLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_MEAL_TIMINGS.map((mt) => {
                  const active = mealTiming === mt;
                  return (
                    <button
                      key={mt}
                      type="button"
                      onClick={() => setMealTiming(mt)}
                      className={`min-h-[34px] rounded-lg border px-3 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {mcopy.mealTimingLabels[mt]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional stock tracking */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="med-remaining-input"
                  className="block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  {mcopy.remainingLabel}
                </label>
                <input
                  id="med-remaining-input"
                  type="number"
                  min={0}
                  max={1000}
                  value={remainingInput}
                  onChange={(e) => setRemainingInput(e.target.value)}
                  placeholder={mcopy.remainingPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] tabular-nums outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="med-refill-input"
                  className="block text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  {mcopy.refillAtLabel}
                </label>
                <input
                  id="med-refill-input"
                  type="number"
                  min={1}
                  max={100}
                  value={refillAtInput}
                  onChange={(e) => setRefillAtInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] tabular-nums outline-none transition-colors focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="med-notes-input"
                className="block text-[12.5px] font-medium text-[var(--text-secondary)]"
              >
                {mcopy.notesLabel}
              </label>
              <input
                id="med-notes-input"
                type="text"
                maxLength={240}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={mcopy.notesPlaceholder}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)]"
              />
            </div>

            {formError && (
              <p className="text-[13px] font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <Check size={15} />
                <span>{editingId ? mcopy.updateBtn : mcopy.saveBtn}</span>
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[40px] rounded-xl border border-[var(--border-hairline)] px-4 text-[13.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                {mcopy.cancelBtn}
              </button>
            </div>
          </form>
        )}

        {/* Today's Doses */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {mcopy.todayScheduleTitle}
            </h2>
            {quietNow && (
              <span className="flex items-center gap-1 text-[12px] text-[var(--text-subtle)]">
                <Moon size={13} />
                <span>{mcopy.quietPausedNote}</span>
              </span>
            )}
          </div>

          {allDoneToday && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-[13.5px] font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={17} className="shrink-0" />
              <span>{mcopy.allTakenBanner}</span>
            </div>
          )}

          {totalTodayDoses === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-8 text-center">
              <Pill
                size={26}
                className="mx-auto text-[var(--accent-primary)] opacity-80"
              />
              <p className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
                {mcopy.emptyScheduleTitle}
              </p>
              <p className="mx-auto mt-1 max-w-md text-[13.5px] text-[var(--text-secondary)]">
                {mcopy.emptyScheduleBody}
              </p>
              {!formOpen && (
                <button
                  type="button"
                  onClick={openNewForm}
                  className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white transition-all hover:bg-[var(--accent-hover)]"
                >
                  <Plus size={15} />
                  <span>{mcopy.addMedBtn}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {ALL_SLOTS.map((slot) => {
                const entries = slotGroups[slot];
                if (entries.length === 0) return null;
                const Icon = getSlotIcon(slot);
                return (
                  <div
                    key={slot}
                    className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                  >
                    <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 px-4 py-2.5">
                      <Icon size={15} className="text-[var(--accent-primary)]" />
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {mcopy.slotLabels[slot]}
                      </span>
                    </div>
                    <div className="divide-y divide-[var(--border-hairline)]">
                      {entries.map(({ med, time, status, dueNow, allergyMatch }) => (
                        <div
                          key={`${med.id}-${slot}`}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[14.5px] font-semibold ${
                                  status === "taken"
                                    ? "text-[var(--text-subtle)] line-through"
                                    : "text-[var(--text-primary)]"
                                }`}
                              >
                                {med.name}
                              </span>
                              {med.dosage && (
                                <span className="text-[13px] text-[var(--text-secondary)]">
                                  {med.dosage}
                                </span>
                              )}
                              {dueNow && (
                                <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-ink)]">
                                  {mcopy.dueNowBadge}
                                </span>
                              )}
                              {status === "taken" && (
                                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                  {mcopy.takenBadge}
                                </span>
                              )}
                              {status === "skipped" && (
                                <span className="rounded-md bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-subtle)]">
                                  {mcopy.skippedBadge}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--text-subtle)]">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock size={12} />
                                {formatDisplayTime(time)}
                              </span>
                              <span>·</span>
                              <span>
                                {mcopy.mealTimingLabels[med.mealTiming]}
                              </span>
                              {allergyMatch && (
                                <>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                                    <AlertTriangle size={12} />
                                    {allergyMatch}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {status === "pending" ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onToggleDoseStatus(med.id, slot, "taken")
                                  }
                                  className="flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
                                >
                                  <Check size={14} />
                                  <span>{mcopy.markTaken}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onToggleDoseStatus(med.id, slot, "skipped")
                                  }
                                  className="min-h-[34px] rounded-lg border border-[var(--border-hairline)] px-2.5 text-[12.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap"
                                >
                                  {mcopy.markSkipped}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleDoseStatus(med.id, slot, "pending")
                                }
                                className="flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-[12.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap"
                              >
                                <RotateCcw size={13} />
                                <span>{mcopy.undoBtn}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* All Medications Management List */}
        {medications.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {mcopy.allMedsTitle}
            </h2>
            <div className="space-y-3">
              {medications.map((med) => {
                const allergyMatch = findMatchingAllergy(med.name, allergies);
                const isLow =
                  med.remainingPills !== null &&
                  med.remainingPills <= med.refillAt;
                const isOut = med.remainingPills === 0;
                const historySet = new Set(med.adherenceHistory);

                return (
                  <div
                    key={med.id}
                    className={`rounded-2xl border bg-[var(--bg-surface)] p-4 ${
                      isOut && med.active
                        ? "border-rose-500/40"
                        : isLow && med.active
                          ? "border-amber-500/40"
                          : "border-[var(--border-hairline)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                            {med.name}
                          </span>
                          {med.dosage && (
                            <span className="text-[13px] text-[var(--text-secondary)]">
                              {med.dosage}
                            </span>
                          )}
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              med.active
                                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                                : "bg-[var(--bg-surface-muted)] text-[var(--text-subtle)]"
                            }`}
                          >
                            {med.active ? mcopy.activeLabel : mcopy.pausedLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
                          {med.slots
                            .map(
                              (s, i) =>
                                `${mcopy.slotLabels[s]} ${formatDisplayTime(
                                  med.times[i] || DEFAULT_SLOT_TIMES[s]
                                )}`
                            )
                            .join(" · ")}{" "}
                          · {mcopy.mealTimingLabels[med.mealTiming]}
                        </p>
                        {med.notes && (
                          <p className="mt-1 text-[12.5px] text-[var(--text-subtle)]">
                            {med.notes}
                          </p>
                        )}
                      </div>

                      {/* Pill stock & quick refill */}
                      {med.remainingPills !== null && (
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span
                            className={`text-[12.5px] font-semibold tabular-nums ${
                              isOut
                                ? "text-rose-600 dark:text-rose-400"
                                : isLow
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {mcopy.pillsLeft(med.remainingPills)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onRefill(med.id, 10)}
                              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] tabular-nums"
                            >
                              {mcopy.refillBtn(10)}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRefill(med.id, 30)}
                              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] tabular-nums"
                            >
                              {mcopy.refillBtn(30)}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {(allergyMatch || (isLow && med.active)) && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {allergyMatch && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                            <AlertTriangle size={13} />
                            {mcopy.allergyAlertBody(allergyMatch)}
                          </span>
                        )}
                        {isLow && med.active && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-medium ${
                              isOut
                                ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            <Pill size={13} />
                            {isOut ? mcopy.outOfStockLabel : mcopy.lowStockLabel}
                          </span>
                        )}
                      </div>
                    )}

                    {/* 7-day taken dots & row actions */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[11.5px] text-[var(--text-subtle)]">
                          {mcopy.last7DaysLabel}
                        </span>
                        <div className="flex items-center gap-1">
                          {last7Days.map((day) => {
                            const hit = historySet.has(day.key);
                            return (
                              <span
                                key={day.key}
                                title={day.key}
                                className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-medium ${
                                  hit
                                    ? "bg-[var(--accent-primary)] text-white"
                                    : "bg-[var(--bg-surface-muted)] text-[var(--text-subtle)]"
                                }`}
                              >
                                {day.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleActive(med.id)}
                          className="flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                        >
                          {med.active ? <Pause size={13} /> : <Play size={13} />}
                          <span>
                            {med.active ? mcopy.pauseBtn : mcopy.resumeBtn}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(med)}
                          className="flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                        >
                          <Pencil size={13} />
                          <span>{mcopy.editBtn}</span>
                        </button>
                        {confirmDeleteId === med.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMedication(med.id);
                                setConfirmDeleteId(null);
                              }}
                              className="min-h-[32px] rounded-lg bg-rose-600 px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-rose-700"
                            >
                              {mcopy.confirmDeleteBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[32px] rounded-lg border border-[var(--border-hairline)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                            >
                              {mcopy.cancelBtn}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(med.id)}
                            aria-label={mcopy.deleteBtn}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-subtle)] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Dose Reminder Alerts & Quiet Hours */}
        <section className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                {mcopy.remindersTitle}
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                {mcopy.remindersHint}
              </p>
            </div>
            <button
              type="button"
              onClick={onTestReminder}
              className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] whitespace-nowrap"
            >
              <Bell size={14} className="text-[var(--accent-primary)]" />
              <span>{mcopy.testReminderBtn}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-3.5">
            {notificationPermission === "granted" ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700 dark:text-emerald-300">
                <Bell size={14} />
                {notificationsEnabledLabel}
              </span>
            ) : notificationPermission === "denied" ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)]">
                <BellOff size={14} />
                {notificationsBlockedLabel}
              </span>
            ) : notificationPermission === "unsupported" ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)]">
                <Bell size={14} />
                {notificationsUnsupportedLabel}
              </span>
            ) : (
              <button
                type="button"
                onClick={onRequestNotifications}
                className="flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent-ink)] transition-colors hover:opacity-90"
              >
                <Bell size={14} />
                <span>{notificationsEnableLabel}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3.5">
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={quietHours.enabled}
                onChange={(e) =>
                  onChangeQuietHours({
                    ...quietHours,
                    enabled: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              <span>
                {quietHoursTitle} — {quietHoursToggle}
              </span>
            </label>
            {quietHours.enabled && (
              <div className="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
                <span>{quietFrom}</span>
                <select
                  aria-label={quietFrom}
                  value={quietHours.startHour}
                  onChange={(e) =>
                    onChangeQuietHours({
                      ...quietHours,
                      startHour: Number(e.target.value),
                    })
                  }
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[12.5px] text-[var(--text-primary)] outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
                <span>{quietTo}</span>
                <select
                  aria-label={quietTo}
                  value={quietHours.endHour}
                  onChange={(e) =>
                    onChangeQuietHours({
                      ...quietHours,
                      endHour: Number(e.target.value),
                    })
                  }
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[12.5px] text-[var(--text-primary)] outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
