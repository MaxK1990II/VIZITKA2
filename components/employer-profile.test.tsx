import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PortfolioPage } from "@/components/portfolio-page";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { POLYGON_URL } from "@/lib/press";
import { localePath } from "@/lib/i18n/locale";
import { LEAD } from "@/lib/i18n/lead";
import { OFFLINE } from "@/lib/i18n/offline";
import { ENGINEERING } from "@/lib/i18n/engineering";
import { PROFILE_ANCHORS } from "@/lib/portfolio-navigation";

function renderProfile(locale: Locale) {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<PortfolioPage locale={locale} />);
  return host;
}

describe("employer-facing portfolio", () => {
  it("renders the profile, downloadable CV and all old deep links without an intro click", () => {
    for (const locale of LOCALES) {
      const host = renderProfile(locale);
      expect(host.querySelectorAll("h1"), locale).toHaveLength(1);
      expect(host.querySelector("#profile")?.textContent).toContain(LEAD[locale].role);
      expect(host.querySelector("#profile a[download]")?.getAttribute("href")).toBe("/files/maxim-kanochkin-profile-ru.pdf");
      expect(host.querySelector("iframe")).toBeNull();
      expect(host.querySelectorAll("#profile [hreflang]")).toHaveLength(LOCALES.length);
      for (const tile of host.querySelectorAll<HTMLAnchorElement>("#profile a[href^='#project-']")) {
        expect(host.querySelector(tile.hash)?.tagName).toBe("DETAILS");
      }
      for (const id of PROFILE_ANCHORS) {
        expect(host.querySelectorAll("#" + id), locale + " #" + id).toHaveLength(1);
      }
      expect(host.querySelector("#projects #cat-case")).not.toBeNull();
      expect(host.querySelectorAll("#projects details")).toHaveLength(13);
      expect(host.querySelector("#projects nav a[href='#project-pond']")?.textContent).toBeTruthy();
      const pond = host.querySelector("#project-pond[open] a[data-analytics-event='demo_launch']");
      expect(pond?.getAttribute("href")).toBe("/demos/pond.html");
      expect(pond?.getAttribute("target")).toBe("_blank");
      expect(pond?.getAttribute("hreflang")).toBe("ru");
      expect(pond?.querySelector("img[loading='lazy']")?.getAttribute("src")).toBe("/images/pond.webp");
      expect(host.querySelector("#projects nav a[href='#project-kodohvat']")?.textContent).toBeTruthy();
      const trainer = host.querySelector("#projects #project-kodohvat[open]");
      expect(trainer?.textContent).toContain(locale === "ru" ? "Кодохват" : "Kodohvat");
      expect(trainer?.textContent).toContain("FANUC");
      expect(trainer?.textContent).toContain("30");
      const launch = trainer?.querySelector("a[data-analytics-event='demo_launch']");
      expect(launch?.getAttribute("href")).toBe("/demos/kodohvat.html");
      expect(launch?.getAttribute("hreflang")).toBe("ru");
      expect(launch?.getAttribute("target")).toBe("_blank");
      expect(launch?.querySelector("img[loading='lazy']")?.getAttribute("src")).toBe("/images/kodohvat.webp");
      expect(host.querySelector("#projects nav a[href='#project-skystack']")?.textContent).toContain("SkyStack");
      const sky = host.querySelector("#projects #project-skystack[open] a");
      expect(sky?.getAttribute("href")).toBe("/demos/skystack.html");
      expect(sky?.getAttribute("hreflang")).toBe("ru");
      expect(sky?.getAttribute("target")).toBe("_blank");
      expect(sky?.querySelector("img")?.getAttribute("loading")).toBe("lazy");
      expect(host.querySelector("#projects nav a[href='#project-gazdom']")).not.toBeNull();
      const gazdom = host.querySelector("#projects #project-gazdom[open] a");
      expect(gazdom?.getAttribute("href")).toBe("/demos/gazdom.html");
      expect(gazdom?.getAttribute("target")).toBe("_blank");
      expect(gazdom?.querySelector("img")?.getAttribute("loading")).toBe("lazy");
      const offline = host.querySelector("#project-offline");
      expect(offline?.textContent).toContain(OFFLINE[locale].title);
      expect(offline?.textContent).toContain(OFFLINE[locale].role);
      expect(offline?.querySelectorAll("button[aria-pressed]")).toHaveLength(2);
      expect(host.querySelector("#projects nav a[href='#project-offline']")?.textContent).toContain(OFFLINE[locale].taskLink);
      expect(host.querySelector("#project-cobots")?.textContent).not.toMatch(/JAKA/i);
      expect(host.querySelectorAll("#cat-case ol li")).toHaveLength(4);
      expect(host.querySelector("#publications article a")?.getAttribute("href")).toBe(POLYGON_URL);
      expect(host.querySelector("#cat-case a")?.getAttribute("href")).toBe(POLYGON_URL);
      expect(host.querySelector("#publications a")?.getAttribute("href")).toBe(localePath(locale)+"press/");
      expect(host.querySelectorAll("#project-mes [role=tab]")).toHaveLength(5);
      const paint = host.querySelector("#project-paint");
      expect(paint?.querySelector("ol")?.childElementCount).toBe(4);
      expect(paint?.textContent).toContain(ENGINEERING[locale][0].body);
      for (const link of host.querySelectorAll<HTMLAnchorElement>("#projects nav a")) {
        expect(host.querySelector(link.hash)).not.toBeNull();
      }
      for (const item of ENGINEERING[locale]) {
        expect(host.querySelector("#projects")?.textContent).toContain(item.title);
      }
      expect(host.querySelector("#about")?.textContent).toContain(LEAD[locale].team);
    }
  });

  it("describes hands-on paint booth experience without claiming project ownership", () => {
    const host = renderProfile("ru");
    const paint = host.querySelector("#project-paint")?.textContent ?? "";
    expect(paint).toContain("несколькими окрасочными камерами");
    expect(paint).toContain("пусконаладку");
    expect(paint).toContain("нанесение эмали");
    expect(paint).not.toMatch(/инициировал|бизнес-план|курировал|руководил|провёл проект/i);
    expect(host.querySelector("#projects nav a[href='#project-paint']")?.textContent)
      .toContain("Настроить роботизированную окраску");
  });

  it("distinguishes software development, hands-on pilots and investment project leadership", () => {
    const host = renderProfile("ru");
    const section = (id: string) => host.querySelector("#" + id)?.textContent ?? "";
    expect(section("project-offline")).toMatch(/3D-модели кузова/);
    expect(section("project-local")).toMatch(/без привлечения зарубежных специалистов/);
    expect(section("project-cobots")).toContain("подачу герметика");
    expect(section("project-dashboard")).toMatch(/голосового ассистента/);
    expect(section("project-inspection")).toContain("цели, сроки и бюджет");
    expect(section("project-techpark")).toContain("без НДС");
    expect(section("about")).not.toMatch(/международных|вхожу в жюри/i);
    expect(section("cobot-demo")).toMatch(/синтетическ/);
  });

  it("keeps financial expectations private and sets apart the pilot, serial parts and centre totals", () => {
    const host = renderProfile("ru");
    const body = host.textContent ?? "";
    expect(body).not.toMatch(/зарплат|оклад|на руки|тыс\.?\s*евро|(?:инвестиции|бюджет|вложения)\s*[—:-]?\s*\d/i);
    expect(host.querySelector("#project-inspection")?.textContent).not.toMatch(/[₽$€]|млн|рублей/i);
    const results = host.querySelector("#profile dl")?.textContent?.replace(/\s/g, "");
    expect(results).toContain("1119");
    expect(results).toContain(">3000");
    expect(host.querySelector("#cat-case")?.textContent).toContain("50+");
    expect(body).toContain("Опытная партия");
    expect(body).toContain("В разработке");
    expect(body).toContain("233");
    expect(body).toContain("по совместительству");
  });
});
