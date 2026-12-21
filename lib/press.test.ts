import { describe, expect, it } from "vitest";
import { ACCELERATOR, MAGAZINE_URL, POLYGON_URL, PRESS_ITEMS } from "@/lib/press";
import { buildPersonJsonLd, buildPressCollectionJsonLd } from "@/lib/seo";
import { LOCALES } from "@/lib/i18n/locale";
import { PRESS_TOPICS } from "@/lib/i18n/press";

describe("press", () => {
  it("leads with the second intake of the accelerator in the collection and profile", () => {
    expect(PRESS_ITEMS[0].href).toBe(POLYGON_URL);
    expect(PRESS_ITEMS[0].date).toBe("2026-12-02");
    expect(PRESS_ITEMS[0].summary).toContain(String(ACCELERATOR.selected));
    expect(PRESS_ITEMS[0].summary).toContain(String(ACCELERATOR.applications));
    expect(buildPersonJsonLd().subjectOf[0].url).toBe(POLYGON_URL);
    expect(buildPressCollectionJsonLd().mainEntity.itemListElement[0].url).toBe(POLYGON_URL);
  });
  it("includes the magazine, five newspaper items and the five previous sources", () => {
    const urls = PRESS_ITEMS.map(item => new URL(item.href));
    expect(new Set(urls.map(u => u.href)).size).toBe(PRESS_ITEMS.length);
    expect(urls.filter(u => u.hostname === "autozavod.media" && u.pathname.startsWith("/rubrics/"))).toHaveLength(5);
    expect(PRESS_ITEMS.some(item => item.href === MAGAZINE_URL)).toBe(true);
    for (const source of ["dzen.ru","up-pro.ru","www.zr.ru","rabotanazavode.ru","pravda-nn.ru"]) {
      expect(urls.some(u => u.hostname === source)).toBe(true);
    }
    for (const item of PRESS_ITEMS) {
      expect(item.href.startsWith("https://")).toBe(true);
      expect(item.href).not.toContain("sphrase_id");
      expect(item.summary.length).toBeGreaterThan(40);
      for (const locale of LOCALES) expect(PRESS_TOPICS[locale][item.id].length).toBeGreaterThan(4);
    }
  });
});
