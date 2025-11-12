import React from "react";

type Props = {
  label: string;
  currentUrl?: string | null;
  onFile: (file: File) => void;
  onClear?: () => void;
};

export default function ImageUploader({ label, currentUrl, onFile, onClear }: Props) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const onPick: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0];
    if (f) onFile(f);
  };

  return (
    <div className="grid gap-1">
      <span className="text-xs sm:text-sm">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded border bg-white dark:bg-[#0f1115] grid place-items-center overflow-hidden">
          {currentUrl ? <img src={currentUrl} alt="logo preview" className="max-h-full max-w-full object-contain" /> : <span className="text-[10px] text-gray-500">No logo</span>}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded border px-2 py-1 text-xs sm:text-sm hover:bg-gray-50 dark:hover:bg-white/10"
            onClick={() => inputRef.current?.click()}
          >
            Choose file
          </button>
          {currentUrl && onClear && (
            <button
              type="button"
              className="rounded border px-2 py-1 text-xs sm:text-sm hover:bg-gray-50 dark:hover:bg-white/10"
              onClick={onClear}
            >
              Remove
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onPick}
        />
      </div>
    </div>
  );
}
