import { Theme } from "@/quiz/theme";
import { useTheme } from "@/quiz/useTheme";
import { IconName, PixelIcon } from "../shared/PixelIcon";

type ThemeAction = { target: Theme; icon: IconName };

const actions: Record<Theme, ThemeAction> = {
  [Theme.Light]: { target: Theme.Dark, icon: IconName.Moon },
  [Theme.Dark]: { target: Theme.Light, icon: IconName.Sun },
};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { target, icon } = actions[theme];

  return (
    <button
      type="button"
      className="toolbar-button aria-pressed:text-ochre"
      aria-label="Dark mode"
      aria-pressed={theme === Theme.Dark}
      title={`Switch to ${target} mode`}
      onClick={() => setTheme(target)}
    >
      <PixelIcon name={icon} />
    </button>
  );
}
