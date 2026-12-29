import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type {
  CheckInEntry,
  QuietHoursConfig,
  RecoveryCycle,
} from "../types";
import type { RecoveryStrings } from "../recoveryI18n";
import { isInQuietHours } from "../utils/storage";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Loader2,
  Moon,
  Pause,
  Play,
  Printer,
  Stethoscope,
  Trash2,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";

interface RecoveryViewProps {
  cycles: RecoveryCycle[];
  quietHours: QuietHoursConfig;
  notificationPermission: NotificationPermission | "unsupported";
  nowMs: number;
  rcopy: RecoveryStrings;
  generatingSummaryId: string | null;
  onStartCycle: (conditionTitle: string) => void;
  onOpenCheckIn: (cycleId: string) => void;
  onTriggerTest: (cycleId: string) => void;
  onTogglePause: (cycleId: string) => void;
  onCompleteCycle: (cycleId: string, recovered: boolean) => void;
  onGenerateSummary: (cycleId: string) => void;
  onDeleteCycle: (cycleId: string) => void;
  onRequestNotifications: () => void;
  onChangeQuietHours: (next: QuietHoursConfig) => void;
}

function formatDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")}`;
}

function formatHourLabel(h: number): string {
  const period = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${period}`;
}

function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function TemperatureSparkline({ checkIns }: { checkIns: CheckInEntry[] }) {
  const points = checkIns
    .filter((c) => c.temperature.trim().length > 0 && Number.isFinite(Number(c.temperature)))
    .map((c) => {
      const val = Number(c.temperature);
      // Normalize to Fahrenheit for consistent vertical scaling
      const normalized = c.tempUnit === "C" ? (val * 9) / 5 + 32 : val;
      return {
        slot: c.slotNumber,
        label: `${c.temperature}°${c.tempUnit}`,
        val: normalized,
      };
    });

  if (points.length < 2) return null;

  const minV = Math.min(...points.map((p) => p.val)) - 0.5;
  const maxV = Math.max(...points.map((p) => p.val)) + 0.5;
  const span = Math.max(1, maxV - minV);
  const width = 320;
  const height = 74;
  const padX = 24;
  const padY = 14;

  const coords = points.map((p, idx) => {
    const x =
      padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.val - minV) / span) * (height - padY * 2);
    return { ...p, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height + 16}`}
      className="h-auto w-full max-w-md"
      role="img"
      aria-label="Temperature trend"
    >
      <polyline
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyline}
      />
      {coords.map((c) => (
        <g key={c.slot}>
          <circle
            cx={c.x}
            cy={c.y}
            r="4"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          <text
            x={c.x}
            y={Math.max(10, c.y - 8)}
            textAnchor="middle"
            fontSize="10"
            fill="var(--text-primary)"
          >
            {c.label}
          </text>
          <text
            x={c.x}
            y={height + 10}
            textAnchor="middle"
            fontSize="10"
            fill="var(--text-subtle)"
          >
            #{c.slot}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function RecoveryView({
  cycles,
  quietHours,
  notificationPermission,
  nowMs,
  rcopy,
  generatingSummaryId,
  onStartCycle,
  onOpenCheckIn,
  onTriggerTest,
  onTogglePause,
  onCompleteCycle,
  onGenerateSummary,
  onDeleteCycle,
  onRequestNotifications,
  onChangeQuietHours,
}: RecoveryViewProps) {
  const [newCondition, setNewCondition] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCycle = useMemo(
    () => cycles.find((c) => c.status === "active" || c.status === "paused") ?? null,
    [cycles]
  );

  const pastCycles = useMemo(
    () => cycles.filter((c) => c.id !== activeCycle?.id),
    [cycles, activeCycle?.id]
  );

  const quietNow = isInQuietHours(new Date(nowMs), quietHours);

  function handleStartSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = newCondition.trim();
    if (!clean) return;
    onStartCycle(clean);
    setNewCondition("");
  }

  async function handleCopyBrief(cycle: RecoveryCycle) {
    if (!cycle.summary) return;
    const text = [
      `${cycle.conditionTitle} — Recovery Summary`,
      `${rcopy.summaryTrendLabel}: ${cycle.summary.overallTrend}`,
      `\n${rcopy.summaryDoctorBriefLabel}:`,
      cycle.summary.doctorBriefEnglish,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(cycle.id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === cycle.id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  const hours = Array.from({ length: 24 }, (_, i) => i);

  function renderSummaryCard(cycle: RecoveryCycle) {
    const isGenerating = generatingSummaryId === cycle.id;
    const isCopied = copiedId === cycle.id;

    if (!cycle.summary) {
      return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
          <div className="flex items-center gap-2 text-[13.5px] text-[var(--text-secondary)]">
            <ClipboardCheck size={16} className="text-[var(--accent-primary)]" />
            <span>{rcopy.summaryTitle}</span>
          </div>
          <button
            type="button"
            onClick={() => onGenerateSummary(cycle.id)}
            disabled={isGenerating}
            className="flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 whitespace-nowrap"
          >
            {isGenerating && <Loader2 size={14} className="animate-spin" />}
            <span>
              {isGenerating ? rcopy.summaryGenerating : rcopy.summaryGenerateBtn}
            </span>
          </button>
        </div>
      );
    }

    return (
      <section className="mt-4 overflow-hidden rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3">
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--accent-ink)]">
            <ClipboardCheck size={16} />
            <span>{rcopy.summaryTitle}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopyBrief(cycle)}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)]"
            >
              {isCopied ? (
                <Check size={13} className="text-[var(--accent-primary)]" />
              ) : (
                <Copy size={13} />
              )}
              <span>{isCopied ? rcopy.copied : rcopy.copyBrief}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)]"
            >
              <Printer size={13} />
              <span className="hidden sm:inline">{rcopy.printSummary}</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-[var(--bg-surface-muted)] px-4 py-1 sm:px-5">
          <div className="py-3.5">
            <h4 className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
              {cycle.summary.headline}
            </h4>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="font-medium text-[var(--text-primary)]">
                {rcopy.summaryTrendLabel}:
              </strong>{" "}
              {cycle.summary.overallTrend}
            </p>
          </div>

          {cycle.summary.keyObservations.length > 0 && (
            <div className="py-3.5">
              <h5 className="mb-1.5 text-[12px] font-semibold text-[var(--text-secondary)]">
                {rcopy.summaryObservationsLabel}
              </h5>
              <ul className="space-y-1 text-[13.5px] text-[var(--text-primary)]">
                {cycle.summary.keyObservations.map((obs, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                    />
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cycle.summary.recommendedNextStep && (
            <div className="py-3.5">
              <h5 className="mb-1 text-[12px] font-semibold text-[var(--text-secondary)]">
                {rcopy.summaryNextStepLabel}
              </h5>
              <p className="text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                {cycle.summary.recommendedNextStep}
              </p>
            </div>
          )}

          {cycle.summary.doctorBriefEnglish && (
            <div className="py-3.5">
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <h5 className="text-[12px] font-semibold text-[var(--text-primary)]">
                  {rcopy.summaryDoctorBriefLabel}
                </h5>
                <span className="text-[11.5px] text-[var(--text-subtle)]">
                  {rcopy.summaryDoctorBriefHint}
                </span>
              </div>
              <p className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--text-primary)]">
                {cycle.summary.doctorBriefEnglish}
              </p>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="prana-scroll flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Page Header */}
        <header>
          <p className="mb-1 text-[12.5px] font-medium text-[var(--accent-ink)]">
            {rcopy.pageEyebrow}
          </p>
          <h1 className="font-display text-[clamp(1.6rem,3vw,2.1rem)] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {rcopy.pageTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
            {rcopy.pageSubtitle}
          </p>
        </header>

        {/* Active 48-hour recovery cycle */}
        {activeCycle ? (
          <section className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] p-5">
              <div className="flex items-center gap-4 min-w-0">
                {/* Progress Ring */}
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="var(--bg-surface-muted)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 26}
                      strokeDashoffset={
                        2 *
                        Math.PI *
                        26 *
                        (1 -
                          Math.min(
                            1,
                            activeCycle.checkIns.length / activeCycle.maxCheckIns
                          ))
                      }
                    />
                  </svg>
                  <span className="absolute text-[13px] font-semibold text-[var(--text-primary)] tabular-nums">
                    {activeCycle.checkIns.length}/{activeCycle.maxCheckIns}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--text-subtle)] tabular-nums">
                    <span className="font-semibold text-[var(--accent-ink)]">
                      {activeCycle.status === "paused"
                        ? rcopy.statusPaused
                        : rcopy.statusActive}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rcopy.checkInsProgress(
                        activeCycle.checkIns.length,
                        activeCycle.maxCheckIns
                      )}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rcopy.cycleEndsIn}{" "}
                      {formatDuration(
                        new Date(activeCycle.endsAt).getTime() - nowMs
                      )}
                    </span>
                  </div>
                  <h2 className="font-display mt-0.5 truncate text-[19px] font-semibold text-[var(--text-primary)]">
                    {activeCycle.conditionTitle}
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--text-secondary)] tabular-nums">
                    {activeCycle.pendingCheckIn
                      ? rcopy.checkInDueNow
                      : quietNow && activeCycle.status === "active"
                        ? rcopy.quietPausedNote
                        : activeCycle.nextCheckInAt &&
                            activeCycle.status === "active"
                          ? `${rcopy.nextCheckInLabel} ${formatDuration(
                              new Date(activeCycle.nextCheckInAt).getTime() -
                                nowMs
                            )}`
                          : rcopy.autoStopNote}
                  </p>
                </div>
              </div>

              {/* Primary cycle actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenCheckIn(activeCycle.id)}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
                >
                  <CheckCircle2 size={16} />
                  <span>{rcopy.checkInNow}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerTest(activeCycle.id)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 text-[13px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)] whitespace-nowrap"
                >
                  <Bell size={15} />
                  <span>{rcopy.testPopup}</span>
                </button>
              </div>
            </div>

            {/* 8-checkpoint horizontal timeline */}
            <div className="border-b border-[var(--border-hairline)] px-5 py-4">
              <p className="mb-3 text-[12px] font-semibold text-[var(--text-secondary)]">
                {rcopy.timelineTitle}
              </p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {Array.from({ length: activeCycle.maxCheckIns }, (_, idx) => {
                  const slot = idx + 1;
                  const entry = activeCycle.checkIns.find(
                    (c) => c.slotNumber === slot
                  );
                  const isNext =
                    !entry && slot === activeCycle.checkIns.length + 1;

                  const slotStyle = entry
                    ? entry.feeling === "worse"
                      ? {
                          borderColor: "var(--urgent-border)",
                          backgroundColor: "var(--urgent-soft)",
                          color: "var(--urgent-ink)",
                        }
                      : entry.feeling === "same"
                        ? {
                            borderColor: "var(--amber-border)",
                            backgroundColor: "var(--amber-soft)",
                            color: "var(--amber-ink)",
                          }
                        : {
                            borderColor: "var(--accent-border)",
                            backgroundColor: "var(--accent-soft)",
                            color: "var(--accent-ink)",
                          }
                    : undefined;

                  return (
                    <div
                      key={slot}
                      style={slotStyle}
                      className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center ${
                        entry
                          ? ""
                          : isNext
                            ? "border-[var(--accent-primary)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-subtle)]"
                      }`}
                    >
                      <span className="text-[11px] font-semibold tabular-nums">
                        {rcopy.timelineSlot(slot)}
                      </span>
                      {entry ? (
                        <span className="mt-1 flex items-center gap-0.5 text-[10.5px] font-medium">
                          {entry.feeling === "better" ? (
                            <TrendingUp size={12} />
                          ) : entry.feeling === "worse" ? (
                            <TrendingDown size={12} />
                          ) : (
                            <Minus size={12} />
                          )}
                        </span>
                      ) : (
                        <span className="mt-1 text-[10.5px] tabular-nums">
                          {slot * 6}h
                        </span>
                      )}
                      {entry?.temperature && (
                        <span className="mt-0.5 text-[10px] tabular-nums">
                          {entry.temperature}°{entry.tempUnit}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Temperature trend sparkline */}
            {activeCycle.checkIns.filter((c) => c.temperature.trim()).length >=
              2 && (
              <div className="border-b border-[var(--border-hairline)] px-5 py-4">
                <p className="mb-2 text-[12px] font-semibold text-[var(--text-secondary)]">
                  {rcopy.trendTitle}
                </p>
                <TemperatureSparkline checkIns={activeCycle.checkIns} />
              </div>
            )}

            {/* Secondary actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-canvas)] px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onTogglePause(activeCycle.id)}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {activeCycle.status === "paused" ? (
                    <Play size={14} />
                  ) : (
                    <Pause size={14} />
                  )}
                  <span>
                    {activeCycle.status === "paused"
                      ? rcopy.resumeCycle
                      : rcopy.pauseCycle}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteCycle(activeCycle.id, true)}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-[13px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)]"
                >
                  <CheckCircle2 size={14} />
                  <span>{rcopy.markRecovered}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onCompleteCycle(activeCycle.id, false)}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ClipboardCheck size={14} />
                <span>{rcopy.endAndSummarize}</span>
              </button>
            </div>

            {/* Check-in logs */}
            <div className="border-t border-[var(--border-hairline)] px-5 py-4">
              <h3 className="mb-3 text-[13px] font-semibold text-[var(--text-primary)]">
                {rcopy.logsTitle}
              </h3>
              {activeCycle.checkIns.length === 0 ? (
                <p className="text-[13.5px] text-[var(--text-subtle)]">
                  {rcopy.logsEmpty}
                </p>
              ) : (
                <div className="space-y-3">
                  {[...activeCycle.checkIns].reverse().map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {rcopy.timelineSlot(entry.slotNumber)}
                          </span>
                          <span aria-hidden="true" className="text-[var(--text-subtle)]">
                            ·
                          </span>
                          <span className="font-medium text-[var(--accent-ink)]">
                            {rcopy.feelingLabels[entry.feeling]}
                          </span>
                          {entry.temperature && (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-[var(--text-subtle)]"
                              >
                                ·
                              </span>
                              <span className="text-[var(--text-secondary)]">
                                {rcopy.tempLabel}: {entry.temperature}°
                                {entry.tempUnit}
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-[var(--text-subtle)] tabular-nums">
                          {formatShortTime(entry.timestamp)}
                        </span>
                      </div>

                      {(entry.newSymptoms || entry.notes) && (
                        <p className="mt-1.5 text-[13px] text-[var(--text-secondary)]">
                          {entry.newSymptoms && (
                            <span>
                              {rcopy.newSymptomsLabel}: {entry.newSymptoms}
                              {entry.notes ? " · " : ""}
                            </span>
                          )}
                          {entry.notes && <span>{entry.notes}</span>}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--text-primary)]">
                        {entry.triageLevel === "urgent_care" ? (
                          <AlertTriangle
                            size={15}
                            className="mt-0.5 shrink-0"
                            style={{ color: "var(--urgent-ink)" }}
                          />
                        ) : entry.triageLevel === "consult_doctor" ? (
                          <Stethoscope
                            size={15}
                            className="mt-0.5 shrink-0"
                            style={{ color: "var(--amber-ink)" }}
                          />
                        ) : (
                          <CheckCircle2
                            size={15}
                            className="mt-0.5 shrink-0 text-[var(--accent-primary)]"
                          />
                        )}
                        <span>{entry.aiFeedback}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : (
          /* Start new 48-hour recovery cycle form */
          <form
            onSubmit={handleStartSubmit}
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
          >
            <h2 className="font-display text-[17px] font-semibold text-[var(--text-primary)]">
              {rcopy.startCardTitle}
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
              {rcopy.startHint}
            </p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder={rcopy.startPlaceholder}
                className="h-12 min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newCondition.trim()}
                className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 whitespace-nowrap"
              >
                {rcopy.startButton}
              </button>
            </div>
          </form>
        )}

        {/* Settings grid: Browser Alerts + Quiet Hours */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
              {notificationPermission === "granted" ? (
                <Bell size={16} className="text-[var(--accent-primary)]" />
              ) : (
                <BellOff size={16} className="text-[var(--text-subtle)]" />
              )}
              <h3>{rcopy.notificationsTitle}</h3>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {rcopy.notificationsHint}
            </p>
            <div className="mt-4">
              {notificationPermission === "granted" ? (
                <p className="text-[13px] font-medium text-[var(--accent-ink)]">
                  {rcopy.notificationsEnabled}
                </p>
              ) : notificationPermission === "denied" ? (
                <p className="text-[13px] text-[var(--text-secondary)]">
                  {rcopy.notificationsBlocked}
                </p>
              ) : notificationPermission === "unsupported" ? (
                <p className="text-[13px] text-[var(--text-secondary)]">
                  {rcopy.notificationsUnsupported}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={onRequestNotifications}
                  className="flex h-10 items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-[13px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)]"
                >
                  <Bell size={15} />
                  <span>{rcopy.notificationsEnable}</span>
                </button>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                <Moon size={16} className="text-[var(--accent-primary)]" />
                <h3>{rcopy.quietHoursTitle}</h3>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[var(--text-secondary)]">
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
                <span>{rcopy.quietHoursToggle}</span>
              </label>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {rcopy.quietHint}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[var(--text-subtle)]">
                  {rcopy.quietFrom}
                </label>
                <select
                  value={quietHours.startHour}
                  disabled={!quietHours.enabled}
                  onChange={(e) =>
                    onChangeQuietHours({
                      ...quietHours,
                      startHour: Number(e.target.value),
                    })
                  }
                  className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[13px] text-[var(--text-primary)] tabular-nums disabled:opacity-50"
                >
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[var(--text-subtle)]">
                  {rcopy.quietTo}
                </label>
                <select
                  value={quietHours.endHour}
                  disabled={!quietHours.enabled}
                  onChange={(e) =>
                    onChangeQuietHours({
                      ...quietHours,
                      endHour: Number(e.target.value),
                    })
                  }
                  className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[13px] text-[var(--text-primary)] tabular-nums disabled:opacity-50"
                >
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Completed / Past cycles with Doctor-Ready Summaries */}
        {pastCycles.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-[16px] font-semibold text-[var(--text-primary)]">
              {rcopy.pastCyclesTitle}
            </h2>
            {pastCycles.map((cycle) => {
              const isConfirming = confirmDeleteId === cycle.id;
              return (
                <div
                  key={cycle.id}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--text-subtle)] tabular-nums">
                        <span className="font-semibold text-[var(--accent-ink)]">
                          {cycle.status === "recovered"
                            ? rcopy.statusRecovered
                            : rcopy.statusCompleted}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {rcopy.checkInsProgress(
                            cycle.checkIns.length,
                            cycle.maxCheckIns
                          )}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortTime(cycle.startedAt)}</span>
                      </div>
                      <h3 className="font-display mt-0.5 text-[16.5px] font-semibold text-[var(--text-primary)]">
                        {cycle.conditionTitle}
                      </h3>
                    </div>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cycle.id)}
                        aria-label={`${rcopy.deleteCycle} ${cycle.conditionTitle}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-subtle)] hover:bg-[var(--urgent-soft)] hover:text-[var(--urgent-ink)]"
                      >
                        <Trash2 size={15} />
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                        >
                          {rcopy.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCycle(cycle.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-[#B42318] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#912018]"
                        >
                          {rcopy.deleteConfirm}
                        </button>
                      </div>
                    )}
                  </div>

                  {renderSummaryCard(cycle)}
                </div>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
