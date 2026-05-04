"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "./notifications";

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm px-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-50">
          Welcome back
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Manage your banking activities
        </p>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell />
        <ThemeToggle />
      </div>
    </header>
  );
}
