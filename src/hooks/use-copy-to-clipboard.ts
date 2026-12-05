"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copies text to the clipboard and remembers which item was copied for `resetMs`,
 * so the UI can show a transient "Copied" state. Falls back to a hidden textarea
 * when the async Clipboard API is unavailable (non-secure contexts, older browsers).
 */
export function useCopyToClipboard(resetMs = 2200) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = useCallback(
    async (text: string, key: string) => {
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }

      if (!ok) {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
        document.body.removeChild(textarea);
      }

      if (!ok) return false;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setCopiedKey(key);
      timeoutRef.current = setTimeout(() => setCopiedKey(null), resetMs);
      return true;
    },
    [resetMs]
  );

  return { copiedKey, copy };
}
