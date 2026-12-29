import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "firebase/auth";
import type {
  FamilyProfile,
  PregnancyStatus,
  ProfileRelation,
} from "../types";
import type { UiStrings } from "../i18n";
import type { FamilyStrings } from "../familyI18n";
import {
  Check,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";

interface FamilyDrawerProps {
  open: boolean;
  user: User | null;
  authLoading: boolean;
  syncStatus: "local" | "syncing" | "synced" | "error";
  profiles: FamilyProfile[];
  activeProfileId: string | null;
  hasLocalDataToImport: boolean;
  importingLocal: boolean;
  signInError: string;
  copy: UiStrings;
  fcopy: FamilyStrings;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectProfile: (profileId: string) => void;
  onSaveProfile: (
    draft: Omit<FamilyProfile, "ownerId" | "createdAt" | "updatedAt">,
    isNew: boolean
  ) => Promise<void>;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onSetDefault: (profileId: string) => Promise<void>;
  onImportLocal: () => Promise<void>;
}

const RELATIONS: ProfileRelation[] = [
  "self",
  "spouse",
  "child",
  "parent",
  "sibling",
  "other",
];

function createProfileId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ChipEditor({
  label,
  placeholder,
  values,
  addLabel,
  onChange,
}: {
  label: string;
  placeholder: string;
  values: string[];
  addLabel: string;
  onChange: (next: string[]) => void;
}) {
  const [input, setInput] = useState("");

  function addItem() {
    const clean = input.trim().slice(0, 80);
    if (!clean) return;
    if (values.length >= 30) return;
    if (values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      setInput("");
      return;
    }
    onChange([...values, clean]);
    setInput("");
  }

  return (
    <div>
      <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={!input.trim() || values.length >= 30}
          className="flex h-10 shrink-0 items-center gap-1 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)] disabled:opacity-50"
        >
          <Plus size={14} />
          <span>{addLabel}</span>
        </button>
      </div>
      {values.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {values.map((item) => (
            <span
              key={item}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--accent-ink)]"
            >
              <span className="max-w-[180px] truncate">{item}</span>
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                aria-label={`Remove ${item}`}
                className="rounded p-0.5 hover:bg-black/10"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function FamilyDrawer({
  open,
  user,
  authLoading,
  syncStatus,
  profiles,
  activeProfileId,
  hasLocalDataToImport,
  importingLocal,
  signInError,
  copy,
  fcopy,
  onClose,
  onSignIn,
  onSignOut,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  onSetDefault,
  onImportLocal,
}: FamilyDrawerProps) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<ProfileRelation>("self");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"" | "female" | "male" | "other">("");
  const [pregnancyStatus, setPregnancyStatus] =
    useState<PregnancyStatus>("not_applicable");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [chronicConditions, setChronicConditions] = useState<string[]>([]);
  const [currentMedications, setCurrentMedications] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setEditingId(null);
      setConfirmDeleteId(null);
      setFormError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  function openNewForm() {
    setEditingId("new");
    setName("");
    setRelation(profiles.length === 0 ? "self" : "parent");
    setAge("");
    setSex("");
    setPregnancyStatus("not_applicable");
    setAllergies([]);
    setChronicConditions([]);
    setCurrentMedications([]);
    setNotes("");
    setIsDefault(profiles.length === 0);
    setFormError("");
  }

  function openEditForm(p: FamilyProfile) {
    setEditingId(p.id);
    setName(p.name);
    setRelation(p.relation);
    setAge(p.age);
    setSex(p.sex);
    setPregnancyStatus(p.pregnancyStatus);
    setAllergies([...p.allergies]);
    setChronicConditions([...p.chronicConditions]);
    setCurrentMedications([...p.currentMedications]);
    setNotes(p.notes);
    setIsDefault(p.isDefault);
    setFormError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 60) {
      setFormError(fcopy.memberNameError);
      return;
    }
    const cleanAge = age.trim();
    if (cleanAge) {
      const n = Number(cleanAge);
      if (!/^[0-9]{1,3}$/.test(cleanAge) || !Number.isFinite(n) || n < 0 || n > 120) {
        setFormError(copy.contextAgeError);
        return;
      }
    }

    setFormError("");
    setSaving(true);
    try {
      const isNew = editingId === "new";
      await onSaveProfile(
        {
          id: isNew ? createProfileId() : (editingId as string),
          name: cleanName,
          relation,
          age: cleanAge,
          sex,
          pregnancyStatus,
          allergies,
          chronicConditions,
          currentMedications,
          notes: notes.trim().slice(0, 600),
          isDefault: isDefault || profiles.length === 0,
        },
        isNew
      );
      setEditingId(null);
    } catch {
      setFormError(fcopy.syncErrorToast);
    } finally {
      setSaving(false);
    }
  }

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={fcopy.drawerTitle}
    >
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={() => {
          if (!saving) onClose();
        }}
        aria-hidden="true"
      />

      <aside className="animate-prana-drawer-right relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-[17px] font-semibold text-[var(--text-primary)]">
              {fcopy.drawerTitle}
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
              {fcopy.drawerSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={fcopy.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="prana-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Account & Cloud Sync Card */}
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
                {fcopy.accountSectionTitle}
              </span>
              {user && (
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--accent-ink)]">
                  {syncStatus === "syncing" ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : syncStatus === "error" ? (
                    <CloudOff size={13} style={{ color: "var(--urgent-ink)" }} />
                  ) : (
                    <Cloud size={13} />
                  )}
                  <span>
                    {syncStatus === "syncing"
                      ? fcopy.syncingLabel
                      : syncStatus === "error"
                        ? fcopy.localOnlyLabel
                        : fcopy.syncedLabel}
                  </span>
                </span>
              )}
            </div>

            {authLoading ? (
              <div className="mt-3 flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
                <Loader2 size={15} className="animate-spin" />
                <span>{fcopy.signingIn}</span>
              </div>
            ) : !user ? (
              <div className="mt-2.5">
                <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                  {fcopy.signInPromptTitle}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {fcopy.signInPromptDesc}
                </p>
                {signInError && (
                  <p
                    className="mt-2 text-[12.5px]"
                    style={{ color: "var(--urgent-ink)" }}
                  >
                    {signInError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onSignIn}
                  className="mt-3.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Cloud size={16} />
                  <span>{fcopy.signInButton}</span>
                </button>
              </div>
            ) : (
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                    {user.displayName || user.email}
                  </p>
                  {user.displayName && user.email && (
                    <p className="truncate text-[12px] text-[var(--text-subtle)]">
                      {user.email}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <LogOut size={13} />
                  <span>{fcopy.signOut}</span>
                </button>
              </div>
            )}

            {user && !user.emailVerified && (
              <p
                className="mt-3 rounded-lg border px-3 py-2 text-[12px]"
                style={{
                  borderColor: "var(--amber-border)",
                  backgroundColor: "var(--amber-soft)",
                  color: "var(--amber-ink)",
                }}
              >
                {fcopy.authUnverifiedWarning}
              </p>
            )}
          </section>

          {/* One-click import from existing browser storage */}
          {user && user.emailVerified && hasLocalDataToImport && (
            <section className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
              <div className="flex items-start gap-2.5">
                <Upload
                  size={16}
                  className="mt-0.5 shrink-0 text-[var(--accent-ink)]"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13.5px] font-semibold text-[var(--accent-ink)]">
                    {fcopy.importLocalTitle}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                    {fcopy.importLocalDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => void onImportLocal()}
                    disabled={importingLocal}
                    className="mt-3 flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {importingLocal && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    <span>
                      {importingLocal ? fcopy.importing : fcopy.importLocalBtn}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Profile Add / Edit Form */}
          {user && editingId !== null && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                  {editingId === "new" ? fcopy.addMember : fcopy.editMember}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {fcopy.cancel}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                    {fcopy.memberNameLabel}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={fcopy.memberNamePlaceholder}
                    maxLength={60}
                    className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                    {fcopy.relationLabel}
                  </label>
                  <select
                    value={relation}
                    onChange={(e) =>
                      setRelation(e.target.value as ProfileRelation)
                    }
                    className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[13.5px] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {RELATIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {fcopy.relationNames[rel]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                    {copy.contextAgeLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder={copy.contextAgePlaceholder}
                    maxLength={3}
                    className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13.5px] text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                    {copy.contextSexLabel}
                  </label>
                  <select
                    value={sex}
                    onChange={(e) =>
                      setSex(e.target.value as "" | "female" | "male" | "other")
                    }
                    className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[13.5px] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    <option value="">{copy.contextSexUnset}</option>
                    <option value="female">{copy.contextSexFemale}</option>
                    <option value="male">{copy.contextSexMale}</option>
                    <option value="other">{copy.contextSexOther}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                  {copy.contextPregnancyLabel}
                </label>
                <select
                  value={pregnancyStatus}
                  onChange={(e) =>
                    setPregnancyStatus(e.target.value as PregnancyStatus)
                  }
                  className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[13.5px] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {(
                    [
                      "not_applicable",
                      "none",
                      "pregnant",
                      "breastfeeding",
                    ] as PregnancyStatus[]
                  ).map((opt) => (
                    <option key={opt} value={opt}>
                      {copy.contextPregnancyOptions[opt]}
                    </option>
                  ))}
                </select>
              </div>

              <ChipEditor
                label={copy.contextAllergiesLabel}
                placeholder={copy.contextAllergiesPlaceholder}
                values={allergies}
                addLabel={copy.contextAddBtn}
                onChange={setAllergies}
              />

              <ChipEditor
                label={copy.contextConditionsLabel}
                placeholder={copy.contextConditionsPlaceholder}
                values={chronicConditions}
                addLabel={copy.contextAddBtn}
                onChange={setChronicConditions}
              />

              <ChipEditor
                label={copy.contextMedsLabel}
                placeholder={copy.contextMedsPlaceholder}
                values={currentMedications}
                addLabel={copy.contextAddBtn}
                onChange={setCurrentMedications}
              />

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                  {copy.contextNotesLabel}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={600}
                  placeholder={copy.contextNotesPlaceholder}
                  className="w-full resize-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-[12.5px]"
                  style={{ color: "var(--urgent-ink)" }}
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                <span>{saving ? fcopy.saving : fcopy.saveMember}</span>
              </button>
            </form>
          )}

          {/* Family Members List */}
          {user && user.emailVerified && editingId === null && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  <Users size={15} className="text-[var(--accent-primary)]" />
                  <span>{fcopy.navFamily}</span>
                </div>
                <button
                  type="button"
                  onClick={openNewForm}
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)]"
                >
                  <Plus size={14} />
                  <span>{fcopy.addMember}</span>
                </button>
              </div>

              {profiles.length === 0 ? (
                <p className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-5 text-center text-[13px] text-[var(--text-subtle)]">
                  {fcopy.noMembersYet}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {profiles.map((p) => {
                    const isActive = activeProfile?.id === p.id;
                    const isConfirming = confirmDeleteId === p.id;
                    const stats = [
                      p.age ? `${p.age} ${copy.contextYearsShort}` : "",
                      p.allergies.length > 0
                        ? fcopy.allergiesCount(p.allergies.length)
                        : "",
                      p.chronicConditions.length > 0
                        ? fcopy.conditionsCount(p.chronicConditions.length)
                        : "",
                      p.currentMedications.length > 0
                        ? fcopy.medsCount(p.currentMedications.length)
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <article
                        key={p.id}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          isActive
                            ? "border-[var(--accent-border)] bg-[var(--accent-soft)]/60"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProfile(p.id)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[14px] font-bold ${
                                isActive
                                  ? "bg-[var(--accent-primary)] text-white"
                                  : "bg-[var(--bg-surface-muted)] text-[var(--text-primary)]"
                              }`}
                            >
                              {p.name.trim().charAt(0).toUpperCase() || "M"}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2">
                                <span className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                                  {p.name}
                                </span>
                                <span className="text-[11.5px] text-[var(--text-subtle)]">
                                  {fcopy.relationNames[p.relation]}
                                </span>
                                {p.isDefault && (
                                  <span className="text-[11px] font-medium text-[var(--accent-ink)]">
                                    · {fcopy.defaultLabel}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-[12px] text-[var(--text-secondary)] tabular-nums">
                                {stats || fcopy.safetyMemoryEmpty}
                              </p>
                            </div>
                          </button>

                          {isActive && (
                            <span className="flex shrink-0 items-center gap-1 pt-1 text-[11.5px] font-semibold text-[var(--accent-ink)]">
                              <Check size={13} />
                              <span>{fcopy.activeMember}</span>
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(p)}
                              className="flex h-8 items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            >
                              <Pencil size={12} />
                              <span>{fcopy.editMember}</span>
                            </button>
                            {!p.isDefault && (
                              <button
                                type="button"
                                onClick={() => void onSetDefault(p.id)}
                                className="flex h-8 items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              >
                                <Star size={12} />
                                <span>{fcopy.setDefault}</span>
                              </button>
                            )}
                          </div>

                          {!isConfirming ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              disabled={profiles.length <= 1}
                              aria-label={`${fcopy.deleteMember} ${p.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] hover:bg-[var(--urgent-soft)] hover:text-[var(--urgent-ink)] disabled:opacity-30"
                            >
                              <Trash2 size={14} />
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg px-2 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                              >
                                {fcopy.cancel}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteProfile(p.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-[#B42318] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[#912018]"
                              >
                                {fcopy.deleteConfirm}
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Cross-visit safety memory note */}
              <p className="px-1 text-[12px] leading-relaxed text-[var(--text-subtle)]">
                {fcopy.memoryCarryNote}
              </p>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
