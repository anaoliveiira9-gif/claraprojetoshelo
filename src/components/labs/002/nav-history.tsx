"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// How many NOVA screens this document has shown. `history.length` can't
// answer "is there an in-app screen to go back to?" — a fresh tab already
// counts its blank start page — so the layout tracks it here instead.
let screensSeen = 0;
let lastPathname: string | null = null;

export function NovaNavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    // Count real route changes only (effects can re-run for the same path).
    if (pathname === lastPathname) return;
    lastPathname = pathname;
    screensSeen += 1;
  }, [pathname]);
  return null;
}

/** True once the visitor has moved between NOVA screens in this tab. */
export function hasInAppHistory() {
  return screensSeen > 1;
}
