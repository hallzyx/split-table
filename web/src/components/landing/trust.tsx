import { cx } from "@/lib/cx";
import { PrizeArt, RuleArt, SilenceArt } from "./table-art";

/** In the order they happen. On wide screens each drawing waits for the one before it. */
const reasons = [
  {
    title: "The rule comes first",
    text: "Everyone accepts it before the work starts.",
    Art: RuleArt,
    start: "",
  },
  {
    title: "No one holds the prize",
    text: "It sits in your team’s own contract. No teammate can take it out alone.",
    Art: PrizeArt,
    start: "md:[--start:900ms]",
  },
  {
    title: "Silence doesn’t block the team",
    text: "A missing vote is shared evenly among the others.",
    Art: SilenceArt,
    start: "md:[--start:1800ms]",
  },
];

/** Leads to the next drawing: across on wide screens, down on phones. */
function Arrow() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center text-rose max-md:mt-6 max-md:h-16 max-md:w-44 max-md:flex-col md:grow"
    >
      <span className="in-line grow bg-current [--at:calc(var(--start,0ms)+800ms)] max-md:w-1 max-md:origin-top max-md:[--sy:0] md:h-1 md:origin-left md:[--sx:0]" />
      <svg
        viewBox="0 0 12 20"
        className="in-tick h-5 w-3 shrink-0 [--at:calc(var(--start,0ms)+1000ms)] max-md:-mt-3.5 max-md:rotate-90 md:-ml-2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m2 2 8 8-8 8" />
      </svg>
    </div>
  );
}
export function Trust() {
  return (
    <section className="on-dark bg-table py-20 text-white sm:py-28">
      <div className="wrap">
        <h2 className="max-w-4xl text-title">You don’t have to trust your teammates. Or us.</h2>
        <ol className="mt-14 grid gap-6 md:grid-cols-3 md:gap-5">
          {reasons.map(({ title, text, Art, start }, i) => (
            <li key={title} data-scene className={cx("flex flex-col md:grid md:content-start", start)}>
              <div className="contents md:flex md:items-center md:gap-5">
                <Art className="w-44 shrink-0 md:w-36 lg:w-52" />
                {i < reasons.length - 1 && <div className="contents max-md:hidden"><Arrow /></div>}
              </div>
              <h3 className="mt-5 text-heading text-rose md:mt-7 md:pr-4">{title}</h3>
              <p className="mt-2 max-w-xs md:pr-4">{text}</p>
              {i < reasons.length - 1 && <div className="md:hidden"><Arrow /></div>}
            </li>
          ))}
        </ol>
        <div className="mt-16 grid items-center gap-8 rounded-sheet bg-table-deep p-6 sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <CountingArt />
          <div>
            <h3 className="text-heading">How do you count votes nobody can read?</h3>
            <p className="mt-3 text-on-table">
              Imagine adding up sealed envelopes without opening them. Your vote is locked on your
              device, and the math is done while it stays locked. The technique is called fully
              homomorphic encryption. Ours comes from Zama and runs on BNB Chain.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Three covered votes go in, one covered total comes out. */
function CountingArt() {
  return (
    <div
      data-scene
      role="img"
      aria-label="Three covered votes are added together into one result that is still covered."
      className="flex items-center justify-center gap-2 font-display text-3xl max-[360px]:gap-1 max-[360px]:text-xl font-extrabold text-rose sm:gap-4"
    >
      <span className="in-seat gingham [--at:0ms] size-9 rounded-field [--check:8px] sm:size-14" />+
      <span className="in-seat gingham [--at:180ms] size-9 rounded-field [--check:8px] sm:size-14" />+
      <span className="in-seat gingham [--at:360ms] size-9 rounded-field [--check:8px] sm:size-14" />=
      <span className="in-seat gingham [--at:750ms] size-16 rounded-full [--check:10px] sm:size-24" />
    </div>
  );
}
