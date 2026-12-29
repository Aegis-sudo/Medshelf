import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import type {
  HealthContext,
  Language,
  TabletAnalysisResult,
} from "../types";
import type { TabletStrings } from "../tabletI18n";
import type { ClaraMood, ClaraStrings } from "../claraI18n";
import { ClaraAvatar } from "./ClaraAvatar";
import { getApiHeaders } from "../utils/apiAuth";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileWarning,
  ImagePlus,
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

interface TabletScanViewProps {
  language: Language;
  copy: TabletStrings;
  clara: ClaraStrings;
  healthContext: HealthContext;
  onDiscussInChat: (prompt: string) => void;
  onPlayText: (text: string, msgId: string, lang: Language) => void;
  playingAudioId: string | null;
  loadingAudioId: string | null;
}

const MAX_UPLOAD_BYTES = 60 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function compressImageToJpeg(
  file: File
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  // Use an object URL instead of FileReader base64 so large photos (up to 60 MB)
  // decode smoothly without holding a giant duplicate string in browser memory.
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Invalid image file."));
      el.src = objectUrl;
    });

    const maxDim = 1600;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      const fallbackUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Could not read image."));
        };
        reader.onerror = () => reject(new Error("Could not read image."));
        reader.readAsDataURL(file);
      });
      const commaIdx = fallbackUrl.indexOf(",");
      return {
        dataUrl: fallbackUrl,
        base64: commaIdx >= 0 ? fallbackUrl.slice(commaIdx + 1) : fallbackUrl,
        mimeType: ALLOWED_TYPES.has(file.type) ? file.type : "image/jpeg",
      };
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const jpegUrl = canvas.toDataURL("image/jpeg", 0.88);
    const commaIdx = jpegUrl.indexOf(",");
    return {
      dataUrl: jpegUrl,
      base64: commaIdx >= 0 ? jpegUrl.slice(commaIdx + 1) : jpegUrl,
      mimeType: "image/jpeg",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function TabletScanView({
  language,
  copy,
  clara,
  healthContext,
  onDiscussInChat,
  onPlayText,
  playingAudioId,
  loadingAudioId,
}: TabletScanViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>("image/jpeg");
  const [question, setQuestion] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TabletAnalysisResult | null>(null);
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

      if (!ALLOWED_TYPES.has(file.type)) {
        setError(copy.formatError);
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setError(copy.sizeError);
        return;
      }

      try {
        const compressed = await compressImageToJpeg(file);
        setPreviewUrl(compressed.dataUrl);
        setImageBase64(compressed.base64);
        setImageMime(compressed.mimeType);
      } catch {
        setError(copy.formatError);
      }
    },
    [copy.formatError, copy.sizeError]
  );

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  }

  function handleReset() {
    abortRef.current?.abort();
    setIsAnalyzing(false);
    setPreviewUrl(null);
    setImageBase64(null);
    setQuestion("");
    setError("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  async function handleAnalyze() {
    if (!imageBase64 || isAnalyzing) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError("");
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/analyze-tablet", {
        method: "POST",
        headers: await getApiHeaders(),
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64,
          mimeType: imageMime,
          language,
          question: question.trim(),
          healthContext,
        }),
      });
      const rawText = await res.text();
      let data: Partial<TabletAnalysisResult> & { error?: string } = {};
      try {
        data = JSON.parse(rawText) as typeof data;
      } catch {
        throw new Error(copy.notMedicineSub);
      }
      if (!res.ok) {
        throw new Error(data.error || copy.notMedicineSub);
      }
      setResult(data as TabletAnalysisResult);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(err instanceof Error ? err.message : copy.notMedicineSub);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function buildSummaryText(r: TabletAnalysisResult): string {
    const ingStr =
      r.activeIngredients.length > 0
        ? r.activeIngredients
            .map((i) => `${i.name}${i.strength ? ` ${i.strength}` : ""}`)
            .join(", ")
        : "Not clearly legible";
    const lines = [
      `${r.brandName || "Tablet Sheet"} (${r.rxStatus === "rx_only" ? "Rx Only" : r.rxStatus === "otc" ? "OTC" : "Verify status"})`,
      `Active ingredients: ${ingStr}`,
      r.expiryInfo ? `Expiry/Batch: ${r.expiryInfo}` : "",
      r.primaryUses ? `Uses: ${r.primaryUses}` : "",
      r.safetyAlerts.length > 0 ? `Safety alerts: ${r.safetyAlerts.join(" | ")}` : "",
      r.claraNote ? `Clara: ${r.claraNote}` : "",
    ];
    return lines.filter(Boolean).join("\n");
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleDiscuss(extraQuestion?: string) {
    if (!result) return;
    const ingStr =
      result.activeIngredients.length > 0
        ? result.activeIngredients
            .map((i) => `${i.name}${i.strength ? ` ${i.strength}` : ""}`)
            .join(", ")
        : result.brandName || "unknown tablet";
    const namePart = result.brandName ? `${result.brandName} (${ingStr})` : ingStr;
    const prompt = extraQuestion
      ? `${copy.handOffPrefix} ${namePart}. ${extraQuestion}`
      : `${copy.handOffPrefix} ${namePart}${result.expiryInfo ? ` [EXP: ${result.expiryInfo}]` : ""}. Can you guide me safely on how to use or avoid interactions?`;
    onDiscussInChat(prompt);
  }

  const claraMood: ClaraMood = isAnalyzing
    ? "thinking"
    : !result
      ? previewUrl
        ? "listening"
        : "idle"
      : !result.isMedicineStrip || result.readability === "unreadable"
        ? "caring"
        : result.triageLevel === "urgent_care"
          ? "urgent"
          : result.triageLevel === "consult_doctor" || result.rxStatus === "rx_only"
            ? "caring"
            : "happy";

  const scanAudioId = `tablet-scan-${result?.brandName || "note"}`;
  const isPlayingAudio = playingAudioId === scanAudioId;
  const isLoadingAudio = loadingAudioId === scanAudioId;

  return (
    <div className="w-full">
      <div className="w-full">
        {/* Header with Clara companion */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <ClaraAvatar
              mood={claraMood}
              size="md"
              alt={clara.name}
            />
            <div className="min-w-0">
              <h1 className="font-display text-[20px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] sm:text-[22px]">
                {copy.pageTitle}
              </h1>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {copy.pageSubtitle}
              </p>
              {healthContext.profileName && (
                <p className="mt-2 text-[12px] font-medium text-[var(--accent-ink)]">
                  {copy.profileCheckingLabel(healthContext.profileName)}
                </p>
              )}
            </div>
          </div>
          {result && (
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] whitespace-nowrap"
            >
              <RefreshCw size={14} />
              <span>{copy.scanAnotherBtn}</span>
            </button>
          )}
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        {/* Upload & preview area */}
        {!result && (
          <div className="space-y-4">
            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/70"
                    : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                }`}
              >
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <ImagePlus size={26} />
                </div>
                <p className="font-display text-[16px] font-semibold text-[var(--text-primary)]">
                  {copy.uploadTitle}
                </p>
                <p className="mt-1 max-w-md text-[13px] text-[var(--text-secondary)]">
                  {copy.uploadHint}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                  >
                    <Camera size={17} />
                    <span>{copy.takePhotoBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 text-[13.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]/50 active:scale-[0.98]"
                  >
                    <Upload size={16} />
                    <span>{copy.chooseFileBtn}</span>
                  </button>
                </div>

                <p className="mt-5 text-[12px] text-[var(--text-subtle)]">
                  {copy.privacyNote}
                </p>
              </div>
            ) : (
              <div className="animate-prana-in grid grid-cols-1 gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    <img
                      src={previewUrl}
                      alt="Tablet sheet preview"
                      className="max-h-[340px] w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isAnalyzing}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)] disabled:opacity-50"
                    >
                      <RefreshCw size={14} />
                      <span>{copy.retakeBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={isAnalyzing}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)] disabled:opacity-50"
                    >
                      <Camera size={14} />
                      <span>{copy.takePhotoBtn}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <label
                      htmlFor="tablet-question"
                      className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                    >
                      {copy.questionLabel}
                    </label>
                    <textarea
                      id="tablet-question"
                      rows={4}
                      maxLength={400}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      disabled={isAnalyzing}
                      placeholder={copy.questionPlaceholder}
                      className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-60"
                    />
                    <p className="mt-2 text-[12px] text-[var(--text-subtle)]">
                      {copy.privacyNote}
                    </p>
                  </div>

                  {isAnalyzing ? (
                    <div className="flex items-center gap-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3.5">
                      <Loader2
                        size={18}
                        className="shrink-0 animate-spin text-[var(--accent-primary)]"
                      />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                          {copy.analyzingTitle}
                        </p>
                        <p className="text-[12px] text-[var(--text-secondary)]">
                          {copy.analyzingSub}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleAnalyze()}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.99]"
                    >
                      <Pill size={17} />
                      <span>{copy.analyzeBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="animate-prana-in rounded-xl border px-4 py-3 text-[13.5px] font-medium"
                style={{
                  borderColor: "var(--urgent-border)",
                  backgroundColor: "var(--urgent-soft)",
                  color: "var(--urgent-ink)",
                }}
              >
                {error}
              </div>
            )}
          </div>
        )}

        {/* Structured Clinical Analysis Result */}
        {result && (
          <div className="animate-prana-in space-y-4">
            {/* Non-medicine / unreadable warning */}
            {(!result.isMedicineStrip || result.readability === "unreadable") && (
              <div
                className="flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderColor: "var(--amber-border)",
                  backgroundColor: "var(--amber-soft)",
                }}
              >
                <div className="flex items-start gap-3">
                  <FileWarning
                    size={20}
                    className="mt-0.5 shrink-0"
                    style={{ color: "var(--amber-ink)" }}
                  />
                  <div>
                    <p
                      className="font-display text-[15px] font-semibold"
                      style={{ color: "var(--amber-ink)" }}
                    >
                      {copy.notMedicineTitle}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[var(--text-primary)]">
                      {result.claraNote || copy.notMedicineSub}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[40px] shrink-0 rounded-xl bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  {copy.retakeBtn}
                </button>
              </div>
            )}

            {/* Clara's warm summary card */}
            {result.isMedicineStrip && (
              <>
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      {previewUrl && (
                        <img
                          src={previewUrl}
                          alt="Scanned tablet sheet"
                          className="h-16 w-16 shrink-0 rounded-xl border border-[var(--border-hairline)] object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-[19px] font-semibold text-[var(--text-primary)]">
                            {result.brandName ||
                              result.activeIngredients[0]?.name ||
                              copy.pageTitle}
                          </h2>
                          <span
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] font-semibold"
                            style={
                              result.rxStatus === "rx_only"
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
                            }
                          >
                            {result.rxStatus === "rx_only"
                              ? copy.rxOnlyBadge
                              : result.rxStatus === "otc"
                                ? copy.otcBadge
                                : copy.rxUnknownBadge}
                          </span>
                        </div>
                        {result.drugClass && (
                          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                            {copy.drugClassLabel}: {result.drugClass}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px]">
                          <span
                            className="inline-flex items-center gap-1 font-medium"
                            style={{
                              color:
                                result.readability === "clear"
                                  ? "var(--accent-ink)"
                                  : "var(--amber-ink)",
                            }}
                          >
                            {result.readability === "clear" ? (
                              <CheckCircle2 size={13} />
                            ) : (
                              <AlertTriangle size={13} />
                            )}
                            {result.readability === "clear"
                              ? copy.readabilityClear
                              : result.readability === "partial"
                                ? copy.readabilityPartial
                                : copy.readabilityUnreadable}
                          </span>
                          {result.expiryInfo && (
                            <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                              <Clock size={13} />
                              {copy.expiryLabel}: {result.expiryInfo}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopy()}
                        className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copied ? copy.copiedText : copy.copyBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isLoadingAudio}
                        onClick={() =>
                          onPlayText(result.claraNote, scanAudioId, language)
                        }
                        className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent-ink)]"
                      >
                        {isLoadingAudio ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isPlayingAudio ? (
                          <Square size={12} fill="currentColor" />
                        ) : (
                          <Volume2 size={14} />
                        )}
                        <span>{copy.listenBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* Clara note */}
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 px-4 py-3">
                    <ClaraAvatar
                      mood={isPlayingAudio ? "speaking" : claraMood}
                      size="sm"
                      alt={clara.name}
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[var(--accent-ink)]">
                        {clara.name}
                      </p>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-[var(--text-primary)]">
                        {result.claraNote}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Active Ingredients & Safety Checks Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Active Ingredients */}
                  <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                    <h3 className="font-display mb-3 flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
                      <Pill size={16} className="text-[var(--accent-primary)]" />
                      <span>{copy.ingredientsLabel}</span>
                    </h3>
                    {result.activeIngredients.length > 0 ? (
                      <div className="space-y-2.5">
                        {result.activeIngredients.map((ing, idx) => (
                          <div
                            key={`${ing.name}-${idx}`}
                            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                                {ing.name}
                              </span>
                              {ing.strength && (
                                <span className="text-[12.5px] font-medium text-[var(--accent-ink)] tabular-nums">
                                  {ing.strength}
                                </span>
                              )}
                            </div>
                            {ing.role && (
                              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                                {ing.role}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[13px] text-[var(--text-secondary)]">
                        {copy.readabilityUnreadable}
                      </p>
                    )}

                    {result.primaryUses && (
                      <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
                        <p className="text-[12px] font-semibold text-[var(--text-subtle)]">
                          {copy.usesLabel}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                          {result.primaryUses}
                        </p>
                      </div>
                    )}
                    {result.howGenerallyTaken && (
                      <div className="mt-3">
                        <p className="text-[12px] font-semibold text-[var(--text-subtle)]">
                          {copy.generalUseLabel}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                          {result.howGenerallyTaken}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Safety Checks, Side Effects & Red Flags */}
                  <div className="space-y-4">
                    <div
                      className="rounded-2xl border p-5"
                      style={
                        result.triageLevel === "urgent_care"
                          ? {
                              borderColor: "var(--urgent-border)",
                              backgroundColor: "var(--urgent-soft)",
                            }
                          : result.safetyAlerts.length > 0
                            ? {
                                borderColor: "var(--amber-border)",
                                backgroundColor: "var(--amber-soft)",
                              }
                            : {
                                borderColor: "var(--border-hairline)",
                                backgroundColor: "var(--bg-surface)",
                              }
                      }
                    >
                      <h3
                        className="font-display mb-2.5 flex items-center gap-2 text-[15px] font-semibold"
                        style={{
                          color:
                            result.triageLevel === "urgent_care"
                              ? "var(--urgent-ink)"
                              : result.safetyAlerts.length > 0
                                ? "var(--amber-ink)"
                                : "var(--text-primary)",
                        }}
                      >
                        {result.triageLevel === "urgent_care" ? (
                          <ShieldAlert size={16} />
                        ) : (
                          <ShieldCheck size={16} />
                        )}
                        <span>{copy.safetyAlertsLabel}</span>
                      </h3>
                      {result.safetyAlerts.length > 0 ? (
                        <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                          {result.safetyAlerts.map((alert, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                              <span>{alert}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                          {copy.noConflictsText}
                        </p>
                      )}
                    </div>

                    {result.commonSideEffects.length > 0 && (
                      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                        <h3 className="font-display mb-2 text-[14.5px] font-semibold text-[var(--text-primary)]">
                          {copy.sideEffectsLabel}
                        </h3>
                        <ul className="space-y-1 text-[13px] text-[var(--text-secondary)]">
                          {result.commonSideEffects.map((se, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-subtle)]" />
                              <span>{se}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.redFlags.length > 0 && (
                      <div
                        className="rounded-2xl border p-4"
                        style={{
                          borderColor: "var(--urgent-border)",
                          backgroundColor: "var(--urgent-soft)",
                        }}
                      >
                        <h3
                          className="font-display mb-2 flex items-center gap-1.5 text-[13.5px] font-semibold"
                          style={{ color: "var(--urgent-ink)" }}
                        >
                          <AlertTriangle size={14} />
                          <span>{copy.redFlagsLabel}</span>
                        </h3>
                        <ul
                          className="space-y-1 text-[12.5px] leading-relaxed"
                          style={{ color: "var(--urgent-body)" }}
                        >
                          {result.redFlags.map((rf, idx) => (
                            <li key={idx}>• {rf}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat handoff & follow-ups */}
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleDiscuss()}
                      className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                    >
                      <MessageSquarePlus size={16} />
                      <span>{copy.askClaraBtn}</span>
                    </button>
                    {result.followUpQuestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {result.followUpQuestions.map((fq, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleDiscuss(fq)}
                            className="min-h-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-[12px] leading-relaxed text-[var(--text-subtle)]">
                    {copy.disclaimerNote}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
