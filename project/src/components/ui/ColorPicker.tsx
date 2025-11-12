import React from "react";

type Props = {
  label?: string;
  value: string;
  onChange: (v: string) => void;
};

const SWATCHES = [
  "#4f46e5", "#0ea5e9", "#16a34a", "#f59e0b", "#ef4444",
  "#06b6d4", "#a855f7", "#3b82f6", "#14b8a6", "#e11d48",
];

export const ColorPicker: React.FC<Props> = ({ label, value, onChange }) => {
  const onText = (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value || "");
  const onNative = (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value);

  return (
    <div>
      {label && <div className="mb-1 text-sm text-gray-600">{label}</div>}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={onNative}
          className="h-9 w-12 rounded border"
          aria-label={`${label ?? "color"} picker`}
        />
        <input
          value={value}
          onChange={onText}
          placeholder="#RRGGBB"
          className="h-9 flex-1 rounded border px-2 text-sm"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Choose ${c}`}
            onClick={() => onChange(c)}
            className="h-6 w-6 rounded border"
            style={{ backgroundColor: c, outline: value.toLowerCase() === c ? "2px solid black" : "none" }}
            title={c}
          />
        ))}
      </div>
    </div>
  );
};
