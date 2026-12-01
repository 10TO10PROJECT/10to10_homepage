import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { NAVER_WCS_KEY, trackNaverLead, trackNaverPageview } from "@/lib/naver-wcs";

// 네이버 검색광고 전환 추적(12/1) — 방문은 모든 페이지, 신청 완료(lead)는 저장 성공 뒤 한 번만
const ROOT = path.resolve(__dirname, "..");
const fakeWindow = () => {
  const wcs = { inflow: vi.fn<(d?: string) => void>(), trans: vi.fn<(c: { type: string }) => void>() };
  const w = { wcs, wcs_do: vi.fn<() => void>(), wcs_add: undefined as Record<string, string> | undefined };
  return w as typeof w & Window;
};

describe("naver conversion tracking", () => {
  it("records a page view with the issued key and the site domain", () => {
    const w = fakeWindow();
    expect(trackNaverPageview(w)).toBe(true);
    expect(w.wcs_add?.wa).toBe(NAVER_WCS_KEY);
    expect(w.wcs.inflow).toHaveBeenCalledWith("10to10.kr");
    expect(w.wcs_do).toHaveBeenCalledTimes(1);
  });

  it("sends a lead conversion", () => {
    const w = fakeWindow();
    expect(trackNaverLead(w)).toBe(true);
    expect(w.wcs.trans).toHaveBeenCalledWith({ type: "lead" });
  });

  it("does nothing when the script was blocked or not loaded yet", () => {
    const empty = {} as Window;
    expect(trackNaverPageview(empty)).toBe(false);
    expect(trackNaverLead(empty)).toBe(false);
  });

  it("is loaded on every page from the root layout", () => {
    expect(readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8")).toContain("<NaverAnalytics />");
  });

  it("fires the lead only after the store answered with a real save", () => {
    const form = readFileSync(path.join(ROOT, "components/forms/PreregForm.tsx"), "utf8");
    const okCheck = form.indexOf('if (!res.ok || !json.ok) throw new Error("server error")');
    const lead = form.indexOf("trackNaverLead()");
    expect(okCheck).toBeGreaterThan(-1);
    expect(lead).toBeGreaterThan(okCheck);
    expect(form).toMatch(/if \(stored && !leadSent\.current\)/);
  });

  it("keeps the ad landing query (NaPm·utm) — no redirect that drops /prereg's query", () => {
    const cfg = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
    expect(cfg).not.toMatch(/source:\s*"\/prereg"/);
  });
});
