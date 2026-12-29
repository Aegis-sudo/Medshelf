import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import type {
  DocumentAnalysisResult,
  DocumentKeyFinding,
  HealthContext,
  Language,
} from "../types";
import type { EnhancedStrings } from "../enhancedI18n";
import type { ClaraMood, ClaraStrings } from "../claraI18n";
import { ClaraAvatar } from "./ClaraAvatar";
import { getApiHeaders } from "../utils/apiAuth";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileText,
  FileUp,
  HelpCircle,
  Loader2,
  MessageSquarePlus,
  Pill,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Upload,
  Volume2,
} from "lucide-react";

interface DocumentAnalyzerPanelProps {
  language: Language;
  copy: EnhancedStrings;
  clara: ClaraStrings;
  healthContext: HealthContext;
  onDiscussInChat: (prompt: string) => void;
  onPlayText: (text: string, msgId: string, lang: Language) => void;
  playingAudioId: string | null;
  loadingAudioId: string | null;
  listenLabel: string;
  copyLabel: string;
  copiedLabel: string;
  disclaimerLabel?: string;
}

const MAX_DOC_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXT_TO_MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
const ALLOWED_DOC_MIMES = new Set(Object.values(ALLOWED_EXT_TO_MIME));

function resolveDocMime(file: File): string | null {
  if (ALLOWED_DOC_MIMES.has(file.type)) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  return ALLOWED_EXT_TO_MIME[ext] ?? null;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read file."));
        return;
      }
      const idx = reader.result.indexOf(",");
      resolve(idx >= 0 ? reader.result.slice(idx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function DocumentAnalyzerPanel({
  language,
  copy,
  clara,
  healthContext,
  onDiscussInChat,
  onPlayText,
  playingAudioId,
  loadingAudioId,
  listenLabel,
  copyLabel,
  copiedLabel,
}: DocumentAnalyzerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: number;
    mimeType: string;
    base64: string;
  } | null>(null);
  const [question, setQuestion] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DocumentAnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      setError("");
      setResult(null);

      const mimeType = resolveDocMime(file);
      if (!mimeType) {
        setError(copy.docFormatError);
        return;
      }
      if (file.size > MAX_DOC_BYTES) {
        setError(copy.docSizeError);
        return;
      }

      try {
        const base64 = await fileToBase64(file);
        setSelectedFile({
          name: file.name,
          size: file.size,
          mimeType,
          base64,
        });
      } catch {
        setError(copy.docFormatError);
      }
    },
    [copy.docFormatError, copy.docSizeError]
  );

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  function handleReset() {
    abortRef.current?.abort();
    setIsAnalyzing(false);
    setSelectedFile(null);
    setQuestion("");
    setError("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAnalyze() {
    if (!selectedFile || isAnalyzing) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError("");
    setIsAnalyzing(true);
    try {
      const headers = await getApiHeaders();
      const res = await fetch("/api/analyze-document", {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          fileBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
          fileName: selectedFile.name,
          language,
          question: question.trim() || undefined,
          healthContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not analyze document.");
      }
      setResult(data as DocumentAnalysisResult);
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      setError(
        err instanceof Error ? err.message : "Could not analyze document."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  const audioId = "document-analysis-result";
  const isPlaying = playingAudioId === audioId;
  const isLoadingAudio = loadingAudioId === audioId;

  const claraMood: ClaraMood = isAnalyzing
    ? "thinking"
    : isPlaying
      ? "speaking"
      : error
        ? "caring"
        : result
          ? result.triageLevel === "urgent_care"
            ? "urgent"
            : result.safetyAlerts.length > 0
              ? "caring"
              : "happy"
          : selectedFile
            ? "listening"
            : "idle";

  const statusBadge = (status: DocumentKeyFinding["status"]) => {
    switch (status) {
      case "high":
        return {
          label: copy.docStatusHigh,
          cls: "border-[var(--urgent-border)] bg-[var(--urgent-soft)] text-[var(--urgent-ink)]",
        };
      case "low":
      case "attention":
        return {
          label: status === "low" ? copy.docStatusLow : copy.docStatusAttention,
          cls: "border-[var(--amber-border)] bg-[var(--amber-soft)] text-[var(--amber-ink)]",
        };
      case "normal":
        return {
          label: copy.docStatusNormal,
          cls: "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]",
        };
      case "info":
      default:
        return {
          label: copy.docStatusInfo,
          cls: "border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]",
        };
    }
  };

  function buildPlainSummary(r: DocumentAnalysisResult): string {
    return [
      `${r.title} (${r.documentType})`,
      r.summary,
      r.keyFindings.length > 0
        ? `${copy.docFindingsLabel}: ${r.keyFindings
            .map((f) => `${f.label}: ${f.value} (${f.status})`)
            .join("; ")}`
        : "",
      r.medicationsFound.length > 0
        ? `${copy.docMedsLabel}: ${r.medicationsFound.join(", ")}`
        : "",
      r.safetyAlerts.length > 0
        ? `${copy.docSafetyLabel}: ${r.safetyAlerts.join(" ")}`
        : "",
      r.claraNote,
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildPlainSummary(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  function handleDiscuss(extraQuestion?: string) {
    if (!result) return;
    const base = `${copy.docHandOffPrefix} ${result.title} (${result.documentType}). ${result.summary}`;
    const findingsText = result.keyFindings
      .slice(0, 6)
      .map((f) => `${f.label}: ${f.value}`)
      .join(", ");
    const full = extraQuestion
      ? `${base} ${findingsText ? `[${findingsText}]` : ""} ${extraQuestion}`
      : `${base} ${findingsText ? `[${findingsText}]` : ""} Please explain next steps and safety precautions.`;
    onDiscussInChat(full);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <ClaraAvatar mood={claraMood} size="md" alt={clara.name} />
          <div className="min-w-0">
            <h1 className="font-display text-[20px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-[22px]">
              {copy.docTitle}
            </h1>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {copy.docSubtitle}
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--accent-ink)]">
              <ShieldCheck size={13} />
              <span>{copy.docPrivacyNote}</span>
            </div>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.xlsx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {!result && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition-colors ${
              isDragging
                ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface-muted)]/60"
            }`}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <FileUp size={22} />
            </div>

            {selectedFile ? (
              <div className="space-y-1">
                <p className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                  {selectedFile.name}
                </p>
                <p className="text-[12.5px] text-[var(--text-secondary)]">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            ) : (
              <>
                <p className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                  {copy.docDropTitle}
                </p>
                <p className="mt-1 max-w-md text-[12.5px] text-[var(--text-secondary)]">
                  {copy.docDropHint}
                </p>
              </>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[13.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
              >
                <Upload size={15} />
                {selectedFile ? copy.docChangeBtn : copy.docChooseBtn}
              </button>
              {selectedFile && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                >
                  <RefreshCw size={14} />
                  {copy.docAnalyzeAnotherBtn}
                </button>
              )}
            </div>
          </div>

          {selectedFile && (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-secondary)]">
                  {copy.docQuestionLabel}
                </label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={2}
                  maxLength={350}
                  placeholder={copy.docQuestionPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {isAnalyzing ? (
                  <div className="flex items-center gap-3 text-[13.5px] text-[var(--text-secondary)]">
                    <Loader2 size={16} className="animate-spin text-[var(--accent-primary)]" />
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">
                        {copy.docAnalyzingTitle}
                      </p>
                      <p className="text-[12px] text-[var(--text-subtle)]">
                        {copy.docAnalyzingSub}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-[12px] text-[var(--text-subtle)]">
                    {healthContext.profileName
                      ? `${healthContext.profileName} · ${selectedFile.name}`
                      : selectedFile.name}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => void handleAnalyze()}
                  disabled={isAnalyzing}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <FileText size={16} />
                  {copy.docAnalyzeBtn}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--urgent-border)] bg-[var(--urgent-soft)] px-4 py-3 text-[13px] text-[var(--urgent-body)]">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[var(--urgent-ink)]" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="animate-prana-in space-y-4">
          {/* Header & Clara note */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-ink)]">
                  <ClipboardList size={12} />
                  {result.documentType}
                </span>
                <h2 className="mt-2 font-display text-[19px] font-semibold text-[var(--text-primary)]">
                  {result.title}
                </h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  {result.summary}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlayText(result.claraNote || result.summary, audioId, language)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                >
                  {isLoadingAudio ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : isPlaying ? (
                    <Square size={12} fill="currentColor" />
                  ) : (
                    <Volume2 size={14} />
                  )}
                  <span>{listenLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? copiedLabel : copyLabel}</span>
                </button>
              </div>
            </div>

            {result.claraNote && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 px-4 py-3">
                <ClaraAvatar mood={claraMood} size="sm" alt={clara.name} />
                <p className="text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                  {result.claraNote}
                </p>
              </div>
            )}
          </div>

          {/* Safety Alerts */}
          {result.safetyAlerts.length > 0 && (
            <div
              className={`rounded-2xl border p-4 ${
                result.triageLevel === "urgent_care"
                  ? "border-[var(--urgent-border)] bg-[var(--urgent-soft)]"
                  : "border-[var(--amber-border)] bg-[var(--amber-soft)]"
              }`}
            >
              <div
                className={`mb-2 flex items-center gap-2 text-[13px] font-semibold ${
                  result.triageLevel === "urgent_care"
                    ? "text-[var(--urgent-ink)]"
                    : "text-[var(--amber-ink)]"
                }`}
              >
                <ShieldAlert size={16} />
                <span>{copy.docSafetyLabel}</span>
              </div>
              <ul className="space-y-1.5 text-[13.5px] text-[var(--text-primary)]">
                {result.safetyAlerts.map((alert, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-65" />
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Findings Grid */}
          {result.keyFindings.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="mb-3 font-display text-[14.5px] font-semibold text-[var(--text-primary)]">
                {copy.docFindingsLabel}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {result.keyFindings.map((item, idx) => {
                  const badge = statusBadge(item.status);
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                          {item.label}
                        </span>
                        <span
                          className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-[15px] font-semibold text-[var(--accent-ink)] tabular-nums">
                        {item.value}
                      </p>
                      {item.note && (
                        <p className="mt-1 text-[12px] leading-snug text-[var(--text-secondary)]">
                          {item.note}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Medications & Questions */}
          <div className="grid gap-4 md:grid-cols-2">
            {result.medicationsFound.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2.5 flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  <Pill size={15} className="text-[var(--accent-primary)]" />
                  <span>{copy.docMedsLabel}</span>
                </div>
                <ul className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                  {result.medicationsFound.map((med, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="shrink-0 text-[var(--accent-primary)]" />
                      <span>{med}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.questionsForDoctor.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="mb-2.5 flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  <HelpCircle size={15} className="text-[var(--accent-primary)]" />
                  <span>{copy.docQuestionsLabel}</span>
                </div>
                <ul className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                  {result.questionsForDoctor.map((q, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Red flags */}
          {result.redFlags.length > 0 && (
            <div className="rounded-2xl border border-[var(--urgent-border)] bg-[var(--urgent-soft)]/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[var(--urgent-ink)]">
                <AlertTriangle size={15} />
                <span>{copy.docRedFlagsLabel}</span>
              </div>
              <ul className="space-y-1 text-[13px] text-[var(--urgent-body)]">
                {result.redFlags.map((flag, i) => (
                  <li key={i}>• {flag}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions & Follow-ups */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleDiscuss()}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                <MessageSquarePlus size={15} />
                {copy.docDiscussBtn}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-4 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
              >
                <RefreshCw size={14} />
                {copy.docAnalyzeAnotherBtn}
              </button>
            </div>

            {result.followUpQuestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {result.followUpQuestions.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleDiscuss(q)}
                    className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--text-subtle)]">
              {copy.docDisclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
