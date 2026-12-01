"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAVER_WCS_SRC, trackNaverPageview } from "@/lib/naver-wcs";

/**
 * 네이버 검색광고 공통 스크립트 — 모든 페이지에서 불러오고, 화면만 바뀌는 이동(클라이언트 라우팅)에서도
 * 주소(경로)가 바뀔 때마다 wcs_do()를 한 번씩 부른다. 같은 경로에서는 다시 부르지 않는다(개발 모드 이중 실행 포함).
 */
export function NaverAnalytics() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || lastPath.current === pathname) return;
    if (trackNaverPageview()) lastPath.current = pathname;
  }, [ready, pathname]);

  return <Script id="naver-wcslog" src={NAVER_WCS_SRC} strategy="afterInteractive" onReady={() => setReady(true)} />;
}
