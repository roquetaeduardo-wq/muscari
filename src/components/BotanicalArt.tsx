import React from "react";
import type { DecoKind } from "../data/catalog";

interface ArrangementSvgProps {
  colors: string[];
  vaseColor?: string;
  tall?: boolean;
  className?: string;
  animate?: boolean;
}

function BloomGroup({
  cx,
  cy,
  r,
  color,
  index,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  index: number;
}) {
  return (
    <g className="bl" style={{ ["--i" as string]: index }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy - r * 0.55}
          rx={r * 0.42}
          ry={r * 0.62}
          fill={color}
          transform={`rotate(${i * 60} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.3} fill="#000" opacity="0.18" />
      <circle cx={cx - r * 0.08} cy={cy - r * 0.08} r={r * 0.16} fill="#fff" opacity="0.5" />
    </g>
  );
}

export const ArrangementSvg: React.FC<ArrangementSvgProps> = ({
  colors,
  vaseColor = "#c97b5a",
  tall = false,
  className = "w-full h-auto block",
  animate = true,
}) => {
  const palette = colors.length > 0 ? colors : ["#f28aa8", "#ffffff", "#f7c6a3"];
  const top = tall ? 150 : 165;
  const base = 230;
  const pts: [number, number][] = tall
    ? [
        [100, 40],
        [72, 62],
        [128, 62],
        [90, 88],
        [114, 92],
        [60, 98],
        [140, 100],
        [100, 112],
      ]
    : [
        [100, 92],
        [70, 104],
        [130, 104],
        [86, 78],
        [116, 80],
        [52, 122],
        [148, 122],
        [100, 124],
      ];

  return (
    <svg
      viewBox="0 0 200 250"
      role="img"
      aria-label="Ilustración de arreglo floral"
      className={`${animate ? "anim-botanical " : ""}${className}`}
    >
      <ellipse cx="100" cy={base + 4} rx="70" ry="7" fill="#000" opacity="0.12" />
      {pts.map(([x, y], i) => (
        <path
          key={`stem-${i}`}
          d={`M100 ${top + 4} Q${(x + 100) / 2} ${(y + top) / 2 + 10} ${x} ${y}`}
          stroke="#4f7a55"
          strokeWidth="2.4"
          fill="none"
        />
      ))}
      {pts.slice(0, 6).map(([x, y], i) => {
        const lx = (x + 100) / 2 + (x < 100 ? -8 : 8);
        const ly = (y + top) / 2 + 12;
        return (
          <ellipse
            key={`leaf-${i}`}
            cx={lx}
            cy={ly}
            rx="7"
            ry="16"
            fill={i % 2 ? "#4f7a55" : "#6f9a6b"}
            transform={`rotate(${x < 100 ? -35 : 35} ${(x + 100) / 2} ${ly})`}
          />
        );
      })}
      {pts.map(([x, y], i) => (
        <BloomGroup
          key={`bloom-${i}`}
          cx={x}
          cy={y}
          r={i === 0 ? 20 : 15 + (i % 3) * 2}
          color={palette[i % palette.length]}
          index={i}
        />
      ))}
      {tall ? (
        <g>
          <path d={`M80 ${top} h40 l-4 70 q-16 8 -32 0z`} fill={vaseColor} />
          <path d={`M84 ${top} h6 l-2 66 h-4z`} fill="#fff" opacity="0.22" />
        </g>
      ) : (
        <g>
          <path d={`M58 ${top} h84 q-4 52 -42 56 q-38 -4 -42 -56z`} fill={vaseColor} />
          <path d={`M64 ${top} h10 q0 30 14 46 q-22 -6 -24 -46z`} fill="#fff" opacity="0.22" />
        </g>
      )}
    </svg>
  );
};

export const HeroEditorialArt: React.FC = () => {
  return (
    <svg
      viewBox="0 0 520 460"
      role="img"
      aria-label="Arreglo floral editorial sobre una mesa de comedor"
      className="w-full h-auto block anim-botanical"
    >
      <circle cx="260" cy="225" r="202" fill="var(--blush)" />
      <rect x="30" y="400" width="460" height="1.5" fill="currentColor" />
      <g transform="translate(95 4) scale(1.65)">
        <ArrangementGroupEmbedded
          colors={["#f28aa8", "#ffffff", "#7a1e2e", "#f7c6a3", "#e85d75"]}
          vaseColor="#c97b5a"
          tall={false}
        />
      </g>
      <g transform="translate(396 296) scale(0.42)">
        <ArrangementGroupEmbedded
          colors={["#ffffff", "#f28aa8"]}
          vaseColor="#e8e2d6"
          tall={true}
        />
      </g>
    </svg>
  );
};

function ArrangementGroupEmbedded({
  colors,
  vaseColor,
  tall,
}: {
  colors: string[];
  vaseColor: string;
  tall: boolean;
}) {
  const top = tall ? 150 : 165;
  const base = 230;
  const pts: [number, number][] = tall
    ? [
        [100, 40],
        [72, 62],
        [128, 62],
        [90, 88],
        [114, 92],
        [60, 98],
        [140, 100],
        [100, 112],
      ]
    : [
        [100, 92],
        [70, 104],
        [130, 104],
        [86, 78],
        [116, 80],
        [52, 122],
        [148, 122],
        [100, 124],
      ];

  return (
    <g>
      <ellipse cx="100" cy={base + 4} rx="70" ry="7" fill="#000" opacity="0.12" />
      {pts.map(([x, y], i) => (
        <path
          key={i}
          d={`M100 ${top + 4} Q${(x + 100) / 2} ${(y + top) / 2 + 10} ${x} ${y}`}
          stroke="#4f7a55"
          strokeWidth="2.4"
          fill="none"
        />
      ))}
      {pts.slice(0, 6).map(([x, y], i) => {
        const lx = (x + 100) / 2 + (x < 100 ? -8 : 8);
        const ly = (y + top) / 2 + 12;
        return (
          <ellipse
            key={i}
            cx={lx}
            cy={ly}
            rx="7"
            ry="16"
            fill={i % 2 ? "#4f7a55" : "#6f9a6b"}
            transform={`rotate(${x < 100 ? -35 : 35} ${(x + 100) / 2} ${ly})`}
          />
        );
      })}
      {pts.map(([x, y], i) => (
        <BloomGroup
          key={i}
          cx={x}
          cy={y}
          r={i === 0 ? 20 : 15 + (i % 3) * 2}
          color={colors[i % colors.length]}
          index={i}
        />
      ))}
      {tall ? (
        <g>
          <path d={`M80 ${top} h40 l-4 70 q-16 8 -32 0z`} fill={vaseColor} />
          <path d={`M84 ${top} h6 l-2 66 h-4z`} fill="#fff" opacity="0.22" />
        </g>
      ) : (
        <g>
          <path d={`M58 ${top} h84 q-4 52 -42 56 q-38 -4 -42 -56z`} fill={vaseColor} />
          <path d={`M64 ${top} h10 q0 30 14 46 q-22 -6 -24 -46z`} fill="#fff" opacity="0.22" />
        </g>
      )}
    </g>
  );
}

export const DecoObjectSvg: React.FC<{
  kind?: DecoKind;
  colors: string[];
  className?: string;
}> = ({ kind = "oleo", colors, className = "w-full h-auto block" }) => {
  const [a = "#e9dcc6", b = "#7a7a3a", d = "#b5654a", e = "#3d2b22"] = colors;
  const gold = "#c9a35c";

  return (
    <svg viewBox="0 0 200 160" role="img" aria-label="Ilustración de pieza decorativa" className={className}>
      {kind === "oleo" && (
        <g>
          <rect x="38" y="10" width="124" height="134" fill={gold} />
          <rect x="44" y="16" width="112" height="122" fill={a} />
          <path d="M44 96 q40 -40 112 -10 v52 h-112z" fill={b} />
          <circle cx="118" cy="52" r="20" fill={d} />
          <path d="M60 138 q30 -46 70 -20 l26 20z" fill={e} opacity="0.8" />
        </g>
      )}
      {kind === "diptico" && (
        <g>
          <rect x="24" y="14" width="72" height="128" fill={a} />
          <rect x="104" y="14" width="72" height="128" fill={a} />
          <g fill="none" stroke={b} strokeWidth="5" opacity="0.8">
            <path d="M30 120 q30 -70 60 -30" />
            <path d="M110 60 q30 70 60 30" />
            <path d="M30 50 q30 -20 60 0" />
          </g>
          <circle cx="140" cy="44" r="12" fill={d} />
        </g>
      )}
      {kind === "seri" && (
        <g>
          <rect x="46" y="10" width="108" height="136" fill="#1b1b1b" />
          <rect x="52" y="16" width="96" height="124" fill="#f6efe6" />
          <circle cx="100" cy="66" r="26" fill={a} />
          <rect x="72" y="100" width="56" height="8" fill={b} />
          <rect x="82" y="114" width="36" height="4" fill={d} />
        </g>
      )}
      {kind === "espejo" && (
        <g>
          <path
            d="M100 12 C150 10 170 50 160 92 C150 140 110 150 82 142 C44 132 30 96 40 60 C48 28 70 13 100 12z"
            fill={gold}
          />
          <path
            d="M100 22 C142 20 156 54 150 90 C142 130 108 138 84 132 C52 124 42 94 50 62 C56 36 74 23 100 22z"
            fill="#b9cfd2"
          />
          <path d="M70 50 l40 -16 M66 70 l60 -24" stroke="#fff" strokeWidth="5" opacity="0.5" />
        </g>
      )}
      {kind === "lampara" && (
        <g>
          <path d="M48 70 q52 -70 104 0z" fill={a} />
          <rect x="94" y="70" width="12" height="44" fill={b} />
          <ellipse cx="100" cy="122" rx="40" ry="10" fill={d} />
          <rect x="60" y="122" width="80" height="18" fill={d} />
          <ellipse cx="100" cy="140" rx="40" ry="8" fill={e} />
          <g stroke={e} strokeWidth="1.2" opacity="0.6">
            <path d="M64 128 h20 M100 134 h30" />
          </g>
          <ellipse cx="100" cy="70" rx="52" ry="6" fill="#fff3c4" opacity="0.7" />
        </g>
      )}
      {kind === "cojines" && (
        <g>
          <rect x="28" y="50" width="86" height="80" rx="18" fill={a} transform="rotate(-6 71 90)" />
          <rect x="88" y="44" width="84" height="84" rx="22" fill={b} />
          <g fill={d} opacity="0.55">
            {Array.from({ length: 20 }, (_, i) => (
              <circle key={i} cx={100 + (i % 5) * 15} cy={58 + Math.floor(i / 5) * 17} r="3.5" />
            ))}
          </g>
        </g>
      )}
      {kind === "manta" && (
        <g>
          <path d="M30 50 h140 v60 q-70 30 -140 0z" fill={a} />
          <path d="M30 50 h140 v18 h-140z" fill={b} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x={40 + i * 19}
              y="68"
              width="6"
              height={44 + (i % 2) * 6}
              fill={d}
              opacity="0.7"
            />
          ))}
          <path
            d="M30 110 v14 M50 116 v14 M70 120 v14 M130 120 v14 M150 116 v14 M170 110 v14"
            stroke={b}
            strokeWidth="3"
          />
        </g>
      )}
      {kind === "camino" && (
        <g>
          <rect x="10" y="62" width="180" height="40" fill={a} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${22 + i * 22} 82 l9 -12 l9 12 l-9 12z`} fill={b} />
          ))}
          <rect x="10" y="62" width="180" height="4" fill={d} />
          <rect x="10" y="98" width="180" height="4" fill={d} />
        </g>
      )}
      {kind === "tela" && (
        <g>
          <rect x="40" y="30" width="110" height="110" fill={a} />
          <circle cx="74" cy="64" r="22" fill={b} />
          <circle cx="124" cy="110" r="26" fill={d} />
          <path d="M58 120 q20 -24 40 0" stroke={b} strokeWidth="8" fill="none" />
          <ellipse cx="150" cy="85" rx="16" ry="56" fill={e} />
          <ellipse cx="150" cy="85" rx="6" ry="20" fill="#000" opacity="0.2" />
        </g>
      )}
      {kind === "escultura" && (
        <g>
          <path d="M60 140 q-20 -50 10 -80 q20 -20 10 -40 q30 10 24 50 q-6 40 16 70z" fill={a} />
          <ellipse cx="130" cy="108" rx="26" ry="32" fill={b} />
          <ellipse cx="130" cy="96" rx="10" ry="12" fill={d} />
          <rect x="40" y="140" width="120" height="6" fill={d} opacity="0.5" />
        </g>
      )}
      {kind === "charola" && (
        <g>
          <ellipse cx="100" cy="100" rx="84" ry="34" fill={b} />
          <ellipse cx="100" cy="94" rx="80" ry="30" fill={a} />
          <path d="M40 90 q30 10 50 -4 t60 6" stroke={d} strokeWidth="2" fill="none" opacity="0.6" />
          <circle cx="76" cy="80" r="12" fill={e} />
          <rect x="108" y="64" width="16" height="26" rx="4" fill="#f6efe6" />
        </g>
      )}
      {kind === "candelabro" && (
        <g>
          <rect x="92" y="40" width="16" height="96" fill={gold} />
          <path d="M60 136 h80 l-8 -12 h-64z" fill={gold} />
          <path d="M50 64 h100 v8 h-100z" fill={gold} />
          <rect x="52" y="44" width="12" height="20" fill={gold} />
          <rect x="136" y="44" width="12" height="20" fill={gold} />
          {[58, 100, 142].map((x) => (
            <g key={x}>
              <rect
                x={x - 5}
                y={x === 100 ? 14 : 22}
                width="10"
                height={x === 100 ? 26 : 22}
                fill="#f6efe6"
              />
              <path
                d={`M${x} ${x === 100 ? 4 : 12} q5 6 0 10 q-5 -4 0 -10z`}
                fill="#ffcf5a"
              />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

function MiniFl({
  x,
  y,
  r,
  c,
  center = "#c9a35c",
}: {
  x: number;
  y: number;
  r: number;
  c: string;
  center?: string;
}) {
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y - r * 0.55}
          rx={r * 0.4}
          ry={r * 0.6}
          fill={c}
          transform={`rotate(${i * 60} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.28} fill={center} />
    </g>
  );
}

export const StepOptionIcon: React.FC<{
  iconKey?: string;
  paletteColors?: string[];
}> = ({ iconKey, paletteColors }) => {
  if (paletteColors && paletteColors.length > 0) {
    return (
      <svg viewBox="0 0 120 90" aria-hidden="true" className="w-full h-full block">
        {paletteColors.map((col, i) => (
          <circle
            key={i}
            cx={32 + i * 19}
            cy={45 + (i % 2 ? -6 : 6)}
            r="22"
            fill={col}
            stroke="rgba(0,0,0,0.12)"
          />
        ))}
      </svg>
    );
  }

  const R = "#7a1e2e";
  const P = "#f28aa8";
  const G = "#4f7a55";
  const Y = "#c9a35c";
  const O = "#e8822c";
  const W0 = "#fffdf9";

  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" className="w-full h-full block">
      {iconKey === "navidad" && (
        <g>
          <path d="M60 8 l26 30 h-12 l20 24 h-14 l18 22 h-76 l18 -22 h-14 l20 -24 h-12z" fill={G} />
          <rect x="55" y="84" width="10" height="8" fill="#6b4a32" />
          <path d="M60 2 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill={Y} />
          {[
            [48, 40, R],
            [70, 54, Y],
            [44, 66, R],
            [78, 74, R],
            [58, 70, Y],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="4" fill={c as string} />
          ))}
        </g>
      )}
      {iconKey === "anio" && (
        <g>
          <path d="M38 20 h18 l-3 24 q-6 6 -12 0z M64 20 h18 l-3 24 q-6 6 -12 0z" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M47 48 v26 M73 48 v26 M38 76 h18 M64 76 h18" stroke="currentColor" strokeWidth="2" />
          <path d="M40 26 h14 l-2 14 q-5 4 -10 0z M66 26 h14 l-2 14 q-5 4 -10 0z" fill={Y} />
        </g>
      )}
      {iconKey === "reyes" && (
        <g>
          <path d="M24 66 l-4 -40 18 16 22 -26 22 26 18 -16 -4 40z" fill={Y} />
          <rect x="24" y="66" width="72" height="12" fill={Y} />
          <circle cx="40" cy="72" r="4" fill={R} />
          <circle cx="60" cy="72" r="4" fill={G} />
          <circle cx="80" cy="72" r="4" fill={R} />
        </g>
      )}
      {iconKey === "valentin" && (
        <g>
          <path d="M60 82 C20 56 18 26 40 20 C52 17 58 26 60 32 C62 26 68 17 80 20 C102 26 100 56 60 82z" fill={R} />
          <path d="M92 18 c-6 -4 -12 2 -6 8 l6 6 6 -6 c6 -6 0 -12 -6 -8z" fill={P} />
        </g>
      )}
      {iconKey === "madres" && (
        <g>
          <rect x="22" y="34" width="76" height="48" fill={W0} stroke="currentColor" strokeWidth="1.5" />
          <path d="M22 34 l38 26 38 -26" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 34 v-12" stroke={G} strokeWidth="2" />
          <MiniFl x={60} y={16} r={12} c={P} />
        </g>
      )}
      {iconKey === "muertos" && (
        <g>
          <MiniFl x={46} y={40} r={24} c={O} />
          <MiniFl x={46} y={40} r={14} c="#f5a623" />
          <rect x="80" y="40" width="14" height="40" fill={W0} stroke="currentColor" strokeWidth="1" />
          <path d="M87 26 q6 8 0 14 q-6 -6 0 -14z" fill={Y} />
          <path d="M46 62 v20" stroke={G} strokeWidth="2.5" />
        </g>
      )}
      {iconKey === "cumple" && (
        <g>
          <rect x="26" y="50" width="68" height="30" fill={P} />
          <rect x="34" y="34" width="52" height="18" fill={W0} stroke="currentColor" strokeWidth="1" />
          {[46, 60, 74].map((x) => (
            <g key={x}>
              <rect x={x - 2} y="20" width="4" height="14" fill={R} />
              <path d={`M${x} 10 q4 5 0 9 q-4 -4 0 -9z`} fill={Y} />
            </g>
          ))}
        </g>
      )}
      {iconKey === "aniversario" && (
        <g>
          <circle cx="48" cy="48" r="22" fill="none" stroke={Y} strokeWidth="5" />
          <circle cx="72" cy="48" r="22" fill="none" stroke={Y} strokeWidth="5" />
        </g>
      )}
      {iconKey === "boda" && (
        <g>
          <path d="M24 84 v-40 a36 36 0 0 1 72 0 v40" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M24 44 q36 -50 72 0" fill="none" stroke={G} strokeWidth="3" />
          <MiniFl x={32} y={26} r={9} c={P} />
          <MiniFl x={60} y={12} r={9} c={W0} />
          <MiniFl x={88} y={26} r={9} c={P} />
        </g>
      )}
      {iconKey === "bautizo" && (
        <g>
          <path d="M30 54 q16 -28 44 -18 q12 -12 22 -6 q-8 2 -10 10 q4 20 -20 26 q-18 4 -36 -12z" fill={W0} stroke="currentColor" strokeWidth="1.5" />
          <circle cx="86" cy="32" r="1.8" fill="currentColor" />
        </g>
      )}
      {iconKey === "casa" && (
        <g>
          <path d="M20 46 l40 -32 40 32" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <rect x="30" y="44" width="60" height="38" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M80 82 v-14" stroke={G} strokeWidth="2" />
          <MiniFl x={80} y={62} r={8} c={P} />
        </g>
      )}
      {iconKey === "gracias" && (
        <g>
          <rect x="20" y="24" width="80" height="54" fill={W0} stroke="currentColor" strokeWidth="1.5" />
          <path d="M20 24 l40 30 40 -30" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="60" cy="54" r="10" fill={R} />
        </g>
      )}
      {iconKey === "condolencias" && (
        <g>
          <path d="M60 86 v-50" stroke={G} strokeWidth="2.5" />
          <path d="M60 40 q-24 -6 -26 -30 q20 2 26 20 q6 -18 26 -20 q-2 24 -26 30z" fill={W0} stroke="currentColor" strokeWidth="1.2" />
          <path d="M60 40 v-18" stroke={Y} strokeWidth="3" />
        </g>
      )}
      {iconKey === "evento" && (
        <g>
          <rect x="10" y="56" width="100" height="5" fill="currentColor" />
          <path d="M20 61 v22 M100 61 v22" stroke="currentColor" strokeWidth="2" />
          <MiniFl x={52} y={40} r={9} c={P} />
          <MiniFl x={66} y={36} r={10} c={R} />
          <MiniFl x={60} y={48} r={8} c={W0} />
        </g>
      )}
      {iconKey === "comedor" && (
        <g>
          <rect x="22" y="44" width="76" height="5" fill="#8a5a3c" />
          <path d="M30 49 v32 M90 49 v32" stroke="#8a5a3c" strokeWidth="3" />
          <path d="M52 44 q8 -10 16 0z" fill="#c97b5a" />
          <MiniFl x={54} y={30} r={7} c={P} />
          <MiniFl x={66} y={30} r={7} c={R} />
          <MiniFl x={60} y={22} r={7} c={W0} />
        </g>
      )}
      {iconKey === "cocina" && (
        <g>
          <rect x="14" y="54" width="92" height="28" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="74" y="36" width="12" height="14" fill="#7fb0b8" />
          <MiniFl x={76} y={28} r={6} c="#ffd34d" />
          <MiniFl x={85} y={30} r={6} c={W0} />
        </g>
      )}
      {iconKey === "sala" && (
        <g>
          <rect x="14" y="36" width="70" height="26" rx="4" fill="#8a9a5b" />
          <rect x="10" y="50" width="78" height="18" rx="4" fill="#6f7f45" />
          <rect x="72" y="66" width="40" height="5" fill="#d8c3a5" />
          <MiniFl x={92} y={56} r={7} c={P} />
        </g>
      )}
      {iconKey === "recibidor" && (
        <g>
          <rect x="18" y="10" width="40" height="74" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="66" y="58" width="44" height="4" fill="currentColor" />
          <path d="M84 58 l-2 -16 h12 l-2 16z" fill="#2b2b2b" />
          <MiniFl x={82} y={14} r={6} c={W0} />
          <MiniFl x={100} y={18} r={6} c={P} />
        </g>
      )}
      {iconKey === "recamara" && (
        <g>
          <rect x="10" y="52" width="74" height="18" fill="#e8e2d6" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="34" width="8" height="46" fill="currentColor" />
          <rect x="97" y="44" width="8" height="12" fill="#bcd9df" />
          <MiniFl x={101} y={38} r={7} c="#c9b6e4" />
        </g>
      )}
      {iconKey === "bano" && (
        <g>
          <path d="M14 46 h92 v8 q0 22 -22 22 h-48 q-22 0 -22 -22z" fill={W0} stroke="currentColor" strokeWidth="2" />
          <path d="M92 46 v-16" stroke={G} strokeWidth="2" />
          <MiniFl x={92} y={24} r={8} c="#e6d5f5" />
        </g>
      )}
      {iconKey === "minimal" && (
        <g>
          <rect x="8" y="80" width="104" height="1.5" fill="currentColor" />
          <rect x="54" y="52" width="12" height="28" fill={W0} stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 52 q-2 -24 6 -40" stroke={G} strokeWidth="1.8" fill="none" />
          <MiniFl x={66} y={14} r={8} c={W0} />
        </g>
      )}
      {iconKey === "rustico" && (
        <g>
          <rect x="6" y="70" width="108" height="12" fill="#8a5a3c" />
          <path d="M40 70 q-12 -10 -6 -26 h32 q6 16 -6 26z" fill="#c97b5a" />
          <MiniFl x={40} y={30} r={9} c="#ffd34d" />
          <MiniFl x={58} y={26} r={10} c={W0} />
        </g>
      )}
      {iconKey === "boho" && (
        <g>
          <path d="M36 82 l-4 -26 h40 l-4 26z" fill="#b08a5a" />
          <path d="M44 56 q-8 -26 -16 -36 M52 56 q2 -30 0 -44 M62 56 q10 -24 20 -34" stroke="#c9b79c" strokeWidth="2" fill="none" />
          <ellipse cx="28" cy="20" rx="6" ry="12" fill="#ead9bf" />
          <ellipse cx="52" cy="12" rx="6" ry="12" fill="#ead9bf" />
          <ellipse cx="82" cy="22" rx="6" ry="12" fill="#ead9bf" />
        </g>
      )}
      {iconKey === "clasico" && (
        <g>
          <rect x="16" y="16" width="88" height="60" fill="none" stroke={Y} strokeWidth="1.5" />
          <path d="M50 78 q-8 -12 0 -18 h20 q8 6 0 18z" fill={W0} stroke={Y} strokeWidth="1.5" />
          <circle cx="48" cy="46" r="9" fill={P} />
          <circle cx="60" cy="40" r="9" fill={W0} />
          <circle cx="72" cy="46" r="9" fill={P} />
        </g>
      )}
      {iconKey === "japandi" && (
        <g>
          <rect x="10" y="72" width="100" height="8" fill="#d8c3a5" />
          <rect x="28" y="64" width="48" height="8" fill="#3a3632" />
          <path d="M52 62 q6 -26 34 -44" stroke="#5a4636" strokeWidth="2" fill="none" />
          <MiniFl x={88} y={18} r={6} c={W0} />
          <MiniFl x={48} y={52} r={7} c="#f4b6c2" />
        </g>
      )}
      {iconKey === "maximal" && (
        <g>
          <rect x="8" y="8" width="52" height="40" fill="#2f3e5c" />
          <rect x="60" y="8" width="52" height="40" fill={R} />
          <rect x="8" y="48" width="104" height="34" fill="#e8822c" />
          <MiniFl x={86} y={28} r={12} c={P} />
        </g>
      )}
      {iconKey === "peonia" && (
        <g>
          <path d="M60 86 v-28" stroke={G} strokeWidth="2.5" />
          {[30, 24, 18, 12, 7].map((r, i) => (
            <circle
              key={i}
              cx="60"
              cy={42 - i}
              r={r}
              fill={["#f6c9cf", "#f4b6c2", "#f28aa8", "#f4b6c2", "#e85d75"][i]}
              stroke="#fff"
              strokeWidth="1.2"
            />
          ))}
        </g>
      )}
      {iconKey === "rosa" && (
        <g>
          <path d="M60 86 v-30" stroke={G} strokeWidth="2.5" />
          <path d="M38 34 q0 24 22 24 q22 0 22 -24 q-10 8 -22 -2 q-12 10 -22 2z" fill="#c8243c" />
          <path d="M44 30 q16 -16 32 0 q-4 14 -16 12 q-12 2 -16 -12z" fill="#e0384f" />
        </g>
      )}
      {iconKey === "ranunculo" && (
        <g>
          <path d="M60 86 v-30" stroke={G} strokeWidth="2.5" />
          {[26, 21, 16, 11, 6].map((r, i) => (
            <circle
              key={i}
              cx="60"
              cy="40"
              r={r}
              fill="none"
              stroke={["#f7c6a3", "#f2b08a", "#ec9a72", "#e0855c", "#c96b44"][i]}
              strokeWidth="5"
            />
          ))}
        </g>
      )}
      {iconKey === "hortensia" && (
        <g>
          <path d="M60 86 v-24" stroke={G} strokeWidth="2.5" />
          {Array.from({ length: 14 }, (_, i) => {
            const a = i * 2.4;
            const r = 4 + i * 1.5;
            const x = 60 + Math.cos(a) * r;
            const y = 38 + Math.sin(a) * r * 0.85;
            return <circle key={i} cx={x} cy={y} r="6" fill={i % 2 ? "#9bb4e0" : "#b9a3e3"} />;
          })}
        </g>
      )}
      {iconKey === "orquidea" && (
        <g>
          <path d="M20 86 q0 -60 70 -70" stroke={G} strokeWidth="2" fill="none" />
          <MiniFl x={46} y={38} r={14} c={W0} center="#b24d8a" />
          <MiniFl x={74} y={24} r={12} c={W0} center="#b24d8a" />
        </g>
      )}
      {iconKey === "lisianthus" && (
        <g>
          <path d="M50 86 v-34 M70 86 v-40" stroke={G} strokeWidth="2.2" />
          <path d="M36 50 q0 -26 14 -26 q14 0 14 26 q-14 6 -28 0z" fill="#8e6cc2" />
          <path d="M64 34 q6 -14 12 0 q-6 4 -12 0z" fill="#c9b6e4" />
        </g>
      )}
      {iconKey === "alcatraz" && (
        <g>
          <path d="M56 86 q-2 -30 4 -52" stroke={G} strokeWidth="2.5" fill="none" />
          <path d="M60 36 q-22 -6 -18 -26 q18 -6 32 8 q10 10 -14 18z" fill={W0} stroke="currentColor" strokeWidth="1.2" />
          <path d="M58 32 q2 -10 0 -16" stroke={Y} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {iconKey === "tulipan" && (
        <g>
          <path d="M60 86 v-40" stroke={G} strokeWidth="2.5" />
          <path d="M44 22 q-2 22 16 26 q18 -4 16 -26 l-8 8 -8 -12 -8 12z" fill="#e0384f" />
        </g>
      )}
      {iconKey === "nardo" && (
        <g>
          <path d="M60 86 v-78" stroke={G} strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={60 + (i % 2 ? 7 : -7)}
              cy={16 + i * 9}
              r="4.5"
              fill={W0}
              stroke="#d8cfc3"
            />
          ))}
        </g>
      )}
      {iconKey === "dalia" && (
        <g>
          <path d="M60 86 v-30" stroke={G} strokeWidth="2.5" />
          <MiniFl x={60} y={40} r={24} c="#d6336c" />
          <MiniFl x={60} y={40} r={14} c="#f06292" />
        </g>
      )}
      {iconKey === "pampas" && (
        <g>
          {[
            [44, -12],
            [60, 0],
            [76, 12],
          ].map(([x, r]) => (
            <g key={x} transform={`rotate(${r} ${x} 86)`}>
              <path d={`M${x} 86 v-56`} stroke="#b9a283" strokeWidth="2" />
              <ellipse cx={x} cy="26" rx="9" ry="22" fill="#ead9bf" />
            </g>
          ))}
        </g>
      )}
      {iconKey === "eucalipto" && (
        <g>
          <path d="M60 86 q-6 -40 6 -80" stroke="#6b7f72" strokeWidth="2" fill="none" />
          {Array.from({ length: 8 }, (_, i) => (
            <circle
              key={i}
              cx={60 + (i % 2 ? 12 : -12)}
              cy={78 - i * 9}
              r={8 - i * 0.5}
              fill={i % 2 ? "#8fb3a3" : "#a7c4b5"}
            />
          ))}
        </g>
      )}
      {iconKey === "redondo" && (
        <g>
          <path d="M30 60 q30 -60 60 0z" fill={P} />
          <path d="M38 60 h44 q-4 20 -22 22 q-18 -2 -22 -22z" fill="#c97b5a" />
        </g>
      )}
      {iconKey === "alto" && (
        <g>
          <path d="M56 60 q-10 -30 -18 -54 M62 60 q4 -30 2 -56 M66 60 q14 -26 24 -48" stroke={G} strokeWidth="2.4" fill="none" />
          <MiniFl x={38} y={10} r={7} c={W0} />
          <MiniFl x={64} y={8} r={7} c={P} />
          <MiniFl x={90} y={14} r={7} c={W0} />
          <path d="M50 60 h20 l-3 26 h-14z" fill="#2b2b2b" />
        </g>
      )}
      {iconKey === "cascada" && (
        <g>
          <rect x="10" y="44" width="40" height="4" fill="currentColor" />
          <path d="M22 44 q-4 -14 10 -16 q18 0 18 16" fill="#c9a35c" />
          <path d="M40 34 q30 -8 46 20 q10 18 8 32" stroke={G} strokeWidth="2.5" fill="none" />
          <MiniFl x={48} y={26} r={6} c={W0} />
          <MiniFl x={70} y={36} r={6} c={P} />
          <MiniFl x={88} y={62} r={6} c={W0} />
        </g>
      )}
      {iconKey === "ikebana" && (
        <g>
          <rect x="20" y="70" width="80" height="10" fill="#3a3632" />
          <path d="M54 70 q-4 -40 -30 -62" stroke="#5a4636" strokeWidth="2.2" fill="none" />
          <MiniFl x={26} y={12} r={7} c={W0} />
          <MiniFl x={60} y={60} r={8} c="#e0384f" />
        </g>
      )}
      {iconKey === "varias" && (
        <g>
          {[
            [22, "#bcd9df", P],
            [46, "#e8e2d6", W0],
            [70, "#c97b5a", P],
            [94, "#bcd9df", "#f7c6a3"],
          ].map(([x, v, c], i) => (
            <g key={i}>
              <rect x={(x as number) - 6} y={60 - (i % 2) * 6} width="12" height={22 + (i % 2) * 6} fill={v as string} />
              <MiniFl x={x as number} y={44 - (i % 2) * 6} r={7} c={c as string} />
            </g>
          ))}
        </g>
      )}
      {iconKey === "barro" && (
        <g>
          <path d="M44 20 h32 v6 q22 14 18 38 q-4 20 -34 20 q-30 0 -34 -20 q-4 -24 18 -38z" fill="#c97b5a" />
          <path d="M36 50 q24 8 48 0" stroke="#a3603f" strokeWidth="2" fill="none" />
        </g>
      )}
      {iconKey === "cristal" && (
        <g>
          <rect x="40" y="16" width="40" height="68" fill="#bcd9df" opacity="0.45" stroke="#7fa9b3" strokeWidth="1.5" />
          <path d="M52 84 q2 -40 4 -78 M66 84 q-2 -40 -4 -76" stroke={G} strokeWidth="1.6" />
        </g>
      )}
      {iconKey === "ceramica" && (
        <g>
          <path d="M50 14 h20 v10 q20 10 20 34 q0 26 -30 26 q-30 0 -30 -26 q0 -24 20 -34z" fill="#e8e2d6" stroke="#cfc6b9" />
        </g>
      )}
      {iconKey === "laton" && (
        <g>
          <path d="M42 16 h36 l-6 10 q16 12 14 34 q-2 18 -12 22 h-28 q-10 -4 -12 -22 q-2 -22 14 -34z" fill={Y} />
          <rect x="40" y="82" width="40" height="4" fill="#a8843f" />
        </g>
      )}
      {iconKey === "piedra" && (
        <g>
          <rect x="30" y="26" width="60" height="58" fill="#d8c3a5" />
          <path d="M30 40 q30 6 60 -2 M30 60 q30 -4 60 4" stroke="#bfa785" strokeWidth="1.2" fill="none" />
        </g>
      )}
      {iconKey === "canasta" && (
        <g>
          <path d="M30 40 h60 l-8 44 h-44z" fill="#c49a62" />
          <path d="M36 40 q24 -40 48 0" fill="none" stroke="#8a6a40" strokeWidth="3" />
        </g>
      )}
      {iconKey === "sinaroma" && (
        <g>
          <MiniFl x={60} y={44} r={22} c={W0} />
          <circle cx="60" cy="44" r="34" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
        </g>
      )}
      {iconKey === "suave" && (
        <g>
          <MiniFl x={46} y={48} r={18} c={P} />
          <path d="M74 40 q6 -6 0 -12 q-6 -6 0 -12" stroke="currentColor" strokeWidth="1.6" fill="none" opacity="0.6" />
        </g>
      )}
      {iconKey === "intenso" && (
        <g>
          <MiniFl x={40} y={52} r={18} c={W0} />
          {[64, 78, 92].map((x) => (
            <path key={x} d={`M${x} 56 q8 -8 0 -16 q-8 -8 0 -16`} stroke="currentColor" strokeWidth="1.8" fill="none" opacity="0.7" />
          ))}
        </g>
      )}
      {iconKey === "sorpresa" && (
        <g>
          <rect x="28" y="38" width="64" height="44" fill={R} />
          <rect x="22" y="28" width="76" height="14" fill="#962637" />
          <rect x="56" y="28" width="8" height="54" fill={Y} />
          <text
            x="60"
            y="70"
            textAnchor="middle"
            fontFamily="Bodoni Moda, serif"
            fontStyle="italic"
            fontSize="22"
            fill={W0}
          >
            ?
          </text>
        </g>
      )}
      {iconKey === "otra" && (
        <g>
          <rect x="24" y="22" width="72" height="50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M60 34 v26 M47 47 h26" stroke="currentColor" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
