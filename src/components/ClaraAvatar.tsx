import type { CSSProperties } from "react";
import {
  AlertTriangle,
  AudioLines,
  Brain,
  Heart,
  Mic,
  Sparkles,
} from "lucide-react";
import type { ClaraMood } from "../claraI18n";

export type ClaraSize = "xs" | "sm" | "md" | "lg";

interface ClaraAvatarProps {
  mood?: ClaraMood;
  size?: ClaraSize;
  alt?: string;
  onClick?: () => void;
  title?: string;
  showBadge?: boolean;
  className?: string;
}

interface ParticleSpec {
  id: string;
  angle: number;
  delay: number;
  duration: number;
  sizePx: number;
  opacity: number;
  drift?: number;
  variant: "dot" | "ring" | "diamond";
}

const SIZE_METRICS: Record<
  ClaraSize,
  {
    wrap: string;
    img: string;
    badge: string;
    icon: number;
    innerR: number;
    midR: number;
    outerR: number;
    particleScale: number;
    barH: number;
  }
> = {
  xs: {
    wrap: "h-7 w-7",
    img: "h-7 w-7",
    badge: "h-3.5 w-3.5 -bottom-0.5 -right-0.5",
    icon: 8,
    innerR: 13,
    midR: 16,
    outerR: 20,
    particleScale: 0.52,
    barH: 0,
  },
  sm: {
    wrap: "h-10 w-10",
    img: "h-10 w-10",
    badge: "h-4 w-4 -bottom-0.5 -right-0.5",
    icon: 9,
    innerR: 19,
    midR: 23,
    outerR: 29,
    particleScale: 0.68,
    barH: 0,
  },
  md: {
    wrap: "h-14 w-14",
    img: "h-14 w-14",
    badge: "h-5 w-5 -bottom-0.5 -right-0.5",
    icon: 11,
    innerR: 26,
    midR: 32,
    outerR: 41,
    particleScale: 0.86,
    barH: 14,
  },
  lg: {
    wrap: "h-32 w-32 sm:h-36 sm:w-36",
    img: "h-32 w-32 sm:h-36 sm:w-36",
    badge: "h-8 w-8 bottom-1 right-1",
    icon: 15,
    innerR: 60,
    midR: 74,
    outerR: 92,
    particleScale: 1.15,
    barH: 26,
  },
};

const THINK_PARTICLES: ParticleSpec[] = [
  { id: "t1", angle: -135, delay: 0.0, duration: 2.8, sizePx: 6, opacity: 0.92, variant: "dot" },
  { id: "t2", angle: -75, delay: 0.45, duration: 3.1, sizePx: 4.5, opacity: 0.78, variant: "diamond" },
  { id: "t3", angle: -15, delay: 0.9, duration: 2.6, sizePx: 5.5, opacity: 0.88, variant: "dot" },
  { id: "t4", angle: 45, delay: 1.35, duration: 3.0, sizePx: 5, opacity: 0.72, variant: "ring" },
  { id: "t5", angle: 110, delay: 1.8, duration: 2.9, sizePx: 5.5, opacity: 0.84, variant: "dot" },
  { id: "t6", angle: 170, delay: 2.2, duration: 2.7, sizePx: 4.5, opacity: 0.76, variant: "diamond" },
  { id: "t7", angle: -105, delay: 1.1, duration: 3.2, sizePx: 4, opacity: 0.65, variant: "dot" },
  { id: "t8", angle: 15, delay: 2.55, duration: 2.8, sizePx: 4.5, opacity: 0.7, variant: "ring" },
];

const LISTEN_PARTICLES: ParticleSpec[] = [
  { id: "l1", angle: 0, delay: 0.0, duration: 1.85, sizePx: 5.5, opacity: 0.92, variant: "dot" },
  { id: "l2", angle: 45, delay: 0.24, duration: 1.9, sizePx: 4.5, opacity: 0.76, variant: "ring" },
  { id: "l3", angle: 90, delay: 0.48, duration: 1.8, sizePx: 5.5, opacity: 0.86, variant: "dot" },
  { id: "l4", angle: 135, delay: 0.72, duration: 1.95, sizePx: 4, opacity: 0.72, variant: "dot" },
  { id: "l5", angle: 180, delay: 0.96, duration: 1.85, sizePx: 5.5, opacity: 0.92, variant: "dot" },
  { id: "l6", angle: 225, delay: 1.2, duration: 1.9, sizePx: 4.5, opacity: 0.76, variant: "ring" },
  { id: "l7", angle: 270, delay: 1.44, duration: 1.8, sizePx: 5.5, opacity: 0.84, variant: "dot" },
  { id: "l8", angle: 315, delay: 1.68, duration: 1.95, sizePx: 4, opacity: 0.72, variant: "dot" },
];

