"use client";

import { ArrowDownRight, ArrowUpRight, Download, MapPin } from "lucide-react";
import { EngineeringArt } from "./engineering-art";
import { PortfolioHeader } from "./language-switcher";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LEAD } from "@/lib/i18n/lead";
import { PROFILE } from "@/lib/site-content";
import { PROFILE_FACTS } from "@/lib/profile-facts";
import styles from "./lead-hero.module.css";

const targets = ["cat-case", "project-local", "project-dashboard", "project-mes"];

function Metrics() {
  const { locale, copy } = useLocale();
  const facts = PROFILE_FACTS;
  const format = new Intl.NumberFormat(locale, { numberingSystem: "latn" });
  const impact = copy.details.caseStudy.metrics[0].value;
  const values = [
    <>{facts.yearsInIndustry}<em>+</em></>,
    <><em>&gt;</em>{impact.replace(/^>/, "")}</>,
    format.format(facts.developedPartTypes),
    <><em>&gt;</em>{format.format(facts.printedItems)}</>,
  ];
  return <dl className={styles.metrics}>
    {LEAD[locale].metrics.map((label, i) => <div key={label}>
      <dt>{label}</dt><dd dir="ltr">{values[i]}</dd>
    </div>)}
  </dl>;
}

export function LeadHero() {
  const { locale, copy } = useLocale();
  const t = LEAD[locale];
  const nav = copy.details.nav;
  return <div className={styles.top} id="profile">
    <div className={styles.frame}>
      <PortfolioHeader />
      <div className={styles.board}>
        <section className={styles.hero} aria-labelledby="lead-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE.photoSrc} alt={copy.photoAlt} width="682" height="1024" fetchPriority="high" className={styles.portrait} />
          <div className={styles.bio}>
            <p className={styles.location}><MapPin size={15} strokeWidth={1.8} />{t.geography}</p>
            <h1 id="lead-title" tabIndex={-1}>{copy.name}</h1>
            <p className={styles.role}>{t.role}</p>
            <p className={styles.summary}>{t.profile}</p>
            <div className={styles.buttons}>
              <a className={styles.primary} data-analytics-event="navigation_click" href="#projects">{t.view}<ArrowDownRight size={18}/></a>
              <a className={styles.download} download href="/files/maxim-kanochkin-profile-ru.pdf" data-analytics-event="profile_pdf">
                <Download size={16} />{t.resume} <span>PDF</span>
              </a>
            </div>
          </div>
        </section>
        <div className={styles.tiles}>
          {t.tiles.map((title, i) => <a key={targets[i]} className={styles.tile} href={"#" + targets[i]}
            data-analytics-event="navigation_click" onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              const target = document.getElementById(targets[i]);
              if (target instanceof HTMLDetailsElement) target.open = true;
            }}>
            <span className={styles.index} aria-hidden="true">0{i+1}<ArrowUpRight size={20} strokeWidth={1.5}/></span>
            <span className={styles.title}>{title}</span>
            <span className={styles.note}>{t.tileNotes[i]}</span>
            <EngineeringArt index={i} />
          </a>)}
        </div>
        <Metrics />
      </div>
      <nav className={styles.links} aria-label={nav.label}>
        <a data-analytics-event="navigation_click" href="#projects">{nav.projects}</a>
        <a data-analytics-event="navigation_click" href="#cobot-demo">{nav.demo}</a>
        <a data-analytics-event="navigation_click" href="#about">{t.career}</a>
        <a data-analytics-event="navigation_click" href="#publications">{t.press}</a>
      </nav>
    </div>
  </div>;
}
