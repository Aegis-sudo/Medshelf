import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { HealthContext, PregnancyStatus } from "../types";
import type { UiStrings } from "../i18n";
import { EMPTY_HEALTH_CONTEXT } from "../utils/storage";
import { X, Plus } from "lucide-react";

interface ContextDrawerProps {
  open: boolean;
  context: HealthContext;
  copy: UiStrings;
  onClose: () => void;
  onSave: (next: HealthContext) => void;
}

interface ChipListEditorProps {
  label: string;
  placeholder: string;
  items: string[];
  addLabel: string;
  onChange: (items: string[]) => void;
}

function ChipListEditor({
  label,
  placeholder,
  items,
  addLabel,
  onChange,
}: ChipListEditorProps) {
  const [draft, setDraft] = useState("");

  function commitDraft() {
    const clean = draft.trim();
    if (!clean) return;
    const exists = items.some((i) => i.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      onChange([...items, clean]);
    }
    setDraft("");
  }

  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitDraft();
            }
          }}
          placeholder={placeholder}
          className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
        />
        <button
          type="button"
          onClick={commitDraft}
          className="flex h-11 shrink-0 items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] whitespace-nowrap active:scale-[0.98]"
        >
          <Plus size={15} />
          <span>{addLabel}</span>
        </button>
      </div>
      {items.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft-hover)]"
              aria-label={`Remove ${item}`}
            >
              <span>{item}</span>
              <X size={13} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContextDrawer({
  open,
  context,
  copy,
  onClose,
  onSave,
}: ContextDrawerProps) {
  const [form, setForm] = useState<HealthContext>(context);
  const [ageError, setAgeError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(context);
      setAgeError("");
    }
  }, [open, context]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedAge = form.age.trim();
    if (trimmedAge) {
      const parsed = Number(trimmedAge);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 120) {
        setAgeError(copy.contextAgeError);
        return;
      }
    }
    setAgeError("");
    onSave({
      ...form,
      age: trimmedAge,
      notes: form.notes.trim(),
    });
    onClose();
  }

  function handleClear() {
    setForm(EMPTY_HEALTH_CONTEXT);
    setAgeError("");
    onSave(EMPTY_HEALTH_CONTEXT);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={copy.contextTitle}
    >
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="animate-prana-drawer-right relative z-10 flex h-full w-full max-w-[380px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-[var(--text-primary)]">
              {copy.contextTitle}
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
              {copy.contextSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="prana-scroll flex flex-1 flex-col overflow-y-auto px-5 py-5"
        >
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prana-age"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                >
                  {copy.contextAgeLabel}
                </label>
                <input
                  id="prana-age"
                  type="number"
                  min={0}
                  max={120}
                  value={form.age}
                  onChange={(e) => {
                    setForm({ ...form, age: e.target.value });
                    if (ageError) setAgeError("");
                  }}
                  placeholder={copy.contextAgePlaceholder}
                  className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                />
                {ageError && (
                  <p
                    className="mt-1 text-[12px]"
                    style={{ color: "var(--urgent-ink)" }}
                  >
                    {ageError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prana-sex"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
                >
                  {copy.contextSexLabel}
                </label>
                <select
                  id="prana-sex"
                  value={form.sex}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sex: e.target.value as HealthContext["sex"],
                    })
                  }
                  className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-[14px] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
                >
                  <option value="">{copy.contextSexUnset}</option>
                  <option value="female">{copy.contextSexFemale}</option>
                  <option value="male">{copy.contextSexMale}</option>
                  <option value="other">{copy.contextSexOther}</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="prana-pregnancy"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
              >
                {copy.contextPregnancyLabel}
              </label>
              <select
                id="prana-pregnancy"
                value={form.pregnancyStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pregnancyStatus: e.target.value as PregnancyStatus,
                  })
                }
                className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              >
                {(
                  Object.keys(copy.contextPregnancyOptions) as PregnancyStatus[]
                ).map((status) => (
                  <option key={status} value={status}>
                    {copy.contextPregnancyOptions[status]}
                  </option>
                ))}
              </select>
            </div>

            <ChipListEditor
              label={copy.contextAllergiesLabel}
              placeholder={copy.contextAllergiesPlaceholder}
              items={form.allergies}
              addLabel={copy.contextAddBtn}
              onChange={(allergies) => setForm({ ...form, allergies })}
            />

            <ChipListEditor
              label={copy.contextConditionsLabel}
              placeholder={copy.contextConditionsPlaceholder}
              items={form.chronicConditions}
              addLabel={copy.contextAddBtn}
              onChange={(chronicConditions) =>
                setForm({ ...form, chronicConditions })
              }
            />

            <ChipListEditor
              label={copy.contextMedsLabel}
              placeholder={copy.contextMedsPlaceholder}
              items={form.currentMedications}
              addLabel={copy.contextAddBtn}
              onChange={(currentMedications) =>
                setForm({ ...form, currentMedications })
              }
            />

            <div>
              <label
                htmlFor="prana-notes"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-primary)]"
              >
                {copy.contextNotesLabel}
              </label>
              <textarea
                id="prana-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={copy.contextNotesPlaceholder}
                className="w-full resize-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <p className="text-[12px] text-[var(--text-subtle)]">
              {copy.contextLocalNote}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2.5 border-t border-[var(--bg-surface-muted)] pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="flex h-11 flex-1 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-[13.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap active:scale-[0.98]"
            >
              {copy.contextClearBtn}
            </button>
            <button
              type="submit"
              className="flex h-11 flex-[1.4] items-center justify-center rounded-xl bg-[var(--accent-primary)] px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap active:scale-[0.98]"
            >
              {copy.contextSaveBtn}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
