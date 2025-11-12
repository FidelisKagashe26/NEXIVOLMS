import React from "react";

type Props = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  name?: string;
};

export default function ColorPicker({ label, value, onChange, name }: Props) {
  const onText: React.ChangeEventHandler<HTMLInputElement> = (e) => onChange(e.target.value);
  const onColor: React.ChangeEventHandler<HTMLInputElement> = (e) => onChange(e.target.value);

  return (
    <label className="grid gap-1">
      <span className="text-xs sm:text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="h-9 w-10 rounded border"
          aria-label={`${label} swatch`}
          value={value || "#000000"}
          onChange={onColor}
        />
        <input
          type="text"
          name={name}
          className="border rounded px-3 py-2 flex-1 text-xs sm:text-sm"
          placeholder="#4f46e5"
          value={value}
          onChange={onText}
        />
        <div className="h-6 w-6 rounded border" style={{ background: value || "#fff" }} aria-hidden />
      </div>
    </label>
  );
}
