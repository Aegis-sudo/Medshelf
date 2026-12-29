import { useCallback, useEffect, useRef, useState } from "react";
import type { HealthContext, Language } from "../types";
import type { EnhancedStrings } from "../enhancedI18n";
import type { ClaraMood, ClaraStrings } from "../claraI18n";
import { ClaraAvatar } from "./ClaraAvatar";
import { auth } from "../firebase";
import { Mic, MicOff, PhoneOff, RefreshCw, X } from "lucide-react";

interface LiveVoiceModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  copy: EnhancedStrings;
  clara: ClaraStrings;
  healthContext: HealthContext;
}

type LiveStatus = "connecting" | "ready" | "error" | "closed";

function floatToInt16Base64(input: Float32Array, sourceRate: number): string {
  const targetRate = 16000;
  let samples: Float32Array;
  if (Math.abs(sourceRate - targetRate) < 100) {
    samples = input;
  } else {
    const ratio = sourceRate / targetRate;
    const outLength = Math.max(1, Math.floor(input.length / ratio));
    samples = new Float32Array(outLength);
    for (let i = 0; i < outLength; i++) {
      const idx = i * ratio;
      const i0 = Math.floor(idx);
      const i1 = Math.min(input.length - 1, i0 + 1);
      const frac = idx - i0;
      samples[i] = input[i0] * (1 - frac) + input[i1] * frac;
    }
  }

  const pcm16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const bytes = new Uint8Array(pcm16.buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function decodePcm24ToFloat(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const len = binary.length - (binary.length % 2);
  const buf = new ArrayBuffer(len);
  const view = new Uint8Array(buf);
  for (let i = 0; i < len; i++) {
    view[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(buf);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export function LiveVoiceModal({
  open,
  onClose,
  language,
  copy,
  clara,
  healthContext,
}: LiveVoiceModalProps) {
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const [errorMsg, setErrorMsg] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isClaraSpeaking, setIsClaraSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [userCaption, setUserCaption] = useState("");
  const [claraCaption, setClaraCaption] = useState("");

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inCtxRef = useRef<AudioContext | null>(null);
  const outCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef(false);
  const disposedRef = useRef(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stopPlaybackQueue = useCallback(() => {
    for (const node of activeSourcesRef.current) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outCtxRef.current) {
      nextStartTimeRef.current = outCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsClaraSpeaking(false);
  }, []);

  const teardown = useCallback(() => {
    disposedRef.current = true;
    stopPlaybackQueue();
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inCtxRef.current) {
      void inCtxRef.current.close().catch(() => {});
      inCtxRef.current = null;
    }
    if (outCtxRef.current) {
      void outCtxRef.current.close().catch(() => {});
      outCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "stop" }));
        }
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
  }, [stopPlaybackQueue]);

  const startSession = useCallback(async () => {
    teardown();
    disposedRef.current = false;
    setStatus("connecting");
    setErrorMsg("");
    setUserCaption("");
    setClaraCaption("");
    setIsClaraSpeaking(false);
    setIsThinking(false);
    setIsMuted(false);

    let mediaStream: MediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      if (!disposedRef.current) {
        setStatus("error");
        setErrorMsg(copy.liveMicError);
      }
      return;
    }

    if (disposedRef.current) {
      mediaStream.getTracks().forEach((t) => t.stop());
      return;
    }
    streamRef.current = mediaStream;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const inCtx = new AudioCtx({ sampleRate: 16000 });
    const outCtx = new AudioCtx({ sampleRate: 24000 });
    inCtxRef.current = inCtx;
    outCtxRef.current = outCtx;
    nextStartTimeRef.current = outCtx.currentTime;

    void inCtx.resume().catch(() => {});
    void outCtx.resume().catch(() => {});

    let idToken = "";
    const user = auth.currentUser;
    if (user) {
      try {
        idToken = (await user.getIdToken()) || "";
      } catch {
        idToken = "";
      }
    }

    if (disposedRef.current) {
      teardown();
      return;
    }

    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${wsProto}//${window.location.host}/live`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (disposedRef.current) return;
      ws.send(
        JSON.stringify({
          type: "start",
          token: idToken || undefined,
          language,
          healthContext,
        })
      );
    };

    ws.onmessage = (event) => {
      if (disposedRef.current) return;
      let msg: {
        type?: string;
        status?: string;
        data?: string;
        text?: string;
        message?: string;
      };
      try {
        msg = JSON.parse(event.data as string) as typeof msg;
      } catch {
        return;
      }

      if (msg.type === "status") {
        if (msg.status === "ready") {
          setStatus("ready");
          const src = inCtx.createMediaStreamSource(mediaStream);
          const proc = inCtx.createScriptProcessor(4096, 1, 1);
          sourceRef.current = src;
          processorRef.current = proc;

          proc.onaudioprocess = (e) => {
            if (disposedRef.current || isMutedRef.current) return;
            if (ws.readyState !== WebSocket.OPEN) return;
            const channel = e.inputBuffer.getChannelData(0);
            const b64 = floatToInt16Base64(channel, inCtx.sampleRate);
            ws.send(JSON.stringify({ type: "audio", audio: b64 }));
          };

          src.connect(proc);
          proc.connect(inCtx.destination);
        } else if (msg.status === "closed") {
          setStatus("closed");
          setIsClaraSpeaking(false);
          setIsThinking(false);
        }
      } else if (msg.type === "user_transcript" && msg.text) {
        setUserCaption(msg.text);
        setIsThinking(true);
      } else if (msg.type === "clara_transcript" && msg.text) {
        setIsThinking(false);
        setClaraCaption((prev) => (prev ? `${prev}${msg.text}` : msg.text || ""));
      } else if (msg.type === "audio" && msg.data) {
        setIsThinking(false);
        const samples = decodePcm24ToFloat(msg.data);
        if (samples.length === 0) return;
        const audioBuffer = outCtx.createBuffer(1, samples.length, 24000);
        audioBuffer.copyToChannel(samples, 0);

        const node = outCtx.createBufferSource();
        node.buffer = audioBuffer;
        node.connect(outCtx.destination);

        const startAt = Math.max(outCtx.currentTime, nextStartTimeRef.current);
        node.start(startAt);
        nextStartTimeRef.current = startAt + audioBuffer.duration;
        activeSourcesRef.current.add(node);
        setIsClaraSpeaking(true);

        node.onended = () => {
          activeSourcesRef.current.delete(node);
          if (activeSourcesRef.current.size === 0 && !disposedRef.current) {
            setIsClaraSpeaking(false);
          }
        };
      } else if (msg.type === "interrupted") {
        stopPlaybackQueue();
        setClaraCaption("");
      } else if (msg.type === "turn_complete") {
        setIsThinking(false);
        setClaraCaption((prev) => prev.trim());
      } else if (msg.type === "error") {
        setStatus("error");
        setErrorMsg(msg.message || copy.liveConnError);
      }
    };

    ws.onerror = () => {
      if (!disposedRef.current) {
        setStatus("error");
        setErrorMsg(copy.liveConnError);
      }
    };

    ws.onclose = () => {
      if (!disposedRef.current) {
        setStatus((prev) => (prev === "error" ? "error" : "closed"));
        setIsClaraSpeaking(false);
        setIsThinking(false);
      }
    };
  }, [copy.liveConnError, copy.liveMicError, healthContext, language, stopPlaybackQueue, teardown]);

  useEffect(() => {
    if (!open) {
      teardown();
      return;
    }
    void startSession();
    return () => {
      teardown();
    };
  }, [open, startSession, teardown]);

  if (!open) return null;

  const claraMood: ClaraMood =
    status === "connecting" || isThinking
      ? "thinking"
      : status === "error"
        ? "caring"
        : isClaraSpeaking
          ? "speaking"
          : status === "ready" && !isMuted
            ? "listening"
            : "idle";

  const statusText =
    status === "connecting"
      ? copy.liveConnecting
      : status === "error"
        ? errorMsg || copy.liveConnError
        : status === "closed"
          ? copy.liveClosedMsg
          : isClaraSpeaking
            ? copy.liveSpeaking
            : isThinking
              ? copy.liveThinking
              : isMuted
                ? copy.liveMuted
                : copy.liveListening;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.liveTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="animate-prana-in relative w-full max-w-md overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            teardown();
            onClose();
          }}
          aria-label={copy.liveEndBtn}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
        >
          <X size={16} />
        </button>

        <div className="prana-ambient-glow flex flex-col items-center pt-2 text-center">
          <p className="font-display text-[17px] font-semibold text-[var(--text-primary)]">
            {copy.liveTitle}
          </p>
          <p className="mt-0.5 text-[12px] text-[var(--text-subtle)]">
            {copy.liveSubtitle}
          </p>

          <div className="my-8 flex items-center justify-center">
            <ClaraAvatar
              mood={claraMood}
              size="lg"
              alt={clara.name}
              showBadge={true}
            />
          </div>

          <p
            className={`min-h-[22px] text-[13.5px] font-medium ${
              status === "error"
                ? "text-[var(--urgent-ink)]"
                : "text-[var(--accent-ink)]"
            }`}
          >
            {statusText}
          </p>

          {(userCaption || claraCaption) && (
            <div className="mt-4 w-full space-y-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-left text-[12.5px]">
              {userCaption && (
                <div>
                  <span className="font-semibold text-[var(--text-subtle)]">
                    {copy.liveYouLabel}:{" "}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {userCaption}
                  </span>
                </div>
              )}
              {claraCaption && (
                <div>
                  <span className="font-semibold text-[var(--accent-ink)]">
                    {copy.liveClaraLabel}:{" "}
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {claraCaption}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-3">
            {status === "ready" && (
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className={`inline-flex h-12 items-center gap-2 rounded-2xl border px-5 text-[13.5px] font-semibold transition-colors ${
                  isMuted
                    ? "border-[var(--amber-border)] bg-[var(--amber-soft)] text-[var(--amber-ink)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                }`}
              >
                {isMuted ? <MicOff size={17} /> : <Mic size={17} />}
                <span>{isMuted ? copy.liveUnmuteBtn : copy.liveMuteBtn}</span>
              </button>
            )}

            {(status === "error" || status === "closed") && (
              <button
                type="button"
                onClick={() => void startSession()}
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                <RefreshCw size={16} />
                <span>{copy.liveRetryBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                teardown();
                onClose();
              }}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[var(--urgent-ink)] px-5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              <PhoneOff size={16} />
              <span>{copy.liveEndBtn}</span>
            </button>
          </div>

          <p className="mt-4 text-[11px] text-[var(--text-subtle)]">
            {copy.liveHint}
          </p>
        </div>
      </div>
    </div>
  );
}
