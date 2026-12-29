import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Language } from "../types";
import type { UiStrings } from "../i18n";
import { getApiHeaders } from "../utils/apiAuth";
import { ArrowUp, AudioLines, Camera, Loader2, Mic, Square } from "lucide-react";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface ComposerProps {
  value: string;
  language: Language;
  copy: UiStrings;
  disabled: boolean;
  quickReplies: string[];
  onChange: (value: string) => void;
  onSend: (text?: string) => void;
  onStop?: () => void;
  onVoiceActiveChange?: (active: boolean) => void;
  onOpenScan?: () => void;
  scanLabel?: string;
  onOpenLive?: () => void;
  liveLabel?: string;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function Composer({
  value,
  language,
  copy,
  disabled,
  quickReplies,
  onChange,
  onSend,
  onStop,
  onVoiceActiveChange,
  onOpenScan,
  scanLabel,
  onOpenLive,
  liveLabel,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const baseTextRef = useRef<string>("");
  const recordingSessionRef = useRef<number>(0);
  const discardOnStopRef = useRef<boolean>(false);

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState("");

  useEffect(() => {
    onVoiceActiveChange?.(isRecording || isTranscribing);
  }, [isRecording, isTranscribing, onVoiceActiveChange]);

  function releaseMediaStream() {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }

  function stopRecording(discard: boolean) {
    if (discard) {
      // Invalidate active session so late callbacks never repopulate the cleared input.
      recordingSessionRef.current += 1;
      discardOnStopRef.current = true;
    } else {
      discardOnStopRef.current = false;
    }

    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        if (discard) {
          rec.abort();
        } else {
          rec.stop();
        }
      } catch {
        // Ignore stop/abort errors on already-stopped instances.
      }
    }

    if (mediaRecorderRef.current) {
      const recorder = mediaRecorderRef.current;
      if (recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          // Ignore recorder stop errors.
        }
      }
      if (discard) {
        mediaRecorderRef.current = null;
        mediaChunksRef.current = [];
        releaseMediaStream();
      }
    } else {
      releaseMediaStream();
    }

    setIsRecording(false);
  }

  function handleStopRecording() {
    stopRecording(false);
  }

  function triggerSend(overrideText?: string) {
    const outgoing = (overrideText ?? value).trim();
    if (!outgoing || disabled || isTranscribing) return;
    stopRecording(true);
    setVoiceError("");
    baseTextRef.current = "";
    onSend(overrideText);
  }

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(Math.max(el.scrollHeight, 44), 148);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 148 ? "auto" : "hidden";
  }, [value, language]);

  useEffect(() => {
    if (!isRecording) {
      setRecordingSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  // Automatically shut off microphone when sending/disabled or when language changes.
  useEffect(() => {
    if (disabled && (recognitionRef.current || mediaRecorderRef.current || mediaStreamRef.current)) {
      stopRecording(true);
    }
  }, [disabled]);

  useEffect(() => {
    if (recognitionRef.current || mediaRecorderRef.current || mediaStreamRef.current) {
      stopRecording(true);
    }
    setVoiceError("");
  }, [language]);

  useEffect(() => {
    return () => {
      stopRecording(true);
    };
  }, []);

  async function transcribeBlob(blob: Blob, mimeType: string, sessionId: number) {
    setIsTranscribing(true);
    setVoiceError("");
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          const result = typeof reader.result === "string" ? reader.result : "";
          const commaIdx = result.indexOf(",");
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error("Could not read recording."));
        reader.readAsDataURL(blob);
      });

      const res = await fetch("/api/transcribe", {
        method: "POST",
        headers: await getApiHeaders(),
        body: JSON.stringify({
          audioBase64: base64,
          mimeType,
          language,
        }),
      });
      const rawText = await res.text();
      let data: {
        transcript?: string;
        error?: string;
      } = {};
      try {
        data = JSON.parse(rawText) as typeof data;
      } catch {
        throw new Error(copy.serverBusyError);
      }
      if (sessionId !== recordingSessionRef.current) return;
      if (!res.ok || !data.transcript) {
        throw new Error(data.error || copy.micError);
      }
      const next = baseTextRef.current
        ? `${baseTextRef.current.trim()} ${data.transcript.trim()}`
        : data.transcript.trim();
      onChange(next);
      textareaRef.current?.focus();
    } catch (err) {
      if (sessionId === recordingSessionRef.current) {
        setVoiceError(err instanceof Error ? err.message : copy.micError);
      }
    } finally {
      if (sessionId === recordingSessionRef.current) {
        setIsTranscribing(false);
      }
    }
  }

  async function startMediaRecorderFallback() {
    const sessionId = ++recordingSessionRef.current;
    discardOnStopRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (sessionId !== recordingSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaChunksRef.current = [];
      mediaRecorderRef.current = recorder;
      baseTextRef.current = value;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0 && sessionId === recordingSessionRef.current) {
          mediaChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        releaseMediaStream();
        mediaRecorderRef.current = null;
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(mediaChunksRef.current, { type: mime });
        mediaChunksRef.current = [];
        setIsRecording(false);
        if (
          !discardOnStopRef.current &&
          sessionId === recordingSessionRef.current &&
          blob.size > 0
        ) {
          void transcribeBlob(blob, mime, sessionId);
        }
      };

      recorder.start();
      setIsRecording(true);
      setVoiceError("");
    } catch (err) {
      releaseMediaStream();
      if (sessionId !== recordingSessionRef.current) return;
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      setVoiceError(
        msg.includes("permission") || msg.includes("denied")
          ? copy.micDenied
          : copy.micError
      );
      setIsRecording(false);
    }
  }

  function handleStartRecording() {
    setVoiceError("");
    stopRecording(true);
    const Ctor = getSpeechRecognitionCtor();

    if (!Ctor) {
      if (typeof MediaRecorder !== "undefined" && navigator.mediaDevices) {
        void startMediaRecorderFallback();
      } else {
        setVoiceError(copy.micError);
      }
      return;
    }

    const sessionId = ++recordingSessionRef.current;
    discardOnStopRef.current = false;

    try {
      const recognition = new Ctor();
      recognition.lang = copy.speechLocale;
      recognition.continuous = true;
      recognition.interimResults = true;
      baseTextRef.current = value;

      recognition.onresult = (event) => {
        if (sessionId !== recordingSessionRef.current) return;
        let finalText = "";
        let interimText = "";
        for (let i = 0; i < event.results.length; i += 1) {
          const segment = event.results[i][0]?.transcript ?? "";
          if (event.results[i].isFinal) {
            finalText += segment;
          } else {
            interimText += segment;
          }
        }
        const combined = [
          baseTextRef.current.trim(),
          finalText.trim(),
          interimText.trim(),
        ]
          .filter(Boolean)
          .join(" ");
        onChange(combined);
      };

      recognition.onerror = (ev) => {
        if (sessionId !== recordingSessionRef.current) return;
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setVoiceError(copy.micDenied);
          recognitionRef.current = null;
          setIsRecording(false);
          return;
        }
        if (
          (ev.error === "network" || ev.error === "language-not-supported") &&
          typeof MediaRecorder !== "undefined" &&
          navigator.mediaDevices
        ) {
          recognitionRef.current = null;
          setIsRecording(false);
          void startMediaRecorderFallback();
          return;
        }
        if (ev.error !== "aborted" && ev.error !== "no-speech") {
          setVoiceError(copy.micError);
        }
        recognitionRef.current = null;
        setIsRecording(false);
      };

      recognition.onend = () => {
        if (sessionId !== recordingSessionRef.current) return;
        recognitionRef.current = null;
        setIsRecording(false);
        textareaRef.current?.focus();
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      if (typeof MediaRecorder !== "undefined" && navigator.mediaDevices) {
        void startMediaRecorderFallback();
      } else {
        setVoiceError(copy.micError);
      }
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  }

  const canSend = !disabled && !isTranscribing && value.trim().length > 0;
  const formattedTime = `${Math.floor(recordingSeconds / 60)}:${String(
    recordingSeconds % 60
  ).padStart(2, "0")}`;

  return (
    <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        {/* Dynamic optional quick replies */}
        {quickReplies.length > 0 && !disabled && (
          <div className="mb-2.5">
            <p className="mb-1.5 text-[11.5px] text-[var(--text-subtle)]">
              {copy.quickRepliesHint}
            </p>
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => triggerSend(chip)}
                  className="min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Voice error notice */}
        {voiceError && (
          <p
            role="alert"
            className="mb-2 rounded-lg border px-3 py-2 text-[12.5px]"
            style={{
              borderColor: "var(--urgent-border)",
              backgroundColor: "var(--urgent-soft)",
              color: "var(--urgent-ink)",
            }}
          >
            {voiceError}
          </p>
        )}

        {/* Main free-typing & mic box */}
        <div
          className={`flex items-end gap-1.5 rounded-2xl border bg-[var(--bg-surface)] px-3 py-2 transition-colors ${
            isRecording
              ? "border-[var(--accent-primary)]"
              : "border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)]"
          }`}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || isTranscribing}
            placeholder={
              isRecording
                ? copy.micListening
                : isTranscribing
                  ? copy.micTranscribing
                  : copy.composerPlaceholder
            }
            className="prana-no-scrollbar max-h-[148px] min-h-[44px] flex-1 resize-none overflow-x-hidden bg-transparent px-2 py-2.5 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none disabled:opacity-60"
          />

          <div className="flex shrink-0 items-center gap-1">
            {isRecording && (
              <span className="px-1.5 font-mono text-[12px] font-medium text-[var(--accent-ink)] tabular-nums">
                {formattedTime}
              </span>
            )}

            {onOpenScan && !isRecording && (
              <button
                type="button"
                onClick={onOpenScan}
                disabled={disabled || isTranscribing}
                aria-label={scanLabel || "Scan tablet sheet"}
                title={scanLabel || "Scan tablet sheet"}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] active:scale-[0.96] disabled:opacity-50"
              >
                <Camera size={18} strokeWidth={1.85} />
              </button>
            )}

            {onOpenLive && !isRecording && (
              <button
                type="button"
                onClick={onOpenLive}
                disabled={disabled || isTranscribing}
                aria-label={liveLabel || "Talk live with Clara"}
                title={liveLabel || "Talk live with Clara"}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] active:scale-[0.96] disabled:opacity-50"
              >
                <AudioLines size={18} strokeWidth={1.9} />
              </button>
            )}

            <button
              type="button"
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              disabled={disabled || isTranscribing}
              aria-label={isRecording ? copy.micStop : copy.micStart}
              title={isRecording ? copy.micStop : copy.micStart}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors active:scale-[0.96] disabled:opacity-50 ${
                isRecording
                  ? "bg-[#B42318] text-white hover:bg-[#912018]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isTranscribing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : isRecording ? (
                <Square size={15} fill="currentColor" />
              ) : (
                <Mic size={18} strokeWidth={1.85} />
              )}
            </button>

            {disabled && onStop ? (
              <button
                type="button"
                onClick={onStop}
                aria-label={copy.stopResponse}
                title={copy.stopResponse}
                className="ml-0.5 flex h-10 items-center gap-1.5 rounded-xl bg-[var(--bg-surface-muted)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--urgent-soft)] hover:text-[var(--urgent-ink)] active:scale-[0.96] whitespace-nowrap shrink-0"
              >
                <Square size={13} fill="currentColor" />
                <span>{copy.stopResponse}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => triggerSend()}
                disabled={!canSend}
                aria-label={copy.send}
                title={copy.send}
                className="ml-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.96] disabled:bg-[var(--bg-surface-muted)] disabled:text-[var(--text-subtle)]"
              >
                <ArrowUp size={18} strokeWidth={2.1} />
              </button>
            )}
          </div>
        </div>

        <p className="mt-1.5 hidden text-center text-[11.5px] text-[var(--text-subtle)] sm:block">
          {copy.composerHint}
        </p>
      </div>
    </div>
  );
}
