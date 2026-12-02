import { PillLink } from "@/components/sections/home/HomeButtons";
import { PLATFORM_BETA } from "@/lib/content/platform";
import { cn } from "@/lib/cn";

/**
 * 웹 베타(10to10.ai.kr) 바로가기 — 아이보리 외곽선 알약 + 안내 한 줄(베타 · 회원가입 후 이용). 새 탭으로 연다.
 * 메인 히어로(두 서비스 이름표 아래)와 플랫폼 첫 화면(애니메이션 무대 위)에서 같은 모양·같은 말로 쓴다.
 * 채운 민트는 화면마다 하나(메인 휴대폰 하단 '출시 알림' 바)라 외곽선으로.
 */
export function BetaWebLink({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <PillLink href={PLATFORM_BETA.url} variant="ghost" external>
        {PLATFORM_BETA.label} <span aria-hidden>↗</span>
      </PillLink>
      <p className="break-keep text-center text-[12.5px] text-[var(--color-ash)] md:text-[13px]">{PLATFORM_BETA.note}</p>
    </div>
  );
}
