/**
 * 네이버 검색광고 전환 추적(프리미엄 로그분석) — 12/1 앰비션플랜(광고 대행)이 발급한 공통키.
 * 1) 모든 페이지: wcs_do() — 페이지가 바뀔 때마다 한 번(components/analytics/NaverAnalytics.tsx)
 * 2) 출시 알림 신청이 노션에 실제로 저장된 직후 한 번: 신청 완료(lead) 전환(components/forms/PreregForm.tsx)
 * 광고 주소의 NaPm·utm 값을 지우는 리다이렉트를 만들면 전환이 잡히지 않는다.
 * 쿠키·행태정보 고지는 개인정보처리방침 제11조(lib/content/privacy.ts).
 */
export const NAVER_WCS_KEY = "s_471a9bd9b456";
export const NAVER_WCS_SRC = "https://wcs.naver.net/wcslog.js";
export const NAVER_INFLOW_DOMAIN = "10to10.kr";

type Wcs = { inflow: (domain?: string) => void; trans: (conv: { type: string }) => void };
type NaverWindow = Window & { wcs?: Wcs; wcs_add?: Record<string, string>; wcs_do?: () => void };

/** 페이지 방문 한 번 기록 — 스크립트가 아직 안 불러졌으면(차단 포함) 아무것도 하지 않는다 */
export function trackNaverPageview(w: NaverWindow = window) {
  if (!w.wcs || typeof w.wcs_do !== "function") return false;
  if (!w.wcs_add) w.wcs_add = {};
  w.wcs_add["wa"] = NAVER_WCS_KEY;
  w.wcs.inflow(NAVER_INFLOW_DOMAIN);
  w.wcs_do();
  return true;
}

/** 신청 완료(lead) 전환 한 번 — 저장 성공 응답을 받은 뒤에만 부른다 */
export function trackNaverLead(w: NaverWindow = window) {
  if (!w.wcs) return false;
  if (!w.wcs_add) w.wcs_add = {};
  w.wcs_add["wa"] = NAVER_WCS_KEY;
  w.wcs.trans({ type: "lead" });
  return true;
}