const SPEAK_PARTICLES: ParticleSpec[] = [
  { id: "s1", angle: -150, delay: 0.0, duration: 1.45, sizePx: 6, opacity: 0.95, drift: -6, variant: "dot" },
  { id: "s2", angle: -110, delay: 0.18, duration: 1.55, sizePx: 4.5, opacity: 0.8, drift: 4, variant: "diamond" },
  { id: "s3", angle: -55, delay: 0.36, duration: 1.4, sizePx: 5.5, opacity: 0.9, drift: -5, variant: "dot" },
  { id: "s4", angle: -15, delay: 0.54, duration: 1.6, sizePx: 5, opacity: 0.82, drift: 6, variant: "ring" },
  { id: "s5", angle: 22, delay: 0.72, duration: 1.45, sizePx: 6, opacity: 0.92, drift: -4, variant: "dot" },
  { id: "s6", angle: 68, delay: 0.9, duration: 1.55, sizePx: 4.5, opacity: 0.76, drift: 5, variant: "diamond" },
  { id: "s7", angle: 125, delay: 1.08, duration: 1.4, sizePx: 5, opacity: 0.86, drift: -6, variant: "dot" },
  { id: "s8", angle: 168, delay: 1.26, duration: 1.55, sizePx: 5, opacity: 0.82, drift: 5, variant: "ring" },
];

const HAPPY_PARTICLES: ParticleSpec[] = [
  { id: "h1", angle: -140, delay: 0.0, duration: 0.9, sizePx: 6, opacity: 1, variant: "diamond" },
  { id: "h2", angle: -90, delay: 0.05, duration: 0.85, sizePx: 5, opacity: 0.95, variant: "dot" },
  { id: "h3", angle: -40, delay: 0.02, duration: 0.92, sizePx: 6, opacity: 1, variant: "diamond" },
  { id: "h4", angle: 15, delay: 0.08, duration: 0.88, sizePx: 5, opacity: 0.9, variant: "dot" },
  { id: "h5", angle: 160, delay: 0.06, duration: 0.9, sizePx: 5, opacity: 0.9, variant: "dot" },
  { id: "h6", angle: -175, delay: 0.1, duration: 0.86, sizePx: 4.5, opacity: 0.85, variant: "ring" },
];

const VOICE_BARS = [
  { id: "b1", delay: 0.0, duration: 0.72, scale: 0.58 },
  { id: "b2", delay: 0.16, duration: 0.62, scale: 1.0 },
  { id: "b3", delay: 0.3, duration: 0.8, scale: 0.72 },
];

function getMoodStyle(mood: ClaraMood): {
  anim: string;
  aura: string;
  auraGlow: string;
  ring: string | null;
  badgeBg: string;
  badgeColor: string;
  particleColor: string;
  secondaryParticleColor: string;
  Icon: typeof Heart | null;
} {
  switch (mood) {
    case "happy":
      return {
        anim: "clara-mood-happy",
        aura: "bg-[var(--accent-soft)] border-[var(--accent-border)]",
        auraGlow: "var(--accent-glow)",
        ring: "border-[var(--accent-primary)]",
        badgeBg: "var(--accent-primary)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--accent-primary)",
        secondaryParticleColor: "var(--accent-ink)",
        Icon: Sparkles,
      };
    case "listening":
      return {
        anim: "clara-mood-listening",
        aura: "bg-[var(--accent-soft)] border-[var(--accent-primary)]",
        auraGlow: "var(--accent-glow)",
        ring: "border-[var(--accent-primary)]",
        badgeBg: "var(--accent-primary)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--accent-primary)",
        secondaryParticleColor: "var(--accent-ink)",
        Icon: Mic,
      };
    case "thinking":
      return {
        anim: "clara-mood-thinking",
        aura: "bg-[var(--accent-soft)] border-[var(--accent-border)]",
        auraGlow: "var(--accent-glow)",
        ring: "border-[var(--accent-border)]",
        badgeBg: "var(--accent-soft)",
        badgeColor: "var(--accent-ink)",
        particleColor: "var(--accent-ink)",
        secondaryParticleColor: "var(--accent-primary)",
        Icon: Brain,
      };
    case "speaking":
      return {
        anim: "clara-mood-speaking",
        aura: "bg-[var(--accent-soft)] border-[var(--accent-primary)]",
        auraGlow: "var(--accent-glow)",
        ring: "border-[var(--accent-primary)]",
        badgeBg: "var(--accent-primary)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--accent-primary)",
        secondaryParticleColor: "var(--accent-ink)",
        Icon: AudioLines,
      };
    case "caring":
      return {
        anim: "clara-mood-caring",
        aura: "bg-[var(--amber-soft)] border-[var(--amber-border)]",
        auraGlow: "rgba(217, 119, 6, 0.16)",
        ring: null,
        badgeBg: "var(--amber-ink)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--amber-ink)",
        secondaryParticleColor: "var(--amber-ink)",
        Icon: Heart,
      };
    case "urgent":
      return {
        anim: "clara-mood-urgent",
        aura: "bg-[var(--urgent-soft)] border-[var(--urgent-border)]",
        auraGlow: "rgba(180, 35, 24, 0.18)",
        ring: "border-[var(--urgent-ink)]",
        badgeBg: "var(--urgent-ink)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--urgent-ink)",
        secondaryParticleColor: "var(--urgent-ink)",
        Icon: AlertTriangle,
      };
    case "idle":
    default:
      return {
        anim: "clara-mood-idle",
        aura: "bg-[var(--accent-soft)] border-[var(--accent-border)]",
        auraGlow: "var(--accent-glow)",
        ring: null,
        badgeBg: "var(--accent-primary)",
        badgeColor: "#FFFFFF",
        particleColor: "var(--accent-primary)",
        secondaryParticleColor: "var(--accent-ink)",
        Icon: Heart,
      };
  }
}

