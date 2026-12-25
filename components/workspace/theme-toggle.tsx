"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

// The label is switched with CSS because the server doesn't know the saved theme.
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex w-full items-center rounded-xl px-3 py-2.5 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex items-center gap-3 dark:hidden">
        <Moon className="h-4 w-4" />
        Dark mode
      </span>
      <span className="hidden items-center gap-3 dark:flex">
        <Sun className="h-4 w-4" />
        Light mode
      </span>
    </button>
  );
}
