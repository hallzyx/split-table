import { useId } from "react";
import { type SeatNumber, seatVar } from "./seat";

const round = (n: number) => Math.round(n * 10) / 10;
const R = 196;
const SLIDE = 46;

/** After the entrance if there is one (see `--arrive` in globals.css). */
const arrive = (ms: number) => `calc(var(--arrive, 0ms) + ${ms}ms)`;

/** Rim marks for one half: 30 of the 60. */
function Rim({ side, cx, cy }: { side: 1 | -1; cx: number; cy: number }) {
  return Array.from({ length: 30 }, (_, i) => {
    const a = ((-90 + 3 + i * 6) * Math.PI) / 180;
    const [dx, dy] = [Math.cos(a) * side, Math.sin(a)];
    return (
      <line
        key={i}
        x1={round(cx + dx * (R + 11))}
        y1={round(cy + dy * (R + 11))}
        x2={round(cx + dx * (R + 22))}
        y2={round(cy + dy * (R + 22))}
        className="animate-tick stroke-table"
        style={{ animationDelay: arrive(500 + i * 28) }}
        strokeWidth="5"
        strokeLinecap="round"
      />
    );
  });
}

const chairs: { name: string; seat: SeatNumber; x: number; y: number; face: number }[] = [
  { name: "Mia", seat: 1, x: 92, y: 122, face: 35 },
  { name: "Ana", seat: 3, x: 100, y: 452, face: -40 },
  { name: "Leo", seat: 2, x: 574, y: 268, face: 160 },
];

/** Hero illustration: the logo at full size, with people around it. */
export function SplitTableHero({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="24 48 616 544"
      className={className}
      role="img"
      aria-label="A round table cut in two halves. One half, $1,500, is split equally. The other half, $1,500, is split by secret vote and covered with a checked cloth. Three teammates, Mia, Leo and Ana, sit around it."
    >
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#fff" />
          <rect width="22" height="44" fill="#dd2f63" opacity=".5" />
          <rect width="44" height="22" fill="#dd2f63" opacity=".5" />
        </pattern>
      </defs>

      <g className="animate-slide-up" style={{ "--slide": `${SLIDE}px`, animationDelay: arrive(350) } as React.CSSProperties}>
        <Rim side={-1} cx={315} cy={320 - SLIDE} />
        <path
          d={`M315 ${320 - SLIDE - R}v${R * 2}a${R} ${R} 0 0 1 0-${R * 2}Z`}
          className="fill-table"
        />
        <g textAnchor="middle" className="font-display">
          <text x="222" y="272" className="fill-white" fontSize="52" fontWeight="800" letterSpacing="-1">
            $1,500
          </text>
          <text x="222" y="308" className="fill-on-table" fontSize="25" fontWeight="600">
            split equally
          </text>
        </g>
      </g>

      <g className="animate-slide-down" style={{ "--slide": `${SLIDE}px`, animationDelay: arrive(350) } as React.CSSProperties}>
        <Rim side={1} cx={325} cy={320 + SLIDE} />
        <path
          d={`M325 ${320 + SLIDE - R}v${R * 2}a${R} ${R} 0 0 0 0-${R * 2}Z`}
          fill={`url(#${id})`}
        />
        <rect x="337" y="320" width="160" height="94" rx="20" fill="#fff" />
        <g textAnchor="middle" className="fill-ink font-display">
          <text x="417" y="368" fontSize="44" fontWeight="800" letterSpacing="-1">
            $1,500
          </text>
          <text x="417" y="398" fontSize="22" fontWeight="600">
            by secret vote
          </text>
        </g>
      </g>

      {chairs.map(({ name, seat, x, y, face }, i) => {
        const a = (face * Math.PI) / 180;
        return (
          <g
            key={name}
            className="animate-sit"
            style={
              {
                "--from-x": `${round(-Math.cos(a) * 40)}px`,
                "--from-y": `${round(-Math.sin(a) * 40)}px`,
                animationDelay: arrive(700 + i * 120),
              } as React.CSSProperties
            }
          >
            <path
              d="M-30-40A50 50 0 0 0-30 40"
              transform={`translate(${x} ${y}) rotate(${face})`}
              fill="none"
              className="stroke-table"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx={x} cy={y} r="38" fill={seatVar(seat)} />
            <text
              x={x}
              y={y + 8}
              textAnchor="middle"
              className="fill-ink font-display"
              fontSize="25"
              fontWeight="800"
            >
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
