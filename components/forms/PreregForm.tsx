"use client";

import { useEffect, useRef, useState } from "react";
import {
  PREREG_GRADES,
  PREREG_REGION_HINTS,
  PREREG_REGIONS,
  PREREG_ROLES,
  PREREG_STUDENT_GRADES,
  parsePreregCampaign,
  parsePreregSource,
  preregSchema,
} from "@/lib/schema/prereg";
import { HOME_PREREG } from "@/lib/content/home";
import { PREREG_MATERIALS } from "@/lib/content/prereg-materials";
import { trackNaverLead } from "@/lib/naver-wcs";

type Role = keyof typeof PREREG_ROLES;

/** 채널 주소(?utm_source=…)로 들어온 뒤 다른 페이지를 둘러보고 돌아와도 유입 경로가 남도록 이 탭에만 기억 */
const SOURCE_KEY = "10to10-prereg-source";
const CAMPAIGN_KEY = "10to10-prereg-campaign";

function readSource() {
  const fromUrl = new URLSearchParams(window.location.search).get("utm_source");
  if (fromUrl) return parsePreregSource(fromUrl);
  try {
    return parsePreregSource(window.sessionStorage.getItem(SOURCE_KEY));
  } catch {
    return "direct" as const;
  }
}

/** 광고 캠페인(utm_campaign) — 유입 경로와 같은 방식으로 주소 → 이 탭의 기억 순서로 읽는다 */
function readCampaign() {
  const fromUrl = new URLSearchParams(window.location.search).get("utm_campaign");
  if (fromUrl) return parsePreregCampaign(fromUrl);
  try {
    return parsePreregCampaign(window.sessionStorage.getItem(CAMPAIGN_KEY));
  } catch {
    return "";
  }
}

/**
 * 앱 출시 알림 신청 폼(어두운 메인 전용, 구 '사전 예약') — 구분 · 학년 · 사는 동네 · 휴대폰 · [필수] 개인정보 동의 · [선택] 소식 문자 수신 동의.
 * 동의 칸의 상세 표는 기본으로 접어 둔다(11/23 CEO: 휴대폰에서 번호를 넣은 뒤 스크롤 한 번 안에 제출 버튼이 보이게).
 * 유입 경로(utm_source)는 화면에 보이지 않게 함께 보낸다.
 * 학생 본인은 중3 이상 + 만 14세 확인이 있어야 신청 가능(그 아래는 보호자가 '학부모'로). 검사는 서버와 같은 스키마.
 */
