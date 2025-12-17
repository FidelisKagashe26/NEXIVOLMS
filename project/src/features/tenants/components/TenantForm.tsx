// src/features/tenants/components/TenantForm.tsx
import React, { useEffect, useState, useMemo } from "react";
import type { Tenant } from "../../tenants/types";
import { ColorField } from "../../../components/ui/ColorField";
import { applyTenantTheme } from "../../theme/applyTenantTheme";
import { useI18n } from "@/i18n/useI18n";

function cssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

type Props = {
  initial?: Partial<Tenant>;
  loading?: boolean;
  onSubmit: (payload: {
    name: string;
    code: string;
    primary_color?: string;
    secondary_color?: string;
    // IMPORTANT: tumia `string | undefined` (sio null) ili kuepuka TS2345 kwenye updateTenant
    sender_id?: string;
  }) => Promise<void> | void;
};

export default function TenantForm({ initial, loading, onSubmit }: Props) {
  const { t } = useI18n("tenants");
  const primary = useMemo(() => cssVar("--color-primary", "#4f46e5"), []);

  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [pc, setPc] = useState(initial?.primary_color ?? "");
  const [sc, setSc] = useState(initial?.secondary_color ?? "");
  const [sid, setSid] = useState((initial?.sender_id as string) ?? "");

  // Dark/Light friendly input classes
  const inputCls =
    "border rounded px-3 py-2 text-sm w-full " +
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500";

  useEffect(() => {
    setName(initial?.name ?? "");
    setCode(initial?.code ?? "");
    setPc(initial?.primary_color ?? "");
    setSc(initial?.secondary_color ?? "");
    setSid((initial?.sender_id as string) ?? "");
  }, [initial]);

  // Live preview ya theme wakati wa kuchagua rangi
  useEffect(() => {
    applyTenantTheme({
      primary_color: pc || undefined,
      secondary_color: sc || undefined,
      name: name || null,
    });
  }, [pc, sc, name]);

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCode = code.trim();
    if (!/^[-a-zA-Z0-9_]+$/.test(cleanCode)) {
      // Usitumie maneno marefu—toa ujumbe mfupi, wa moja kwa moja
      alert(t("code_pattern_error") || "Code allows letters, numbers, dash and underscore only.");
      return;
    }

    // Sender ID normalisation: trim, remove spaces, uppercase, max 11
    const sender = (sid || "").trim().replace(/\s+/g, "").toUpperCase();
    const payload = {
      name: name.trim(),
      code: cleanCode,
      primary_color: pc || undefined,
      secondary_color: sc || undefined,
      sender_id: sender ? sender.slice(0, 11) : undefined, // undefined (si null)
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={onSubmitForm} className="grid gap-4">
      <div className="grid gap-1">
        <label className="text-sm dark:text-gray-200">{t("name")}</label>
        <input
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder={t("name")}
        />
      </div>

      <div className="grid gap-1">
        <label className="text-sm dark:text-gray-200">
          {t("code")} <span className="text-xs text-gray-500">[-a-zA-Z0-9_]</span>
        </label>
        <input
          className={inputCls}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          pattern="[-a-zA-Z0-9_]+"
          title={t("code_title") || "Only letters, numbers, dash and underscore are allowed"}
          placeholder={t("code")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-1">
          <ColorField
            label={t("primary_color")}
            value={pc}
            onChange={setPc}
            helperText={t("primary_color_hint") || ""}
          />
        </div>
        <div className="grid gap-1">
          <ColorField
            label={t("secondary_color")}
            value={sc}
            onChange={setSc}
            helperText={t("secondary_color_hint") || ""}
          />
        </div>
      </div>

      <div className="grid gap-1">
        <label className="text-sm dark:text-gray-200">{t("sender_id")} (max 11)</label>
        <input
          className={inputCls}
          value={sid ?? ""}
          onChange={(e) => setSid(e.target.value)}
          maxLength={11}
          placeholder="ACMELMS"
        />
      </div>

      <div className="flex items-center gap-3">
        <div
          className="h-6 w-6 rounded border dark:border-gray-700"
          style={{ background: pc || "var(--color-primary,#4f46e5)" }}
        />
        <div
          className="h-6 w-6 rounded border dark:border-gray-700"
          style={{ background: sc || "var(--color-secondary,#06b6d4)" }}
        />
        <span className="text-xs text-gray-500 dark:text-gray-400">{t("preview") || "Preview"}</span>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 rounded text-white disabled:opacity-60"
        style={{ background: primary }}
      >
        {loading ? (t("saving") || "Saving…") : (t("save") || "Save")}
      </button>
    </form>
  );
}
