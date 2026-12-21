"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "makn-theme";
type ThemeMode = "light" | "dark";

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let initial: ThemeMode = "light";
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        initial = saved;
      } else if (document.documentElement.classList.contains("dark")) {
        initial = "dark";
      }
    } catch {
      // ignore storage restriction
    }
    document.documentElement.classList.toggle("dark", initial === "dark");
    setThemeState(initial);
    setMounted(true);
  }, []);

  const applyTheme = useCallback((nextTheme: ThemeMode) => {
    const resolved: ThemeMode = nextTheme === "dark" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", resolved === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, resolved);
    } catch {
      // ignore
    }
    setThemeState(resolved);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === "dark" ? "light" : "dark");
  }, [theme, applyTheme]);

  return {
    theme,
    isDark: mounted && theme === "dark",
    mounted,
    setTheme: applyTheme,
    toggleTheme,
  };
}
