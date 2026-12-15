import { describe, it, expect } from "vitest";
import nextConfig from "../next.config";
import { APP_STORE_URL, PLAY_STORE_URL, IOS_UA, ANDROID_UA } from "@/lib/app-store";
import { isDarkChrome } from "@/lib/site-chrome";
import { hasStickyCta } from "@/lib/sticky-cta";

// 12/15 CEO: 양대 스토어 출시 — 리플릿 QR 주소 10to10.kr/app이 기기에 맞는 스토어로 보낸다
describe("/app store link", () => {
  it("points at the released store listings", () => {
    expect(APP_STORE_URL).toBe("https://apps.apple.com/kr/app/id6809848822");
    expect(PLAY_STORE_URL).toBe("https://play.google.com/store/apps/details?id=kr.tentoten.app");
  });

  it("redirects phones by user-agent, temporarily (store addresses can change)", async () => {
    const rules = (await nextConfig.redirects!()).filter((r) => r.source === "/app");
    expect(rules).toHaveLength(2);
    for (const r of rules) expect(r.permanent).toBe(false);
    const dest = (ua: string) =>
      rules.find((r) => new RegExp(`^${r.has![0].value}$`).test(ua))?.destination;
    expect(dest("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Instagram")).toBe(APP_STORE_URL);
    expect(dest("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe(APP_STORE_URL);
    expect(dest("Mozilla/5.0 (Linux; Android 15; SM-S928N) KAKAOTALK")).toBe(PLAY_STORE_URL);
    expect(dest("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140")).toBeUndefined();
    expect(new RegExp(`^${IOS_UA}$`).test("Android")).toBe(false);
    expect(new RegExp(`^${ANDROID_UA}$`).test("iPhone")).toBe(false);
  });

  it("uses the dark site frame and no sales bar on the fallback page", () => {
    expect(isDarkChrome("/app")).toBe(true);
    expect(hasStickyCta("/app")).toBe(false);
  });
});
