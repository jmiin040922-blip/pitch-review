import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pitch → Review Sheet | 피칭 1차 검토 시트",
  description: "피칭 발표 받아쓰기를 넣으면 근거, 빈 정보, 리스크, 먼저 물을 질문을 정리하는 AI 도구",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
