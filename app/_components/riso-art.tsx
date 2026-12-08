// 首頁的版畫（Risograph）風插畫：平塗色塊 + 細顆粒
import type { ReactNode } from "react";

export const RISO = {
  paper: "#f1ebe2",
  sky: "#a9c4e6",
  cobalt: "#4a6cc4",
  periwinkle: "#7290d6",
  lime: "#b7c84a",
  olive: "#7d973a",
  blush: "#f6c9d3",
  pink: "#ef9db9",
  hotPink: "#e8467c",
  navy: "#2f3550",
  teal: "#3f7378",
  cream: "#fbf6ee",
  taupe: "#a89778",
};

// 版畫顆粒：讓色塊出現細小的露白斑點
export function RisoFilter({ id }: { id: string }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" result="noise" />
      <feColorMatrix
        in="noise"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.5 0 0 0 -1.05"
        result="grain"
      />
      <feComposite in="SourceGraphic" in2="grain" operator="in" />
    </filter>
  );
}

// 主視覺：房子形狀的畫廊——女生背對著，看著牆上一整片小畫框
type FrameKind = "fig" | "tall" | "wide";
type FrameColor = "cream" | "lime" | "pink" | "hotPink" | "cobalt" | "periwinkle" | "navy";

// [x, y, 寬, 高, 外框顏色, 畫的內容]
const FRAMES: [number, number, number, number, FrameColor, FrameKind][] = [
  [30, 238, 26, 30, "lime", "fig"],
  [72, 200, 18, 20, "cream", "fig"],
  [98, 200, 18, 20, "cream", "fig"],
  [82, 246, 22, 24, "pink", "fig"],
  [60, 300, 20, 20, "cream", "fig"],
  [92, 300, 20, 20, "cream", "fig"],
  [118, 250, 22, 22, "cobalt", "fig"],
  [128, 302, 22, 22, "lime", "fig"],
  [132, 196, 24, 26, "hotPink", "fig"],
  [152, 248, 20, 34, "cream", "tall"],
  [166, 206, 18, 18, "cream", "fig"],
  [178, 252, 20, 30, "cream", "tall"],
  [198, 206, 24, 36, "cream", "tall"],
  [150, 340, 18, 18, "navy", "fig"],
  [176, 342, 18, 18, "navy", "fig"],
  [232, 204, 42, 22, "cream", "wide"],
  [284, 206, 24, 24, "cream", "fig"],
  [222, 262, 42, 24, "periwinkle", "wide"],
  [272, 262, 22, 26, "pink", "fig"],
  [204, 300, 20, 32, "cream", "tall"],
  [242, 308, 46, 24, "cream", "wide"],
  [296, 300, 20, 30, "cream", "tall"],
  [312, 176, 22, 22, "lime", "fig"],
  [318, 236, 20, 20, "lime", "fig"],
  [346, 238, 18, 18, "pink", "fig"],
  [398, 214, 24, 16, "cobalt", "fig"],
  [394, 260, 28, 24, "cream", "wide"],
];

const FRAME_FILL: Record<FrameColor, string> = {
  cream: RISO.cream,
  lime: RISO.lime,
  pink: RISO.pink,
  hotPink: RISO.hotPink,
  cobalt: RISO.cobalt,
  periwinkle: RISO.periwinkle,
  navy: RISO.navy,
};

// 畫框裡的小人
function Figure({ x, y, h }: { x: number; y: number; h: number }) {
  const head = Math.max(1.6, h * 0.16);
  return (
    <g fill={RISO.navy}>
      <circle cx={x} cy={y - h / 2 + head} r={head} />
      <path d={`M ${x - head * 1.1} ${y + h / 2} L ${x} ${y - h / 2 + head * 2.4} L ${x + head * 1.1} ${y + h / 2} Z`} />
    </g>
  );
}

function GalleryFrame({ x, y, w, h, color, kind }: { x: number; y: number; w: number; h: number; color: FrameColor; kind: FrameKind }) {
  const pad = color === "cream" ? 2.5 : 3.5;
  const ix = x + pad;
  const iy = y + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x + 1.5} y={y + 2} width={w} height={h} fill={RISO.navy} opacity={0.18} />
      <rect x={x} y={y} width={w} height={h} fill={FRAME_FILL[color]} stroke={RISO.navy} strokeWidth={1.3} />
      <rect x={ix} y={iy} width={iw} height={ih} fill={color === "navy" ? RISO.sky : RISO.cream} stroke={RISO.navy} strokeWidth={0.8} />
      {kind === "fig" && <Figure x={cx} y={cy} h={ih * 0.62} />}
      {kind === "tall" && <Figure x={cx} y={cy} h={ih * 0.78} />}
      {kind === "wide" &&
        [-1, 0, 1].map((i) => <Figure key={i} x={cx + i * iw * 0.28} y={cy} h={ih * 0.66} />)}
    </g>
  );
}

