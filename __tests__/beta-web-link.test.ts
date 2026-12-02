import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { PLATFORM_BETA, PLATFORM_BETA_URL } from "@/lib/content/platform";

const ROOT = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");

// 12/2 CEO: 앱 출시 전 웹 베타(10to10.ai.kr)를 메인·플랫폼 첫 화면에서 바로 — 발표 자료의 홈페이지 QR로 들어온 분이 곧장 써 볼 수 있게
describe("web beta link", () => {
  it("goes straight to the beta web app (www, no extra redirect)", () => {
    expect(PLATFORM_BETA_URL).toBe("https://www.10to10.ai.kr");
    expect(PLATFORM_BETA.url).toBe(PLATFORM_BETA_URL);
  });

  it("says plainly that it is a beta you sign up for — 텐투텐 앱, no AI promise", () => {
    expect(PLATFORM_BETA.label).toBe("텐투텐 앱, 웹에서 먼저 써 보기");
    expect(PLATFORM_BETA.note).toContain("베타");
    expect(PLATFORM_BETA.note).toContain("회원가입");
    expect(JSON.stringify(PLATFORM_BETA)).not.toMatch(/AI|크레딧/);
  });

  it("opens in a new tab with the same look everywhere", () => {
    const comp = read("components/sections/home/BetaWebLink.tsx");
    expect(comp).toContain("href={PLATFORM_BETA.url}");
    expect(comp).toMatch(/variant="ghost" external/);
    expect(comp).toContain("{PLATFORM_BETA.note}");
  });

  it("is on the main page's first screen — in the hero under the two services, always (not tied to 출시 알림)", () => {
    const hero = read("components/sections/home/HomeHero.tsx");
    expect(hero.indexOf("<BetaWebLink")).toBeGreaterThan(hero.indexOf("HOME_HERO.services.map"));
    expect(hero).not.toMatch(/prereg/);
    expect(read("app/page.tsx")).toMatch(/<HomeHero \/>/);
  });

  it("is on the platform page above the opening scene, and the closing link says the same thing", () => {
    const page = read("app/platform/page.tsx");
    expect(page.indexOf("<BetaWebLink />")).toBeGreaterThan(-1);
    expect(page.indexOf("<BetaWebLink />")).toBeLessThan(page.indexOf("<HomeGather"));
    const cta = read("components/sections/platform/PlatformCta.tsx");
    expect(cta).toContain("href={PLATFORM_BETA.url}");
    expect(cta).toContain("{PLATFORM_BETA.label}");
    expect(cta).not.toContain("웹 베타 먼저 둘러보기");
  });
});
