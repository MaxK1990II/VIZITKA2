import { localePath, type Locale } from "@/lib/i18n/locale";
import { getSiteCopy } from "@/lib/i18n/content";
import { PRESS_ITEMS } from "@/lib/press";
import { PROFILE } from "@/lib/site-content";
import { SITE_CANONICAL, SITE_ORIGIN } from "@/lib/site-url";

export const SITE_TITLE =
  "Максим Каночкин — технологическое развитие производства, ГАЗ, Нижний Новгород";

export const SITE_DESCRIPTION =
  "Создал и возглавил Центр аддитивных технологий ГАЗ. Роботизация, цифровизация и модернизация производства. Проекты, результаты и резюме Максима Каночкина.";

export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  jobTitle: string;
  worksFor: {
    "@type": "Organization";
    name: string;
  };
  address: {
    "@type": "PostalAddress";
    addressLocality: string;
    addressCountry: string;
  };
  url: string;
  email: string;
  telephone: string;
  image: string;
  sameAs: string[];
  subjectOf: Array<{
    "@type": "NewsArticle";
    headline: string;
    url: string;
    publisher: {
      "@type": "Organization";
      name: string;
    };
  }>;
};

export type PressCollectionJsonLd = {
  "@context": "https://schema.org";
  "@type": "CollectionPage";
  name: string;
  url: string;
  about: {
    "@type": "Person";
    name: string;
    url: string;
  };
  mainEntity: {
    "@type": "ItemList";
    itemListElement: Array<{
      "@type": "ListItem";
      position: number;
      url: string;
      name: string;
    }>;
  };
};

export function buildPersonJsonLd(): PersonJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: PROFILE.title,
    worksFor: {
      "@type": "Organization",
      name: PROFILE.company,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: PROFILE.location,
      addressCountry: "RU",
    },
    url: SITE_CANONICAL,
    email: PROFILE.emailPersonal,
    telephone: PROFILE.phone,
    image: `${SITE_ORIGIN}${PROFILE.photoSrc}`,
    sameAs: [
      PROFILE.githubUrl,
      PROFILE.vkUrl,
      `https://t.me/${PROFILE.telegram.replace("@", "")}`,
      PROFILE.maxUrl,
    ],
    subjectOf: PRESS_ITEMS.map((item) => ({
      "@type": "NewsArticle" as const,
      headline: item.title,
      url: item.href,
      publisher: {
        "@type": "Organization" as const,
        name: item.source,
      },
    })),
  };
}

export function buildPressCollectionJsonLd(locale: Locale = "ru"): PressCollectionJsonLd {
  const copy = getSiteCopy(locale);
  const profile = SITE_ORIGIN + localePath(locale);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: copy.details.press.title + " — " + copy.name,
    url: profile + "press/",
    about: {
      "@type": "Person",
      name: copy.name,
      url: profile,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: PRESS_ITEMS.map((item, index) => ({
        "@type": "ListItem" as const,
        position: index + 1,
        url: item.href,
        name: item.title,
      })),
    },
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
