import { useCallback, useEffect, useMemo, useState } from "react";
import { RotateCcw, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { copySlots, type CopySlot } from "@/data/copy";
import { explainError, listSiteCopy, removeSiteCopy, saveSiteCopy, type AdminCopy } from "@/lib/adminApi";

function CopyCard({
  slot,
  copy,
  onChanged,
}: {
  slot: CopySlot;
  copy?: AdminCopy;
  onChanged: () => Promise<void>;
}) {
  const fallbackVal = slot.fallback();
  const [val, setVal] = useState(copy?.value ?? fallbackVal);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setVal(copy?.value ?? slot.fallback());
  }, [copy, slot]);

  const isCustomized = Boolean(copy && copy.value.trim().length > 0);
  const isDirty = (copy?.value ?? fallbackVal) !== val;

  async function handleSave() {
    if (!val.trim()) {
      return toast.error("Text cannot be completely blank. Use 'Reset to default' if you want to restore original copy.");
    }
    setBusy(true);
    try {
      await saveSiteCopy(slot.key, val.trim(), { section: slot.section, label: slot.label });
      toast.success(`Saved "${slot.label}"`);
      await onChanged();
    } catch (err) {
      toast.error(explainError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    if (!isCustomized) return;
    if (!window.confirm(`Reset "${slot.label}" to the default text from code?`)) return;
    setBusy(true);
    try {
      await removeSiteCopy(slot.key);
      toast.success(`Reset "${slot.label}" to default`);
      await onChanged();
    } catch (err) {
      toast.error(explainError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="admin-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", marginBottom: "8px" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--ink)", margin: 0 }}>
            {slot.label}
          </h2>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-2)", fontFamily: "monospace" }}>
            {slot.key}
          </span>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          <span className="admin-badge admin-badge--muted">{slot.section}</span>
          <span className={isCustomized ? "admin-badge" : "admin-badge admin-badge--muted"}>
            {isCustomized ? "Live in Supabase" : "Code Default"}
          </span>
        </div>
      </div>

      {slot.hint && (
        <p className="admin-muted" style={{ fontSize: "0.85rem", margin: "0 0 10px" }}>
          {slot.hint}
        </p>
      )}

      <label className="admin-field">
        {slot.multiline ? (
          <textarea
            value={val}
            onChange={(e) => setVal(e.target.value)}
            disabled={busy}
            rows={4}
            style={{ fontSize: "0.9375rem" }}
          />
        ) : (
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            disabled={busy}
            style={{ fontSize: "0.9375rem" }}
          />
        )}
      </label>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px", flexWrap: "wrap", gap: "8px" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button
            type="button"
            className="admin-btn admin-btn--primary admin-btn--sm"
            onClick={handleSave}
            disabled={busy || !isDirty}
          >
            <Save size={16} aria-hidden="true" />
            {busy ? "Saving…" : "Save to website"}
          </button>
          {isCustomized && (
            <button
              type="button"
              className="admin-btn admin-btn--sm"
              onClick={handleReset}
              disabled={busy}
              title="Remove Supabase override and restore code default"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reset to default
            </button>
          )}
        </div>
        <span style={{ fontSize: "0.8rem", color: "var(--ink-2)" }}>
          {val.length} characters
        </span>
      </div>
    </article>
  );
}

export function CopyPanel({ onChanged }: { onChanged: () => Promise<void> }) {
  const [copyList, setCopyList] = useState<AdminCopy[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState<string>("All");

  const load = useCallback(async () => {
    setError("");
    try {
      setCopyList(await listSiteCopy());
    } catch (err) {
      setError(explainError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changed = useCallback(async () => {
    await Promise.all([load(), onChanged()]);
  }, [load, onChanged]);

  const sections = useMemo(() => {
    const list = Array.from(new Set(copySlots.map((s) => s.section)));
    return ["All", ...list];
  }, []);

  const copyMap = useMemo(() => {
    return new Map(copyList.map((item) => [item.key, item]));
  }, [copyList]);

  const filtered = useMemo(() => {
    return copySlots.filter((slot) => {
      const matchSection = sectionFilter === "All" || slot.section === sectionFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        slot.label.toLowerCase().includes(q) ||
        slot.key.toLowerCase().includes(q) ||
        slot.section.toLowerCase().includes(q) ||
        (copyMap.get(slot.key)?.value ?? slot.fallback()).toLowerCase().includes(q);
      return matchSection && matchSearch;
    });
  }, [sectionFilter, search, copyMap]);

  return (
    <section aria-labelledby="copy-title">
      <div className="admin-head">
        <div>
          <h1 id="copy-title">Website copy</h1>
          <p className="admin-muted">
            Edit text live on the website without modifying code. Any text reset or left unset automatically falls back to the original brand copy.
          </p>
        </div>
        <div className="admin-toolbar" style={{ width: "100%" }}>
          <div className="admin-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search words, headings, keys…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="admin-select">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter by section"
            >
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === "All" ? "All sections" : sec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          {error}{" "}
          <button type="button" className="admin-link" onClick={load}>
            Try again
          </button>
        </div>
      )}

      <div style={{ display: "grid", gap: "14px" }}>
        {filtered.map((slot) => (
          <CopyCard
            key={slot.key}
            slot={slot}
            copy={copyMap.get(slot.key)}
            onChanged={changed}
          />
        ))}
        {filtered.length === 0 && (
          <p className="admin-empty admin-muted">No copy fields match your search.</p>
        )}
      </div>
    </section>
  );
}
