import { useEffect, useState } from "react";
import { ThemeContext } from "./themeContext.js";

const STORAGE_KEY = "half-light-theme";

const THEMES = {
  DAYLIGHT: "daylight",
  AFTERGLOW: "afterglow",
};

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);

    if (
      savedTheme === THEMES.DAYLIGHT ||
      savedTheme === THEMES.AFTERGLOW
    ) {
      return savedTheme;
    }
  } catch {
    // Storage may be unavailable.
  }

  return THEMES.DAYLIGHT;
}

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  const isAfterglow = theme === THEMES.AFTERGLOW;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Theme switching remains available without storage.
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((current) =>
      current === THEMES.DAYLIGHT
        ? THEMES.AFTERGLOW
        : THEMES.DAYLIGHT
    );
  }

  function changeTheme(nextTheme) {
    if (
      nextTheme === THEMES.DAYLIGHT ||
      nextTheme === THEMES.AFTERGLOW
    ) {
      setTheme(nextTheme);
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isAfterglow,
        toggleTheme,
        changeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}