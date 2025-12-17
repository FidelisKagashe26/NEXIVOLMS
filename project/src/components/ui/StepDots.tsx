// src/components/ui/StepDots.tsx
import React from "react";

export function StepDots({ step, total = 2 }: { step: number; total?: number }) {
  const primary = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim() || "#4f46e5";
  const muted = "rgba(0,0,0,0.35)";
  return (
    <div className="flex items-center gap-3">
      {Array.from({ length: total }).map((_, i) => {
        const idx = i + 1;
        const active = idx <= step;
        return (
          <React.Fragment key={idx}>
            <div
              className="grid place-items-center rounded-full text-white text-xs"
              style={{
                width: 28, height: 28,
                background: active ? primary : muted
              }}
            >
              {idx}
            </div>
            {idx < total && (
              <div className="h-[3px] w-20 rounded" style={{ background: active ? primary : muted }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
