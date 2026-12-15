import type { Metadata, ResolvingMetadata } from "next";
import { PillLink } from "@/components/sections/home/HomeButtons";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/app-store";

const TITLE = "텐투텐 앱 다운로드";
const DESCRIPTION = "텐투텐 앱을 App Store와 Google Play에서 내려받으세요.";

// openGraph를 덮으면 루트 썸네일 상속이 끊기므로 parent에서 images를 이어받음(app/inquiry와 같은 방식)
export async function generateMetadata(_props: PageProps<"/app">, parent: ResolvingMetadata): Promise<Metadata> {
  const { openGraph } = await parent;
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/app" },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: "/app",
      siteName: "10to10",
      locale: "ko_KR",
      type: "website",
      images: openGraph?.images,
    },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  };
}

/**
 * 앱 다운로드 주소(12/15 CEO, 리플릿 QR용). 아이폰·안드로이드는 next.config 리디렉트로 곧장 스토어에 가고,
 * 여기는 그 밖의 기기(PC 등)에서 보이는 화면 — 두 스토어 버튼만 둔다.
 */
export default function AppDownloadPage() {
  return (
    <div className="m-dark -mt-16 bg-[var(--color-onyx)] pt-16 text-[var(--color-ivory)]">
      <section aria-labelledby="app-title" className="pt-16 pb-24 md:pt-28 md:pb-36">
        <div className="m-wrap flex flex-col items-center text-center">
          <p className="m-eyebrow">텐투텐 앱</p>
          <h1 id="app-title" className="m-heading mt-2 text-[clamp(1.6rem,3.4vw,2.65rem)] text-[var(--color-ivory)]">
            텐투텐 앱 내려받기
          </h1>
          <p className="mt-3 break-keep text-[15px] leading-[1.6] text-[var(--color-ash)] md:text-[18px]">
            쓰시는 휴대폰에 맞는 스토어를 골라 주세요.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <PillLink href={APP_STORE_URL} variant="ghost" external>
              App Store (아이폰) <span aria-hidden>↗</span>
            </PillLink>
            <PillLink href={PLAY_STORE_URL} variant="ghost" external>
              Google Play (안드로이드) <span aria-hidden>↗</span>
            </PillLink>
          </div>
        </div>
      </section>
    </div>
  );
}
