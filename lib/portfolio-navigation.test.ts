import { describe, expect, it } from "vitest";
import { BURST_MS, IMPLODE_MS, TRANSITION_MS, particleProgress, profileAnchor, PROFILE_ANCHORS, shouldShowIntro } from "./portfolio-navigation";

describe("portfolio entry", () => {
  it("plays once per visit unless replayed explicitly", () => {
    expect(shouldShowIntro("", "", false, false)).toBe(true);
    expect(shouldShowIntro("", "", false, true)).toBe(false);
    expect(shouldShowIntro("#intro", "", false, true)).toBe(true);
  });

  it("leaves the profile available for links from HH and for reduced motion", () => {
    expect(shouldShowIntro("", "https://hh.ru/", false, false)).toBe(false);
    expect(shouldShowIntro("", "https://nn.hh.ru/resume/example", false, false)).toBe(false);
    expect(shouldShowIntro("", "https://other.example/hh.ru/", false, false)).toBe(true);
    expect(shouldShowIntro("", "", true, false)).toBe(false);
  });

  it("respects direct links, including individual cases", () => {
    expect(profileAnchor("#intro")).toBeNull();
    expect(profileAnchor("#unknown")).toBeNull();
    for (const id of PROFILE_ANCHORS) {
      expect(profileAnchor("#" + id)).toBe(id);
      expect(shouldShowIntro("#" + id, "", false, false)).toBe(false);
    }
  });
});

describe("particle transition", () => {
  it("reverses the scatter and then unwinds the spiral without a jump", () => {
    for (const f of [.1, .25, .5, .75, .9]) {
      expect(particleProgress("reform", BURST_MS * f).burst)
        .toBeCloseTo(particleProgress("burst", BURST_MS * (1 - f)).burst);
      expect(particleProgress("reform", BURST_MS + IMPLODE_MS * f).pull)
        .toBeCloseTo(particleProgress("implode", IMPLODE_MS * (1 - f)).pull);
    }
    expect(particleProgress("reform", 0)).toEqual({ burst: 1, pull: 0 });
    expect(particleProgress("reform", BURST_MS)).toEqual({ burst: 0, pull: 1 });
    expect(particleProgress("reform", TRANSITION_MS)).toEqual(particleProgress("intro", 0));
    expect(particleProgress("reform", TRANSITION_MS + 500)).toEqual(particleProgress("intro", 0));
  });
});
