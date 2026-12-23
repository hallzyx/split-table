"use client";

/**
 * One drawing per waiting step, 600 x 280 on oxblood. `step` is the stage that is really running, so things only move
 * on when the network has answered. Loops (`loop-*` in globals.css) play inside a stage and mean "still working".
 */
import { memo, useId } from "react";
import { Cipher } from "@/components/brand/cipher";
import { Envelope } from "@/components/brand/envelope";
import { Gingham } from "@/components/brand/gingham";
import { seatVar } from "@/components/brand/seat";
import type { Person } from "@/components/app/parts";
import { cx } from "@/lib/cx";
import { money } from "@/lib/split";
import { PRIZE } from "@/lib/chain/config";
import type { Art as Spec } from "./works";

const css = (style: Record<string, string | number>) => style as React.CSSProperties;
/** Where something is now. With the `move` class it slides to its next place. */
const at = (x: number, y: number, scale = 1, turn = 0) =>
  css({ transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${turn}deg)` });
const show = (visible: boolean) => css({ opacity: visible ? 1 : 0 });

const LEFT = "M-3-100v200a100 100 0 0 1 0-200Z";
const RIGHT = "M3-100v200a100 100 0 0 0 0-200Z";

type Now = {
  step: number;
  /** Which of the stage's sentences is showing, so the drawing can show the same thing. */
  beat: number;
  /** How far along the stage usually is by now, in sixtieths. An estimate, like the bar. */
  sixtieth: number;
};
type Props<K extends Spec["kind"]> = Extract<Spec, { kind: K }> & Now;

const finished = (i: number, step: number, done: boolean[], turns: number[]) =>
  done[i] || (turns.includes(i) && step > turns.lastIndexOf(i));

function Dot({ person, r = 26 }: { person: Person; r?: number }) {
  return (
    <g>
      <circle r={r} fill={seatVar(person.seat)} />
      <text y={r * 0.36} textAnchor="middle" fontSize={r} fontWeight="800" className="fill-ink font-display">
        {person.name.charAt(0)}
      </text>
    </g>
  );
}

/** Someone who is not looking. */
const Asleep = ({ r }: { r: number }) => (
  <path
    d={`M${-r * 0.55} ${-r * 0.1}q${r * 0.2} ${r * 0.28} ${r * 0.4} 0M${r * 0.15} ${-r * 0.1}q${r * 0.2} ${r * 0.28} ${r * 0.4} 0M${-r * 0.2} ${r * 0.42}h${r * 0.4}`}
    fill="none" className="stroke-ink" strokeWidth="2.5" strokeLinecap="round"
  />
);

/** A chair, facing the angle given. */
const Chair = ({ face, r = 38 }: { face: number; r?: number }) => (
  <path
    d={`M${-r * 0.6} ${-r * 0.8}A${r} ${r} 0 0 0 ${-r * 0.6} ${r * 0.8}`}
    transform={`rotate(${face})`}
    className="stroke-on-table-soft"
    fill="none"
    strokeWidth="7"
    strokeLinecap="round"
  />
);

const Tick = ({ x = 0, y = 0 }: { x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="12" className="fill-white" />
    <path d="m-5 0 4 4 7-8" fill="none" className="stroke-ok" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Sixty marks around a table, going round while the network checks. */
const Marks = ({ r, on }: { r: number; on: boolean }) => (
  <circle
    r={r}
    fill="none"
    pathLength={600}
    strokeDasharray="3 7"
    strokeWidth="9"
    className={cx("stroke-rose transition-opacity duration-500", on ? "loop-turn opacity-100" : "opacity-25")}
  />
);

/** A covered number. */
const Covered = ({ id, x, y, w = 38, h = 30 }: { id: string; x: number; y: number; w?: number; h?: number }) => (
  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="8" fill={`url(#${id})`} />
);

const chairs = [
  { x: 142, y: 76, face: 32 },
  { x: 458, y: 140, face: 180 },
  { x: 142, y: 204, face: -32 },
];

function Create({ step, people, equal }: Props<"create">) {
  const id = useId();
  const cut = step >= 2;
  return (
    <>
      <defs><Gingham id={id} check={13} /></defs>
      {people.map((person, i) => (
        <g key={person.name} transform={`translate(${chairs[i].x} ${chairs[i].y})`}>
          <g className="animate-sit" style={css({ "--from-x": i === 1 ? "60px" : "-60px", animationDelay: `${i * 220}ms` })}>
            <Chair face={chairs[i].face} />
            <g className={step === 0 ? "loop-breathe" : undefined} style={{ animationDelay: `${i * 300}ms` }}>
              <Dot person={person} r={25} />
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(300 140)">
        <circle r="104" fill="none" pathLength={600} strokeDasharray="10 10" strokeWidth="4" className={cx("stroke-rose transition-opacity duration-500", step < 2 ? "loop-turn" : "opacity-0")} />
        <g className="move" style={at(0, cut ? -12 : 0)}>
          <path d={LEFT} className={cx("fill-rose", step === 1 && "loop-lay")} style={show(step >= 1)} />
          <g className="move" style={show(cut)}>
            <text x="-46" y="2" textAnchor="middle" fontSize="36" fontWeight="800" className="fill-ink font-display">{equal}%</text>
            <text x="-46" y="28" textAnchor="middle" fontSize="19" fontWeight="600" className="fill-ink">equal</text>
          </g>
        </g>
        <g className="move" style={at(0, cut ? 12 : 0)}>
          <path d={RIGHT} fill={cut ? `url(#${id})` : undefined} className={cx("fill-rose", step === 1 && "loop-lay")} style={{ animationDelay: "700ms", ...show(step >= 1), ...(cut && { fill: `url(#${id})` }) }} />
          <g className="move" style={show(cut)}>
            <rect x="10" y="-30" width="78" height="68" rx="14" className="fill-white" />
            <text x="49" y="2" textAnchor="middle" fontSize="32" fontWeight="800" className="fill-ink font-display">{100 - equal}%</text>
            <text x="49" y="26" textAnchor="middle" fontSize="18" fontWeight="600" className="fill-ink">by vote</text>
          </g>
        </g>
      </g>
    </>
  );
}

const scribble = "M0 6c10-18 20-18 18-4s-14 12-8 2 24-20 24-6-10 12-2 2 18-12 22-4 8 6 14-2 12-8 20 0 16 6 26-4";

function Agree({ step, people, done, turns, equal }: Props<"agree">) {
  const id = useId();
  const signed = (i: number) => finished(i, step, done, turns);
  return (
    <>
      <defs><Gingham id={id} check={8} /></defs>
      <rect x="130" y="8" width="340" height="264" rx="28" className="fill-white" />
      <g transform="translate(156 32)">
        <rect width={2.84 * equal} height="40" rx="12" className="fill-table" />
        <rect x={2.84 * equal + 4} width={284 - 2.84 * equal} height="40" rx="12" fill={`url(#${id})`} />
        <text x={1.42 * equal} y="27" textAnchor="middle" fontSize="19" fontWeight="700" className="fill-white font-display">{equal}% equal</text>
        <rect x={2.84 * equal + 4 + (284 - 2.84 * equal) / 2 - 40} y="6" width="80" height="28" rx="9" className="fill-white" />
        <text x={2.84 * equal + 4 + (284 - 2.84 * equal) / 2} y="26" textAnchor="middle" fontSize="17" fontWeight="700" className="fill-ink font-display">by vote</text>
      </g>
      {people.map((person, i) => {
        const active = i === turns[step] && !signed(i);
        return (
          <g key={person.name} transform={`translate(0 ${116 + i * 58})`}>
            <g className="move" style={at(active ? 176 : 180, 0, active ? 1.12 : 1)}><Dot person={person} r={21} /></g>
            <path d="M222 16H400" className="stroke-line" strokeWidth="3" strokeLinecap="round" />
            {(signed(i) || active) && (
              <path
                d={scribble}
                transform="translate(232 0) scale(1.15)"
                pathLength={1}
                fill="none"
                className={cx("stroke-ink", active && "loop-sign")}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {active && (
              <g className="loop-pen">
                <path d="M0 0 5-15 30-52 42-44 17-7Z" className="fill-cloth" />
                <path d="M0 0 5-15 17-7Z" className="fill-ink" />
              </g>
            )}
            {signed(i) && <g className="pop"><Tick x={432} y={2} /></g>}
          </g>
        );
      })}
    </>
  );
}

const around = [
  { x: 440, y: 66 },
  { x: 590, y: 140 },
  { x: 440, y: 214 },
];
const pile = [
  { x: 480, y: 106 },
  { x: 536, y: 140 },
  { x: 480, y: 174 },
];

function Vote({ step, beat, sixtieth, people, me, done, turns, points }: Props<"vote">) {
  const id = useId();
  const person = people[me];
  const mates = people.filter((_, i) => i !== me);
  const mine = points.length > 0;
  const landed = finished(me, step, done, turns);
  const place = landed ? { ...pile[me], scale: 0.46 }
    : !mine ? { ...around[me], scale: 0.46 }
    : [{ x: 330, y: 158, scale: 1.08 }, { x: 372, y: 140, scale: 0.95 }, { x: 506, y: 140, scale: 0.92 }][step];
  return (
    <>
      <defs><Gingham id={id} check={7} /></defs>
      <g transform="translate(506 140)">
        <circle r="84" className="fill-rose" />
        <Marks r={98} on={!mine || step >= 2} />
      </g>
      {people.map((p, i) => i !== me && (
        <g key={p.name} transform={`translate(${around[i].x} ${around[i].y})`}>
          <circle r="25" className="fill-table" />
          <Dot person={p} r={20} />
          {/* The others close their eyes while the sentence says they will never see it */}
          <g className="move" style={show(mine && step === 0 && beat === 1)}>
            <circle r="20" fill={seatVar(p.seat)} />
            <Asleep r={20} />
          </g>
        </g>
      ))}
      {people.map((p, i) => i !== me && finished(i, step, done, turns) && (
        <g key={p.name} transform={`translate(${pile[i].x} ${pile[i].y}) scale(.46)`}>
          <g className="pop"><Envelope owner={p} /></g>
        </g>
      ))}

      <g className="move" style={at(mine ? 50 : around[me].x, mine ? 151 : around[me].y)}>
        {mine ? (
          <>
            <g className="move" style={show(step > 0)}><Chair face={0} r={42} /></g>
            {/* The 60 points in hand, leaving one by one */}
            <g className="move" style={show(step === 0)}>
              {Array.from({ length: 60 }, (_, i) => (
                <path
                  key={i} d="M0-38v-10" transform={`rotate(${i * 6 + 3})`} strokeWidth="3" strokeLinecap="round"
                  stroke={seatVar(mates[i < points[0] ? 0 : 1].seat)}
                  className="transition-opacity duration-500" opacity={i < sixtieth ? 0.2 : 1}
                />
              ))}
            </g>
            <Dot person={person} r={29} />
          </>
        ) : <><circle r="25" className="fill-table" /><Dot person={person} r={20} /></>}
      </g>

      {mine && mates.map((mate, i) => {
        const y = i === 0 ? 96 : 206;
        const inside = step >= 1;
        return (
          <g key={mate.name}>
            <g className="move" style={{ ...at(inside ? 330 : 164, inside ? 150 : y, inside ? 0.4 : 1.12), ...show(!inside) }}>
              <rect x="-52" y="-27" width="104" height="54" rx="16" className="fill-white" />
              <g transform="translate(-26 0)"><Dot person={mate} r={16} /></g>
              <text x="20" y="10" textAnchor="middle" fontSize="28" fontWeight="800" className="loop-swap fill-ink font-display">{points[i]}</text>
              <g className="loop-swap" style={{ animationDelay: "-2000ms" }}>
                <rect x="-6" y="-17" width="50" height="34" rx="8" fill={`url(#${id})`} />
                <text x="19" y="6" textAnchor="middle" fontSize="15" fontWeight="700" className="fill-ink"><Cipher length={4} /></text>
              </g>
              {beat === 2 && !inside && (
                <g className="pop" style={{ animationDelay: `${i * 160}ms` }}>
                  <rect x="-40" y="18" width="80" height="28" rx="14" className="fill-table-deep stroke-white" strokeWidth="2" />
                  <text y="38" textAnchor="middle" fontSize="17" fontWeight="700" className="fill-rose font-display">+ proof</text>
                </g>
              )}
            </g>
            {!inside && Array.from({ length: 7 }, (_, k) => (
              <path
                key={k}
                d="M0 0v12"
                stroke={seatVar(mate.seat)}
                strokeWidth="6"
                strokeLinecap="round"
                className="loop-stream"
                style={css({ "--x0": "228px", "--y0": `${y - 6}px`, "--x1": "322px", "--y1": "118px", animationDelay: `${k * 257 + i * 130}ms` })}
              />
            ))}
          </g>
        );
      })}

      <g className="move" style={at(place.x, place.y, place.scale)}>
        <g className={landed ? undefined : "loop-float"}>
          <Envelope open={mine && step === 0} owner={person} />
        </g>
      </g>

      {mine && (
        <g className="move" style={{ ...at(step === 2 ? 236 : 270, 151, 1.15), ...show(step === 2) }}>
          <rect x="-112" y="-24" width="224" height="48" rx="24" className="fill-table-deep" />
          <Covered id={id} x={-78} y={0} />
          <text x="-46" y="8" textAnchor="middle" fontSize="24" fontWeight="800" className="fill-rose font-display">+</text>
          <Covered id={id} x={-14} y={0} />
          <text x="48" y="9" textAnchor="middle" fontSize="25" fontWeight="800" className="fill-white font-display">= 60 ?</text>
        </g>
      )}
    </>
  );
}

function Prize({ step, people }: Props<"prize">) {
  const id = useId();
  const split = step >= 2;
  const rows = [50, 146, 242];
  return (
    <>
      <defs><Gingham id={id} check={9} /></defs>
      <g className="move" style={{ ...at(74, 214), ...show(step < 2) }}>
        <path d="M-58 44V6h38V-24h40V16h38v28Z" className="fill-on-table-soft" strokeLinejoin="round" />
        <text x="0" y="10" textAnchor="middle" fontSize="26" fontWeight="800" className="fill-table font-display">1</text>
        <text x="-39" y="34" textAnchor="middle" fontSize="22" fontWeight="800" className="fill-table font-display">2</text>
        <text x="39" y="40" textAnchor="middle" fontSize="20" fontWeight="800" className="fill-table font-display">3</text>
      </g>
      <g className="move" style={at(split ? 150 : 330, 140)}>
        <circle r="98" className="fill-rose move" style={show(!split)} />
        <g className="move" style={at(0, split ? -10 : 0)}><path d={LEFT} className="fill-rose move" transform="scale(.98)" style={show(split)} /></g>
        <g className="move" style={at(0, split ? 10 : 0)}><path d={RIGHT} fill={`url(#${id})`} className="move" transform="scale(.98)" style={show(split)} /></g>
        <Marks r={112} on={step === 1 || step === 2 || step === 3} />
        {/* Three covered votes, added without being opened */}
        {people.map((person, i) => (
          <g key={person.name} className="move" style={{ ...at(step === 2 ? 48 : 40, 12 + (i - 1) * 46, step === 2 ? 0.44 : 0.3), ...show(step === 2) }}>
            <g className={step === 2 ? "loop-float" : undefined} style={{ animationDelay: `${i * 200}ms` }}><Envelope owner={person} /></g>
          </g>
        ))}
      </g>

      <g className="move" style={step === 0 ? at(74, 132, 0.86, -5) : split ? { ...at(98, 130, 0.72), ...show(step === 2) } : at(330, 140)}>
        <g className={step < 2 ? "loop-float" : undefined}>
          <rect x="-76" y="-34" width="152" height="68" rx="34" className="fill-white" />
          <text y="13" textAnchor="middle" fontSize="38" fontWeight="800" className="fill-ink font-display">{money(PRIZE)}</text>
        </g>
      </g>

      {people.map((person, i) => (
        <g key={person.name}>
          {step === 3 && [0, 1].map((k) => (
            <g
              key={k}
              className="loop-stream"
              style={css({ "--x0": "232px", "--y0": "140px", "--x1": "446px", "--y1": `${rows[i] - 20}px`, "--for": "2700ms", animationDelay: `${i * 450 + k * 1350}ms` })}
            >
              <rect x="-27" y="-15" width="54" height="30" rx="9" fill={`url(#${id})`} className="stroke-white" strokeWidth="2.5" />
              <circle r="10" className="fill-white" />
              <text y="6" textAnchor="middle" fontSize="16" fontWeight="800" className="fill-ink font-display">$</text>
            </g>
          ))}
          <g className="move" style={{ ...at(step >= 4 ? 470 : split ? 450 : 640, rows[i], 0.68), ...show(split) }}>
            <Envelope open={step === 3} owner={person} />
          </g>
          <g className="move" style={{ ...at(step >= 4 ? 556 : 566, rows[i]), ...show(split) }}>
            <Dot person={person} r={22} />
          </g>
        </g>
      ))}
    </>
  );
}

function Reveal({ step, people, me }: Props<"reveal">) {
  const id = useId();
  const person = people[me];
  const mates = people.filter((_, i) => i !== me);
  const nodes = Array.from({ length: 9 }, (_, i) => {
    const a = ((i * 40 - 90) * Math.PI) / 180;
    return { x: Math.round(486 + Math.cos(a) * 82), y: Math.round(140 + Math.sin(a) * 82) };
  });
  return (
    <>
      <defs><Gingham id={id} check={8} /></defs>
      {/* Zama's network: many keepers, none of whom can open it alone */}
      <circle cx="486" cy="140" r="82" fill="none" className="stroke-on-table-soft" strokeWidth="2" strokeDasharray="4 8" />
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r="13" className={cx("fill-rose", step === 1 && "loop-breathe")} style={{ animationDelay: `${i * 160}ms` }} />
      ))}
      <text x="486" y="136" textAnchor="middle" fontSize="19" fontWeight="700" className="fill-rose font-display">Zama’s</text>
      <text x="486" y="158" textAnchor="middle" fontSize="19" fontWeight="700" className="fill-rose font-display">network</text>

      {step === 1 && nodes.map((n, i) => (
        <rect
          key={i} x="-10" y="-10" width="20" height="20" rx="6" fill={`url(#${id})`}
          className="loop-stream stroke-white" strokeWidth="1.5"
          style={css({ "--x0": `${n.x}px`, "--y0": `${n.y}px`, "--x1": "232px", "--y1": "104px", "--for": "2200ms", animationDelay: `${i * 240}ms` })}
        />
      ))}

      {/* The signed request */}
      <g className="move" style={{ ...at(step === 0 ? 330 : 470, step === 0 ? 84 : 140, step === 0 ? 1 : 0.3, step === 0 ? -6 : 0), ...show(step === 0) }}>
        <rect x="-52" y="-34" width="104" height="68" rx="12" className="fill-white" />
        <g transform="translate(-30 -12)"><Dot person={person} r={12} /></g>
        <path d="M-10-12h46" className="stroke-line" strokeWidth="5" strokeLinecap="round" />
        <path d={scribble} transform="translate(-40 14) scale(.62)" pathLength={1} fill="none" className="loop-sign stroke-ink" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      <g transform="translate(226 176) scale(1.45)">
        <Envelope open={step >= 1} owner={person}>
          <g className="move" style={at(0, step >= 1 ? -34 : 6)}>
            <rect x="-44" y="-24" width="88" height="50" rx="9" className="fill-white stroke-table" strokeWidth="2" />
            <rect x="-38" y="-18" width="76" height="30" rx="7" fill={`url(#${id})`} />
            <text y="2" textAnchor="middle" fontSize="15" fontWeight="700" className="fill-ink"><Cipher length={7} running={step === 1} /></text>
          </g>
        </Envelope>
      </g>
      <g transform="translate(72 176)"><Chair face={0} r={42} /><Dot person={person} r={29} /></g>
      {mates.map((mate, i) => (
        <g key={mate.name} transform={`translate(${40 + i * 58} 44)`} opacity=".9">
          <Dot person={mate} r={17} />
          {/* Eyes closed: the others learn nothing */}
          <path d="M-11 31q4 5 8 0M3 31q4 5 8 0" fill="none" className="stroke-on-table-soft" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

const Eye = ({ open }: { open: boolean }) => (
  <g fill="none" className="stroke-rose" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-20 0Q0 20 20 0" />
    <path d="M-20 0Q0-20 20 0" className="move" style={{ ...css({ transform: `scaleY(${open ? 1 : -0.9})` }) }} />
    <circle r="5" className="move fill-rose" style={show(open)} />
  </g>
);

function Convert({ step: stage, person, amount, reads }: Props<"convert">) {
  const id = useId();
  const reading = reads && stage === 0;
  const step = Math.max(0, reads ? stage - 1 : stage);
  const open = step >= 3;
  const x = step === 0 ? 142 : step === 1 ? 210 : step === 2 ? 300 : 440;
  return (
    <>
      <defs><Gingham id={id} check={14} /></defs>
      <rect x="4" y="22" width="290" height="236" rx="28" className="fill-on-table-soft" />
      <rect x="306" y="22" width="290" height="236" rx="28" className="fill-table-deep" />
      <text x="28" y="62" fontSize="19" fontWeight="700" className="fill-ink font-display">Private balance</text>
      <text x="330" y="62" fontSize="19" fontWeight="700" className="fill-white font-display">In the open</text>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${464 + i * 48} 56)`}><Eye open={open} /></g>)}
      <g className="move" style={{ ...at(440, 212), ...show(step >= 2) }}>
        <rect x="-62" y="-26" width="124" height="52" rx="26" className="fill-rose" />
        <g transform="translate(-36 0)"><Dot person={person} r={19} /></g>
        <text x="20" y="7" textAnchor="middle" fontSize="20" fontWeight="700" className="fill-ink font-display">wallet</text>
      </g>
      {/* The owner looks under the cloth first */}
      <g className="move" style={{ ...at(reading ? 149 : 60, 226), ...show(reading) }}><Dot person={person} r={22} /></g>
      {reading && Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i} x="-10" y="-10" width="20" height="20" rx="6" fill={`url(#${id})`} className="loop-stream stroke-table" strokeWidth="2"
          style={css({ "--x0": i % 2 ? "278px" : "20px", "--y0": `${[96, 120, 236, 206, 160, 244][i]}px`, "--x1": "149px", "--y1": "148px", "--for": "2400ms", animationDelay: `${i * 400}ms` })}
        />
      ))}
      <g className="move" style={at(x, reading ? 148 : 144)}>
        <g className="loop-float">
          <rect x="-94" y="-38" width="188" height="76" rx="20" className="fill-white stroke-table" strokeWidth="5" />
          {open
            ? <text y="12" textAnchor="middle" fontSize="34" fontWeight="800" className="fill-ink font-display">{amount}</text>
            : <text y="9" textAnchor="middle" fontSize="24" fontWeight="700" className="fill-ink"><Cipher length={10} /></text>}
          <g className={reading || step === 2 ? "loop-lift" : "move"} style={open ? at(20, -120, 1, 10) : undefined}>
            <rect x="-94" y="-38" width="188" height="76" rx="20" fill={`url(#${id})`} className="move stroke-table" strokeWidth="5" style={css({ opacity: open ? 0 : 1 })} />
          </g>
        </g>
      </g>
    </>
  );
}

function Wallet({ step, person }: Props<"wallet">) {
  return (
    <>
      <g transform="translate(410 140)">
        <circle r="98" className="fill-rose" />
        <Marks r={112} on={step >= 1} />
      </g>
      <g className="move" style={at(step >= 1 ? 304 : 262, 140)}>
        <Chair face={0} r={44} />
        <Dot person={person} r={31} />
      </g>
      <g className="move" style={{ ...at(step >= 1 ? 300 : 118, 140, step >= 1 ? 0.4 : 1), ...show(step < 1) }}>
        <g className="loop-float">
          <rect x="-74" y="-96" width="148" height="192" rx="24" className="fill-white" />
          <rect x="-54" y="-74" width="70" height="12" rx="6" className="fill-line" />
          <g transform="translate(-36 -26)"><Dot person={person} r={17} /></g>
          <rect x="-8" y="-38" width="62" height="10" rx="5" className="fill-line" />
          <rect x="-8" y="-20" width="42" height="10" rx="5" className="fill-line" />
          <rect x="-54" y="36" width="108" height="38" rx="19" className="loop-breathe fill-table" />
          <text y="61" textAnchor="middle" fontSize="18" fontWeight="700" className="fill-white font-display">Connect</text>
        </g>
      </g>
    </>
  );
}

export const WorkArt = memo(function WorkArt({ art, ...now }: { art: Spec } & Now) {
  return (
    <svg viewBox="0 0 600 280" className="mx-auto h-auto w-full max-w-[clamp(20rem,(100dvh-29rem)*2.14,40rem)] overflow-visible" aria-hidden="true">
      {art.kind === "create" && <Create {...now} {...art} />}
      {art.kind === "agree" && <Agree {...now} {...art} />}
      {art.kind === "vote" && <Vote {...now} {...art} />}
      {art.kind === "prize" && <Prize {...now} {...art} />}
      {art.kind === "reveal" && <Reveal {...now} {...art} />}
      {art.kind === "convert" && <Convert {...now} {...art} />}
      {art.kind === "wallet" && <Wallet {...now} {...art} />}
    </svg>
  );
});
