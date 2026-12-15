/**
 * 텐투텐 앱 스토어 주소(12/15 CEO: 양대 스토어 출시).
 * 인쇄물 QR은 10to10.kr/app 하나로 — next.config의 리디렉트가 기기에 따라 스토어로 보내고,
 * 그 밖의 기기(PC 등)는 app/app/page.tsx에서 두 스토어 버튼을 보여 준다.
 * 스토어 주소가 바뀌면 여기만 고친다(인쇄된 QR은 그대로).
 */
export const APP_STORE_URL = "https://apps.apple.com/kr/app/id6809848822";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=kr.tentoten.app";

/** user-agent 헤더에 맞추는 정규식(Next 리디렉트의 has.value는 대소문자를 가림) */
export const IOS_UA = ".*(?:iPhone|iPad|iPod).*";
export const ANDROID_UA = ".*Android.*";
