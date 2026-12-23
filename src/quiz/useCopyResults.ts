import { useEffect, useRef, useState } from "react";

export function useCopyResults(text: string) {
  const [copied, setCopied] = useState(false);
  const manualCopy = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access can be unavailable or denied by the browser.
      setCopied(false);
      manualCopy.current?.showModal();
    }
  }

  return { copy, copied, manualCopy };
}
