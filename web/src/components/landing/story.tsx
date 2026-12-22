import { Mark } from "@/components/brand/logo";
import { Seat, type SeatNumber } from "@/components/brand/seat";
import { Badge } from "@/components/ui/badge";
import { cx } from "@/lib/cx";

type Line =
  | { day: string }
  | { note: string }
  | { who: string; seat: SeatNumber; text: string }
  | { card: true };

const without: Line[] = [
  { day: "Day 1" },
  { who: "Mia", seat: 1, text: "Hi! Designer here, looking for a team" },
  { who: "Leo", seat: 2, text: "We need one. Join me and Ana?" },
  { day: "Day 21" },
  { who: "Ana", seat: 3, text: "WE WON!!! $3,000" },
  { who: "Leo", seat: 2, text: "It’s going to my wallet, I’ll send you your part" },
  { day: "Day 24" },
  { who: "Mia", seat: 1, text: "Hey Leo, any news?" },
  { who: "Mia", seat: 1, text: "Leo?" },
  { note: "Leo left the chat" },
];

const withTable: Line[] = [
  { day: "Day 1" },
  { who: "Mia", seat: 1, text: "Hi! Designer here, looking for a team" },
  { who: "Leo", seat: 2, text: "We need one. Let’s set a table first" },
  { card: true },
  { day: "Day 21" },
  { who: "Ana", seat: 3, text: "WE WON!!! $3,000" },
  { who: "Leo", seat: 2, text: "It’s already on the table" },
  { note: "Everyone got paid" },
];

function Chat({
  when,
  title,
  lines,
  className,
}: {
  when: "Before" | "After";
  title: string;
  lines: Line[];
  className?: string;
}) {
  return (
    <section
      data-scene
      className={cx("in-apart flex flex-col rounded-sheet border-2 border-table bg-white p-5 sm:p-8", className)}
    >
      <Badge tone={when === "Before" ? "outline" : "neutral"} className="self-start">
        {when}
      </Badge>
      <h3 className="mt-4 text-heading">{title}</h3>
      <ul className="mt-5 flex grow flex-col gap-3">
        {lines.map((line, i) => {
          if ("day" in line)
            return (
              <li key={i} data-scene className="in-bubble pt-3 text-sm font-semibold text-muted not-first:mt-auto">
                {line.day}
              </li>
            );
          if ("note" in line)
            return (
              <li key={i} data-scene className="in-bubble mt-auto pt-3 font-display text-xl font-bold">
                {line.note}
              </li>
            );
          if ("card" in line)
            return (
              <li key={i} data-scene className="in-bubble ml-14 flex items-center gap-4 rounded-card rounded-tl-md bg-table p-4 text-white">
                <Mark className="h-12 w-auto shrink-0 text-rose" />
                <span className="leading-snug">
                  <strong className="font-display text-lg">Night Owls’ table</strong>
                  <br />
                  Half equal, half by secret vote. All 3 agreed.
                </span>
              </li>
            );
          return (
            <li key={i} data-scene className="flex items-start gap-3">
              <Seat name={line.who} seat={line.seat} className="in-seat" />
              <p className="in-bubble rounded-card [--at:80ms] rounded-tl-md bg-blush px-4 py-2.5 leading-snug">
                <span className="block text-sm font-semibold text-muted">{line.who}</span>
                {line.text}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The cut between before and after: the seam, the split table, and the way to read it. */
function Seam() {
  return (
    <div
      data-scene
      className="flex items-center gap-4 text-table lg:w-32 lg:translate-y-10 lg:flex-col"
      aria-hidden="true"
    >
      <span className="in-line h-0.5 grow origin-left bg-current [--sx:0] lg:h-auto lg:w-0.5 lg:origin-top lg:[--sx:1] lg:[--sy:0]" />
      <Mark className="[--at:350ms] h-16 w-auto shrink-0 lg:h-24" />
      <svg
        viewBox="0 0 24 24"
        className="in-seat size-8 shrink-0 [--at:700ms] max-lg:rotate-90"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12h18M13 4l8 8-8 8" />
      </svg>
      <span className="in-line h-0.5 grow origin-left bg-current [--at:500ms] [--sx:0] lg:h-auto lg:w-0.5 lg:origin-top lg:[--sx:1] lg:[--sy:0]" />
    </div>
  );
}

export function Story() {
  return (
    <section className="wrap py-20 sm:py-28">
      <h2 className="max-w-4xl text-title">Three strangers. One prize. <br className="max-sm:hidden" />One person’s wallet.</h2>
      <p className="mt-6 max-w-2xl text-lead text-muted">
        It is easy to avoid the money talk until the money arrives. By then one person is holding it,
        and “so, who did more?” is a horrible question to ask.
      </p>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-0 lg:pb-20">
        <Chat when="Before" title="Without a table" lines={without} className="lg:[--from:40px]" />
        <Seam />
        <Chat when="After" title="With a table" lines={withTable} className="lg:translate-y-20 lg:[--from:-40px]" />
      </div>
    </section>
  );
}
