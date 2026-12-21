import { ArrowUpRight } from "lucide-react";
import type { PortfolioDetailsCopy } from "@/lib/i18n/portfolio-details";
import { CASEBOOK } from "@/lib/i18n/casebook";
import { PRESS_TOPICS, issueDate } from "@/lib/i18n/press";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { ACCELERATOR, PRESS_ITEMS, pressItem, type PressItem } from "@/lib/press";
import styles from "./press-highlights.module.css";

type PressProps = { copy: PortfolioDetailsCopy["press"]; locale: Locale };

const featured = [
  { id: "vm-cat", image: "cat-center.webp", credit: "«Время машин»" },
  { id: "zr-humanoid", image: "gaz-robots.webp", credit: "«Автозавод NN» / «За рулём»" },
  { id: "pravda-nn", image: "pravda-career.webp", credit: "«Нижегородская правда»" },
] as const;

export function Byline({ item, locale }: { item: PressItem; locale: Locale }) {
  return <div className={styles.byline}>
    <span lang="ru" dir="ltr">{item.source}</span>
    {item.date && <time dateTime={item.date}>{issueDate(item.date, locale)}</time>}
  </div>;
}

function SelectionGraphic() {
  const { selected, applications } = ACCELERATOR;
  return <div aria-hidden="true" className={styles.selection} dir="ltr">
    <svg viewBox="0 0 320 320" fill="none" stroke="currentColor">
      <circle cx="160" cy="160" r="155" opacity=".18" />
      <circle cx="160" cy="160" r="100" strokeDasharray="1 5" opacity=".43" />
      <circle cx="160" cy="160" r="87" opacity=".16" />
      <path d="M0 160h63m194 0h63M160 0v63m0 194v63" opacity=".37" />
      {Array.from({ length: applications }, (_, i) => (
        <g key={i} transform={"rotate(" + (i * 360 / applications) + " 160 160)"}>
          <path d={i < selected ? "M160 16v36" : "M160 25v27"}
            strokeWidth={i < selected ? 4 : 2} opacity={i < selected ? 1 : .25} />
          {i < selected && <circle cx="160" cy="9" r="1.3" fill="currentColor" />}
        </g>
      ))}
    </svg>
    <span>{selected}<small> / {applications}</small></span>
  </div>;
}

export function PressFeature({ copy, locale }: PressProps) {
  const item = pressItem("poligon");
  return <article className={styles.feature}>
    <a href={item.href} target="_blank" rel="noopener noreferrer" data-analytics-event="press_open">
      <div className={styles.featureBody}>
        <Byline item={item} locale={locale} />
        <h2>{PRESS_TOPICS[locale].poligon}</h2>
        <p>{locale === "ru" ? item.summary : CASEBOOK[locale].initiative}</p>
        <span className={styles.cta}>{copy.readArticle} <ArrowUpRight size={18} /></span>
      </div>
      <SelectionGraphic />
    </a>
  </article>;
}

export function PressHighlights({ copy, locale }: PressProps) {
  return <section id="publications" className={styles.press} aria-labelledby="publications-title" tabIndex={-1}>
    <div className={styles.head}>
      <h2 id="publications-title">{copy.title}</h2>
      <a href={localePath(locale) + "press/"} className={styles.all} data-analytics-event="press_open">
        {copy.all} <span>{PRESS_ITEMS.length}</span><ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </div>
    <PressFeature copy={copy} locale={locale} />
    <div className={styles.feed}>
      {featured.map(({id, image, credit}) => {
        const item = pressItem(id);
        return <article key={id} className={styles.card}>
          <a href={item.href} target="_blank" rel="noopener noreferrer" data-analytics-event="press_open">
            <div className={styles.preview}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={"/images/press/" + image} alt="" width={960} height={600} loading="lazy" decoding="async" />
              <span lang="ru" dir="ltr">{credit}</span>
            </div>
            <div className={styles.cardBody}>
              <Byline item={item} locale={locale} />
              <h3>{locale === "ru" ? item.title : PRESS_TOPICS[locale][id]}</h3>
              <span className={styles.cta}>{copy.readArticle} <ArrowUpRight size={17} aria-hidden="true" /></span>
            </div>
          </a>
        </article>;
      })}
    </div>
  </section>;
}
