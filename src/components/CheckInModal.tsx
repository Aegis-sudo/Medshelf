import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type {
  CheckInEntry,
  FeelingLevel,
  RecoveryCycle,
  TempUnit,
} from "../types";
import type { RecoveryStrings } from "../recoveryI18n";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Minus,
  Stethoscope,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

interface CheckInModalProps {
  open: boolean;
  cycle: RecoveryCycle | null;
  rcopy: RecoveryStrings;
  onClose: () => void;
  onSubmit: (payload: {
    feeling: FeelingLevel;
    temperature: string;
    tempUnit: TempUnit;
    newSymptoms: string;
    doseTaken: boolean;
    notes: string;
  }) => Promise<CheckInEntry | null>;
}

const FEELING_OPTIONS: Array<{
  id: FeelingLevel;
  Icon: typeof TrendingUp;
}> = [
  { id: "better", Icon: TrendingUp },
  { id: "same", Icon: Minus },
  { id: "worse", Icon: TrendingDown },
];

export function CheckInModal({
  open,
  cycle,
  rcopy,
  onClose,
  onSubmit,
}: CheckInModalProps) {
  const [feeling, setFeeling] = useState<FeelingLevel>("better");
  const [temperature, setTemperature] = useState("");
  const [tempUnit, setTempUnit] = useState<TempUnit>("F");
  const [newSymptoms, setNewSymptoms] = useState("");
  const [doseTaken, setDoseTaken] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resultEntry, setResultEntry] = useState<CheckInEntry | null>(null);

  useEffect(() => {
    if (open) {
      setFeeling("better");
      setTemperature("");
      setTempUnit("F");
      setNewSymptoms("");
      setDoseTaken(true);
      setNotes("");
      setSubmitting(false);
      setError("");
      setResultEntry(null);
    }
  }, [open, cycle?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  if (!open || !cycle) return null;

  const nextSlot = Math.min(cycle.checkIns.length + 1, cycle.maxCheckIns);

  function appendQuickSymptom(symptom: string) {
    setNewSymptoms((prev) => {
      const clean = prev.trim();
      if (!clean) return symptom;
      if (clean.toLowerCase().includes(symptom.toLowerCase())) return prev;
      return `${clean}, ${symptom}`;
    });
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const saved = await onSubmit({
        feeling,
        temperature: temperature.trim(),
        tempUnit,
        newSymptoms: newSymptoms.trim(),
        doseTaken,
        notes: notes.trim(),
      });
      if (saved) {
        setResultEntry(saved);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save check-in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={rcopy.modalTitle}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="animate-prana-in relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-[var(--text-primary)]">
              {rcopy.modalTitle}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              {rcopy.modalSub(
                resultEntry ? resultEntry.slotNumber : nextSlot,
                cycle.maxCheckIns,
                cycle.conditionTitle
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={rcopy.cancel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {resultEntry ? (
          <div className="prana-scroll overflow-y-auto px-5 py-5">
            <div
              className="rounded-2xl border p-4"
              style={
                resultEntry.triageLevel === "urgent_care"
                  ? {
                      borderColor: "var(--urgent-border)",
                      backgroundColor: "var(--urgent-soft)",
                    }
                  : resultEntry.triageLevel === "consult_doctor"
                    ? {
                        borderColor: "var(--amber-border)",
                        backgroundColor: "var(--amber-soft)",
                      }
                    : {
                        borderColor: "var(--accent-border)",
                        backgroundColor: "var(--accent-soft)",
                      }
              }
            >
              <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold">
                {resultEntry.triageLevel === "urgent_care" ? (
                  <AlertTriangle
                    size={16}
                    style={{ color: "var(--urgent-ink)" }}
                  />
                ) : resultEntry.triageLevel === "consult_doctor" ? (
                  <Stethoscope
                    size={16}
                    style={{ color: "var(--amber-ink)" }}
                  />
                ) : (
                  <CheckCircle2
                    size={16}
                    style={{ color: "var(--accent-ink)" }}
                  />
                )}
                <span
                  style={{
                    color:
                      resultEntry.triageLevel === "urgent_care"
                        ? "var(--urgent-ink)"
                        : resultEntry.triageLevel === "consult_doctor"
                          ? "var(--amber-ink)"
                          : "var(--accent-ink)",
                  }}
                >
                  {rcopy.modalFeedbackTitle}
                </span>
              </div>
              <p className="text-[14.5px] leading-relaxed text-[var(--text-primary)]">
                {resultEntry.aiFeedback}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[var(--accent-primary)] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {rcopy.modalDone}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleFormSubmit}
            className="prana-scroll overflow-y-auto px-5 py-5"
          >
            <div className="space-y-4">
              {/* Feeling selector */}
              <div>
                <p className="mb-2 text-[13px] font-medium text-[var(--text-primary)]">
                  {rcopy.modalFeelingLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {FEELING_OPTIONS.map(({ id, Icon }) => {
                    const active = feeling === id;
                    const activeStyle =
                      id === "worse"
                        ? {
                            borderColor: "var(--urgent-border)",
                            backgroundColor: "var(--urgent-soft)",
                            color: "var(--urgent-ink)",
                          }
                        : id === "same"
                          ? {
                              borderColor: "var(--amber-border)",
                              backgroundColor: "var(--amber-soft)",
                              color: "var(--amber-ink)",
                            }
                          : {
                              borderColor: "var(--accent-border)",
                              backgroundColor: "var(--accent-soft)",
                              color: "var(--accent-ink)",
                            };
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFeeling(id)}
                        style={active ? activeStyle : undefined}
                        className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[13px] font-medium transition-all active:scale-[0.98] ${
                          active
                            ? ""
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <Icon size={16} />
                        <span>{rcopy.feelingLabels[id]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Temperature input + F/C switch */}
              <div>
                <label
                  htmlFor="prana-temp"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                >
                  {rcopy.modalTempLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="prana-temp"
                    type="number"
                    step="0.1"
                    min="30"
                    max="110"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    placeholder={rcopy.modalTempPlaceholder}
                    className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                  />
                  <div className="flex shrink-0 items-center rounded-xl bg-[var(--bg-surface-muted)] p-1">
                    {(["F", "C"] as TempUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setTempUnit(u)}
                        className={`h-9 min-w-[40px] rounded-lg px-2 text-[13px] font-medium transition-colors ${
                          tempUnit === u
                            ? "bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-sm"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        °{u}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* New symptoms + quick-add buttons */}
              <div>
                <label
                  htmlFor="prana-new-symptoms"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                >
                  {rcopy.modalNewSymptomsLabel}
                </label>
                <input
                  id="prana-new-symptoms"
                  type="text"
                  value={newSymptoms}
                  onChange={(e) => setNewSymptoms(e.target.value)}
                  placeholder={rcopy.modalNewSymptomsPlaceholder}
                  className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rcopy.modalSymptomQuickAdds.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => appendQuickSymptom(sym)}
                      className="min-h-[32px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                    >
                      + {sym}
                    </button>
                  ))}
                </div>
              </div>

              {/* Precautions checkbox */}
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13.5px] text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={doseTaken}
                  onChange={(e) => setDoseTaken(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span>{rcopy.modalDoseLabel}</span>
              </label>

              {/* Notes */}
              <div>
                <label
                  htmlFor="prana-checkin-notes"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                >
                  {rcopy.modalNotesLabel}
                </label>
                <textarea
                  id="prana-checkin-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={rcopy.modalNotesPlaceholder}
                  className="w-full resize-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border px-3 py-2 text-[12.5px]"
                  style={{
                    borderColor: "var(--urgent-border)",
                    backgroundColor: "var(--urgent-soft)",
                    color: "var(--urgent-ink)",
                  }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-70"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                <span>
                  {submitting ? rcopy.modalSubmitting : rcopy.modalSubmit}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
