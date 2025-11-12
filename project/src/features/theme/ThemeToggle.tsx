// src/features/theme/ThemeToggle.tsx
import React from "react";
import { useTheme } from "./ThemeProvider";

const ThemeToggle: React.FC = () => {
  const { dark, toggleDark } = useTheme();
  return (
    <button
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border hover:bg-gray-50 dark:hover:bg-white/10"
      onClick={toggleDark}
      title="Toggle dark mode"
    >
      <span className="text-sm">{dark ? "Dark" : "Light"}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 3a1 1 0 0 1 1 1v1m0 14v1a1 1 0 0 1-1 1m8-9h1a1 1 0 0 1 1 1m-20 0H1a1 1 0 0 1-1-1m15.364-6.364.707-.707M6.343 17.657l-.707.707m12.728 0 .707.707M5.636 5.636l-.707-.707" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    </button>
  );
};
export default ThemeToggle;
