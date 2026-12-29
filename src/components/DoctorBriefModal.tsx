import { useMemo, useState } from "react";
import type {
  Conversation,
  FamilyProfile,
  HealthContext,
  Language,
  MedicationSchedule,
  RecoveryCycle,
} from "../types";
import { BRIEF_COPY } from "../briefI18n";
import { MEDS_COPY } from "../medsI18n";
import { RECOVERY_COPY } from "../recoveryI18n";
import { DEFAULT_SLOT_TIMES, getLocalDateKey } from "../utils/storage";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  X,
} from "lucide-react";

interface DoctorBriefModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  healthContext: HealthContext;
  activeProfile: FamilyProfile | null;
  medications: MedicationSchedule[];
  recoveryCycles: RecoveryCycle[];
  conversations: Conversation[];
  onNotify: (msg: string) => void;
}

function formatDisplayTime(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function countTakenLast7Days(history: string[]): number {
  const allowed = new Set<string>();
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    allowed.add(getLocalDateKey(d));
  }
  return history.filter((k) => allowed.has(k)).length;
}

export function DoctorBriefModal({
  open,
  onClose,
  language,
  healthContext,
  activeProfile,
  medications,
  recoveryCycles,
  conversations,
  onNotify,
}: DoctorBriefModalProps) {
  const [useEnglish, setUseEnglish] = useState(false);
  const [includeProfile, setIncludeProfile] = useState(true);
  const [includeMeds, setIncludeMeds] = useState(true);
  const [includeRecovery, setIncludeRecovery] = useState(true);
  const [includeVisits, setIncludeVisits] = useState(true);
  const [doctorQuestions, setDoctorQuestions] = useState("");
  const [copied, setCopied] = useState(false);

  const uiCopy = BRIEF_COPY[language];
  const briefLang: Language = useEnglish ? "en" : language;
  const docCopy = BRIEF_COPY[briefLang];
  const mcopy = MEDS_COPY[briefLang];
  const rcopy = RECOVERY_COPY[briefLang];

  const recentCycles = useMemo(() => recoveryCycles.slice(0, 4), [recoveryCycles]);
  const recentVisits = useMemo(() => conversations.slice(0, 6), [conversations]);
  const patientName =
    activeProfile?.name || healthContext.profileName || docCopy.relationLabels.self;
  const relationKey = activeProfile?.relation || healthContext.relation || "self";
  const generatedStr = useMemo(
    () =>
      new Date().toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open]
  );

  const plainTextBrief = useMemo(() => {
    const lines: string[] = [];
    lines.push(docCopy.docTitle);
    lines.push(`${docCopy.generatedLabel}: ${generatedStr}`);
    lines.push(
      `${docCopy.patientLabel}: ${patientName} (${docCopy.relationLabels[relationKey] || relationKey})`
    );
    lines.push("");

    if (includeProfile) {
      lines.push(docCopy.sectionProfile.toUpperCase());
      lines.push(
        `${docCopy.ageLabel}: ${healthContext.age || docCopy.noneRecorded} | ${docCopy.sexLabel}: ${docCopy.sexLabels[healthContext.sex] || docCopy.sexLabels[""]}`
      );
      if (
        healthContext.pregnancyStatus === "pregnant" ||
        healthContext.pregnancyStatus === "breastfeeding"
      ) {
        lines.push(
          `${docCopy.pregnancyLabel}: ${docCopy.pregnancyLabels[healthContext.pregnancyStatus]}`
        );
      }
      lines.push(
        `${docCopy.allergiesLabel}: ${
          healthContext.allergies.length > 0
            ? healthContext.allergies.join(", ")
            : docCopy.noAllergies
        }`
      );
      lines.push(
        `${docCopy.conditionsLabel}: ${
          healthContext.chronicConditions.length > 0
            ? healthContext.chronicConditions.join(", ")
            : docCopy.noneRecorded
        }`
      );
      lines.push(
        `${docCopy.ongoingMedsLabel}: ${
          healthContext.currentMedications.length > 0
            ? healthContext.currentMedications.join(", ")
            : docCopy.noneRecorded
        }`
      );
      if (healthContext.notes.trim()) {
        lines.push(`${docCopy.notesLabel}: ${healthContext.notes.trim()}`);
      }
      lines.push("");
    }

    if (includeMeds) {
      lines.push(docCopy.sectionMeds.toUpperCase());
      if (medications.length === 0) {
        lines.push(docCopy.emptySection);
      } else {
        for (const m of medications) {
          const sched = m.slots
            .map(
              (s, i) =>
                `${mcopy.slotLabels[s]} ${formatDisplayTime(m.times[i] || DEFAULT_SLOT_TIMES[s])}`
            )
            .join(", ");
          const days7 = countTakenLast7Days(m.adherenceHistory);
          const stock =
            m.remainingPills !== null
              ? ` | ${docCopy.stockLeft(m.remainingPills)}`
              : "";
          lines.push(
            `- ${m.name}${m.dosage ? ` (${m.dosage})` : ""}: ${sched} (${mcopy.mealTimingLabels[m.mealTiming]})${stock} | ${docCopy.daysTaken7(days7)} · ${m.active ? docCopy.activeStatus : docCopy.pausedStatus}`
          );
          if (m.notes.trim()) lines.push(`  Note: ${m.notes.trim()}`);
        }
      }
      lines.push("");
    }

    if (includeRecovery) {
      lines.push(docCopy.sectionRecovery.toUpperCase());
      if (recentCycles.length === 0) {
        lines.push(docCopy.emptySection);
      } else {
        for (const c of recentCycles) {
          const last = c.checkIns[c.checkIns.length - 1];
          const statusLabel =
            c.status === "recovered"
              ? rcopy.statusRecovered
              : c.status === "completed"
                ? rcopy.statusCompleted
                : c.status === "paused"
                  ? rcopy.statusPaused
                  : rcopy.statusActive;
          lines.push(
            `- ${c.conditionTitle} (${formatShortDate(c.startedAt)}) — ${statusLabel}, ${docCopy.checkInsLabel(c.checkIns.length, c.maxCheckIns)}`
          );
          if (last) {
            lines.push(
              `  ${docCopy.latestLabel}: ${rcopy.feelingLabels[last.feeling]}${last.temperature ? `, ${last.temperature}°${last.tempUnit}` : ""}${last.newSymptoms ? `, ${last.newSymptoms}` : ""}`
            );
          }
          if (c.summary?.doctorBriefEnglish) {
            lines.push(`  ${docCopy.doctorNoteLabel}: ${c.summary.doctorBriefEnglish}`);
          }
        }
      }
      lines.push("");
    }

    if (includeVisits) {
      lines.push(docCopy.sectionVisits.toUpperCase());
      if (recentVisits.length === 0) {
        lines.push(docCopy.emptySection);
      } else {
        for (const v of recentVisits) {
          const summary = v.lastSummary
            ? ` — ${v.lastSummary.replace(/\s+/g, " ").trim().slice(0, 140)}`
            : "";
          lines.push(`- ${formatShortDate(v.updatedAt)}: ${v.title}${summary}`);
        }
      }
      lines.push("");
    }

    if (doctorQuestions.trim()) {
      lines.push(docCopy.sectionQuestions.toUpperCase());
      lines.push(doctorQuestions.trim());
      lines.push("");
    }

    lines.push("---");
    lines.push(docCopy.footerDisclaimer);
    return lines.join("\n");
  }, [
    docCopy,
    mcopy,
    rcopy,
    generatedStr,
    patientName,
    relationKey,
    includeProfile,
    includeMeds,
    includeRecovery,
    includeVisits,
    healthContext,
    medications,
    recentCycles,
    recentVisits,
    doctorQuestions,
  ]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(plainTextBrief);
      setCopied(true);
      onNotify(uiCopy.copiedToast);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

  function handleDownload() {
    const safeName = patientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "patient";
    const fileName = `medshelf-doctor-brief-${safeName}-${getLocalDateKey()}.txt`;
    const blob = new Blob([plainTextBrief], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(uiCopy.downloadedToast);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={uiCopy.modalTitle}
      className="prana-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-5"
    >
      <div className="prana-print-shell flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Modal Chrome (hidden when printing) */}
        <div className="prana-no-print flex shrink-0 items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {uiCopy.modalTitle}
              </h2>
              <p className="text-[12.5px] text-[var(--text-secondary)]">
                {uiCopy.modalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={uiCopy.closeLabel}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Section & Language Controls (hidden when printing) */}
        <div className="prana-no-print flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              {
                label: uiCopy.includeProfile,
                checked: includeProfile,
                toggle: () => setIncludeProfile((v) => !v),
              },
              {
                label: uiCopy.includeMeds,
                checked: includeMeds,
                toggle: () => setIncludeMeds((v) => !v),
              },
              {
                label: uiCopy.includeRecovery,
                checked: includeRecovery,
                toggle: () => setIncludeRecovery((v) => !v),
              },
              {
                label: uiCopy.includeVisits,
                checked: includeVisits,
                toggle: () => setIncludeVisits((v) => !v),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                aria-pressed={item.checked}
                className={`min-h-[30px] rounded-lg border px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  item.checked
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-subtle)]"
                }`}
              >
                {item.checked ? "✓ " : ""}
                {item.label}
              </button>
            ))}
          </div>

          {language !== "en" && (
            <div className="flex items-center gap-0.5 rounded-lg bg-[var(--bg-surface-muted)] p-0.5">
              <button
                type="button"
                onClick={() => setUseEnglish(false)}
                className={`min-h-[28px] rounded-md px-2.5 text-[11.5px] font-medium transition-colors ${
                  !useEnglish
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {uiCopy.currentLangLabel}
              </button>
              <button
                type="button"
                onClick={() => setUseEnglish(true)}
                className={`min-h-[28px] rounded-md px-2.5 text-[11.5px] font-medium transition-colors ${
                  useEnglish
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {uiCopy.englishForDoctor}
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Printable Clinical Summary Sheet */}
        <div className="prana-scroll flex-1 overflow-y-auto bg-[var(--bg-canvas)] p-4 sm:p-6">
          <article
            id="prana-print-brief"
            className="mx-auto space-y-5 rounded-xl border border-[var(--border-hairline)] bg-white p-5 text-[#142426] shadow-xs sm:p-7"
          >
            {/* Sheet Header */}
            <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#0F6B6E] pb-3.5">
              <div>
                <h1 className="text-[19px] font-bold tracking-tight text-[#0F6B6E]">
                  {docCopy.docTitle}
                </h1>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#142426]">
                  {docCopy.patientLabel}: {patientName}{" "}
                  <span className="font-normal text-[#4D6062]">
                    ({docCopy.relationLabels[relationKey] || relationKey})
                  </span>
                </p>
              </div>
              <p className="text-[12px] text-[#4D6062] tabular-nums">
                {docCopy.generatedLabel}: {generatedStr}
              </p>
            </header>

            {/* Section 1: Profile & Allergies */}
            {includeProfile && (
              <section className="space-y-2.5">
                <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B6E]">
                  {docCopy.sectionProfile}
                </h3>

                {/* High-visibility allergy callout */}
                <div
                  className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-[13px] ${
                    healthContext.allergies.length > 0
                      ? "border-[#E59D98] bg-[#FDF1F0] text-[#7A1E16]"
                      : "border-[#DCE4E5] bg-[#F6F8F8] text-[#4D6062]"
                  }`}
                >
                  {healthContext.allergies.length > 0 && (
                    <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold">{docCopy.allergiesLabel}: </span>
                    <span>
                      {healthContext.allergies.length > 0
                        ? healthContext.allergies.join(", ")
                        : docCopy.noAllergies}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
                  <div>
                    <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                      {docCopy.ageLabel}
                    </dt>
                    <dd className="font-medium">
                      {healthContext.age || docCopy.noneRecorded}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                      {docCopy.sexLabel}
                    </dt>
                    <dd className="font-medium">
                      {docCopy.sexLabels[healthContext.sex] ||
                        docCopy.sexLabels[""]}
                    </dd>
                  </div>
                  {(healthContext.pregnancyStatus === "pregnant" ||
                    healthContext.pregnancyStatus === "breastfeeding") && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                        {docCopy.pregnancyLabel}
                      </dt>
                      <dd className="font-semibold text-[#8F4F00]">
                        {docCopy.pregnancyLabels[healthContext.pregnancyStatus]}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                      {docCopy.conditionsLabel}
                    </dt>
                    <dd>
                      {healthContext.chronicConditions.length > 0
                        ? healthContext.chronicConditions.join(", ")
                        : docCopy.noneRecorded}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                      {docCopy.ongoingMedsLabel}
                    </dt>
                    <dd>
                      {healthContext.currentMedications.length > 0
                        ? healthContext.currentMedications.join(", ")
                        : docCopy.noneRecorded}
                    </dd>
                  </div>
                  {healthContext.notes.trim() && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11.5px] font-medium uppercase text-[#677A7C]">
                        {docCopy.notesLabel}
                      </dt>
                      <dd className="whitespace-pre-wrap">
                        {healthContext.notes.trim()}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
            )}

            {/* Section 2: Daily Medication Schedule */}
            {includeMeds && (
              <section className="space-y-2 border-t border-[#DCE4E5] pt-4">
                <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B6E]">
                  {docCopy.sectionMeds}
                </h3>
                {medications.length === 0 ? (
                  <p className="text-[13px] text-[#677A7C]">
                    {docCopy.emptySection}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[12.5px]">
                      <thead>
                        <tr className="border-b border-[#BFCBCC] text-[11px] uppercase text-[#4D6062]">
                          <th className="py-1.5 pr-3">{docCopy.colMedicine}</th>
                          <th className="py-1.5 pr-3">{docCopy.colSchedule}</th>
                          <th className="py-1.5 pr-3">{docCopy.colTiming}</th>
                          <th className="py-1.5 pr-3">{docCopy.colStock}</th>
                          <th className="py-1.5">{docCopy.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECF1F1]">
                        {medications.map((m) => {
                          const days7 = countTakenLast7Days(m.adherenceHistory);
                          return (
                            <tr key={m.id} className="align-top">
                              <td className="py-2 pr-3 font-semibold">
                                {m.name}
                                {m.dosage ? (
                                  <span className="font-normal text-[#4D6062]">
                                    {" "}
                                    · {m.dosage}
                                  </span>
                                ) : null}
                                {m.notes.trim() ? (
                                  <div className="mt-0.5 text-[11.5px] font-normal text-[#677A7C]">
                                    {m.notes.trim()}
                                  </div>
                                ) : null}
                              </td>
                              <td className="py-2 pr-3 tabular-nums">
                                {m.slots
                                  .map(
                                    (s, i) =>
                                      `${mcopy.slotLabels[s]} ${formatDisplayTime(m.times[i] || DEFAULT_SLOT_TIMES[s])}`
                                  )
                                  .join(", ")}
                              </td>
                              <td className="py-2 pr-3">
                                {mcopy.mealTimingLabels[m.mealTiming]}
                              </td>
                              <td className="py-2 pr-3 tabular-nums">
                                {m.remainingPills !== null
                                  ? docCopy.stockLeft(m.remainingPills)
                                  : "—"}
                              </td>
                              <td className="py-2 tabular-nums">
                                {docCopy.daysTaken7(days7)} ·{" "}
                                {m.active
                                  ? docCopy.activeStatus
                                  : docCopy.pausedStatus}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Section 3: Recent 48-Hour Recovery Cycles */}
            {includeRecovery && (
              <section className="space-y-2.5 border-t border-[#DCE4E5] pt-4">
                <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B6E]">
                  {docCopy.sectionRecovery}
                </h3>
                {recentCycles.length === 0 ? (
                  <p className="text-[13px] text-[#677A7C]">
                    {docCopy.emptySection}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {recentCycles.map((c) => {
                      const last = c.checkIns[c.checkIns.length - 1];
                      const statusLabel =
                        c.status === "recovered"
                          ? rcopy.statusRecovered
                          : c.status === "completed"
                            ? rcopy.statusCompleted
                            : c.status === "paused"
                              ? rcopy.statusPaused
                              : rcopy.statusActive;
                      return (
                        <div
                          key={c.id}
                          className="rounded-lg border border-[#DCE4E5] bg-[#FAFBFB] p-3 text-[12.5px]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-semibold text-[#142426]">
                              {c.conditionTitle}
                            </span>
                            <span className="text-[11.5px] text-[#4D6062] tabular-nums">
                              {formatShortDate(c.startedAt)} · {statusLabel} ·{" "}
                              {docCopy.checkInsLabel(
                                c.checkIns.length,
                                c.maxCheckIns
                              )}
                            </span>
                          </div>
                          {last && (
                            <p className="mt-1 text-[#4D6062]">
                              <strong>{docCopy.latestLabel}:</strong>{" "}
                              {rcopy.feelingLabels[last.feeling]}
                              {last.temperature
                                ? ` · ${last.temperature}°${last.tempUnit}`
                                : ""}
                              {last.newSymptoms ? ` · ${last.newSymptoms}` : ""}
                            </p>
                          )}
                          {c.summary?.doctorBriefEnglish && (
                            <p className="mt-1.5 border-l-2 border-[#0F6B6E] pl-2.5 text-[#142426]">
                              <strong className="text-[#0F6B6E]">
                                {docCopy.doctorNoteLabel}:{" "}
                              </strong>
                              {c.summary.doctorBriefEnglish}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Section 4: Recent Visit Topics */}
            {includeVisits && (
              <section className="space-y-2 border-t border-[#DCE4E5] pt-4">
                <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B6E]">
                  {docCopy.sectionVisits}
                </h3>
                {recentVisits.length === 0 ? (
                  <p className="text-[13px] text-[#677A7C]">
                    {docCopy.emptySection}
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-[12.5px]">
                    {recentVisits.map((v) => (
                      <li key={v.id} className="flex flex-wrap gap-x-2">
                        <span className="shrink-0 font-medium text-[#677A7C] tabular-nums">
                          {formatShortDate(v.updatedAt)}:
                        </span>
                        <span className="font-semibold text-[#142426]">
                          {v.title}
                        </span>
                        {v.lastSummary && (
                          <span className="text-[#4D6062]">
                            — {v.lastSummary.replace(/\s+/g, " ").trim().slice(0, 140)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Section 5: Editable Questions for Doctor */}
            <section className="space-y-1.5 border-t border-[#DCE4E5] pt-4">
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B6E]">
                {docCopy.sectionQuestions}
              </h3>
              <p className="prana-no-print text-[11.5px] text-[#677A7C]">
                {uiCopy.questionsHint}
              </p>
              <textarea
                rows={3}
                maxLength={1000}
                value={doctorQuestions}
                onChange={(e) => setDoctorQuestions(e.target.value)}
                placeholder={uiCopy.questionsPlaceholder}
                className="prana-no-print w-full rounded-lg border border-[#DCE4E5] bg-[#FAFBFB] px-3 py-2 text-[13px] text-[#142426] outline-none placeholder:text-[#899FA2] focus:border-[#0F6B6E]"
              />
              {doctorQuestions.trim() && (
                <p className="hidden whitespace-pre-wrap text-[13px] text-[#142426] print:block">
                  {doctorQuestions.trim()}
                </p>
              )}
            </section>

            {/* Footer Disclaimer */}
            <footer className="border-t border-[#DCE4E5] pt-3 text-[11px] leading-relaxed text-[#677A7C]">
              {docCopy.footerDisclaimer}
            </footer>
          </article>
        </div>

        {/* Action Footer (hidden when printing) */}
        <div className="prana-no-print flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] whitespace-nowrap"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? uiCopy.copiedBtn : uiCopy.copyTextBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] whitespace-nowrap"
          >
            <Download size={15} />
            <span>{uiCopy.downloadBtn}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] whitespace-nowrap"
          >
            <Printer size={15} />
            <span>{uiCopy.printPdfBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
