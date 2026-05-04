"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [isDark, setIsDark] = React.useState(true);

  React.useEffect(() => {
    const stored = localStorage.getItem("hexbank-theme");
    const html = document.documentElement;
    if (stored === "light") {
      html.classList.remove("dark");
      setIsDark(false);
    } else {
      html.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    const nextDark = !isDark;

    if (nextDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }

    localStorage.setItem("hexbank-theme", nextDark ? "dark" : "light");
    setIsDark(nextDark);
  };

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
      aria-label="Toggle theme"
    >
      <Sun
        className={`h-5 w-5 transition-all ${
          isDark ? "rotate-0 scale-100" : "rotate-90 scale-0"
        } text-gray-600`}
      />
      <Moon
        className={`absolute h-5 w-5 left-2 top-2 transition-all ${
          isDark ? "-rotate-90 scale-0" : "rotate-0 scale-100"
        } text-gray-600`}
      />
    </button>
  );
}
