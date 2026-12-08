import type { Metadata } from "next";
import Link from "next/link";
import { DM_Mono, Noto_Sans_TC } from "next/font/google";
import {
  HeroGallery,
  LogoMark,
  RISO,
  TarotArt,
  TomatoArt,
  WheelArt,
} from "./_components/riso-art";

const mono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-dm-mono" });
const sans = Noto_Sans_TC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-tc",
  preload: false,
});

export const metadata: Metadata = {
  title: "芋圓的小工具箱",
  description: "抽獎轉盤、番茄鐘、每日塔羅：陪你慢慢過日子的三個小工具。",
};

const TOOLS = [
  {
    no: "01",
    en: "lucky wheel",
    href: "/lottery",
    title: "抽獎轉盤",
    desc: "輸入名單、按下中心，轉盤帶著燈光與音效慢慢停下，公平抽出今天的幸運兒。",
    tags: ["自訂名單", "燈光音效", "得獎紀錄"],
    Art: WheelArt,
    accent: RISO.hotPink,
  },
  {
    no: "02",
    en: "pomodoro",
    href: "/pomodoro",
    title: "番茄鐘",
    desc: "粉彩蠟筆畫的番茄時鐘，25 分鐘專心、5 分鐘休息，一顆一顆收集今天的番茄。",
    tags: ["專注／休息", "時間到鈴聲", "番茄計數"],
    Art: TomatoArt,
    accent: RISO.olive,
  },
  {
    no: "03",
    en: "daily tarot",
    href: "/tarot",
    title: "每日塔羅",
    desc: "參考偉特塔羅的 78 張牌，洗牌、憑直覺選一張，看看今天的運勢與小建議。",
    tags: ["78 張完整牌組", "正位／逆位", "每日紀錄"],
    Art: TarotArt,
    accent: RISO.cobalt,
  },
];

const NOTES = [
  { en: "no sign-up", title: "打開就能用", desc: "不用註冊、不用安裝，點進去就開始。" },
  { en: "anywhere", title: "手機也好用", desc: "電腦、平板、手機都能順順地使用。" },
  { en: "small joys", title: "小小的儀式感", desc: "音效、動畫與手繪感，讓日常多一點樂趣。" },
];

