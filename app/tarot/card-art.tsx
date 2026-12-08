// 塔羅牌的牌面與牌背（SVG 自繪）
import type { ReactNode } from "react";
import { MAJOR_SIGNS, cardNumber, type Suit, type TarotCard } from "./cards";

export const CARD_W = 200;
export const CARD_H = 340;

const INK = "#2a2238";
const GOLD = "#c9a35c";
const GOLD_LIGHT = "#e8cf94";
const PAPER = "#f5ecd7";
const NIGHT = "#1d1a3d";

const SUIT_TINT: Record<Suit, [string, string]> = {
  major: ["#efe3f7", "#d9c6ec"],
  wands: ["#fbe6cf", "#f1c69c"],
  cups: ["#e2eefa", "#bcd5ef"],
  swords: ["#e9ecf2", "#c9d0de"],
  pentacles: ["#eef2da", "#d3dcaa"],
};

// ── 四種花色的小圖示（以 0,0 為中心、約 40×40） ──
function SuitIcon({ suit }: { suit: Exclude<Suit, "major"> }) {
  switch (suit) {
    case "wands":
      return (
        <g stroke={INK} strokeWidth={1.6} strokeLinecap="round">
          <path d="M0 19 L0 -17" strokeWidth={4.5} stroke="#8a5a32" />
          <path d="M0 19 L0 -17" strokeWidth={1.2} />
          <ellipse cx={-5} cy={-9} rx={4} ry={2} fill="#7a9a40" transform="rotate(-30 -5 -9)" />
          <ellipse cx={5} cy={-1} rx={4} ry={2} fill="#7a9a40" transform="rotate(30 5 -1)" />
          <ellipse cx={-5} cy={7} rx={4} ry={2} fill="#7a9a40" transform="rotate(-30 -5 7)" />
          <circle cx={0} cy={-19} r={2.5} fill={GOLD} />
        </g>
      );
    case "cups":
      return (
        <g stroke={INK} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
          <path d="M-13 -15 H13 C13 0 7 5 0 5 C-7 5 -13 0 -13 -15 Z" fill={GOLD_LIGHT} />
          <path d="M-13 -15 H13" stroke={GOLD} strokeWidth={3} />
          <path d="M-9 -9 C-8 -3 -5 0 -1 1" stroke="#fff" strokeWidth={1.4} opacity={0.8} />
          <path d="M0 5 V14" strokeWidth={2.6} />
          <path d="M-8 17 C-6 13 6 13 8 17 Z" fill={GOLD_LIGHT} />
        </g>
      );
    case "swords":
      return (
        <g stroke={INK} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round">
          <path d="M0 -21 L3.2 -14 L3.2 8 L-3.2 8 L-3.2 -14 Z" fill="#e4e8f0" />
          <path d="M0 -17 V6" strokeWidth={0.8} opacity={0.6} />
          <path d="M-10 8 Q0 12 10 8" strokeWidth={2.6} stroke={GOLD} />
          <path d="M0 10 V17" strokeWidth={3} stroke="#5a3a2a" />
          <circle cx={0} cy={19} r={2.4} fill={GOLD} />
        </g>
      );
    case "pentacles": {
      const star = Array.from({ length: 5 }, (_, i) => {
        const a = ((-90 + i * 144) * Math.PI) / 180;
        return `${(11 * Math.cos(a)).toFixed(2)} ${(11 * Math.sin(a)).toFixed(2)}`;
      });
      return (
        <g stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
          <circle r={16} fill={GOLD_LIGHT} />
          <circle r={13} fill="none" stroke={GOLD} strokeWidth={1.2} />
          <path d={`M ${star.join(" L ")} Z`} fill="none" />
        </g>
      );
    }
  }
}

// 數字牌的花色排列（單位格）
const PIPS: [number, number][][] = [
  [],
  [[0, 0]],
  [[0, -1], [0, 1]],
  [[0, -1.2], [0, 0], [0, 1.2]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1.2], [1, -1.2], [-1, 0], [1, 0], [-1, 1.2], [1, 1.2]],
  [[-1, -1.2], [1, -1.2], [0, -0.6], [-1, 0], [1, 0], [-1, 1.2], [1, 1.2]],
  [[-1, -1.2], [1, -1.2], [0, -0.6], [-1, 0], [1, 0], [0, 0.6], [-1, 1.2], [1, 1.2]],
  [[-1, -1.3], [0, -1.3], [1, -1.3], [-1, 0], [0, 0], [1, 0], [-1, 1.3], [0, 1.3], [1, 1.3]],
  [[-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5], [1, -1.5], [1, -0.5], [1, 0.5], [1, 1.5], [0, -1], [0, 1]],
];

