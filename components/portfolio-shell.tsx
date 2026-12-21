"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { IntroHero } from "@/components/intro-hero";
import { BentoProfileHub } from "@/components/bento-profile-hub";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import type { ScenePhase } from "@/lib/site-content";
import type { Locale } from "@/lib/i18n/locale";
import type { SiteCopy } from "@/lib/i18n/content";
import { AnalyticsBootstrap, PortfolioAnalytics } from "@/components/portfolio-analytics";
import { IMPLODE_MS, TRANSITION_MS, shouldShowIntro } from "@/lib/portfolio-navigation";
import styles from "./intro-hero.module.css";

const VIEWED = "portfolio-viewed";

function visitIntro() {
  let viewed = false;
  try { viewed = !!sessionStorage.getItem(VIEWED); } catch { /* Storage is optional. */ }
  return shouldShowIntro(location.hash, document.referrer, matchMedia("(prefers-reduced-motion: reduce)").matches, viewed);
}

function PortfolioShellInner({ locale }: { locale: Locale }) {
  const [phase, setPhase] = useState<ScenePhase | null>(null);
  const [returnStart, setReturnStart] = useState<number>();
  const [reveal, setReveal] = useState(false);
  const timers = useRef<number[]>([]);
  const profile = useRef<HTMLDivElement>(null);
  const active = phase !== null && phase !== "nebula";

  const cancel = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const showProfile = useCallback((focus = true) => {
    cancel();
    // Keep the intro in history so the browser Back action can replay the return.
    if (location.hash === "#intro") history.pushState(history.state, "", "#profile");
    try { sessionStorage.setItem(VIEWED, "1"); } catch { /* Storage is optional. */ }
    setPhase("nebula");
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target instanceof HTMLDetailsElement) target.open = true;
    if (focus) {
      requestAnimationFrame(() => {
        if (!target || target.id === "profile") {
          window.scrollTo({ top: 0, behavior: "instant" });
          document.getElementById("lead-title")?.focus({ preventScroll: true });
        } else {
          target.scrollIntoView({ behavior: "instant" });
        }
      });
    }
  }, [cancel]);

  useEffect(() => {
    const navigate = (initial = false) => {
      cancel();
      setReveal(false);
      if (initial ? visitIntro() : location.hash === "#intro") {
        const finish = () => {
          timers.current = [];
          window.scrollTo({ top: 0, behavior: "instant" });
          setReturnStart(undefined);
          setPhase("intro");
        };
        if (initial || matchMedia("(prefers-reduced-motion: reduce)").matches) {
          finish();
        } else {
          // Keep the current scroll position until the outgoing page is covered.
          setReturnStart(performance.now());
          setPhase("reform");
          timers.current.push(window.setTimeout(finish, TRANSITION_MS));
        }
      } else {
        showProfile(!initial && !!document.getElementById("intro"));
      }
    };
    const onHashChange = () => navigate();
    navigate(true);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancel();
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [cancel, showProfile]);

  useEffect(() => {
    profile.current?.toggleAttribute("inert", active);
  }, [active]);

  const explore = useCallback(() => {
    if (phase !== "intro" || timers.current.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showProfile();
      return;
    }
    if (!location.hash) history.replaceState(history.state, "", "#intro");
    setPhase("implode");
    timers.current.push(
      window.setTimeout(() => setPhase("burst"), IMPLODE_MS),
      window.setTimeout(() => setReveal(true), IMPLODE_MS + 330),
      window.setTimeout(showProfile, TRANSITION_MS),
    );
  }, [phase, showProfile]);

  return <>
    <div ref={profile} className={phase === null ? styles.pending : undefined}
      aria-hidden={active || undefined} data-reveal={reveal || undefined} data-leaving={phase === "reform" || undefined}>
      <BentoProfileHub />
    </div>
    {active && <IntroHero phase={phase} returnStart={returnStart} onExplore={explore} onSkip={showProfile} />}
    {phase === "nebula" && <PortfolioAnalytics locale={locale} />}
  </>;
}

export function PortfolioShell({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  return (
    <LocaleProvider locale={locale} copy={copy}>
      <MotionConfig reducedMotion="user">
        <AnalyticsBootstrap locale={locale} />
        <PortfolioShellInner locale={locale} />
      </MotionConfig>
    </LocaleProvider>
  );
}
