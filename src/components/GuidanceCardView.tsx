import { useState } from "react";
import type { GuidanceCard } from "../types";
import type { UiStrings } from "../i18n";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  HeartPulse,
  Pill,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

interface GuidanceCardViewProps {
  card: GuidanceCard;
  copy: UiStrings;
  onStartTracking?: (conditionTitle: string) => void;
  trackLabel?: string;
  trackingActive?: boolean;
  trackingActiveLabel?: string;
}

function buildSummaryText(card: GuidanceCard, copy: UiStrings): string {
  const lines: string[] = [
    `${card.title}`,
    card.summary ? `\n${copy.cardSummary}: ${card.summary}` : "",
  ];
  if (card.otcOptions.length > 0) {
    lines.push(`\n${copy.cardOtcTitle}:`);
    card.otcOptions.forEach((opt) => {
      lines.push(
        `- ${opt.genericName}${opt.drugClass ? ` (${opt.drugClass})` : ""}: ${opt.purpose} [${copy.cardCautionLabel}: ${opt.caution}]`
      );
    });
  }
  if (card.safetyChecks.length > 0) {
    lines.push(`\n${copy.cardSafetyTitle}:`);
    card.safetyChecks.forEach((s) => lines.push(`- ${s}`));
  }
  if (card.precautions.length > 0) {
    lines.push(`\n${copy.cardPrecautionsTitle}:`);
    card.precautions.forEach((p) => lines.push(`- ${p}`));
  }
  if (card.expectedRelief) {
    lines.push(`\n${copy.cardReliefTitle}: ${card.expectedRelief}`);
  }
  if (card.redFlags.length > 0) {
    lines.push(`\n${copy.cardRedFlagsTitle}:`);
    card.redFlags.forEach((f) => lines.push(`- ${f}`));
  }
  lines.push(`\n${copy.cardDisclaimer}`);
  return lines.filter(Boolean).join("\n");
}

