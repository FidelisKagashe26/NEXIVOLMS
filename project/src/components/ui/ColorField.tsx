// src/components/ui/ColorField.tsx
import React from "react";

type Props = {
  label: string;
  value: string | null | undefined;
  onChange: (hex: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  helperText?: string;
};

export const ColorField: React.FC<Props> = ({
  label, value, onChange, name, disabled, required, helperText,
}) => {
  const hex = (value || "").toString();

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="h-9 w-12 bg-white dark:bg-black dark:border-gray-500 rounded border"
          value={isValidHex(hex) ? hex : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-label={label}
        />
        <input
          type="text"
          name={name}
          className="flex-1 rounded bg-white dark:bg-gray-900 dark:border-gray-500 border px-3 py-2 text-sm"
          placeholder="#4f46e5"
          value={hex}
          onChange={(e) => onChange(normalizeHex(e.target.value))}
          disabled={disabled}
          required={required}
        />
        {isValidHex(hex) && <div className="h-9 w-9 rounded border" style={{ background: hex }} aria-hidden />}
      </div>
      {helperText && <p className="text-xs text-gray-500">{helperText}</p>}
    </div>
  );
};

function normalizeHex(v: string) {
  let s = v.trim();
  if (!s) return s;
  if (s[0] !== "#") s = "#" + s;
  if (s.length === 4 || s.length === 7) return s;
  return s.slice(0, 7);
}
function isValidHex(v: string) {
  return /^#[0-9A-Fa-f]{6}$/.test(v) || /^#[0-9A-Fa-f]{3}$/.test(v);
}
