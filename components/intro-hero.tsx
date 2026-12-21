"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { useDeviceProfile } from "@/hooks/use-device-profile";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LEAD } from "@/lib/i18n/lead";
import type { ScenePhase } from "@/lib/site-content";
import { PortfolioHeader } from "./language-switcher";
import styles from "./intro-hero.module.css";

const UniverseBackgroundThree = dynamic(
  () => import("./universe-background-three").then(m => m.UniverseBackgroundThree),
  { ssr: false },
);

type IntroHeroProps = {
  phase: ScenePhase;
  returnStart?: number;
  onExplore: () => void;
  onSkip: () => void;
};

export function IntroHero({ phase, returnStart, onExplore, onSkip }: IntroHeroProps) {
  const { copy, locale } = useLocale();
  const { isMobile } = useDeviceProfile();
  const t = LEAD[locale];
  const root = useRef<HTMLElement>(null);
  const foreground = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const wheel = useRef({ total: 0, last: 0 });
  const swipeY = useRef<number | null>(null);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    foreground.current?.toggleAttribute("inert", phase !== "intro");
  }, [phase]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") return onSkip();
      if ((event.target as Element)?.closest("a,button")) return;
      const pane = root.current;
      if (event.key !== "Enter" && pane && pane.scrollHeight > pane.clientHeight) return;
      if (["Enter", " ", "PageDown", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        onExplore();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onExplore, onSkip]);

  return <section ref={root} id="intro" tabIndex={-1} role="dialog" aria-modal="true"
    aria-label={copy.introLabel} className={styles.stage} data-phase={phase}
    onClick={event => {
      // Native click covers both a short tap and the primary mouse button.
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey
        || event.shiftKey || event.altKey || (event.target as Element).closest("a,button")) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) return;
      onExplore();
    }}
    onWheel={event => {
      const pane = event.currentTarget;
      if (event.ctrlKey || pane.scrollHeight > pane.clientHeight) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pane.clientHeight : 1;
      if (event.timeStamp - wheel.current.last > 200 || event.deltaY < 0) wheel.current.total = 0;
      wheel.current.last = event.timeStamp;
      wheel.current.total += Math.max(0, event.deltaY * unit);
      if (wheel.current.total >= 30) onExplore();
    }}
    onTouchStart={event => {
      swipeY.current = event.touches.length === 1 && !(event.target as Element).closest("a,button")
        ? event.touches[0].clientY : null;
    }}
    onTouchCancel={() => { swipeY.current = null; }}
    onTouchEnd={event => {
      if (swipeY.current != null && swipeY.current - event.changedTouches[0].clientY > 52
        && event.currentTarget.scrollHeight <= event.currentTarget.clientHeight) onExplore();
      swipeY.current = null;
    }}>
    <div className={styles.backdrop} data-ready={ready} aria-hidden="true">
      <UniverseBackgroundThree mode={isMobile ? "mobile" : "desktop"} phase={phase} returnStart={returnStart} onReady={setReady} />
    </div>
    <div ref={foreground} className={styles.foreground}>
      <PortfolioHeader intro />
      <div className={styles.identity}>
        <p className={styles.label}>{copy.introLabel}</p>
        <h2>{copy.name}</h2>
        <p className={styles.role}>{t.role}</p>
        <div className={styles.topics}>
          {t.disciplines.map(topic => <span key={topic}>{topic}</span>)}
        </div>
      </div>
      <div className={styles.controls}>
        <a href="/files/maxim-kanochkin-profile-ru.pdf" download><Download size={17} />{t.resume} PDF</a>
        <button data-explore type="button" onClick={onExplore}>
          {copy.introHint}<span><ArrowDown size={19} strokeWidth={1.8}/></span>
        </button>
        <a href="#contact">{t.connect}<ArrowUpRight size={17}/></a>
      </div>
    </div>
  </section>;
}
