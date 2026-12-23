import { Theme } from "@/quiz/theme";
import { IconName, PixelIcon } from "../shared/PixelIcon";

export type ThemeControls = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const modes = [
  { mode: Theme.Light, label: "Light mode", icon: IconName.Sun },
  { mode: Theme.Dark, label: "Dark mode", icon: IconName.Moon },
];

export function ThemeButtons({ theme, setTheme }: ThemeControls) {
  return (
    <div className="theme-buttons flex gap-0.5" role="group" aria-label="Appearance">
      {modes.map(({ mode, label, icon }) => (
        <button
          key={mode}
          className="toolbar-button"
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={mode === theme}
          onClick={() => setTheme(mode)}
        >
          <PixelIcon name={icon} />
        </button>
      ))}
    </div>
  );
}