export function HeroGallery({ className }: { className?: string }) {
  const house = "M0 170 L220 10 L440 170 V520 H0 Z";
  return (
    <svg viewBox="0 0 440 520" className={className} role="img" aria-label="房子形狀的畫廊插畫：長髮女生背著包包，看著牆上一整片小畫框">
      <defs>
        <clipPath id="hero-house">
          <path d={house} />
        </clipPath>
        <RisoFilter id="riso-hero" />
      </defs>
      <g clipPath="url(#hero-house)" filter="url(#riso-hero)">
        {/* 牆面與地板 */}
        <rect width="440" height="520" fill={RISO.sky} />
        <rect y="468" width="440" height="52" fill={RISO.blush} />
        <rect y="466" width="440" height="4" fill={RISO.periwinkle} />

        {/* 一整片小畫框 */}
        {FRAMES.map(([x, y, w, h, color, kind], i) => (
          <GalleryFrame key={i} x={x} y={y} w={w} h={h} color={color} kind={kind} />
        ))}

        {/* 女生（以腳底為基準放大） */}
        <g transform="translate(-100.5 -156) scale(1.3)">
        {/* 地上的影子 */}
        <path d="M282 452 C258 462 244 494 248 520 L304 520 L300 470 Z" fill={RISO.periwinkle} opacity={0.55} />

        {/* 托特包（掛在左肩） */}
        <path d="M300 342 L282 392" stroke={RISO.navy} strokeWidth={3} strokeLinecap="round" />
        <path d="M268 388 L300 382 L306 474 L276 480 Z" fill={RISO.teal} />
        <g stroke={RISO.navy} strokeWidth={1.4} opacity={0.55}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M ${273 + i * 5} ${388 - i} L ${279 + i * 5} ${478 - i}`} />
          ))}
        </g>

        {/* 黑褲子 */}
        <path d="M292 434 L382 434 L388 520 L348 520 L338 468 L330 520 L290 520 Z" fill={RISO.navy} />

        {/* 黃上衣 → 萊姆綠 */}
        <path
          d="M296 336 C306 330 320 330 334 334 C350 330 364 330 375 338 C386 346 391 372 396 414 L385 418 L381 394 L382 438 L288 438 L289 392 C289 362 291 344 296 336 Z"
          fill={RISO.lime}
        />
        <path d="M384 416 C384 424 392 426 396 418 Z" fill="#f6d3c4" />

        {/* 背包肩帶 */}
        <path d="M302 338 L311 335 L306 406 L297 408 Z" fill={RISO.hotPink} />
        <path d="M362 335 L371 338 L379 404 L370 406 Z" fill={RISO.hotPink} />

        {/* 長髮 */}
        <path
          d="M302 292 C301 263 314 246 334 246 C356 246 368 264 367 293 L369 356 C361 365 344 367 335 367 C323 367 308 364 300 356 Z"
          fill={RISO.navy}
        />
        </g>
      </g>
    </svg>
  );
}

// 卡片插畫的拱門外框
function Arch({ id, bg, children }: { id: string; bg: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d="M0 100 A100 100 0 0 1 200 100 V200 H0 Z" />
        </clipPath>
        <RisoFilter id={`${id}-riso`} />
      </defs>
      <g clipPath={`url(#${id}-clip)`} filter={`url(#${id}-riso)`}>
        <rect width="200" height="200" fill={bg} />
        {children}
      </g>
    </svg>
  );
}

export function WheelArt() {
  const colors = [RISO.cobalt, RISO.lime, RISO.hotPink, RISO.navy, RISO.sky, RISO.pink];
  const cx = 100;
  const cy = 128;
  const r = 56;
  return (
    <Arch id="art-wheel" bg={RISO.blush}>
      <g className="origin-[100px_128px] transition-transform duration-700 ease-out group-hover:rotate-[60deg]">
        {colors.map((c, i) => {
          const a0 = ((i * 60 - 90) * Math.PI) / 180;
          const a1 = (((i + 1) * 60 - 90) * Math.PI) / 180;
          return (
            <path
              key={i}
              d={`M ${cx} ${cy} L ${(cx + r * Math.cos(a0)).toFixed(2)} ${(cy + r * Math.sin(a0)).toFixed(2)} A ${r} ${r} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(2)} ${(cy + r * Math.sin(a1)).toFixed(2)} Z`}
              fill={c}
            />
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r="11" fill={RISO.cream} />
      <path d="M92 60 L108 60 L100 76 Z" fill={RISO.navy} />
      <g fill={RISO.cobalt}>
        <circle cx="34" cy="96" r="3" />
        <circle cx="168" cy="88" r="2.5" />
        <rect x="160" y="150" width="6" height="6" transform="rotate(20 163 153)" fill={RISO.hotPink} />
        <rect x="30" y="160" width="5" height="5" transform="rotate(-15 32 162)" fill={RISO.lime} />
      </g>
      <rect y="186" width="200" height="14" fill={RISO.pink} />
    </Arch>
  );
}

export function TomatoArt() {
  return (
    <Arch id="art-tomato" bg={RISO.sky}>
      <rect y="168" width="200" height="32" fill={RISO.lime} />
      <circle cx="100" cy="124" r="58" fill={RISO.hotPink} />
      <circle cx="100" cy="128" r="38" fill={RISO.cream} />
      <path d="M100 128 L100 94 A34 34 0 0 1 129 111 Z" fill={RISO.pink} />
      <g className="origin-[100px_128px] transition-transform duration-700 ease-out group-hover:rotate-[90deg]">
        <path d="M98 128 L100 100 L102 128 Z" fill={RISO.navy} />
      </g>
      <circle cx="100" cy="128" r="3.5" fill={RISO.navy} />
      <g fill={RISO.olive}>
        <path d="M100 70 L84 60 L94 74 Z" />
        <path d="M100 70 L116 60 L106 74 Z" />
        <path d="M100 70 L78 74 L96 76 Z" />
        <path d="M100 70 L122 74 L104 76 Z" />
      </g>
      <path d="M100 72 C100 62 103 56 110 52" stroke={RISO.olive} strokeWidth="4" strokeLinecap="round" fill="none" />
    </Arch>
  );
}

export function TarotArt() {
  return (
    <Arch id="art-tarot" bg={RISO.cobalt}>
      <g fill={RISO.cream}>
        <circle cx="38" cy="78" r="2" />
        <circle cx="164" cy="70" r="2.5" />
        <circle cx="170" cy="150" r="1.8" />
        <circle cx="28" cy="140" r="1.6" />
      </g>
      <g className="origin-[100px_130px] transition-transform duration-500 ease-out group-hover:rotate-[14deg]">
        <rect x="74" y="68" width="62" height="100" rx="6" fill={RISO.sky} transform="rotate(10 105 118)" />
      </g>
      <g className="origin-[100px_130px] transition-transform duration-500 ease-out group-hover:-rotate-[10deg]">
        <g transform="rotate(-6 95 120)">
          <rect x="64" y="70" width="62" height="100" rx="6" fill={RISO.cream} />
          <rect x="70" y="76" width="50" height="88" rx="3" fill={RISO.navy} />
          <circle cx="95" cy="112" r="13" fill={RISO.hotPink} />
          <path d="M80 146 C88 138 102 138 110 146" stroke={RISO.lime} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M95 88 l2 5 l5 0.5 l-4 3 l1.5 5 l-4.5 -3 l-4.5 3 l1.5 -5 l-4 -3 l5 -0.5 Z" fill={RISO.cream} />
        </g>
      </g>
      <rect y="182" width="200" height="18" fill={RISO.navy} />
    </Arch>
  );
}

// Logo：小房子 + 芋圓
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M4 16 L20 4 L36 16 V36 H4 Z" fill={RISO.sky} />
      <path d="M4 28 C14 24 26 24 36 28 V36 H4 Z" fill={RISO.pink} />
      <circle cx="27" cy="15" r="3.4" fill={RISO.hotPink} />
      <circle cx="14" cy="27" r="4" fill={RISO.cream} />
      <circle cx="21" cy="29" r="3.4" fill="#c9b3e0" />
    </svg>
  );
}
