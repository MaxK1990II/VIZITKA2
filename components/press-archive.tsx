import { ArrowUpRight, ArrowUp } from "lucide-react";
import { PressJsonLd } from "./press-json-ld";
import { Byline, PressFeature } from "./press-highlights";
import { getSiteCopy } from "@/lib/i18n/content";
import { PRESS_TOPICS } from "@/lib/i18n/press";
import { LOCALES, LOCALE_META, localePath, type Locale } from "@/lib/i18n/locale";
import { PRESS_ITEMS } from "@/lib/press";
import styles from "./press-highlights.module.css";
import header from "./portfolio-header.module.css";

export function PressArchive({ locale }: { locale: Locale }) {
  const copy = getSiteCopy(locale);
  const t = copy.details.press;
  const back = localePath(locale) + "#publications";
  return <main className={styles.archive} id="press">
    <PressJsonLd locale={locale} />
    <header className={header.header}>
      <a href={back} className={styles.back}><span aria-hidden="true">←</span>{copy.name}</a>
      <nav dir="ltr" aria-label={copy.languageSwitcherAria} className={header.languages}>
        {LOCALES.map(code => {
          const meta = LOCALE_META[code];
          return <a key={code} href={localePath(code) + "press/"} lang={meta.htmlLang} hrefLang={meta.htmlLang}
            aria-label={meta.nativeName} title={meta.nativeName} aria-current={locale === code ? "page" : undefined}>
            {meta.label}
          </a>;
        })}
      </nav>
      <a className={header.action} href={localePath(locale) + "#contact"}>{copy.details.nav.contact} <ArrowUpRight size={16}/></a>
    </header>
    <div className={styles.masthead}>
      <h1>{t.title}</h1>
      <p>{t.description}</p>
    </div>
    <PressFeature locale={locale} copy={t} />
    <ol className={styles.archiveList}>
      {PRESS_ITEMS.filter(item => item.id !== "poligon").map(item =>
        <li key={item.id} id={item.id}>
          <a href={item.href} rel="noopener noreferrer" target="_blank">
            <Byline item={item} locale={locale} />
            <div className={styles.article}>
              {locale === "ru" ? <>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
              </> : <>
                <h2>{PRESS_TOPICS[locale][item.id]}</h2>
                <p lang="ru" dir="ltr">{item.title}</p>
              </>}
            </div>
            <ArrowUpRight aria-hidden="true" size={23} strokeWidth={1.6} />
          </a>
        </li>)}
    </ol>
    <footer className={styles.bottom}>
      <a className={styles.back} href={back}><span aria-hidden="true">←</span>{copy.name}</a>
      <a href="#press" aria-label={t.title}><ArrowUp size={22} /></a>
    </footer>
  </main>;
}
