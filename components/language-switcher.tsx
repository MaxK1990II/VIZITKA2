"use client";

import { useEffect, useState } from "react";
import { profileAnchor } from "@/lib/portfolio-navigation";
import { LOCALES, LOCALE_META, localePath } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/locale-provider";

import { ArrowUpRight, Orbit } from "lucide-react";
import { LEAD } from "@/lib/i18n/lead";
import styles from "./portfolio-header.module.css";

export function PortfolioHeader({ intro = false }: { intro?: boolean }) {
  const { locale, copy } = useLocale();
  const t = LEAD[locale];
  const [anchor, setAnchor] = useState("profile");
  useEffect(() => {
    if (intro) return;
    function syncAnchor() {
      setAnchor(profileAnchor(location.hash) ?? "profile");
    }
    syncAnchor();
    window.addEventListener("hashchange", syncAnchor);
    return () => window.removeEventListener("hashchange", syncAnchor);
  }, [intro]);
  return <header className={styles.header}>
    <a className={styles.logo} href={intro ? "#profile" : "#intro"}
      aria-label={intro ? t.direct : t.intro} title={intro ? copy.name : t.intro}>
      <svg width="53" height="30" viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <path d="M3 29V4l13 16L29 4v25M39 4v25m1-11L57 4M46 14l14 15" stroke="currentColor" strokeWidth="4.2" strokeLinejoin="round"/>
        <path d="M1 33h11" stroke="var(--signal)" strokeWidth="2"/>
      </svg>
      {!intro && <Orbit size={17} strokeWidth={1.4} />}
    </a>
    <nav dir="ltr" aria-label={copy.languageSwitcherAria} className={styles.languages}>
      {LOCALES.map(code => {
        const { label, nativeName, htmlLang } = LOCALE_META[code];
        return <a key={code} href={localePath(code) + "#" + (intro ? "intro" : anchor)}
          hrefLang={htmlLang} lang={htmlLang} aria-current={locale === code ? "page" : undefined}
          title={nativeName} aria-label={nativeName}
          onClick={event => { if (locale === code) event.preventDefault(); }}>{label}</a>;
      })}
    </nav>
    <a className={styles.action} href={intro ? "#profile" : "#contact"} data-analytics-event="navigation_click">
      {intro ? t.direct : t.connect}<ArrowUpRight size={17} strokeWidth={1.65}/>
    </a>
  </header>;
}
