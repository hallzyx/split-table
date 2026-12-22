import { Cloth } from "@/components/brand/cloth";
import { Mark } from "@/components/brand/logo";
import { Ring60 } from "@/components/brand/ring60";
import { Seat } from "@/components/brand/seat";
import { cx } from "@/lib/cx";
import { EXAMPLE_TEAM } from "@/lib/split";

/** When an element plays, counted from the moment its step scrolls into view. */
const at = (ms: number) => ({ "--at": `${ms}ms` }) as React.CSSProperties;

function Agree() {
  return (
    <div className="w-full max-w-sm space-y-2.5" aria-hidden="true">
      {EXAMPLE_TEAM.map(({ name, seat }, i) => (
        <div key={name} style={at(150 + i * 130)} className="flex items-center gap-3 rounded-full bg-white p-1.5 pr-5">
          <Seat name={name} seat={seat} className="in-seat" />
          <span className="font-semibold">{name}</span>
          <span className="ml-auto inline-flex items-center gap-2 font-semibold text-ok">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path className="in-check" style={at(700 + i * 200)} pathLength={1} d="m2.5 8.5 3.5 3.5 7.5-8" />
            </svg>
            Agreed
          </span>
        </div>
      ))}
    </div>
  );
}

function Address() {
  return (
    <div className="w-full max-w-sm rounded-card bg-white p-5" aria-hidden="true">
      <p className="font-semibold">Where should we send the prize?</p>
      <p className="mt-3 flex items-center gap-3 rounded-field p-3 inset-ring-2 inset-ring-control">
        <Mark className="[--at:400ms] h-9 w-auto shrink-0 text-table" />
        <span className="leading-snug">
          <span className="block font-semibold">Night Owls’ table</span>
          <span className="text-sm text-muted">Your team’s address</span>
        </span>
      </p>
    </div>
  );
}

function Points() {
  return (
    <div className="flex items-center gap-5 lg:gap-7">
      <Ring60
        className="w-36 shrink-0 sm:w-56 md:w-36 lg:w-56"
        label="Example vote by Mia: 35 of her 60 points to Leo and 25 to Ana."
        shares={[
          { seat: 2, points: 35 },
          { seat: 3, points: 25 },
        ]}
      >
        <g textAnchor="middle" className="fill-white font-display">
          <text x="120" y="132" fontSize="60" fontWeight="800">60</text>
          <text x="120" y="156" fontSize="19" fontWeight="600">points</text>
        </g>
      </Ring60>
      <ul className="space-y-3 font-display text-3xl font-extrabold tabular-nums" aria-hidden="true">
        <li className="flex items-center gap-3"><Seat name="Leo" seat={2} /> 35</li>
        <li className="flex items-center gap-3"><Seat name="Ana" seat={3} /> 25</li>
      </ul>
    </div>
  );
}

function Paid() {
  return (
    <div className="w-full max-w-sm space-y-2.5" aria-hidden="true">
      {EXAMPLE_TEAM.map(({ name, seat }, i) => (
        <div key={name} style={at(250 + i * 150)} className="flex items-center gap-3 rounded-full bg-white p-1.5">
          <Seat name={name} seat={seat} />
          <span className="font-semibold">{name}</span>
          <Cloth className="ml-auto w-36 rounded-full *:rounded-full" />
        </div>
      ))}
    </div>
  );
}

const steps = [
  {
    title: "Agree the rule",
    text: "Before you start building, everyone takes a seat and accepts the same rule: how much is split equally, and how much by vote.",
    art: <Agree />,
  },
  {
    title: "Give out the table’s address",
    text: "Your team gets its own address. Use it wherever the organizer asks where to send the prize, instead of one person’s wallet.",
    art: <Address />,
  },
  {
    title: "Vote in secret",
    text: "Once the work is done, and before results are out, each of you shares 60 points among your teammates. Nobody sees who gave what.",
    art: <Points />,
  },
  {
    title: "Everyone gets paid",
    text: "When the prize lands, the rule does the math. Each person receives one amount in a private balance that is theirs alone.",
    art: <Paid />,
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-4 bg-rose py-20 sm:py-28">
      <div className="wrap">
        <h2 className="max-w-3xl text-title">Set the table once. It takes care of the money.</h2>
        <ol className="mt-14 grid gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">
          {steps.map(({ title, text, art }, i) => (
            <li key={title} data-scene className={cx("in-apart flex flex-col rounded-sheet border-2 border-table p-5 sm:p-8", i % 2 === 1 ? "md:translate-y-20 md:[--from:-24px]" : "md:[--from:24px]")}>
              <div className="flex items-center md:min-h-56">{art}</div>
              <h3 className="mt-5 text-heading md:mt-6">
                {i + 1}. {title}
              </h3>
              <p className="mt-2 max-w-md">{text}</p>
            </li>
          ))}
        </ol>
        <div className="hidden h-20 md:block" />
      </div>
    </section>
  );
}
