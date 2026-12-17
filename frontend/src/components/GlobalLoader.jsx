import { useEffect, useState, useSyncExternalStore } from "react";
import { pendingRequests } from "../lib/api";

// Wait a beat before showing, so instant responses don't flash the bar.
const SHOW_AFTER_MS = 150;

/**
 * Thin gold progress bar along the top edge while at least one API request is in flight.
 * Non-blocking: no overlay, no animation of heavy SVG, and it never intercepts clicks, so the page stays usable.
 * Mount once, near the app root. (See .gm-progress in index.css.)
 */
export default function GlobalLoader() {
  const busy = useSyncExternalStore(pendingRequests.subscribe, () => pendingRequests.getSnapshot() > 0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!busy) return undefined;
    const t = setTimeout(() => setShown(true), SHOW_AFTER_MS);
    return () => { clearTimeout(t); setShown(false); };
  }, [busy]);

  if (!busy || !shown) return null;
  return (
    <div role="status" aria-live="polite" className="gm-progress">
      <span className="gm-progress-bar" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
