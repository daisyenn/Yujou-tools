// 粉蠟筆手繪效果的 SVG 小工具：抖動的圓、蠟筆顆粒濾鏡

type Wobble = { amp: number; seed: number };

// 用固定的 sin 疊加產生「手抖」的半徑，結果是確定的（伺服器與瀏覽器一致）
function wobbleRadius(theta: number, r: number, { amp, seed }: Wobble) {
  return (
    r +
    amp *
      (0.55 * Math.sin(3 * theta + seed) +
        0.3 * Math.sin(5 * theta + seed * 2.3) +
        0.15 * Math.sin(9 * theta + seed * 4.1))
  );
}

const round = (n: number) => Math.round(n * 100) / 100;

// 產生一個不太圓、像手畫的封閉圓形路徑（Catmull-Rom 平滑）
export function wobblyCircle(
  cx: number,
  cy: number,
  r: number,
  amp = 4,
  seed = 1,
  points = 36,
) {
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2;
    const rr = wobbleRadius(t, r, { amp, seed });
    pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]);
  }
  const n = pts.length;
  let d = `M ${round(pts[0][0])} ${round(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(p2[0])} ${round(p2[1])}`;
  }
  return d + " Z";
}

// 固定種子的亂數：伺服器與瀏覽器畫出完全一樣的筆觸
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// 粉彩蠟筆濾鏡：粗顆粒（露出紙色）+ 邊緣明顯抖動
export function CrayonDefs() {
  return (
    <defs>
      {/* 塗滿的粉彩：有方向的筆觸顆粒，會透出底下的紙 */}
      <filter id="crayon-fill" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09 0.75" numOctaves="3" seed="3" result="streak" />
        <feColorMatrix
          in="streak"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -1.45"
          result="grain"
        />
        <feComposite in="SourceGraphic" in2="grain" operator="in" result="textured" />
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="8" result="wobble" />
        <feDisplacementMap in="textured" in2="wobble" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      {/* 粉彩線條：粗糙、斷斷續續 */}
      <filter id="crayon-line" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -1.55"
          result="grain"
        />
        <feComposite in="SourceGraphic" in2="grain" operator="in" result="textured" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="2" result="wobble" />
        <feDisplacementMap in="textured" in2="wobble" scale="4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );
}

// 小番茄圖示（完成的番茄數）：參考水彩蘋果的朱紅、深紅斑塊、金色小點、咖啡色果梗
const SPECKLES: [number, number][] = [
  [14, 20], [24, 18], [29, 25], [17, 29], [23, 31], [12, 25], [27, 32],
];

export function Tomato({ done, size = 34 }: { done: boolean; size?: number }) {
  if (!done) {
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        <path
          d={wobblyCircle(20, 24, 13, 1.2, 2, 18)}
          fill="#f6efc8"
          stroke="#6b4430"
          strokeOpacity={0.35}
          strokeWidth={1.5}
          strokeDasharray="3 3"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <g filter="url(#crayon-line)">
        <path d={wobblyCircle(20, 24, 13.5, 1.4, 2, 18)} fill="#e2412a" />
        <path d={wobblyCircle(18, 22, 7, 1.5, 5, 12)} fill="#c22a1c" opacity={0.55} />
        {SPECKLES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.9} fill="#f0c25a" />
        ))}
        <path d="M20 12 C 20 8, 21 6, 23 4" stroke="#5a3a2a" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <path d="M20 11 C 16 8, 12 9, 11 11 C 14 12, 17 12, 20 11 Z" fill="#7a8a43" />
      </g>
    </svg>
  );
}
