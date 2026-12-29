import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type {
  Conversation,
  Language,
  MedicationSchedule,
  RecoveryCycle,
} from "../types";
import { SEARCH_COPY } from "../searchI18n";
import { MEDS_COPY } from "../medsI18n";
import { getApiHeaders } from "../utils/apiAuth";
import {
  Activity,
  Loader2,
  MessageSquare,
  Pill,
  Search,
  X,
} from "lucide-react";

type RecordKind = "visit" | "recovery" | "med";

interface IndexedRecord {
  id: string;
  rawId: string;
  kind: RecordKind;
  title: string;
  snippet: string;
  dateLabel: string;
  language?: Language;
  searchText: string;
}

interface HistorySearchModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  conversations: Conversation[];
  recoveryCycles: RecoveryCycle[];
  medications: MedicationSchedule[];
  onOpenConversation: (convId: string, convLang: Language) => void;
  onOpenRecovery: () => void;
  onOpenMeds: () => void;
  onAskClara: (prompt: string) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function HistorySearchModal({
  open,
  onClose,
  language,
  conversations,
  recoveryCycles,
  medications,
  onOpenConversation,
  onOpenRecovery,
  onOpenMeds,
  onAskClara,
}: HistorySearchModalProps) {
  const scopy = SEARCH_COPY[language];
  const mcopy = MEDS_COPY[language];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | RecordKind>("all");
  const [isSearching, setIsSearching] = useState(false);
  const [semanticScores, setSemanticScores] = useState<Record<string, number>>(
    {}
  );
  const [semanticQueryKey, setSemanticQueryKey] = useState("");
  const [semanticFallbackNote, setSemanticFallbackNote] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Build unified index of visits, recovery cycles, and medications for active profile.
  const records = useMemo<IndexedRecord[]>(() => {
    const list: IndexedRecord[] = [];
    for (const c of conversations) {
      const msgSnippets = c.messages
        .slice(-4)
        .map((m) => m.text.replace(/\s+/g, " ").trim())
        .join(" ");
      const snippet = (
        c.lastSummary ||
        msgSnippets.slice(0, 140) ||
        c.title
      ).trim();
      list.push({
        id: `visit:${c.id}`,
        rawId: c.id,
        kind: "visit",
        title: c.title,
        snippet: snippet.slice(0, 160),
        dateLabel: formatShortDate(c.updatedAt),
        language: c.language,
        searchText: `${c.title} ${c.lastSummary || ""} ${msgSnippets}`.slice(
          0,
          480
        ),
      });
    }
    for (const r of recoveryCycles) {
      const lastCheck = r.checkIns[r.checkIns.length - 1];
      const checkText = r.checkIns
        .map((ci) =>
          [ci.feeling, ci.newSymptoms, ci.notes, ci.temperature]
            .filter(Boolean)
            .join(" ")
        )
        .join(" ");
      const summary = r.summary?.headline || r.summary?.doctorBriefEnglish || "";
      const snippet =
        summary ||
        (lastCheck
          ? `${lastCheck.feeling}${lastCheck.temperature ? ` · ${lastCheck.temperature}°${lastCheck.tempUnit}` : ""}${lastCheck.newSymptoms ? ` · ${lastCheck.newSymptoms}` : ""}`
          : `${r.checkIns.length}/${r.maxCheckIns}`);
      list.push({
        id: `recovery:${r.id}`,
        rawId: r.id,
        kind: "recovery",
        title: r.conditionTitle,
        snippet: snippet.slice(0, 160),
        dateLabel: formatShortDate(r.startedAt),
        searchText: `${r.conditionTitle} ${summary} ${checkText}`.slice(0, 480),
      });
    }
    for (const m of medications) {
      const timing = mcopy.mealTimingLabels[m.mealTiming];
      const snippet = `${m.dosage ? `${m.dosage} · ` : ""}${m.slots
        .map((s) => mcopy.slotLabels[s])
        .join(", ")} · ${timing}${m.notes ? ` · ${m.notes}` : ""}`;
      list.push({
        id: `med:${m.id}`,
        rawId: m.id,
        kind: "med",
        title: m.name,
        snippet: snippet.slice(0, 160),
        dateLabel: formatShortDate(m.updatedAt),
        searchText: `${m.name} ${m.dosage} ${m.notes} ${timing} ${m.slots.join(" ")}`.slice(
          0,
          480
        ),
      });
    }
    return list;
  }, [conversations, recoveryCycles, medications, mcopy]);

  const trimmedQuery = query.trim();
  const hasActiveSemantic =
    trimmedQuery.length > 0 &&
    semanticQueryKey === trimmedQuery.toLowerCase() &&
    Object.keys(semanticScores).length > 0;

  const displayedRecords = useMemo(() => {
    const base =
      filter === "all" ? records : records.filter((r) => r.kind === filter);
    if (!trimmedQuery) return base.map((r) => ({ record: r, score: null as number | null }));

    if (hasActiveSemantic) {
      return base
        .map((r) => ({
          record: r,
          score: semanticScores[r.id] ?? 0,
        }))
        .sort((a, b) => b.score - a.score)
        .filter((x, idx) => idx < 5 || x.score >= 0.42);
    }

    // Fast instant keyword matching while typing
    const tokens = trimmedQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) {
      return base.map((r) => ({ record: r, score: null as number | null }));
    }
    return base
      .filter((r) => {
        const hay = r.searchText.toLowerCase();
        return tokens.some((tok) => hay.includes(tok));
      })
      .map((r) => ({ record: r, score: null as number | null }));
  }, [records, filter, trimmedQuery, hasActiveSemantic, semanticScores]);

  async function runSemanticSearch(e?: FormEvent) {
    if (e) e.preventDefault();
    if (!trimmedQuery || records.length === 0 || isSearching) return;
    setIsSearching(true);
    setSemanticFallbackNote(false);
    try {
      const headers = await getApiHeaders();
      const res = await fetch("/api/semantic-search", {
        method: "POST",
        headers,
        body: JSON.stringify({
          query: trimmedQuery,
          items: records.slice(0, 50).map((r) => ({
            id: r.id,
            text: r.searchText,
          })),
        }),
      });
      if (!res.ok) {
        setSemanticFallbackNote(true);
        return;
      }
      const data = (await res.json()) as {
        results?: Array<{ id: string; score: number }>;
      };
      const map: Record<string, number> = {};
      for (const item of data.results ?? []) {
        if (item && typeof item.id === "string" && typeof item.score === "number") {
          map[item.id] = item.score;
        }
      }
      if (Object.keys(map).length > 0) {
        setSemanticScores(map);
        setSemanticQueryKey(trimmedQuery.toLowerCase());
      } else {
        setSemanticFallbackNote(true);
      }
    } catch {
      setSemanticFallbackNote(true);
    } finally {
      setIsSearching(false);
    }
  }

  function handleOpenRecord(r: IndexedRecord) {
    if (r.kind === "visit") {
      onOpenConversation(r.rawId, r.language ?? language);
    } else if (r.kind === "recovery") {
      onOpenRecovery();
    } else {
      onOpenMeds();
    }
    onClose();
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={scopy.modalTitle}
      className="prana-no-print fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-3 pt-[8vh] backdrop-blur-xs sm:p-5 sm:pt-[10vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-prana-in flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {scopy.modalTitle}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
              {scopy.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={scopy.closeLabel}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Input */}
        <form
          onSubmit={(e) => void runSemanticSearch(e)}
          className="shrink-0 space-y-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 sm:px-5"
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]"
              />
              <input
                ref={inputRef}
                type="text"
                maxLength={200}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSemanticFallbackNote(false);
                }}
                placeholder={scopy.placeholder}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={!trimmedQuery || records.length === 0 || isSearching}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-[13px] font-medium text-white transition-all hover:bg-[var(--accent-hover)] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isSearching ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Search size={15} />
              )}
              <span>
                {isSearching ? scopy.searchingLabel : scopy.smartSearchBtn}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: scopy.filterAll },
                  { id: "visit", label: scopy.filterVisit },
                  { id: "recovery", label: scopy.filterRecovery },
                  { id: "med", label: scopy.filterMed },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[28px] rounded-lg border px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {trimmedQuery && (
              <span className="text-[11.5px] font-medium text-[var(--text-subtle)]">
                {hasActiveSemantic ? scopy.semanticBadge : scopy.keywordBadge}
              </span>
            )}
          </div>

          {semanticFallbackNote && (
            <p className="text-[12px] text-[var(--text-subtle)]">
              {scopy.semanticUnavailable}
            </p>
          )}
        </form>

        {/* Results */}
        <div className="prana-scroll flex-1 overflow-y-auto px-4 py-3 sm:px-5">
          {records.length === 0 ? (
            <p className="py-10 text-center text-[13.5px] text-[var(--text-secondary)]">
              {scopy.emptyRecords}
            </p>
          ) : displayedRecords.length === 0 ? (
            <p className="py-10 text-center text-[13.5px] text-[var(--text-secondary)]">
              {scopy.noMatches}
            </p>
          ) : (
            <div className="space-y-2">
              {displayedRecords.map(({ record, score }) => {
                const Icon =
                  record.kind === "visit"
                    ? MessageSquare
                    : record.kind === "recovery"
                      ? Activity
                      : Pill;
                const typeLabel =
                  record.kind === "visit"
                    ? scopy.typeVisit
                    : record.kind === "recovery"
                      ? scopy.typeRecovery
                      : scopy.typeMed;
                return (
                  <div
                    key={record.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 transition-colors hover:border-[var(--accent-border)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-ink)]">
                          <Icon size={11} />
                          {typeLabel}
                        </span>
                        <span className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                          {record.title}
                        </span>
                        {score !== null && (
                          <span className="text-[11.5px] font-medium text-[var(--accent-ink)] tabular-nums">
                            {scopy.matchPercent(Math.round(score * 100))}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12.5px] text-[var(--text-secondary)]">
                        {record.snippet}
                      </p>
                      {record.dateLabel && (
                        <p className="mt-1 text-[11px] text-[var(--text-subtle)] tabular-nums">
                          {record.dateLabel}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenRecord(record)}
                        className="min-h-[32px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                      >
                        {scopy.openBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAskClara(
                            scopy.askClaraPrompt(record.title, record.snippet)
                          );
                          onClose();
                        }}
                        className="min-h-[32px] rounded-lg bg-[var(--accent-primary)] px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                      >
                        {scopy.askClaraBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Shortcut Footer */}
        <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-center text-[11.5px] text-[var(--text-subtle)] sm:px-5">
          {scopy.shortcutHint}
        </div>
      </div>
    </div>
  );
}
