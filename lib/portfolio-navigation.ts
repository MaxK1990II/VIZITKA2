import type { ScenePhase } from "./site-content";

export const IMPLODE_MS = 700;
export const BURST_MS = 850;
export const TRANSITION_MS = IMPLODE_MS + BURST_MS;

/** The return uses the same particle paths, traversed in reverse. */
export function particleProgress(phase: ScenePhase, elapsed: number) {
  const ms = Math.max(0, elapsed);
  if (phase === "reform") {
    if (ms < BURST_MS) return { burst: 1 - ms / BURST_MS, pull: 0 };
    return { burst: 0, pull: Math.max(0, (TRANSITION_MS - ms) / IMPLODE_MS) };
  }
  return {
    burst: phase === "burst" ? Math.min(1, Math.max(.001, ms / BURST_MS)) : 0,
    pull: phase === "implode" ? Math.min(1, ms / IMPLODE_MS) : 0,
  };
}

export const PROFILE_ANCHORS = [
  "profile", "projects", "cat-case", "project-paint", "project-local", "project-offline", "project-mes",
  "project-cobots", "project-dashboard", "project-inspection", "project-techpark", "project-gazdom",
  "project-skystack", "project-kodohvat", "project-pond", "cobot-demo", "about", "contact", "publications",
] as const;

export function profileAnchor(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  return (PROFILE_ANCHORS as readonly string[]).includes(id) ? id : null;
}

/** Explicit links win over session history, including the manual replay link. */
export function shouldShowIntro(hash: string, referrer: string, reducedMotion: boolean, viewed: boolean) {
  if (hash) return hash === "#intro";
  return !reducedMotion && !viewed && !/^https?:\/\/([a-z0-9-]+\.)*hh\.ru\//i.test(referrer);
}