const ART_CX = 100;
const ART_CY = 168;

function Rays({ r1, r2, n = 24, color = GOLD }: { r1: number; r2: number; n?: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth={1} opacity={0.7}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const long = i % 2 === 0;
        const rr = long ? r2 : r1 + (r2 - r1) * 0.55;
        return (
          <line
            key={i}
            x1={(ART_CX + r1 * Math.cos(a)).toFixed(2)}
            y1={(ART_CY + r1 * Math.sin(a)).toFixed(2)}
            x2={(ART_CX + rr * Math.cos(a)).toFixed(2)}
            y2={(ART_CY + rr * Math.sin(a)).toFixed(2)}
          />
        );
      })}
    </g>
  );
}

function Crown({ points, y }: { points: number; y: number }) {
  const w = 34;
  const step = w / (points - 1);
  let d = `M ${ART_CX - w / 2} ${y + 10}`;
  for (let i = 0; i < points; i++) {
    const x = ART_CX - w / 2 + i * step;
    d += ` L ${x} ${y - 6}`;
    if (i < points - 1) d += ` L ${x + step / 2} ${y + 3}`;
  }
  d += ` L ${ART_CX + w / 2} ${y + 10} Z`;
  return (
    <g>
      <path d={d} fill={GOLD_LIGHT} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
      {Array.from({ length: points }, (_, i) => (
        <circle key={i} cx={ART_CX - w / 2 + i * step} cy={y - 7} r={1.8} fill={GOLD} stroke={INK} strokeWidth={0.8} />
      ))}
    </g>
  );
}