export function GuidanceCardView({
  card,
  copy,
  onStartTracking,
  trackLabel,
  trackingActive = false,
  trackingActiveLabel,
}: GuidanceCardViewProps) {
  const [copied, setCopied] = useState(false);
  const [openSafety, setOpenSafety] = useState(true);
  const [openPrecautions, setOpenPrecautions] = useState(true);

  const triageMeta =
    card.triageLevel === "urgent_care"
      ? {
          label: copy.triageUrgentCare,
          Icon: AlertTriangle,
          headerStyle: {
            backgroundColor: "var(--urgent-soft)",
            borderColor: "var(--urgent-border)",
            color: "var(--urgent-ink)",
          },
          cardBorder: "var(--urgent-border)",
        }
      : card.triageLevel === "consult_doctor"
        ? {
            label: copy.triageConsultDoctor,
            Icon: Stethoscope,
            headerStyle: {
              backgroundColor: "var(--amber-soft)",
              borderColor: "var(--amber-border)",
              color: "var(--amber-ink)",
            },
            cardBorder: "var(--amber-border)",
          }
        : {
            label: copy.triageSelfCare,
            Icon: CheckCircle2,
            headerStyle: {
              backgroundColor: "var(--accent-soft)",
              borderColor: "var(--accent-border)",
              color: "var(--accent-ink)",
            },
            cardBorder: "var(--border-hairline)",
          };

  const TriageIcon = triageMeta.Icon;

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildSummaryText(card, copy));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some embedded contexts; fail silently.
    }
  }

  return (
    <section
      aria-label={card.title}
      className="animate-prana-in mt-3 overflow-hidden rounded-2xl border bg-[var(--bg-surface)]"
      style={{ borderColor: triageMeta.cardBorder }}
    >
      {/* Triage header band — always icon + explicit text label */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5"
        style={triageMeta.headerStyle}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold">
            <TriageIcon size={16} className="shrink-0" />
            <span>{triageMeta.label}</span>
          </span>
          <span aria-hidden="true" className="opacity-40">
            ·
          </span>
          <h3 className="font-display text-[14px] font-semibold text-[var(--text-primary)]">
            {card.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          {copied ? (
            <Check size={13} className="text-[var(--accent-primary)]" />
          ) : (
            <Copy size={13} />
          )}
          <span>{copied ? copy.copied : copy.copySummary}</span>
        </button>
      </div>

      <div className="divide-y divide-[var(--bg-surface-muted)] px-4 sm:px-5">
        {/* Assessment summary */}
        {card.summary && (
          <div className="py-4">
            <h4 className="mb-1.5 text-[12px] font-semibold text-[var(--text-secondary)]">
              {copy.cardSummary}
            </h4>
            <p className="text-[14px] leading-relaxed text-[var(--text-primary)]">
              {card.summary}
            </p>
          </div>
        )}

        {/* Generic OTC options */}
        <div className="py-4">
          <div className="mb-2 flex items-center gap-2">
            <Pill
              size={15}
              className="shrink-0 text-[var(--accent-primary)]"
            />
            <h4 className="text-[13px] font-semibold text-[var(--text-primary)]">
              {copy.cardOtcTitle}
            </h4>
          </div>

          {card.otcOptions.length > 0 ? (
            <>
              <p className="mb-3 text-[12px] text-[var(--text-subtle)]">
                {copy.cardOtcNote}
              </p>
              <div className="space-y-2.5">
                {card.otcOptions.map((opt, idx) => (
                  <div
                    key={`${opt.genericName}-${idx}`}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-3 transition-colors hover:border-[var(--accent-border)]"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {opt.genericName}
                      </span>
                      {opt.drugClass && (
                        <>
                          <span
                            aria-hidden="true"
                            className="text-[12px] text-[var(--text-subtle)]"
                          >
                            ·
                          </span>
                          <span className="text-[12px] text-[var(--text-secondary)]">
                            {opt.drugClass}
                          </span>
                        </>
                      )}
                    </div>
                    {opt.purpose && (
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                        {opt.purpose}
                      </p>
                    )}
                    {opt.caution && (
                      <p
                        className="mt-1.5 text-[12px] leading-relaxed"
                        style={{ color: "var(--amber-ink)" }}
                      >
                        {copy.cardCautionLabel}: {opt.caution}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {copy.cardNoOtcNote}
            </p>
          )}
        </div>

        {/* Collapsible Safety checks & avoid-if */}
        {card.safetyChecks.length > 0 && (
          <div className="py-3">
            <button
              type="button"
              onClick={() => setOpenSafety((v) => !v)}
              aria-expanded={openSafety}
              className="flex min-h-[38px] w-full items-center justify-between gap-2 text-left"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck
                  size={15}
                  className="shrink-0 text-[var(--accent-primary)]"
                />
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                  {copy.cardSafetyTitle}
                </span>
              </span>
              <ChevronDown
                size={16}
                className={`shrink-0 text-[var(--text-subtle)] transition-transform duration-150 ${
                  openSafety ? "rotate-180" : ""
                }`}
              />
            </button>
            {openSafety && (
              <ul className="mt-2 space-y-1.5 pb-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {card.safetyChecks.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Collapsible Precautions & home care */}
        {card.precautions.length > 0 && (
          <div className="py-3">
            <button
              type="button"
              onClick={() => setOpenPrecautions((v) => !v)}
              aria-expanded={openPrecautions}
              className="flex min-h-[38px] w-full items-center justify-between gap-2 text-left"
            >
              <span className="flex items-center gap-2">
                <HeartPulse
                  size={15}
                  className="shrink-0 text-[var(--accent-primary)]"
                />
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                  {copy.cardPrecautionsTitle}
                </span>
              </span>
              <ChevronDown
                size={16}
                className={`shrink-0 text-[var(--text-subtle)] transition-transform duration-150 ${
                  openPrecautions ? "rotate-180" : ""
                }`}
              />
            </button>
            {openPrecautions && (
              <ul className="mt-2 space-y-1.5 pb-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {card.precautions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-subtle)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Expected relief timeline */}
        {card.expectedRelief && (
          <div className="py-4">
            <div className="mb-1 flex items-center gap-2">
              <Clock size={15} className="shrink-0 text-[var(--text-subtle)]" />
              <h4 className="text-[13px] font-semibold text-[var(--text-primary)]">
                {copy.cardReliefTitle}
              </h4>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {card.expectedRelief}
            </p>
          </div>
        )}

        {/* Red-flag warning signs */}
        {card.redFlags.length > 0 && (
          <div className="py-4">
            <div className="mb-2 flex items-center gap-2">
              <AlertTriangle
                size={15}
                className="shrink-0"
                style={{ color: "var(--urgent-ink)" }}
              />
              <h4
                className="text-[13px] font-semibold"
                style={{ color: "var(--urgent-ink)" }}
              >
                {copy.cardRedFlagsTitle}
              </h4>
            </div>
            <ul
              className="space-y-1.5 text-[13.5px] leading-relaxed"
              style={{ color: "var(--urgent-body)" }}
            >
              {card.redFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--urgent-ink)" }}
                  />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Calm disclaimer footer + optional 48-hour tracking link */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--bg-surface-muted)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[11.5px] leading-relaxed text-[var(--text-subtle)] sm:px-5">
        <span className="min-w-0 flex-1">{copy.cardDisclaimer}</span>
        {onStartTracking && card.triageLevel !== "urgent_care" && (
          <button
            type="button"
            onClick={() => onStartTracking(card.title)}
            className={`flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium transition-colors whitespace-nowrap active:scale-[0.98] ${
              trackingActive
                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
            }`}
          >
            {trackingActive ? (
              <CheckCircle2 size={13} className="text-[var(--accent-primary)]" />
            ) : (
              <Activity size={13} className="text-[var(--accent-primary)]" />
            )}
            <span>
              {trackingActive
                ? trackingActiveLabel || "Tracking active"
                : trackLabel || "Track 48-hr recovery"}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