// 紙張顆粒
const PAPER = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0.1 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`;

const monoStyle = { fontFamily: "var(--font-dm-mono), monospace" };

export default function Home() {
  return (
    <div
      className={`${mono.variable} ${sans.variable} flex flex-1 flex-col text-[#2f3550]`}
      style={{
        backgroundColor: RISO.paper,
        backgroundImage: PAPER,
        fontFamily: "var(--font-noto-sans-tc), sans-serif",
      }}
    >
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 border-b border-[#2f3550]/10 bg-[#f1ebe2]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="text-lg font-bold tracking-[0.12em]">芋圓的小工具箱</span>
          </Link>
          <nav aria-label="工具" className="hidden items-center gap-1 sm:flex">
            {TOOLS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="rounded-full px-4 py-2 text-sm tracking-wider text-[#2f3550]/70 transition hover:bg-[#2f3550]/5 hover:text-[#2f3550]"
              >
                {t.title}
              </Link>
            ))}
          </nav>
          <a
            href="#tools"
            className="rounded-full bg-[#2f3550] px-4 py-2 text-sm tracking-wider text-[#fbf6ee] sm:hidden"
          >
            工具
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero ── */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div>
            <p className="text-sm tracking-[0.25em] text-[#a89778]" style={monoStyle}>
              yu jou&apos;s little toolbox
            </p>
            <h1 className="mt-5 text-5xl font-bold leading-[1.2] tracking-[0.08em] sm:text-6xl">
              芋圓的
              <br />
              <span className="relative inline-block">
                小工具箱
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 -z-10 h-4 w-full rounded-full"
                  style={{ background: RISO.blush }}
                />
              </span>
            </h1>
            <p className="mt-7 max-w-md leading-8 tracking-wider text-[#2f3550]/75">
              給想慢慢過日子的你。
              <br />
              抽個獎、專心一下、翻一張今天的牌——
              <br />
              三個小工具，陪你把每一天過得剛剛好。
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#tools"
                className="rounded-full bg-[#2f3550] px-7 py-3.5 tracking-[0.2em] text-[#fbf6ee] shadow-[0_10px_24px_-12px_rgba(47,53,80,0.8)] transition hover:-translate-y-0.5 hover:bg-[#3b4366]"
              >
                看看工具
              </a>
              <Link
                href="/tarot"
                className="group flex items-center gap-2 px-2 py-3 tracking-[0.15em] text-[#2f3550]/80 transition hover:text-[#e8467c]"
              >
                抽一張今天的牌
                <span className="transition group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[400px]">
            <HeroGallery className="w-full" />
            <figcaption className="mt-5 text-center text-xs tracking-[0.12em] text-[#a89778] sm:text-sm sm:tracking-[0.2em]" style={monoStyle}>
              slow down, one small tool at a time
            </figcaption>
          </figure>
        </section>

        {/* ── Tools ── */}
        <section id="tools" className="scroll-mt-16 border-t border-[#2f3550]/10 py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 flex flex-col items-center text-center">
              <p className="text-sm tracking-[0.3em] text-[#a89778]" style={monoStyle}>
                — tools —
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[0.15em]">三個小工具</h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {TOOLS.map(({ no, en, href, title, desc, tags, Art, accent }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex flex-col rounded-[28px] border border-[#2f3550]/10 bg-[#fbf6ee]/70 p-5 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(47,53,80,0.45)]"
                >
                  <div className="mx-auto aspect-square w-full max-w-[260px]">
                    <Art />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between" style={monoStyle}>
                    <span className="text-sm" style={{ color: accent }}>
                      {no}
                    </span>
                    <span className="text-xs tracking-[0.2em] text-[#a89778]">{en}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold tracking-[0.12em]">{title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-7 tracking-wide text-[#2f3550]/70">{desc}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-[#2f3550]/12 px-3 py-1 text-xs tracking-wider text-[#2f3550]/70"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <span
                    className="mt-6 flex items-center justify-between border-t border-[#2f3550]/10 pt-4 text-sm tracking-[0.2em]"
                    style={{ color: accent }}
                  >
                    打開工具
                    <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Notes ── */}
        <section className="pb-24">
          <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-3 sm:px-8">
            {NOTES.map((n, i) => (
              <div key={n.en} className="flex gap-4 rounded-2xl p-5">
                <span
                  aria-hidden
                  className="mt-1 h-3 w-3 shrink-0 rounded-full"
                  style={{ background: [RISO.hotPink, RISO.lime, RISO.cobalt][i] }}
                />
                <div>
                  <p className="text-xs tracking-[0.2em] text-[#a89778]" style={monoStyle}>
                    {n.en}
                  </p>
                  <h3 className="mt-1 font-bold tracking-[0.12em]">{n.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 tracking-wide text-[#2f3550]/65">{n.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="bg-[#2f3550] text-[#fbf6ee]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-8 w-8" />
              <span className="text-lg font-bold tracking-[0.12em]">芋圓的小工具箱</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-7 tracking-wide text-[#fbf6ee]/60">
              一些讓生活慢一點、好玩一點的小工具。
            </p>
          </div>
          <div>
            <p className="text-xs tracking-[0.25em] text-[#ef9db9]" style={monoStyle}>
              tools
            </p>
            <ul className="mt-4 space-y-2.5 text-sm tracking-wider">
              {TOOLS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="text-[#fbf6ee]/75 transition hover:text-[#fbf6ee]">
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-[0.25em] text-[#ef9db9]" style={monoStyle}>
              about
            </p>
            <p className="mt-4 text-sm leading-7 tracking-wide text-[#fbf6ee]/60">
              用 Next.js 與 Tailwind CSS 製作。
              <br />
              塔羅牌義僅供參考，祝你今天順順的。
            </p>
          </div>
        </div>
        <div className="border-t border-[#fbf6ee]/10">
          <div
            className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs tracking-[0.2em] text-[#fbf6ee]/45 sm:flex-row sm:px-8"
            style={monoStyle}
          >
            <span>© 2026 yu jou-tools</span>
            <span>made slowly, with a bowl of taro balls</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
