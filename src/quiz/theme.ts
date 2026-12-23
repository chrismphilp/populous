import { StorageKey } from "./storageKey";

export enum Theme {
  Light = "light",
  Dark = "dark",
}

// Apply a saved night sky before the browser paints the server-rendered page.
export const initialThemeScript = `
  try {
    if (localStorage.getItem("${StorageKey.Theme}") === "${Theme.Dark}") {
      document.documentElement.dataset.theme = "${Theme.Dark}";
    }
  } catch {}
`;
