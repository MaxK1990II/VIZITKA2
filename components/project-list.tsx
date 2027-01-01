import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react";
import type { SiteCopy } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locale";
import { CASEBOOK } from "@/lib/i18n/casebook";
import { ENGINEERING } from "@/lib/i18n/engineering";
import { GAZDOM } from "@/lib/i18n/gazdom";
import { SKYSTACK } from "@/lib/i18n/skystack";
import { POND } from "@/lib/i18n/pond";
import { ROBOT_TRAINER } from "@/lib/i18n/kodohvat";
import { TASK_LINKS } from "@/lib/i18n/task-links";
import { pressItem } from "@/lib/press";
import { OFFLINE } from "@/lib/i18n/offline";
import { OfflineCoverage } from "./offline-coverage";
import { PaintCell } from "./paint-cell";
import { MesWalkthrough } from "./mes-walkthrough";
import styles from "./project-list.module.css";

type ProjectProps = { copy: SiteCopy; locale: Locale };
const demos = [
  { id: "gazdom", number: "10", text: GAZDOM, poster: "/images/gazdom.jpg", width: 1080, height: 690 },
  { id: "skystack", number: "11", text: SKYSTACK, poster: "/images/skystack.webp", width: 1280, height: 800 },
  { id: "kodohvat", number: "12", text: ROBOT_TRAINER, poster: "/images/kodohvat.webp", width: 1280, height: 800 },
  { id: "pond", number: "13", text: POND, poster: "/images/pond.webp", width: 1280, height: 800 },
] as const;
const destinations = ["cat-case", "project-paint", "project-local", "project-offline", "project-mes", "project-dashboard", ...demos.map(demo => "project-" + demo.id)];

export function Expertise({ copy, locale }: ProjectProps) {
  const t = CASEBOOK[locale];
  const [cat, painting, local, orders, voice] = TASK_LINKS[locale];
  const links = [cat, painting, local, OFFLINE[locale].taskLink, orders, voice, ...demos.map(demo => demo.text[locale][0])];
  return <header className={styles.expertise}>
    <div className={styles.statement}>
      <p className={styles.kicker}>{copy.bentoProjectsTitle}</p>
      <h2 id="projects-title">{t.expertise}</h2>
      <p className={styles.lead}>{t.expertiseLead}</p>
    </div>
    <nav aria-labelledby="projects-title">
      {links.map((task, i) =>
        <a key={destinations[i]} href={"#" + destinations[i]} data-analytics-event="navigation_click"
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            const target = document.getElementById(destinations[i]);
            if (target instanceof HTMLDetailsElement) target.open = true;
          }}>
          <span>{task}</span><ArrowDownRight size={19} strokeWidth={1.6} aria-hidden="true" />
        </a>)}
    </nav>
  </header>;
}

type CaseId = keyof typeof CASEBOOK.ru.cases | "offline";

function CaseFields({ id, locale }: { id: CaseId; locale: Locale }) {
  const brief = CASEBOOK[locale];
  const [task, role] = id === "offline" ? [OFFLINE[locale].task, OFFLINE[locale].role] : brief.cases[id];
  return <dl className={styles.fields}>
    {[task, role].map((value, index) => <div key={brief.fields[index]}>
      <dt>{brief.fields[index]}</dt>
      <dd><p>{value}</p></dd>
    </div>)}
  </dl>;
}

function PaintProject({ locale }: { locale: Locale }) {
  const [paint] = ENGINEERING[locale];
  const text = CASEBOOK[locale];
  return <details id="project-paint" className={styles.paint} open>
    <summary>
      <span className={styles.overview}>
        <span className={styles.kicker}>02 / {paint.status}</span>
        <span className={styles.paintTitle}>{paint.title}</span>
        <span className={styles.outcome}>{paint.body}</span>
        <span className={styles.openLabel}>{text.paintDetails}<Plus size={18} aria-hidden="true"/></span>
      </span>
      <span className={styles.figure}>
        <PaintCell />
        <span>{text.paintCaption}</span>
      </span>
    </summary>
    <div className={styles.expanded}>
      <ol className={styles.milestones}>
        {text.paintStages.map((stage,i) => <li key={stage}><span aria-hidden="true">0{i+1}</span>{stage}</li>)}
      </ol>
      <CaseFields id="paint" locale={locale} />
    </div>
  </details>;
}

function DemoProject({ locale, demo }: { locale: Locale; demo: typeof demos[number] }) {
  const [, title, status, description, launch] = demo.text[locale];
  return <details id={"project-" + demo.id} className={styles.item} open>
    <summary>
      <span className={styles.num} aria-hidden="true">{demo.number}</span>
      <span className={styles.summary}><span className={styles.title}>{title}</span></span>
      <span className={styles.status}>{status}</span>
      <span className={styles.toggle}><Plus size={21} strokeWidth={1.6} aria-hidden="true" /></span>
    </summary>
    <a className={styles.demo} href={"/demos/" + demo.id + ".html"} hrefLang="ru" target="_blank"
      rel="noopener noreferrer" data-analytics-event="demo_launch">
      <span className={styles.overview}>
        <span className={styles.outcome}>{description}</span>
        <span className={styles.launch}>{launch}<ArrowUpRight size={19} aria-hidden="true" /></span>
      </span>
      {/* Keep the self-contained applications off the initial page load. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={demo.poster} width={demo.width} height={demo.height} loading="lazy" decoding="async" alt="" />
    </a>
  </details>;
}

export function ProjectList({ copy, locale }: ProjectProps) {
  const [, local, mes, inspection, techpark] = ENGINEERING[locale];
  const existing = (id: "cobots" | "dashboard") => {
    const project = copy.projects.find(p => p.id === id)!;
    return { id, title: project.title, status: copy.details.projectEvidence[id].status };
  };
  const offline = OFFLINE[locale];
  const cases = [local, { id: "offline" as const, title: offline.title, status: offline.status }, mes, existing("cobots"), existing("dashboard"), inspection, techpark];
  const t = CASEBOOK[locale];
  return <div className={styles.list}>
    <PaintProject locale={locale} />
    {cases.map(({ id, title, status }, i) => {
      const source = id === "cobots" ? copy.details.projectEvidence.cobots.sourceUrl :
        id === "local" ? pressItem("pravda-nn").href : undefined;
      return <details id={"project-" + id} key={id} className={styles.item} open={id === "mes" || id === "offline"}>
        <summary>
          <span className={styles.num} aria-hidden="true">0{i + 3}</span>
          <span className={styles.summary}>
            <span className={styles.title}>{title}</span>
            <span className={styles.outcome}>{id === "offline" ? offline.summary : t.cases[id][2]}</span>
          </span>
          <span className={styles.status} data-stage={id}>{status}</span>
          <span className={styles.toggle}><Plus size={21} strokeWidth={1.6} aria-hidden="true" /></span>
        </summary>
        <div className={styles.expanded}>
          <CaseFields id={id} locale={locale} />
          {id === "offline" && <OfflineCoverage copy={offline} />}
          {id === "mes" && <MesWalkthrough locale={locale} />}
          {source && <a href={source} target="_blank" rel="noopener noreferrer" data-analytics-event="project_source">
            {id === "local" ? copy.details.press.readArticle : copy.details.projectEvidence.cobots.sourceLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>}
        </div>
      </details>;
    })}
    {demos.map(demo => <DemoProject key={demo.id} locale={locale} demo={demo} />)}
  </div>;
}
