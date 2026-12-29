import { useState } from "react";
import type { AccentTheme, ActiveTab, Conversation, Language, ThemeMode } from "../types";
import { ACCENT_OPTIONS } from "../i18n";
import type { UiStrings } from "../i18n";
import { DASHBOARD_COPY } from "../dashboardI18n";
import { PranaLogoMark } from "./PranaLogoMark";
import {
  Activity,
  AudioLines,
  Camera,
  Check,
  ClipboardPlus,
  FileText,
  MessageSquare,
  Moon,
  Palette,
  Pill,
  Plus,
  Printer,
  Search,
  Sun,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface HistoryRailProps {
  conversations: Conversation[];
  activeId: string | null;
  activeTab: ActiveTab;
  scanMode: "tablet" | "document";
  mobileOpen: boolean;
  desktopOpen: boolean;
  language: Language;
  copy: UiStrings;
  recoveryLabel: string;
  scanLabel: string;
  docLabel: string;
  medsLabel: string;
  briefLabel: string;
  familyLabel: string;
  pendingCheckInCount: number;
  dueDoseCount: number;
  contextActive: boolean;
  autoRead: boolean;
  themeMode: ThemeMode;
  accentTheme: AccentTheme;
  activeProfileName?: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onNavigateTab: (tab: ActiveTab, nextScanMode?: "tablet" | "document") => void;
  onOpenBrief: () => void;
  onOpenSearch: () => void;
  onOpenContext: () => void;
  onOpenFamily: () => void;
  onOpenLive: () => void;
  onToggleAutoRead: () => void;
  onToggleTheme: () => void;
  onSelectAccent: (accent: AccentTheme) => void;
  onCloseMobile: () => void;
}

function formatShortDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function HistoryRail({
  conversations,
  activeId,
  activeTab,
  scanMode,
  mobileOpen,
  desktopOpen,
  language,
  copy,
  recoveryLabel,
  scanLabel,
  docLabel,
  medsLabel,
  briefLabel,
  familyLabel,
  pendingCheckInCount,
  dueDoseCount,
  contextActive,
  autoRead,
  themeMode,
  accentTheme,
  activeProfileName,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onNavigateTab,
  onOpenBrief,
  onOpenSearch,
  onOpenContext,
  onOpenFamily,
  onOpenLive,
  onToggleAutoRead,
  onToggleTheme,
  onSelectAccent,
  onCloseMobile,
}: HistoryRailProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [accentMenuOpen, setAccentMenuOpen] = useState(false);
  const dcopy = DASHBOARD_COPY[language];
  const activeAccentMeta =
    ACCENT_OPTIONS.find((a) => a.id === accentTheme) ?? ACCENT_OPTIONS[0];

  const navItems: Array<{
    key: string;
    label: string;
    icon: typeof MessageSquare;
    active?: boolean;
    count?: number;
    highlight?: boolean;
    onClick: () => void;
  }> = [
    {
      key: "chat",
      label: copy.navConsultation,
      icon: MessageSquare,
      active: activeTab === "chat",
      onClick: () => onNavigateTab("chat"),
    },
    {
      key: "meds",
      label: medsLabel,
      icon: Pill,
      active: activeTab === "meds",
      count: dueDoseCount > 0 ? dueDoseCount : undefined,
      onClick: () => onNavigateTab("meds"),
    },
    {
      key: "recovery",
      label: recoveryLabel,
      icon: Activity,
      active: activeTab === "recovery",
      count: pendingCheckInCount > 0 ? pendingCheckInCount : undefined,
      onClick: () => onNavigateTab("recovery"),
    },
    {
      key: "scan",
      label: scanLabel,
      icon: Camera,
      active: activeTab === "scan" && scanMode === "tablet",
      onClick: () => onNavigateTab("scan", "tablet"),
    },
    {
      key: "doc",
      label: docLabel,
      icon: FileText,
      active: activeTab === "scan" && scanMode === "document",
      onClick: () => onNavigateTab("scan", "document"),
    },
    {
      key: "brief",
      label: briefLabel,
      icon: Printer,
      onClick: onOpenBrief,
    },
    {
      key: "live",
      label: dcopy.liveVoiceLabel,
      icon: AudioLines,
      onClick: onOpenLive,
    },
    {
      key: "context",
      label: copy.navContext,
      icon: ClipboardPlus,
      highlight: contextActive,
      onClick: onOpenContext,
    },
    {
      key: "family",
      label: familyLabel,
      icon: Users,
      onClick: onOpenFamily,
    },
  ];

  const railContent = (
    <div className="flex h-full flex-col bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* Mobile drawer brand header */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-1 lg:hidden">
        <span className="font-display flex items-center gap-2 text-[19px] font-bold tracking-[0.04em] text-[var(--accent-primary)]">
          <PranaLogoMark size={22} className="shrink-0" />
          <span>{copy.brand}</span>
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={copy.historyClose}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)]"
        >
          <X size={18} />
        </button>
      </div>

      {/* Primary actions: New chat + Quick Search */}
      <div className="space-y-1.5 px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex h-11 w-full items-center gap-2.5 rounded-2xl bg-[var(--accent-soft)] px-4 text-[14.5px] font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)] active:scale-[0.98]"
        >
          <Plus size={18} className="shrink-0" />
          <span className="truncate">{copy.historyNew}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSearch();
            onCloseMobile();
          }}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-xl px-3 text-[13.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Search size={16} className="shrink-0 text-[var(--text-subtle)]" />
            <span className="truncate">{dcopy.searchLabel}</span>
          </span>
          <span className="hidden text-[11px] font-medium text-[var(--text-subtle)] sm:inline">
            ⌘K
          </span>
        </button>
      </div>

      {/* Scrollable dashboard tools + recent chats */}
      <div className="prana-scroll flex-1 overflow-y-auto px-3 pb-3">
        {/* All PRANA health tools */}
        <div className="pt-2">
          <p className="px-3 pb-1.5 text-[12px] font-semibold text-[var(--text-subtle)]">
            {dcopy.toolsHeading}
          </p>
          <nav aria-label={dcopy.toolsHeading} className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    item.onClick();
                    onCloseMobile();
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[14px] transition-colors ${
                    item.active
                      ? "bg-[var(--bg-surface-muted)] font-semibold text-[var(--accent-ink)]"
                      : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      size={17}
                      className={`shrink-0 ${
                        item.active || item.highlight
                          ? "text-[var(--accent-primary)]"
                          : "text-[var(--text-subtle)]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--accent-ink)] tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Recent conversations */}
        <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex items-center justify-between px-3 pb-1.5">
            <p className="text-[12px] font-semibold text-[var(--text-subtle)]">
              {dcopy.recentHeading}
            </p>
            {activeProfileName && (
              <span className="max-w-[110px] truncate text-[11.5px] text-[var(--text-subtle)]">
                {activeProfileName}
              </span>
            )}
          </div>

          {conversations.length === 0 ? (
            <p className="px-3 py-3 text-[13px] leading-relaxed text-[var(--text-subtle)]">
              {copy.historyEmpty}
            </p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((conv) => {
                const isActive = activeTab === "chat" && conv.id === activeId;
                const isConfirming = confirmDeleteId === conv.id;

                return (
                  <li
                    key={conv.id}
                    className={`group rounded-xl transition-colors ${
                      isActive
                        ? "bg-[var(--accent-soft)]"
                        : "hover:bg-[var(--bg-surface-hover)]"
                    }`}
                  >
                    <div className="flex items-center gap-1 pr-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation(conv.id);
                          onCloseMobile();
                        }}
                        className="flex min-h-[46px] min-w-0 flex-1 flex-col justify-center px-3 py-1.5 text-left"
                      >
                        <span
                          className={`truncate text-[13.5px] ${
                            isActive
                              ? "font-semibold text-[var(--accent-ink)]"
                              : "font-medium text-[var(--text-primary)]"
                          }`}
                        >
                          {conv.title}
                        </span>
                        <span className="text-[11.5px] text-[var(--text-subtle)] tabular-nums">
                          {formatShortDate(conv.updatedAt)} ·{" "}
                          {copy.historyMessageCount(
                            conv.messages.length > 0
                              ? conv.messages.length
                              : (conv.messageCount ?? 0)
                          )}
                        </span>
                      </button>

                      {!isConfirming && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(conv.id)}
                          aria-label={`${copy.historyDelete} ${conv.title}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-subtle)] opacity-75 transition-colors hover:bg-[var(--urgent-soft)] hover:text-[var(--urgent-ink)] lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {isConfirming && (
                      <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                        >
                          {copy.historyCancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteConversation(conv.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-[#B42318] px-2 py-1 text-[12px] font-medium text-white hover:bg-[#912018]"
                        >
                          {copy.historyDeleteConfirm}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Compact bottom settings strip (Auto-read, Theme color, Dark/Light) */}
      <div className="relative border-t border-[var(--border-hairline)] px-3 py-2.5">
        {accentMenuOpen && (
          <div
            role="menu"
            aria-label={copy.accentLabel}
            className="animate-prana-in absolute right-3 bottom-14 left-3 z-40 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 shadow-xl"
          >
            <p className="px-2 pt-1 pb-1.5 text-[12px] font-medium text-[var(--text-subtle)]">
              {copy.accentLabel}
            </p>
            <div className="space-y-1">
              {ACCENT_OPTIONS.map((opt) => {
                const isSelected = accentTheme === opt.id;
                const swatch =
                  themeMode === "dark" ? opt.swatchDark : opt.swatchLight;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectAccent(opt.id);
                      setAccentMenuOpen(false);
                    }}
                    className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                      isSelected
                        ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: swatch }}
                      />
                      <span>{copy.accentNames[opt.id]}</span>
                    </span>
                    {isSelected && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onToggleAutoRead}
            aria-pressed={autoRead}
            title={autoRead ? copy.autoReadOn : copy.autoReadOff}
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-[12.5px] font-medium transition-colors ${
              autoRead
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {autoRead ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="truncate">{copy.autoRead}</span>
          </button>

          <button
            type="button"
            onClick={() => setAccentMenuOpen((v) => !v)}
            aria-label={copy.accentLabel}
            aria-expanded={accentMenuOpen}
            title={copy.accentLabel}
            className="flex h-9 w-11 shrink-0 items-center justify-center gap-1 rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full"
              style={{
                backgroundColor:
                  themeMode === "dark"
                    ? activeAccentMeta.swatchDark
                    : activeAccentMeta.swatchLight,
              }}
            />
            <Palette size={14} />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeMode === "light" ? copy.themeDark : copy.themeLight}
            title={themeMode === "light" ? copy.themeDark : copy.themeLight}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            {themeMode === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden h-full shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-[width] duration-200 lg:block ${
          desktopOpen ? "w-[268px]" : "w-0 overflow-hidden border-r-0"
        }`}
      >
        {desktopOpen && railContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={copy.historyTitle}
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-prana-drawer-left relative z-10 h-full w-[86%] max-w-[300px] border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl">
            {railContent}
          </aside>
        </div>
      )}
    </>
  );
}
