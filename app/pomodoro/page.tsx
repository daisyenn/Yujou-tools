import type { Metadata } from "next";
import { Gaegu, Huninn } from "next/font/google";
import PomodoroTimer from "./pomodoro-timer";

// 手寫數字字體 + 圓圓的中文字體（粉圓體）
const gaegu = Gaegu({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-gaegu",
});
const huninn = Huninn({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-huninn",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "番茄鐘 | 芋圓的小工具箱",
  description: "粉蠟筆風格的番茄鐘，幫你專心工作",
};

// 紙張顆粒紋理
const PAPER = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.18  0 0 0 0.14 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`;

export default function PomodoroPage() {
  return (
    <main
      className={`${gaegu.variable} ${huninn.variable} flex flex-1 flex-col items-center px-4 py-10 text-[#3b2a22]`}
      style={{
        backgroundColor: "#f3ecd2",
        backgroundImage: PAPER,
        fontFamily: "var(--font-huninn), var(--font-gaegu), sans-serif",
      }}
    >
      <header className="mb-6 text-center">
        <p className="text-3xl font-bold text-[#e2412a]" style={{ fontFamily: "var(--font-gaegu)" }}>
          Focus Time!
        </p>
        <h1 className="relative inline-block text-4xl text-[#1f5e2a]">
          專注番茄鐘
          {/* 蠟筆底線 */}
          <svg
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="absolute -bottom-3 left-0 h-3 w-full"
            aria-hidden
          >
            <path
              d="M3 7 C 40 2, 80 10, 120 5 S 180 4, 197 7"
              fill="none"
              stroke="#e8b04a"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.8}
            />
          </svg>
        </h1>
      </header>

      <PomodoroTimer />
    </main>
  );
}