export function ClaraAvatar({
  mood = "idle",
  size = "sm",
  alt = "Clara AI doctor",
  onClick,
  title,
  showBadge = true,
  className = "",
}: ClaraAvatarProps) {
  const s = SIZE_METRICS[size];
  const style = getMoodStyle(mood);
  const Icon = style.Icon;
  const shouldShowBadge =
    showBadge &&
    Icon !== null &&
    (size !== "xs" || mood === "speaking" || mood === "urgent" || mood === "caring");

  const isVoiceOrThinking =
    mood === "thinking" || mood === "listening" || mood === "speaking";
  const showAmbientArc =
    mood === "thinking" && size !== "xs";
  const showSideBars =
    mood === "speaking" && (size === "md" || size === "lg");

  // Scale particle count neatly by avatar size so small inline chips stay crisp.
  const maxParticles =
    size === "xs" ? 3 : size === "sm" ? 5 : size === "md" ? 6 : 8;
  const rawParticles =
    mood === "thinking"
      ? THINK_PARTICLES
      : mood === "listening"
        ? LISTEN_PARTICLES
        : mood === "speaking"
          ? SPEAK_PARTICLES
          : mood === "happy"
            ? HAPPY_PARTICLES
            : [];
  const activeParticles = rawParticles.slice(0, maxParticles);
  const particleClass =
    mood === "thinking"
      ? "clara-particle-think"
      : mood === "listening"
        ? "clara-particle-listen"
        : mood === "speaking"
          ? "clara-particle-speak"
          : "clara-particle-happy";

  const content = (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${s.wrap} ${className}`}
    >
      {/* Subtle cross-mood transition ripple when Clara shifts emotion */}
      {size !== "xs" && (
        <span
          key={`shift-${mood}`}
          aria-hidden="true"
          className="clara-mood-shift pointer-events-none absolute inset-0 rounded-full border border-[var(--accent-primary)]/45"
        />
      )}

      {/* Soft ambient breathing halo behind Clara during voice & thinking states */}
      {isVoiceOrThinking && (
        <span
          aria-hidden="true"
          className="clara-aura-breathe pointer-events-none absolute -inset-[10%] rounded-full transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${style.auraGlow} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Dual concentric acoustic/emotion rings */}
      {mood === "listening" ? (
        <>
          <span
            aria-hidden="true"
            className="clara-wave-listen pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--accent-primary)]"
          />
          {size !== "xs" && (
            <span
              aria-hidden="true"
              className="clara-wave-listen pointer-events-none absolute inset-0 rounded-full border border-[var(--accent-ink)]"
              style={{ animationDelay: "0.92s" }}
            />
          )}
        </>
      ) : mood === "speaking" ? (
        <>
          <span
            aria-hidden="true"
            className="clara-wave-speak pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--accent-primary)]"
          />
          {size !== "xs" && (
            <span
              aria-hidden="true"
              className="clara-wave-speak pointer-events-none absolute inset-0 rounded-full border border-[var(--accent-ink)]"
              style={{ animationDelay: "0.68s" }}
            />
          )}
        </>
      ) : (
        style.ring && (
          <span
            aria-hidden="true"
            className={`clara-ring-pulse pointer-events-none absolute inset-0 rounded-full border-2 transition-colors duration-300 ${style.ring}`}
          />
        )
      )}

      {/* Calm rotating dashed orbit halo during thinking */}
      {showAmbientArc && (
        <span
          aria-hidden="true"
          className="clara-think-arc pointer-events-none absolute -inset-[10%] rounded-full border border-dashed border-[var(--accent-primary)]/45"
        />
      )}

      {/* Smooth floating particles for thinking, voice (listening/speaking), and happy states */}
      {activeParticles.length > 0 && (
        <span
          key={`particles-${mood}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-visible"
        >
          {activeParticles.map((p, idx) => {
            const dim = Math.max(2.5, Math.round(p.sizePx * s.particleScale));
            const color =
              idx % 2 === 0 ? style.particleColor : style.secondaryParticleColor;
            const particleStyle = {
              left: "50%",
              top: "50%",
              width: `${dim}px`,
              height: `${dim}px`,
              backgroundColor: p.variant === "ring" ? "transparent" : color,
              border:
                p.variant === "ring"
                  ? `1.5px solid ${color}`
                  : undefined,
              borderRadius: p.variant === "diamond" ? "2px" : "9999px",
              boxShadow:
                size === "lg" || size === "md"
                  ? `0 0 ${Math.max(4, dim + 2)}px ${style.auraGlow}`
                  : undefined,
              "--p-angle": `${p.angle}deg`,
              "--p-dist": `${s.midR}px`,
              "--p-inner": `${s.innerR}px`,
              "--p-outer": `${s.outerR}px`,
              "--p-delay": `${p.delay}s`,
              "--p-dur": `${p.duration}s`,
              "--p-opacity": `${p.opacity}`,
              "--p-drift": `${p.drift ?? 0}deg`,
            } as CSSProperties;

            return (
              <span
                key={p.id}
                className={`absolute ${particleClass}`}
                style={particleStyle}
              />
            );
          })}
        </span>
      )}

      {/* Minimal harmonic sound-wave bars flanking Clara while speaking (md/lg) */}
      {showSideBars && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-3.5 top-1/2 z-10 flex -translate-y-1/2 items-center gap-[2px] sm:-left-4"
          >
            {VOICE_BARS.map((bar) => (
              <span
                key={`l-${bar.id}`}
                className="clara-voice-bar block w-[2.5px] rounded-full bg-[var(--accent-primary)]"
                style={
                  {
                    height: `${Math.round(s.barH * bar.scale)}px`,
                    "--b-delay": `${bar.delay}s`,
                    "--b-dur": `${bar.duration}s`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3.5 top-1/2 z-10 flex -translate-y-1/2 items-center gap-[2px] sm:-right-4"
          >
            {[...VOICE_BARS].reverse().map((bar) => (
              <span
                key={`r-${bar.id}`}
                className="clara-voice-bar block w-[2.5px] rounded-full bg-[var(--accent-primary)]"
                style={
                  {
                    height: `${Math.round(s.barH * bar.scale)}px`,
                    "--b-delay": `${bar.delay + 0.08}s`,
                    "--b-dur": `${bar.duration}s`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        </>
      )}

      {/* Soft grounded studio halo behind Clara */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full border transition-[background-color,border-color,box-shadow,transform] duration-500 ease-out ${style.aura}`}
        style={{
          boxShadow: isVoiceOrThinking ? `0 0 18px ${style.auraGlow}` : undefined,
        }}
      />

      {/* Clara transparent 3D doctor artwork */}
      <img
        src="/assets/aistudio/clara_doctor.png"
        alt={alt}
        draggable={false}
        className={`relative z-10 select-none object-contain p-[6%] drop-shadow-sm transition-[transform,filter] duration-500 ease-out ${s.img} ${style.anim}`}
      />

      {/* Subtle emotion indicator badge with smooth swap transition */}
      {shouldShowBadge && Icon && (
        <span
          key={`badge-${mood}`}
          aria-hidden="true"
          className={`clara-badge-swap absolute z-20 flex items-center justify-center rounded-full border border-[var(--bg-surface)] shadow-sm transition-colors duration-300 ${s.badge}`}
          style={{
            backgroundColor: style.badgeBg,
            color: style.badgeColor,
          }}
        >
          <Icon size={s.icon} strokeWidth={2.3} />
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title || alt}
        className="group relative inline-flex cursor-pointer items-center justify-center rounded-full transition-transform duration-200 hover:scale-[1.04] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2"
      >
        {content}
      </button>
    );
  }

  return content;
}
