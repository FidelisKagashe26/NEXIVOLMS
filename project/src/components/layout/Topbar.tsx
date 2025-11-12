// src/components/layout/Topbar.tsx
import React from "react";
import { Link } from "react-router-dom";

export default function Topbar() {
  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0f1115] sticky top-0 z-20 flex items-center justify-between px-3 sm:px-4">
      <div className="font-bold text-[15px] sm:text-base">LMS</div>
      <nav className="flex gap-2 sm:gap-3 text-xs sm:text-sm">
        <Link to="/profile" className="underline">Profile</Link>
        <Link to="/auth/logout" className="underline">Logout</Link>
      </nav>
    </header>
  );
}
