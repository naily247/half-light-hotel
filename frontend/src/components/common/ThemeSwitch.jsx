import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/themeContext.js";

import "../../styles/themeSwitch.css";

export default function ThemeSwitch() {
  const { isAfterglow, toggleTheme } = useTheme();

  const nextTheme = isAfterglow
    ? "Daylight"
    : "Afterglow";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isAfterglow}
      aria-label="Afterglow theme"
      title={`Switch to ${nextTheme}`}
      onClick={toggleTheme}
      className={[
        "hl-theme-switch",
        isAfterglow
          ? "hl-theme-switch--afterglow"
          : "hl-theme-switch--daylight",
      ].join(" ")}
    >
      <span
        className="hl-theme-switch__track"
        aria-hidden="true"
      >
        <span className="hl-theme-switch__thumb" />

        <span
          className="
            hl-theme-switch__icon
            hl-theme-switch__sun
          "
        >
          <Sun
            size={17}
            strokeWidth={1.5}
          />
        </span>

        <span
          className="
            hl-theme-switch__icon
            hl-theme-switch__moon
          "
        >
          <Moon
            size={16}
            strokeWidth={1.5}
          />
        </span>
      </span>
    </button>
  );
}