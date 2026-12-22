import { useId } from "react";
import { type SeatNumber, seatVar } from "@/components/brand/seat";
import { Ring60 } from "@/components/brand/ring60";
import { cx } from "@/lib/cx";
import { EXAMPLE_TEAM } from "@/lib/split";

/** When a part plays. `--start` holds back a whole drawing, so neighbours can take turns. */
const at = (ms: number) => ({ "--at": `calc(var(--start, 0ms) + ${ms}ms)` }) as React.CSSProperties;

/** SVG parts scale around themselves, not around the corner of the drawing. */
const own = "[transform-box:fill-box] origin-center";

/** A `Seat` inside a drawing. */
function Dot({ name, seat, x, y, r, ms }: { name: string; seat: SeatNumber; x: number; y: number; r: number; ms: number }) {
  return (
    <g className={cx("in-seat", own)} style={at(ms)}>
      <circle cx={x} cy={y} r={r} fill={seatVar(seat)} />
      <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r} fontWeight="800" className="fill-ink font-display">
        {name.charAt(0)}
      </text>
    </g>
  );
}

/** The split mark, centred on a point. */
function Halves({ x, y, scale = 1, ms }: { x: number; y: number; scale?: number; ms: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-32 -32)`} className="fill-table">
      <path className="in-up" style={at(ms)} d="M30.5 6.5v37a18.5 18.5 0 0 1 0-37Z" />
      <path className="in-down" style={at(ms)} d="M33.5 20.5v37a18.5 18.5 0 0 0 0-37Z" />
    </g>
  );
}

/** Seen from the side. Both drawings use the same table, so only the cloth differs. */
function SideTable() {
  return (
    <path
      d="M44 157h392M92 164l-10 88M388 164l10 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="14"
      strokeLinecap="round"
    />
  );
}

/** A vote, a ring of points and a balance on the table. Then the cloth falls over them. */
export function CoveredTable({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg data-scene viewBox="0 24 480 238" className={cx("overflow-visible text-table", className)} aria-hidden="true">
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#fff" />
          <rect width="14" height="28" className="fill-cloth" opacity=".5" />
          <rect width="28" height="14" className="fill-cloth" opacity=".5" />
        </pattern>
      </defs>
      <SideTable />
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M98 100h66v46H98zM98 102l33 24 33-24" />
        <circle cx="240" cy="108" r="36" strokeDasharray="1 10.3" strokeWidth="7" />
        <rect x="320" y="104" width="70" height="42" rx="21" />
      </g>
      <g className="in-cloth" style={at(500)}>
        <path
          d={`M30 208 36 154Q40 142 56 139C74 134 74 92 92 89L168 89C184 92 180 128 192 118C200 70 220 60 240 60C260 60 280 70 288 118C300 128 298 96 314 93L396 93C412 96 408 134 426 139Q440 142 444 154L450 208${"q-21 16-42 0".repeat(10)}Z`}
          fill={`url(#${id})`}
          className="stroke-cloth"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M90 98q-4 56-18 104M172 98q2 50 10 102M204 100q-4 50-2 98M276 100q6 50 4 98M312 102q0 50-8 98M400 102q4 54 14 98"
          fill="none"
          className="stroke-cloth"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".55"
        />
      </g>
    </svg>
  );
}

/** The same table with nothing over it: the rule and the team, the prize, and USDC. */
export function OpenTable({ className }: { className?: string }) {
  return (
    <svg data-scene viewBox="0 24 480 238" className={cx("text-rose", className)} aria-hidden="true">
      <SideTable />
      <g className={cx("in-bubble", own)} style={at(500)}>
        <rect x="62" y="76" width="118" height="74" rx="14" fill="#fff" />
        <Halves x={121} y={113} ms={900} />
      </g>
      {EXAMPLE_TEAM.map(({ name, seat }, i) => (
        <Dot key={name} name={name} seat={seat} x={79 + i * 42} y={50} r={19} ms={700 + i * 90} />
      ))}
      <g textAnchor="middle" fontWeight="800" className="fill-ink font-display">
        <g className={cx("in-bubble", own)} style={at(620)}>
          <rect x="196" y="86" width="124" height="64" rx="14" fill="#fff" />
          <text x="258" y="129" fontSize="33">$3,000</text>
        </g>
        <g className={cx("in-bubble", own)} style={at(740)}>
          <rect x="336" y="96" width="88" height="54" rx="14" fill="#fff" />
          <text x="380" y="131" fontSize="24">USDC</text>
        </g>
      </g>
    </svg>
  );
}

/** One rule on a card, and a tick from everyone. */
export function RuleArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      role="img"
      aria-label="Mia, Leo and Ana have each accepted the same rule. Nobody can bend it once there is money to argue about."
    >
      <rect x="30" y="14" width="180" height="128" rx="26" fill="#fff" />
      <Halves x={120} y={78} scale={1.9} ms={100} />
      {EXAMPLE_TEAM.map(({ name, seat }, i) => {
        const x = 46 + i * 74;
        return (
          <g key={name}>
            <Dot name={name} seat={seat} x={x} y={188} r={27} ms={200 + i * 120} />
            <circle cx={x + 21} cy="211" r="13" fill="#fff" className="in-tick" style={at(560 + i * 160)} />
            <path
              d={`m${x + 15} 211 4.5 4.5 8-9`}
              pathLength={1}
              fill="none"
              className="in-check stroke-ok"
              style={at(600 + i * 160)}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}

const around = [
  { x: 39, y: 73 },
  { x: 201, y: 73 },
  { x: 120, y: 213 },
];

/** The prize is on the table, out of everyone's hands. */
export function PrizeArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      role="img"
      aria-label="An example prize of $3,000 sits in the middle of the table, not with Mia, Leo or Ana. The contract is a small program that can only do what the rule says."
    >
      <circle cx="120" cy="120" r="80" className="fill-rose" />
      <g className={cx("in-bubble", own)} style={at(150)}>
        <rect x="58" y="92" width="124" height="56" rx="28" fill="#fff" />
        <text x="120" y="131" textAnchor="middle" fontSize="33" fontWeight="800" className="fill-ink font-display">
          $3,000
        </text>
      </g>
      {EXAMPLE_TEAM.map(({ name, seat }, i) => (
        <g key={name}>
          <circle cx={around[i].x} cy={around[i].y} r="33" className="in-tick fill-table" style={at(350 + i * 120)} />
          <Dot name={name} seat={seat} {...around[i]} r={27} ms={350 + i * 120} />
        </g>
      ))}
    </svg>
  );
}

/** Ana says nothing, so her 60 points go 30 and 30 to the others. */
export function SilenceArt({ className }: { className?: string }) {
  return (
    <Ring60
      className={className}
      label="Ana never votes. Her 60 points are shared evenly, 30 to Mia and 30 to Leo, and the split goes ahead."
      shares={[
        { seat: 2, points: 30 },
        { seat: 1, points: 30 },
      ]}
    >
      <Dot name="Ana" seat={3} x={120} y={112} r={30} ms={0} />
      <g className="in-tick fill-white" style={at(150)}>
        <circle cx="106" cy="160" r="4.5" />
        <circle cx="120" cy="160" r="4.5" />
        <circle cx="134" cy="160" r="4.5" />
      </g>
      <g textAnchor="middle" fontSize="28" fontWeight="800" className="fill-white font-display">
        <text x="60" y="130" className="in-tick" style={at(1350)}>30</text>
        <text x="180" y="130" className="in-tick" style={at(1350)}>30</text>
      </g>
    </Ring60>
  );
}