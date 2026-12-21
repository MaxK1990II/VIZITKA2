"use client";

import { useState } from "react";
import { ArrowUp, Contact, Download, Orbit } from "lucide-react";
import { PROFILE } from "@/lib/site-content";
import { downloadVCard, saveContact } from "@/lib/vcard";
import { ConnectQr } from "@/components/connect-qr";
import { SharePageButton } from "@/components/share-page-button";
import { DemoShowcase } from "@/components/demo-showcase";
import { COBOT_DEMO } from "@/lib/cobot-demo";
import { useLocale } from "@/lib/i18n/locale-provider";
import { LEAD } from "@/lib/i18n/lead";
import { CAREER } from "@/lib/i18n/career";
import { LeadHero } from "@/components/lead-hero";
import { CatCaseStudy } from "@/components/cat-case-study";
import { PressHighlights } from "@/components/press-highlights";
import { ProjectList, Expertise } from "@/components/project-list";
import contactStyles from "./contact-card.module.css";
import styles from "./portfolio.module.css";

function ConnectChannelIcon({
  id,
}: {
  id: "email" | "telegram" | "vk" | "max" | "wechat" | "github";
}) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (id === "github") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85.01 1.71.12 2.51.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .26.18.58.69.48A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
      </svg>
    );
  }

  if (id === "email") {
    return (
      <svg {...common}>
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M4 7.5 12 13l8-5.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === "telegram") {
    return (
      <svg {...common}>
        <path
          d="M21.5 4.5 2.8 11.7c-.9.35-.9 1.62.05 1.92l4.55 1.45 1.75 5.35c.28.86 1.4 1.05 1.95.32l2.55-3.35 4.85 3.55c.75.55 1.8.15 2.05-.75L22.7 5.7c.28-.98-.62-1.85-1.2-1.2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (id === "vk") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14c5.6 0 6.93-1.33 6.93-6.93V8.93C22 3.33 20.67 2 15.07 2Zm3.01 14.62h-1.46c-.55 0-.72-.44-1.71-1.45-.86-.84-1.24-.95-1.45-.95-.3 0-.38.08-.38.49v1.33c0 .36-.11.58-1.07.58-1.58 0-3.33-.96-4.56-2.74-1.85-2.7-2.36-4.73-2.36-5.15 0-.21.08-.4.49-.4h1.46c.37 0 .5.17.65.56.72 2.1 1.94 3.94 2.44 3.94.19 0 .27-.09.27-.56V9.86c-.06-.98-.58-1.06-.58-1.41 0-.17.14-.34.37-.34h2.29c.31 0 .42.17.42.53v2.86c0 .31.14.42.22.42.19 0 .35-.11.7-.46 1.08-1.21 1.85-3.08 1.85-3.08.1-.22.27-.4.64-.4h1.46c.44 0 .53.23.44.53-.18.84-1.94 3.32-1.94 3.32-.16.25-.21.37 0 .65.15.21.64.63 1 1.02.63.7 1.12 1.29 1.25 1.7.13.4-.07.61-.48.61Z" />
      </svg>
    );
  }

  if (id === "wechat") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M9.5 4.2c-3.7 0-6.7 2.5-6.7 5.6 0 1.8 1.1 3.4 2.8 4.4l-.5 1.9 2.2-1.1c.6.2 1.3.3 2 .3.2 0 .5 0 .7-.1-.2-.5-.3-1-.3-1.6 0-3.1 3-5.6 6.7-5.6.3 0 .6 0 .9.1C16.5 5.7 13.3 4.2 9.5 4.2Zm-2.2 3.3c.5 0 .8.4.8.8s-.4.8-.8.8-.8-.4-.8-.8.4-.8.8-.8Zm4.2 0c.5 0 .8.4.8.8s-.4.8-.8.8-.8-.4-.8-.8.3-.8.8-.8Z" />
        <path d="M19.8 14.1c0-2.6-2.6-4.7-5.7-4.7s-5.7 2.1-5.7 4.7 2.6 4.7 5.7 4.7c.5 0 1.1-.1 1.6-.2l1.9.9-.4-1.6c1.5-.9 2.6-2.2 2.6-3.8Zm-7.5-.8c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6Zm3.6 0c-.3 0-.6-.3-.6-.6s.3-.6.6-.6.6.3.6.6-.3.6-.6.6Z" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect
        x="3.25"
        y="3.25"
        width="17.5"
        height="17.5"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7.1 15.4V8.7l2.55 4.35L12.2 8.7v6.7"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.55 8.7h2.2M15.65 8.7v6.7"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function openWeChatContact() {
  const id = PROFILE.wechatId;
  try {
    await navigator.clipboard.writeText(id);
  } catch {
    // clipboard may be blocked — still try deep link
  }

  // WeChat не даёт стабильный https-профиль по ID; deep-link работает
  // только если приложение установлено и ОС не блокирует схему.
  window.location.href = PROFILE.wechatDeepLink;
}

function BentoConnectTile() {
  const { copy } = useLocale();
  const [wechatHint, setWechatHint] = useState(false);

  const connectChips = [
    {
      id: "github" as const,
      label: "GitHub",
      href: () => PROFILE.githubUrl,
      external: true,
    },
    {
      id: "max" as const,
      label: "MAX",
      href: () => PROFILE.maxUrl,
      external: true,
    },
    {
      id: "vk" as const,
      label: copy.vkLabel,
      href: () => PROFILE.vkUrl,
      external: true,
    },
  ] as const;

  const handleWeChat = async () => {
    await openWeChatContact();
    setWechatHint(true);
    window.setTimeout(() => setWechatHint(false), 2600);
  };

  return (
    <article
      className={`bento-tile bento-tile-connect ${contactStyles.card}`}
    >
      <div className={contactStyles.body}>
        <div className={contactStyles.main}>
          <header className="bento-connect-head">
            <h2 className="bento-tile-title">{copy.bentoConnectTitle}</h2>
            <p className="bento-tile-desc">{copy.connectBlurb}</p>
          </header>
          <a className="bento-connect-link" href={`https://t.me/${PROFILE.telegram.replace("@", "")}`} target="_blank" rel="noreferrer" data-analytics-event="contact_click" data-analytics-channel="telegram">
            <span className="bento-connect-link-icon"><ConnectChannelIcon id="telegram" /></span>
            <span className="bento-connect-link-text"><span className="bento-connect-link-label">Telegram</span><bdi dir="ltr" className="bento-connect-link-value">{PROFILE.telegram}</bdi></span>
          </a>
          <a className="bento-connect-link" href={`mailto:${PROFILE.emailPersonal}`} data-analytics-event="contact_click" data-analytics-channel="email">
            <span className="bento-connect-link-icon"><ConnectChannelIcon id="email" /></span>
            <span className="bento-connect-link-text"><span className="bento-connect-link-label">{copy.emailLabel}</span><bdi dir="ltr" className="bento-connect-link-value">{PROFILE.emailPersonal}</bdi></span>
          </a>
          <a className={contactStyles.document} href="/files/maxim-kanochkin-profile-ru.pdf" download data-analytics-event="profile_pdf">
            <Download size={24} strokeWidth={1.5} aria-hidden="true" />
            <span className={contactStyles.documentText}>
              <span className={contactStyles.documentTitle}>{copy.details.contact.profilePdf}</span>
              <span className={contactStyles.note}>{copy.details.contact.pdfNote}</span>
            </span>
          </a>
          <div className={styles.saveRow}>
            <button type="button" data-analytics-event="contact_save" onClick={() => saveContact().catch(() => downloadVCard())}>
              <Contact size={18} />{copy.bentoSaveContact}
            </button>
            <SharePageButton />
          </div>
        </div>
        <figure className={contactStyles.qr}>
          <figcaption>{copy.bentoSaveContact}</figcaption>
          <ConnectQr />
        </figure>
      </div>

      <footer className={contactStyles.footer}>
        <nav
          className={`bento-connect-secondary ${contactStyles.channels}`}
          aria-label={copy.contactsSecondaryAria}
        >
          {connectChips.map((channel) => (
            <a
              key={channel.id}
              href={channel.href()}
              className="bento-connect-chip"
              data-analytics-event="contact_click"
              data-analytics-channel={channel.id}
              aria-label={channel.label}
              title={channel.label}
              {...(channel.external
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
            >
              <ConnectChannelIcon id={channel.id} />
              <span className={contactStyles.channelLabel}>{channel.label}</span>
            </a>
          ))}

          <button
            type="button"
            className="bento-connect-chip"
            onClick={handleWeChat}
            data-analytics-event="contact_click"
            data-analytics-channel="wechat"
            aria-label={copy.wechatAria}
            title="WeChat"
          >
            <ConnectChannelIcon id="wechat" />
            <span className={contactStyles.channelLabel}>WeChat</span>
          </button>

        </nav>
        {wechatHint ? (
          <p className="bento-connect-toast" role="status">
            {copy.wechatToast}
          </p>
        ) : null}
      </footer>
    </article>
  );
}

function Career() {
  const { copy, locale } = useLocale();
  const t = LEAD[locale];
  const { notes, awards } = CAREER[locale];
  const mentoring = copy.projects.find(p => p.id === "judging");
  return <section id="about" className={styles.career} aria-labelledby="career-title">
    <header className={styles.careerIntro}>
      <h2 id="career-title" className={styles.heading}>{t.career}</h2>
      <p>{t.team}</p>
      {mentoring && <p>{mentoring.summary}</p>}
    </header>
    <ol className={styles.timeline}>
      {t.path.map((item, i) => <li key={item}>
        <time>{[2013, 2017, 2024, 2026][i]}</time>
        <div>
          <h3>{item}</h3>
          <p>{notes[i]}</p>
        </div>
      </li>)}
    </ol>
    <ul className={styles.awards}>
      {awards.map(({ place, project }, i) => <li key={place}>
        <div className={styles.placing}><strong>{place}</strong><time>{[2022, 2026][i]}</time></div>
        <p>{project}</p>
      </li>)}
    </ul>
  </section>;
}

export function BentoProfileHub() {
  const { copy, locale } = useLocale();
  const t = LEAD[locale];
  return <main className={styles.page}>
    <LeadHero />
    <div className={styles.content}>
      <section id="projects" aria-labelledby="projects-title" className={styles.projects}>
        <Expertise copy={copy} locale={locale} />
        <CatCaseStudy copy={copy.details.caseStudy} locale={locale} />
        <ProjectList copy={copy} locale={locale} />
      </section>
      <DemoShowcase copy={copy.demo} source={COBOT_DEMO.source} poster={COBOT_DEMO.poster} />
      <Career />
      <PressHighlights copy={copy.details.press} locale={locale} />
      <div className={styles.contacts} id="contact">
        <div className={styles.invite}>
          <h2 className={styles.heading}>{locale === "ru" ? "Обсудим сотрудничество" : t.connect}</h2>
          <p>{locale === "ru" ? "Живу в Нижнем Новгороде. Готов к командировкам и гибридной работе с регулярными выездами в московский офис." : t.location}</p>
        </div>
        <BentoConnectTile />
      </div>
      <footer className={styles.footer}>
        <a href="#profile">{copy.name} <ArrowUp size={16} /></a>
        <a href="#intro"><Orbit size={17} />{t.intro}</a>
      </footer>
    </div>
  </main>;
}