export function PreregForm() {
  const P = HOME_PREREG;
  const [role, setRole] = useState<Role>("parent");
  const [grade, setGrade] = useState("");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [stored, setStored] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const grades: readonly string[] = role === "parent" ? PREREG_GRADES : PREREG_STUDENT_GRADES;

  // 네이버 신청 완료 전환은 저장 성공 한 번에 한 번만(중복 클릭·재렌더 방지)
  const leadSent = useRef(false);
  // 같은 순간 여러 번 누른 제출이 여러 건 저장되지 않게(버튼 비활성화는 다음 화면 그리기 때 적용돼 늦다)
  const submitting = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("utm_source");
    const campaign = params.get("utm_campaign");
    try {
      if (fromUrl) window.sessionStorage.setItem(SOURCE_KEY, parsePreregSource(fromUrl));
      if (campaign) window.sessionStorage.setItem(CAMPAIGN_KEY, parsePreregCampaign(campaign));
    } catch {
      // 저장소를 막아 둔 브라우저 — 제출 때 주소에서 다시 읽는다
    }
  }, []);

  function pickRole(next: Role) {
    setRole(next);
    if (!(next === "parent" ? PREREG_GRADES : PREREG_STUDENT_GRADES).some((g) => g === grade)) setGrade("");
    setErrors({});
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = preregSchema.safeParse({
      role,
      grade,
      region,
      phone: String(fd.get("phone") ?? ""),
      consent: fd.get("consent") === "on",
      over14: fd.get("over14") === "on",
      marketing: fd.get("marketing") === "on",
      source: readSource(),
      campaign: readCampaign(),
      honeypot: String(fd.get("website") ?? ""),
    });
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]);
        if (!map[k]) map[k] = issue.message;
      }
      setErrors(map);
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    setErrors({});
    setStatus("submitting");
    try {
      const res = await fetch("/api/prereg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; stored?: boolean };
      if (!res.ok || !json.ok) throw new Error("server error");
      const stored = json.stored !== false;
      setStored(stored);
      setStatus("done");
      // 노션에 실제로 저장된 경우에만 신청 완료 전환(로컬 미리보기·실패 때는 보내지 않음)
      if (stored && !leadSent.current) {
        leadSent.current = true;
        try {
          trackNaverLead();
        } catch {
          // 추적 스크립트 오류가 신청 완료 화면을 막지 않게
        }
      }
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  if (status === "done") {
    const materials = (PREREG_MATERIALS as Record<string, (typeof PREREG_MATERIALS)[keyof typeof PREREG_MATERIALS]>)[grade] ?? [];
    return (
      <div role="status" className="py-6 text-center">
        <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-mint-500)]/15 text-[22px] text-[var(--color-mint-500)]">
          ✓
        </span>
        <p className="m-heading mt-5 whitespace-pre-line text-[20px] text-[var(--color-ivory)] md:text-[22px]">{P.done}</p>
        <p className="mt-3 break-keep text-[14px] text-[var(--color-ash)]">{P.doneNote}</p>
        {materials.length > 0 && (
          <div className="mt-6 rounded-[12px] border border-[var(--color-mint-500)]/30 bg-[var(--color-mint-500)]/[0.08] p-4 text-left">
            <p className="text-[13px] font-semibold text-[var(--color-mint-500)]">{P.materialsLabel}</p>
            <ul className="mt-3 space-y-3">
              {materials.map((m) => (
                <li key={m.href}>
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center justify-between gap-3 rounded-[12px] bg-[var(--color-mint-500)] px-4 py-3 text-[15px] font-medium text-[var(--color-ink-950)] transition hover:bg-[#6BE9CD]"
                  >
                    <span className="break-keep">{m.title}</span>
                    <span className="shrink-0 text-[13px]">{P.materialsCta} →</span>
                  </a>
                  {(m.paidAd || m.note) && (
                    <p className="mt-1.5 break-keep text-[12px] text-[var(--color-ash)]">
                      {m.paidAd && <span className="mr-1.5 text-[var(--color-ivory)]/80">[{P.materialsPaidAd}]</span>}
                      {m.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!stored && (
          <p className="mt-4 text-[13px] text-amber-300">로컬 미리보기 — 저장소가 아직 연결되지 않아 실제로 저장되지 않았습니다.</p>
        )}
      </div>
    );
  }

  const field = "h-12 w-full rounded-[12px] border border-white/20 bg-[var(--color-onyx)] px-4 text-[16px] text-[var(--color-ivory)] outline-none transition focus:border-[var(--color-mint-500)]";
  const errId = (k: string) => `prereg-${k}-error`;
  const err = (k: string) =>
    errors[k] && (
      <p id={errId(k)} role="alert" className="mt-1.5 text-[13px] text-rose-300">
        {errors[k]}
      </p>
    );
  const describe = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": errId(k) } : {});

  return (
    // method="post": 자바스크립트가 돌기 전에 제출돼도 휴대폰 번호가 주소창(URL)에 붙지 않게
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      <fieldset>
        <legend className="text-[14px] text-[var(--color-ash)]">신청하시는 분</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(PREREG_ROLES) as Role[]).map((r) => (
            <label
              key={r}
              className={`flex h-12 cursor-pointer items-center justify-center rounded-full border text-[15px] transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-mint-500)] ${
                role === r
                  ? "border-[var(--color-mint-500)] bg-[var(--color-mint-500)]/10 text-[var(--color-ivory)]"
                  : "border-white/20 text-[var(--color-ash)] hover:border-white/40"
              }`}
            >
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => pickRole(r)} className="sr-only" />
              {PREREG_ROLES[r]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="prereg-grade" className="text-[14px] text-[var(--color-ash)]">
          {role === "parent" ? "자녀 학년" : "내 학년"}
        </label>
        <div className="relative mt-2">
          <select
            id="prereg-grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className={`${field} appearance-none pr-10`}
            {...describe("grade")}
          >
            <option value="" disabled>
              학년을 골라 주세요
            </option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[12px] text-[var(--color-ash)]">
            ▼
          </span>
        </div>
        {err("grade")}
      </div>

      <div>
        <label htmlFor="prereg-region" className="text-[14px] text-[var(--color-ash)]">
          지역
        </label>
        <div className="relative mt-2">
          <select
            id="prereg-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className={`${field} appearance-none pr-10`}
            {...describe("region")}
          >
            <option value="" disabled>
              지역을 골라 주세요
            </option>
            {PREREG_REGIONS.map((r) => (
              <option key={r} value={r}>
                {PREREG_REGION_HINTS[r] ? `${r} (${PREREG_REGION_HINTS[r]})` : r}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[12px] text-[var(--color-ash)]">
            ▼
          </span>
        </div>
        {err("region")}
      </div>

      <div>
        <label htmlFor="prereg-phone" className="text-[14px] text-[var(--color-ash)]">
          휴대폰 번호
        </label>
        <input
          id="prereg-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="010-1234-5678"
          className={`${field} mt-2 placeholder:text-white/30`}
          {...describe("phone")}
        />
        {err("phone")}
      </div>

      {/* 봇 차단 — 사람에게는 보이지 않음 */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {role === "student" && (
        <div>
          <label className="flex items-start gap-2.5 text-[15px] text-[var(--color-ivory)]">
            <input type="checkbox" name="over14" className="mt-1 h-4 w-4 accent-[var(--color-mint-500)]" {...describe("over14")} />
            만 14세 이상입니다
          </label>
          {err("over14")}
        </div>
      )}

      <div className="rounded-[12px] border border-white/10 p-4">
        <label className="flex items-start gap-2.5 break-keep text-[15px] text-[var(--color-ivory)]">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-[var(--color-mint-500)]" {...describe("consent")} />
          {P.consent.label}
        </label>
        <ConsentDetails items={P.consent.items} refuse={P.consent.refuse} />
        {err("consent")}
      </div>

      <div className="rounded-[12px] border border-white/10 p-4">
        <label className="flex items-start gap-2.5 break-keep text-[15px] text-[var(--color-ivory)]">
          <input type="checkbox" name="marketing" className="mt-1 h-4 w-4 accent-[var(--color-mint-500)]" />
          {P.marketing.label}
        </label>
        <ConsentDetails items={P.marketing.items} refuse={P.marketing.refuse} />
      </div>

      <p className="break-keep text-[13px] text-[var(--color-ash)]">{P.minorNote}</p>

      <div>
        <p className="mb-3 flex items-start gap-2 break-keep text-[14px] leading-[1.5] text-[var(--color-ivory)]">
          <span className="mt-px shrink-0 rounded-full bg-[var(--color-mint-500)]/15 px-2 py-0.5 text-[12px] font-semibold text-[var(--color-mint-500)]">
            혜택
          </span>
          {P.benefitShort}
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[var(--color-mint-500)] text-[16px] font-medium text-[var(--color-ink-950)] transition hover:bg-[#6BE9CD] disabled:opacity-60"
        >
          {status === "submitting" ? "보내는 중…" : P.submit}
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="text-center text-[13px] text-rose-300">
          잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.
        </p>
      )}
    </form>
  );
}

/**
 * 동의 칸의 상세 표(수집 항목·목적·보유 기간·거부 안내) — 기본으로 접혀 있고 '자세히 보기'를 누르면 펼친다.
 * 체크박스는 이 바깥(label)에 있어 체크할 때 표가 열리고 닫히지 않는다. 인스타 앱 안 브라우저에서도 되는 기본 <details>.
 */
function ConsentDetails({ items, refuse }: { items: readonly (readonly [string, string])[]; refuse: string }) {
  return (
    <details className="group mt-1.5 pl-[26px]">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 py-1 text-[13px] text-[var(--color-ash)] underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
        {HOME_PREREG.details}
        <span aria-hidden className="text-[10px] transition-transform group-open:rotate-180">
          ▼
        </span>
      </summary>
      <dl className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-[var(--color-ash)]">
        {items.map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="shrink-0 text-[var(--color-ivory)]/70">{k}</dt>
            <dd className="break-keep">{v}</dd>
          </div>
        ))}
        <p className="pt-1 break-keep">{refuse}</p>
      </dl>
    </details>
  );
}