function CardArt({ card }: { card: TarotCard }) {
  if (card.suit === "major") {
    return (
      <g>
        <Rays r1={50} r2={66} n={32} />
        <circle cx={ART_CX} cy={ART_CY} r={44} fill="none" stroke={GOLD} strokeWidth={1.5} />
        <circle cx={ART_CX} cy={ART_CY} r={40} fill={PAPER} fillOpacity={0.55} stroke={GOLD} strokeWidth={0.6} />
        <text
          x={ART_CX}
          y={ART_CY + 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={52}
          fill={INK}
          style={{ fontFamily: "'Segoe UI Symbol', 'Apple Symbols', 'Noto Sans Symbols', serif" }}
        >
          {MAJOR_SIGNS[card.rank].glyph + "︎"}
        </text>
      </g>
    );
  }

  const suit = card.suit;
  if (card.rank === 1) {
    return (
      <g>
        <Rays r1={40} r2={62} n={28} />
        <g transform={`translate(${ART_CX} ${ART_CY}) scale(2.3)`}>
          <SuitIcon suit={suit} />
        </g>
      </g>
    );
  }

  if (card.rank > 10) {
    const court = card.rank - 10; // 1 侍者 2 騎士 3 皇后 4 國王
    return (
      <g>
        <circle cx={ART_CX} cy={ART_CY + 10} r={46} fill="none" stroke={GOLD} strokeWidth={1.2} strokeDasharray="2 4" />
        {court === 1 && (
          <path
            d={`M ${ART_CX} ${ART_CY - 62} l 4 9 l 9 1 l -7 6 l 2 9 l -8 -5 l -8 5 l 2 -9 l -7 -6 l 9 -1 Z`}
            fill={GOLD_LIGHT}
            stroke={INK}
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
        )}
        {court === 2 && (
          <path
            d={`M ${ART_CX - 16} ${ART_CY - 46} L ${ART_CX} ${ART_CY - 64} L ${ART_CX + 16} ${ART_CY - 46} M ${ART_CX - 16} ${ART_CY - 54} L ${ART_CX} ${ART_CY - 72} L ${ART_CX + 16} ${ART_CY - 54}`}
            fill="none"
            stroke={GOLD}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {court === 3 && <Crown points={3} y={ART_CY - 56} />}
        {court === 4 && <Crown points={5} y={ART_CY - 56} />}
        <g transform={`translate(${ART_CX} ${ART_CY + 12}) scale(1.8)`}>
          <SuitIcon suit={suit} />
        </g>
      </g>
    );
  }

  const pips = PIPS[card.rank];
  const scale = card.rank <= 3 ? 1.15 : 0.88;
  return (
    <g>
      {pips.map(([x, y], i) => (
        <g key={i} transform={`translate(${ART_CX + x * 40} ${ART_CY + y * 40}) scale(${scale})`}>
          <SuitIcon suit={suit} />
        </g>
      ))}
    </g>
  );
}

function Frame({ children, background }: { children: ReactNode; background: string }) {
  return (
    <>
      <rect x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={12} fill={background} stroke={INK} strokeWidth={2} />
      <rect x={9} y={9} width={CARD_W - 18} height={CARD_H - 18} rx={7} fill="none" stroke={GOLD} strokeWidth={1.6} />
      <rect x={13} y={13} width={CARD_W - 26} height={CARD_H - 26} rx={5} fill="none" stroke={GOLD} strokeWidth={0.6} />
      {children}
    </>
  );
}

export function CardFace({ card, className }: { card: TarotCard; className?: string }) {
  const [tint1, tint2] = SUIT_TINT[card.suit];
  const gid = `tint-${card.id}`;
  return (
    <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} className={className} aria-hidden>
      <defs>
        <radialGradient id={gid} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={tint1} />
          <stop offset="1" stopColor={tint2} />
        </radialGradient>
      </defs>
      <Frame background={PAPER}>
        {/* 編號 */}
        <text
          x={CARD_W / 2}
          y={36}
          textAnchor="middle"
          fontSize={card.suit !== "major" && card.rank > 10 ? 14 : 17}
          fill={INK}
          letterSpacing={2}
          style={{ fontFamily: "var(--font-cinzel)", fontWeight: 600 }}
        >
          {cardNumber(card)}
        </text>
        <path d={`M 70 46 H 130`} stroke={GOLD} strokeWidth={0.8} />

        {/* 插畫區 */}
        <rect x={22} y={56} width={CARD_W - 44} height={224} rx={4} fill={`url(#${gid})`} stroke={GOLD} strokeWidth={1} />
        <CardArt card={card} />

        {/* 名稱 */}
        <text
          x={CARD_W / 2}
          y={300}
          textAnchor="middle"
          fontSize={card.nameEn.length > 16 ? 10 : 12}
          fill={INK}
          letterSpacing={1.5}
          style={{ fontFamily: "var(--font-cinzel)", fontWeight: 700 }}
        >
          {card.nameEn.toUpperCase()}
        </text>
        <text
          x={CARD_W / 2}
          y={319}
          textAnchor="middle"
          fontSize={12}
          fill={INK}
          fillOpacity={0.75}
          letterSpacing={3}
          style={{ fontFamily: "var(--font-noto-serif-tc)" }}
        >
          {card.name}
        </text>
      </Frame>
    </svg>
  );
}

// 牌背：深靛藍底、金色星芒與月相
const BACK_STARS: [number, number, number][] = [
  [34, 40, 1.2], [160, 52, 1], [52, 98, 0.8], [150, 110, 1.3], [30, 160, 1], [172, 178, 0.9],
  [44, 238, 1.3], [158, 240, 1], [64, 296, 0.9], [140, 300, 1.2], [100, 34, 0.8], [100, 312, 0.8],
];

export function CardBack({ className }: { className?: string }) {
  const cx = CARD_W / 2;
  const cy = CARD_H / 2;
  const starPoints = (r1: number, r2: number, n: number) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? r1 : r2;
      return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ");

  return (
    <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} className={className} aria-hidden>
      <Frame background={NIGHT}>
        <rect x={20} y={20} width={CARD_W - 40} height={CARD_H - 40} rx={4} fill="none" stroke={GOLD} strokeWidth={0.6} strokeDasharray="1 3" />
        {BACK_STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={GOLD_LIGHT} />
        ))}
        <circle cx={cx} cy={cy} r={58} fill="none" stroke={GOLD} strokeWidth={0.8} />
        <circle cx={cx} cy={cy} r={50} fill="none" stroke={GOLD} strokeWidth={0.5} strokeDasharray="2 3" />
        <polygon points={starPoints(46, 14, 8)} fill="none" stroke={GOLD} strokeWidth={1} />
        <polygon points={starPoints(30, 10, 8)} fill={GOLD} fillOpacity={0.25} stroke={GOLD_LIGHT} strokeWidth={0.8} />
        <circle cx={cx} cy={cy} r={8} fill={GOLD_LIGHT} />
        {/* 上下月相 */}
        {[cy - 104, cy + 104].map((y, i) => (
          <g key={i}>
            <circle cx={cx} cy={y} r={9} fill={GOLD_LIGHT} />
            <circle cx={cx - 26} cy={y} r={7} fill={GOLD_LIGHT} />
            <circle cx={cx - 22.5} cy={y} r={7} fill={NIGHT} />
            <circle cx={cx + 26} cy={y} r={7} fill={GOLD_LIGHT} />
            <circle cx={cx + 22.5} cy={y} r={7} fill={NIGHT} />
          </g>
        ))}
      </Frame>
    </svg>
  );
}
