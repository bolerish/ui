import type { AnyRouter } from "@tanstack/react-router";

const maxTimedRetries = 6;

/**
 * Loads the modules that hydrate the prerendered page. Until they load, hydration waits, so the
 * prerendered text stays readable and its links navigate natively.
 */
export async function loadPrerenderedPage(router: AnyRouter, loadModules: () => Promise<unknown>) {
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  // A page that is itself the result of a reload never reloads again, so a missing file cannot loop.
  const canReload = navigation !== undefined && navigation.type !== "reload";

  for (let attempt = 0; ; attempt++) {
    try {
      await loadModules();
      if (attempt > 0) keepScrollPosition(router);
      return;
    } catch (error) {
      if (attempt === 0) console.error(error);
    }
    // Chromium, and WebKit for nested imports, remember a failed import until the page reloads.
    if (canReload && (await isPageReachable()) && !isReaderEditing()) {
      window.location.reload();
      return new Promise<never>(() => {});
    }
    await waitForRetry(attempt);
  }
}

/** A 404 counts as reachable: after a deployment, only a reload gets the new file names. */
async function isPageReachable() {
  const urls = new Set([window.location.href]);
  for (const { name } of performance.getEntriesByType("resource")) {
    if (name.startsWith(`${window.location.origin}/assets/`)) urls.add(name);
  }
  // WebKit omits failed requests from the resource entries, but Vite leaves their preload links.
  for (const link of document.querySelectorAll<HTMLLinkElement>("link[rel=modulepreload]")) {
    urls.add(link.href);
  }
  try {
    const reachable = await Promise.all(
      Array.from(urls, async (url) => {
        const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        await response.arrayBuffer();
        return response.status < 500;
      }),
    );
    return reachable.every(Boolean);
  } catch {
    return false;
  }
}

function isReaderEditing() {
  if (window.getSelection()?.type === "Range") return true;
  // :read-write leaves out checkboxes and similar inputs, whose value is not typed text.
  const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "input:read-write, textarea:read-write",
  );
  return Array.from(fields).some(
    (field) => field === document.activeElement || field.value !== field.defaultValue,
  );
}

/** The router scrolls to the top on its first render, but the reader may be well into the page. */
function keepScrollPosition(router: AnyRouter) {
  const { scrollX, scrollY } = window;
  const unsubscribe = router.subscribe("onRendered", () => {
    unsubscribe();
    window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
  });
}

/** Backs off for about a minute, then retries only when the browser reports a new connection. */
function waitForRetry(attempt: number) {
  return new Promise<void>((resolve) => {
    window.addEventListener("online", () => resolve(), { once: true });
    if (attempt < maxTimedRetries) setTimeout(resolve, 1000 * 2 ** attempt);
  });
}
