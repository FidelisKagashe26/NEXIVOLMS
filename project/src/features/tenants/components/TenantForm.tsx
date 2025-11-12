// src/features/tenants/components/TenantForm.tsx
import React, { useEffect, useState } from "react";
import type { Tenant } from "../../tenants/types";
import { ColorField } from "../../../components/ui/ColorField";
import { applyTenantTheme } from "../../theme/applyTenantTheme";

type Props = {
  initial?: Partial<Tenant>;
  loading?: boolean;
  onSubmit: (payload: {
    name: string;
    code: string;
    primary_color?: string;
    secondary_color?: string;
    sender_id?: string | null;
  }) => Promise<void> | void;
};

export default function TenantForm({ initial, loading, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [pc, setPc] = useState(initial?.primary_color ?? "");
  const [sc, setSc] = useState(initial?.secondary_color ?? "");
  const [sid, setSid] = useState((initial?.sender_id as string) ?? "");

  useEffect(() => {
    setName(initial?.name ?? "");
    setCode(initial?.code ?? "");
    setPc(initial?.primary_color ?? "");
    setSc(initial?.secondary_color ?? "");
    setSid((initial?.sender_id as string) ?? "");
  }, [initial]);

  // Live preview ya theme wakati unachagua rangi
  useEffect(() => {
    applyTenantTheme({ primary_color: pc || undefined, secondary_color: sc || undefined, name: name || null });
  }, [pc, sc, name]);

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCode = code.trim();
    if (!/^[-a-zA-Z0-9_]+$/.test(cleanCode)) {
      alert("Code must match pattern [-a-zA-Z0-9_]");
      return;
    }

    // Sender ID normalisation: trim, remove spaces, uppercase, max 11
    const sender = (sid || "").trim().replace(/\s+/g, "").toUpperCase();
    const payload = {
      name: name.trim(),
      code: cleanCode,
      primary_color: pc || undefined,
      secondary_color: sc || undefined,
      sender_id: sender ? sender.slice(0, 11) : undefined,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={onSubmitForm} className="grid gap-4">
      <div className="grid gap-1">
        <label className="text-sm">Name</label>
        <input
          className="border rounded px-3 py-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-1">
        <label className="text-sm">
          Code <span className="text-xs text-gray-500">[-a-zA-Z0-9_]</span>
        </label>
        <input
          className="border rounded px-3 py-2"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          pattern="[-a-zA-Z0-9_]+"
          title="Only letters, numbers, dash and underscore are allowed"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ColorField
          label="Primary color"
          value={pc}
          onChange={setPc}
          helperText="Chagua rangi yoyote; ita-apply kama brand kuu."
        />
        <ColorField
          label="Secondary color"
          value={sc}
          onChange={setSc}
          helperText="Rangi ya pili kwa accents."
        />
      </div>

      <div className="grid gap-1">
        <label className="text-sm">SMS Sender ID (max 11)</label>
        <input
          className="border rounded px-3 py-2"
          value={sid ?? ""}
          onChange={(e) => setSid(e.target.value)}
          maxLength={11}
          placeholder="ACMELMS"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="h-6 w-6 rounded border" style={{ background: pc || "var(--color-primary,#4f46e5)" }} />
        <div className="h-6 w-6 rounded border" style={{ background: sc || "var(--color-secondary,#06b6d4)" }} />
        <span className="text-xs text-gray-500">Preview</span>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 rounded bg-[var(--color-primary,#0f172a)] text-white"
      >
        {loading ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
