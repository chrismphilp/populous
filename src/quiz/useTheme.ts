import { useSyncExternalStore } from "react";
import { StorageKey } from "./storageKey";
import { Theme } from "./theme";

export function currentTheme() {
  if (document.documentElement.dataset.theme === Theme.Dark) return Theme.Dark;
  return Theme.Light;
}

export function subscribeToTheme(listener: () => void) {
  function sync(event: StorageEvent) {
    if (event.key && event.key !== StorageKey.Theme) return;
    document.documentElement.dataset.theme = event.newValue ?? Theme.Light;
    listener();
  }

  window.addEventListener("storage", sync);
  window.addEventListener(StorageKey.Theme, listener);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(StorageKey.Theme, listener);
  };
}

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(StorageKey.Theme));
  try {
    localStorage.setItem(StorageKey.Theme, theme);
  } catch {
    // The choice still applies for this visit if storage is unavailable.
  }
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, () => Theme.Light);
  return { theme, setTheme };
}
