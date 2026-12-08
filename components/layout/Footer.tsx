import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { KakaoSymbol } from "@/components/ui/Button";
import { COMPANY } from "@/lib/content/company";

export function Footer({ tone = "light" }: { tone?: "light" | "dark" }) {
  // 메인(다크)은 본문과 같은 오닉스 캔버스가 이어지도록 위 여백(흰 바탕) 없이 경계선만
  const cls =
    tone === "dark"
      ? "border-t border-white/[0.08] bg-[var(--color-onyx)] text-white"
      : "mt-32 bg-[var(--color-ink-900)] text-white";
  return (
    <footer className={cls}>
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo height={32} variant="mint" />
            {/* 사업자 관련 표기(상호·대표자)는 싣지 않음 — 2026-12-08 CEO 지시(네이버 광고 심사: 개인 광고인데 하단 사업자 정보로 반려) */}
            <p className="mt-4 text-[15px] leading-relaxed text-white/60">
              동네 학원과 학부모를 잇는 교육 플랫폼
            </p>
            <a
              href={COMPANY.kakaoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--color-kakao)] px-5 py-3 text-sm font-bold text-[var(--color-ink-950)] transition hover:brightness-95"
            >
              <KakaoSymbol size={16} />
              카톡으로 3분 상담
            </a>
            <p className="mt-2 text-xs text-white/45">평균 응답 30분 · 평일 09:00–19:00</p>
          </div>
          <div className="text-[15px]">
            <div className="micro-label mb-4 text-white/50">Product</div>
            <ul className="space-y-2.5 text-white/75">
              <li>
                <Link href="/stage" className="transition hover:text-[var(--color-mint-500)]">
                  10to10 STAGE · 설명회 풀케어
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="transition hover:text-[var(--color-mint-500)]">
                  포트폴리오
                </Link>
              </li>
              <li>
                <Link href="/platform" className="transition hover:text-[var(--color-mint-500)]">
                  10to10 플랫폼
                </Link>
              </li>
            </ul>
          </div>
          <div className="text-[15px]">
            <div className="micro-label mb-4 text-white/50">Contact</div>
            <ul className="space-y-2.5 text-white/75">
              <li>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="transition hover:text-[var(--color-mint-500)]"
                >
                  {COMPANY.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
        {/* 개인정보 처리방침 링크는 다른 링크보다 눈에 띄게(작성지침: 글자 굵기·색 구분).
            오른쪽 아래 카톡 버튼에 가리지 않게 왼쪽에 둔다. */}
        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:gap-6">
          <Link
            href="/privacy"
            className="text-sm font-bold text-white transition hover:text-[var(--color-mint-500)]"
          >
            개인정보 처리방침
          </Link>
          <span>
            © {new Date().getFullYear()} {COMPANY.brandName}. All rights reserved.
          </span>
        </div>
      </Container>
    </footer>
  );
}
