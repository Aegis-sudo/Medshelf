import { useEffect, useRef, useState } from "react";
import type { Language } from "../types";
import type { StarterCategoryId, UiStrings } from "../i18n";
import type { ClaraMood, ClaraStrings } from "../claraI18n";
import { DASHBOARD_COPY } from "../dashboardI18n";
import { ClaraAvatar } from "./ClaraAvatar";
import {
  Activity,
  Camera,
  ChevronRight,
  FileText,
  HeartPulse,
  Pill,
  ShieldCheck,
  Stethoscope,
  Thermometer,
} from "lucide-react";

interface ZeroStateProps {
  language: Language;
  copy: UiStrings;
  clara: ClaraStrings;
  liveMood: ClaraMood;
  scanLabel: string;
  docLabel: string;
  medsLabel: string;
  recoveryLabel: string;
  dueDoseCount: number;
  pendingCheckInCount: number;
  onSelectStarter: (prompt: string) => void;
  onOpenScan: () => void;
  onOpenDocument: () => void;
  onOpenMeds: () => void;
  onOpenRecovery: () => void;
}

const CATEGORY_ICON: Record<StarterCategoryId, typeof Thermometer> = {
  common: Thermometer,
  stomach: Stethoscope,
  family: HeartPulse,
  meds: ShieldCheck,
};

export function ZeroState({
  language,
  copy,
  clara,
  liveMood,
  scanLabel,
  docLabel,
  medsLabel,
  recoveryLabel,
  dueDoseCount,
  pendingCheckInCount,
  onSelectStarter,
  onOpenScan,
  onOpenDocument,
  onOpenMeds,
  onOpenRecovery,
}: ZeroStateProps) {
  const [activeCategory, setActiveCategory] =
    useState<StarterCategoryId>("common");
  const [tapHappy, setTapHappy] = useState(false);
  const tapTimerRef = useRef<number | null>(null);
  const dcopy = DASHBOARD_COPY[language];

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const currentCategory =
    copy.starterCategories.find((c) => c.id === activeCategory) ??
    copy.starterCategories[0];

  const displayedMood: ClaraMood =
    liveMood === "listening" || liveMood === "thinking" || liveMood === "speaking"
      ? liveMood
      : tapHappy
        ? "happy"
        : "idle";

  function handleTapClara() {
    setTapHappy(true);
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapTimerRef.current = window.setTimeout(() => {
      setTapHappy(false);
    }, 1800);
  }

  const featureShortcuts = [
    {
      id: "scan",
      title: scanLabel,
      subtitle: dcopy.scanSub,
      icon: Camera,
      onClick: onOpenScan,
    },
    {
      id: "doc",
      title: docLabel,
      subtitle: dcopy.docSub,
      icon: FileText,
      onClick: onOpenDocument,
    },
    {
      id: "meds",
      title: medsLabel,
      subtitle: dcopy.medsSub,
      icon: Pill,
      count: dueDoseCount > 0 ? dueDoseCount : undefined,
      onClick: onOpenMeds,
    },
    {
      id: "recovery",
      title: recoveryLabel,
      subtitle: dcopy.recoverySub,
      icon: Activity,
      count: pendingCheckInCount > 0 ? pendingCheckInCount : undefined,
      onClick: onOpenRecovery,
    },
  ];

  return (
    <div className="relative mx-auto flex min-h-full w-full flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
      <div className="animate-prana-in flex w-full max-w-[780px] flex-col items-center">
        {/* Editorial clinical hero */}
        <ClaraAvatar
          mood={displayedMood}
          size="lg"
          alt={`${clara.name} — ${clara.role}`}
          title={clara.tapHint}
          onClick={handleTapClara}
        />

        <h1 className="font-display mt-5 text-center text-[clamp(2rem,3.8vw,2.65rem)] leading-[1.16] font-semibold tracking-[-0.025em] text-[var(--text-primary)] [text-wrap:balance]">
          {copy.zeroTitle}
        </h1>

        <p className="mt-2.5 max-w-lg text-center text-[15px] leading-relaxed font-normal text-[var(--text-secondary)]">
          {copy.zeroSubtitle}
        </p>

        {/* Single-elevation hairline-divided clinical tool strip */}
        <div className="mt-9 grid w-full grid-cols-1 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 lg:grid-cols-4">
          {featureShortcuts.map((item, idx) => {
            const Icon = item.icon;
            const borderClasses =
              idx === 0
                ? "border-b border-[var(--border-hairline)] sm:border-r lg:border-b-0"
                : idx === 1
                  ? "border-b border-[var(--border-hairline)] lg:border-b-0 lg:border-r"
                  : idx === 2
                    ? "border-b border-[var(--border-hairline)] sm:border-b-0 sm:border-r"
                    : "";
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`group flex min-h-[96px] flex-col justify-between p-4 text-left transition-colors duration-150 hover:bg-[var(--bg-surface-hover)] active:bg-[var(--bg-surface-muted)] ${borderClasses}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <Icon
                    size={17}
                    strokeWidth={1.85}
                    className="text-[var(--accent-primary)] transition-transform duration-150 group-hover:scale-105"
                  />
                  {item.count !== undefined && (
                    <span className="font-mono text-[11.5px] font-medium text-[var(--accent-ink)] tabular-nums">
                      {item.count}
                    </span>
                  )}
                </div>
                <div className="mt-3 min-w-0">
                  <p className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12.5px] text-[var(--text-subtle)]">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean underline category tabs & hairline topic rows */}
        <div className="mt-9 w-full">
          <div
            role="tablist"
            aria-label={copy.startersHeading}
            className="flex items-center gap-5 overflow-x-auto border-b border-[var(--border-hairline)] sm:justify-center sm:gap-7"
          >
            {copy.starterCategories.map((cat) => {
              const isActive = cat.id === currentCategory.id;
              const Icon = CATEGORY_ICON[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative -mb-px flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 text-[13.5px] transition-colors duration-150 ${
                    isActive
                      ? "border-[var(--accent-primary)] font-semibold text-[var(--text-primary)]"
                      : "border-transparent font-medium text-[var(--text-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon
                    size={14}
                    strokeWidth={1.9}
                    className={
                      isActive
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--text-subtle)]"
                    }
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div
            key={currentCategory.id}
            className="animate-prana-in mt-1 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8"
          >
            {currentCategory.items.map((starter) => (
              <button
                key={starter.label}
                type="button"
                onClick={() => onSelectStarter(starter.prompt)}
                className="group flex min-h-[48px] w-full items-center justify-between gap-3 border-b border-[var(--border-hairline)]/65 px-1.5 py-2.5 text-left transition-colors duration-150 hover:border-[var(--accent-border)]"
              >
                <span className="truncate text-[14.5px] font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-ink)]">
                  {starter.label}
                </span>
                <ChevronRight
                  size={15}
                  className="shrink-0 text-[var(--text-subtle)] opacity-50 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)] group-hover:opacity-100"
                />
              </button>
            ))}
          </div>
        </div>

        <p className="mt-7 text-center text-[12px] leading-relaxed text-[var(--text-subtle)]">
          {copy.medicalNotice}
        </p>
      </div>
    </div>
  );
}
