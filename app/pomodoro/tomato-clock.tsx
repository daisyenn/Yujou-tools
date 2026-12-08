// 粉彩蠟筆畫的番茄時鐘
import type { Ref } from "react";
import { CrayonDefs, rng, wobblyCircle } from "./crayon";

export const VIEW_W = 400;
export const VIEW_H = 430;
export const CX = 200;
export const CY = 240;

const FACE_R = 138;
const SECTOR_R = 116;
const BODY_RX = 188;
const BODY_RY = 176;

const INK = "#3b2a22";
const RED = "#e2412a";
const DEEP_RED = "#c22a1c";
const CREAM = "#f6efc8";

const r2 = (n: number) => Math.round(n * 10) / 10;

export function polar(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
}

function sectorPath(angle: number, r: number) {
  if (angle <= 0) return "M 0 0";
  if (angle >= 359.9) {
    return `M ${CX} ${CY - r} A ${r} ${r} 0 1 1 ${CX - 0.01} ${CY - r} Z`;
  }
  const [x, y] = polar(angle, r);
  return `M ${CX} ${CY} L ${CX} ${CY - r} A ${r} ${r} 0 ${angle > 180 ? 1 : 0} 1 ${x} ${y} Z`;
}

// 番茄外形：稍扁、有幾道淺淺的瓣、頂部微凹
function tomatoBody(rx: number, ry: number, seed: number) {
  const rand = rng(seed);
  const n = 48;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const lobe = 1 + 0.035 * Math.cos(5 * t) + (rand() - 0.5) * 0.025;
    const dip = 1 - 0.09 * Math.exp(-Math.pow((t - Math.PI * 1.5) / 0.35, 2));
    pts.push([CX + rx * lobe * Math.cos(t), CY + ry * lobe * dip * Math.sin(t)]);
  }
  let d = `M ${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C ${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + " Z";
}

type Stroke = { d: string; color: string; width: number; opacity: number };

// 番茄表皮：沿著弧度疊上許多粉彩筆觸，左上偏亮、右下偏深
function bodyStrokes(): Stroke[] {
  const rand = rng(42);
  const out: Stroke[] = [];
  for (let i = 0; i < 110; i++) {
    const t0 = rand() * Math.PI * 2;
    const len = 0.25 + rand() * 0.55;
    const rf = 0.45 + rand() * 0.52;
    const pts: string[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = t0 + (len * k) / 6;
      const jitter = (rand() - 0.5) * 4;
      pts.push(
        `${r2(CX + BODY_RX * rf * Math.cos(t) + jitter)} ${r2(CY + BODY_RY * rf * Math.sin(t) + jitter)}`,
      );
    }
    // 左上（亮面）多一點亮橘紅，右下多一點深紅
    const light = Math.cos(t0 + len / 2 - Math.PI * 1.25);
    const pick = rand() + light * 0.35;
    const color =
      pick > 0.95 ? "#ff8c62" : pick > 0.6 ? "#f0583a" : pick > 0.25 ? RED : DEEP_RED;
    out.push({
      d: `M ${pts.join(" L ")}`,
      color,
      width: 7 + rand() * 9,
      opacity: 0.35 + rand() * 0.4,
    });
  }
  return out;
}

// 鐘面：米白色的斜向粉彩筆觸
function faceStrokes(): Stroke[] {
  const rand = rng(7);
  const out: Stroke[] = [];
  for (let i = 0; i < 70; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * FACE_R * 0.88;
    const x = CX + dist * Math.cos(a);
    const y = CY + dist * Math.sin(a);
    const dir = ((-35 + (rand() - 0.5) * 30) * Math.PI) / 180;
    const half = 10 + rand() * 18;
    out.push({
      d: `M ${r2(x - half * Math.cos(dir))} ${r2(y - half * Math.sin(dir))} L ${r2(x + half * Math.cos(dir))} ${r2(y + half * Math.sin(dir))}`,
      color: rand() > 0.5 ? "#fff9e0" : "#eadc98",
      width: 5 + rand() * 6,
      opacity: 0.45 + rand() * 0.35,
    });
  }
  return out;
}

// 表皮上的金色小斑點（避開鐘面）
function speckles() {
  const rand = rng(99);
  const out: [number, number, number][] = [];
  while (out.length < 34) {
    const t = rand() * Math.PI * 2;
    const rf = 0.3 + rand() * 0.62;
    const x = CX + BODY_RX * rf * Math.cos(t);
    const y = CY + BODY_RY * rf * Math.sin(t);
    if (Math.hypot(x - CX, y - CY) > FACE_R + 10) out.push([r2(x), r2(y), 1 + rand() * 1.3]);
  }
  return out;
}

// 斜線排線（套在剩餘時間的扇形上）
function hatchLines() {
  const lines: string[] = [];
  for (let k = -SECTOR_R * 2; k <= SECTOR_R * 2; k += 8) {
    lines.push(`M ${CX + k - SECTOR_R} ${CY + SECTOR_R} L ${CX + k + SECTOR_R} ${CY - SECTOR_R}`);
  }
  return lines.join(" ");
}

// 綠色蒂頭的葉片
function sepal(angleDeg: number, length: number, width: number) {
  const ox = CX;
  const oy = CY - BODY_RY * 0.93;
  const a = (angleDeg * Math.PI) / 180;
  const tx = ox + length * Math.cos(a);
  const ty = oy + length * Math.sin(a);
  const mx = (ox + tx) / 2;
  const my = (oy + ty) / 2;
  const px = -Math.sin(a) * width;
  const py = Math.cos(a) * width;
  return `M ${r2(ox)} ${r2(oy)} Q ${r2(mx + px)} ${r2(my + py)} ${r2(tx)} ${r2(ty)} Q ${r2(mx - px)} ${r2(my - py)} ${r2(ox)} ${r2(oy)} Z`;
}

// 這些都是固定不變的筆觸，只算一次
const BODY = tomatoBody(BODY_RX, BODY_RY, 11);
const BODY_STROKES = bodyStrokes();
const FACE_STROKES = faceStrokes();
const SPECKLES = speckles();
const HATCH = hatchLines();
const SEPALS = [
  { angle: 196, len: 70, w: 17 },
  { angle: 158, len: 60, w: 16 },
  { angle: 120, len: 42, w: 14 },
  { angle: 62, len: 44, w: 14 },
  { angle: 24, len: 62, w: 16 },
  { angle: -16, len: 68, w: 17 },
];
const NUMBER_TILT = [-6, 4, -3, 7, -5, 2, -8, 5, -2, 6, -4, 3];

type Props = {
  sectorAngle: number;
  sectorColor: string;
  showDeepCore: boolean;
  label: string;
  minuteHandRef: Ref<SVGGElement>;
  secondHandRef: Ref<SVGGElement>;
};

export default function TomatoClock({
  sectorAngle,
  sectorColor,
  showDeepCore,
  label,
  minuteHandRef,
  secondHandRef,
}: Props) {
  const stemTop = CY - BODY_RY * 0.93;

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full max-w-[440px]" role="img" aria-label={label}>
      <CrayonDefs />
      <defs>
        <clipPath id="tomato-body-clip">
          <path d={BODY} />
        </clipPath>
        <clipPath id="sector-clip">
          <path d={sectorPath(sectorAngle, SECTOR_R)} />
        </clipPath>
      </defs>

      {/* 番茄本體：底色 + 一層層粉彩筆觸 */}
      <path d={BODY} fill={RED} filter="url(#crayon-fill)" />
      <path d={BODY} fill={RED} opacity={0.55} filter="url(#crayon-line)" />
      <g clipPath="url(#tomato-body-clip)" filter="url(#crayon-line)">
        {BODY_STROKES.map((s, i) => (
          <path
            key={i}
            d={s.d}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width}
            strokeOpacity={s.opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <path d={BODY} fill="none" stroke={DEEP_RED} strokeWidth={5} opacity={0.7} filter="url(#crayon-line)" />
      <g filter="url(#crayon-line)">
        {SPECKLES.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#f3c768" />
        ))}
      </g>

      {/* 米白鐘面 */}
      <path d={wobblyCircle(CX, CY, FACE_R + 4, 3, 2.7)} fill={CREAM} filter="url(#crayon-line)" />
      <path d={wobblyCircle(CX, CY, FACE_R, 3, 0.6)} fill={CREAM} />
      <g filter="url(#crayon-line)">
        {FACE_STROKES.map((s, i) => (
          <path key={i} d={s.d} stroke={s.color} strokeWidth={s.width} strokeOpacity={s.opacity} strokeLinecap="round" />
        ))}
      </g>
      <path d={wobblyCircle(CX, CY, FACE_R + 2, 3, 5.1)} fill="none" stroke="#8a5a3c" strokeWidth={3} opacity={0.6} filter="url(#crayon-line)" />

      {/* 果梗與綠色蒂頭 */}
      <path
        d={`M ${CX} ${stemTop + 8} C ${CX - 2} ${stemTop - 20}, ${CX + 6} ${stemTop - 40}, ${CX + 20} ${stemTop - 52}`}
        fill="none"
        stroke="#5a4a24"
        strokeWidth={10}
        strokeLinecap="round"
        filter="url(#crayon-line)"
      />
      <g filter="url(#crayon-line)">
        {SEPALS.map((s, i) => (
          <path key={i} d={sepal(s.angle, s.len, s.w)} fill="#4f6e2a" />
        ))}
      </g>
      <g filter="url(#crayon-fill)">
        {SEPALS.map((s, i) => (
          <path key={i} d={sepal(s.angle, s.len * 0.95, s.w * 0.9)} fill={i % 2 ? "#7a9a40" : "#668a34"} />
        ))}
      </g>
      <g filter="url(#crayon-line)">
        {SEPALS.map((s, i) => (
          <path key={i} d={sepal(s.angle, s.len * 0.8, s.w * 0.35)} fill="#9bb55a" opacity={0.7} />
        ))}
      </g>

      {/* 剩餘時間：粉彩塗色 + 斜線排線 */}
      <path d={sectorPath(sectorAngle, SECTOR_R)} fill={sectorColor} opacity={0.72} filter="url(#crayon-fill)" />
      {showDeepCore && (
        <path d={sectorPath(sectorAngle, SECTOR_R * 0.55)} fill={DEEP_RED} opacity={0.3} filter="url(#crayon-fill)" />
      )}
      <g clipPath="url(#sector-clip)">
        <path d={HATCH} stroke={sectorColor} strokeWidth={3.5} strokeLinecap="round" opacity={0.55} filter="url(#crayon-line)" />
      </g>

      {/* 刻度 */}
      <g filter="url(#crayon-line)">
        {Array.from({ length: 60 }, (_, i) => {
          const big = i % 5 === 0;
          const [x1, y1] = polar(i * 6, big ? 120 : 124);
          const [x2, y2] = polar(i * 6, 130);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={INK}
              strokeWidth={big ? 4.5 : 1.8}
              strokeLinecap="round"
              opacity={big ? 0.9 : 0.45}
            />
          );
        })}
      </g>

      {/* 數字（分鐘） */}
      <g filter="url(#crayon-line)" style={{ fontFamily: "var(--font-gaegu)" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = polar(i * 30, 100);
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={26}
              fontWeight={700}
              fill={INK}
              transform={`rotate(${NUMBER_TILT[i]} ${x} ${y})`}
            >
              {i * 5}
            </text>
          );
        })}
      </g>

      {/* 分針：外層轉動、內層套粉彩濾鏡 */}
      <g ref={minuteHandRef}>
        <path
          d={`M ${CX - 7} ${CY + 14} L ${CX - 3} ${CY - 88} L ${CX + 3} ${CY - 88} L ${CX + 7} ${CY + 14} Z`}
          fill={INK}
          filter="url(#crayon-line)"
        />
      </g>

      {/* 秒針 */}
      <g ref={secondHandRef}>
        <g filter="url(#crayon-line)">
          <line x1={CX} y1={CY + 22} x2={CX} y2={CY - 116} stroke={CREAM} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
          <line x1={CX} y1={CY + 22} x2={CX} y2={CY - 116} stroke={DEEP_RED} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      </g>
      <path d={wobblyCircle(CX, CY, 9, 1, 3, 12)} fill={INK} filter="url(#crayon-line)" />
      <circle cx={CX} cy={CY} r={3} fill="#e8b04a" />
    </svg>
  );
}
