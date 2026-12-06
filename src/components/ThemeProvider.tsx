"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "day" | "night";

interface ThemeContextValue {
  theme: ThemeMode;
  isNight: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "day",
  isNight: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "ud-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("day");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "night" || saved === "day") {
        setThemeState(saved);
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.setAttribute("data-theme", "day");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "day");
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    document.documentElement.setAttribute("data-theme", mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
  };

  const toggleTheme = () => {
    setTheme(theme === "night" ? "day" : "night");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isNight: theme === "night",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
