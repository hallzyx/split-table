/** The things people share in the team chat besides words. */
import { RuleBar } from "@/components/app/parts";
import { EnvelopeIcon } from "@/components/brand/envelope";
import { Mark } from "@/components/brand/logo";
import { Seat } from "@/components/brand/seat";
import { short } from "@/lib/chain/config";
import { PRIZE } from "@/lib/chain/config";
import { cx } from "@/lib/cx";
import { EQUAL_SHARES, money } from "@/lib/split";
import { people } from "./content";

export type Card =
  | { type: "poll" }
  | { type: "rule"; equal: number }
  | { type: "photo" }
  | { type: "address"; address: string }
  | { type: "receipt"; address: string }
  | { type: "sealed"; seat: number; sealed?: string }
  | { type: "podium" }
  | { type: "envelopes" }
  | { type: "sticker"; art: "cheers" | "sleep" };

const box = "mt-1 w-full max-w-72 overflow-hidden rounded-card rounded-tl-md";

/** The team's poll follows whatever the visitor picks on the left. */
function Poll({ pick }: { pick: number }) {
  return (
    <div className={cx(box, "bg-blush p-3.5")}>
      <p className="font-display font-bold">How much should be equal?</p>
      <ul className="mt-2 space-y-1.5">
        {EQUAL_SHARES.map((value) => {
          const voters = people.filter((_, i) => (i === 0 ? pick : 50) === value);
          return (
            <li key={value} className="relative flex h-9 items-center gap-2 overflow-hidden rounded-full bg-white pr-1.5 pl-3.5">
              <span className="absolute inset-0 origin-left bg-rose transition-transform duration-500 ease-slide" style={{ transform: `scaleX(${voters.length / 3})` }} aria-hidden="true" />
              <span className="relative flex-1 font-display font-bold">{value}%</span>
              <span className="relative flex -space-x-1.5">
                {voters.map((p) => <span key={p.name} className="pop"><Seat name={p.name} seat={p.seat} size="sm" label className="size-6! text-xs!" /></span>)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Photo() {
  return (
    <figure className={cx(box, "bg-table")}>
      <svg viewBox="0 0 288 168" className="block w-full" role="img" aria-label="Screenshot of the team's project: an owl wearing glasses, with the words Night Owls">
        <rect width="288" height="168" className="fill-table" />
        <rect x="20" y="16" width="248" height="152" rx="12" className="fill-blush" />
        <path d="M20 28a12 12 0 0 1 12-12h224a12 12 0 0 1 12 12v8H20Z" className="fill-rose" />
        {[34, 46, 58].map((x) => <circle key={x} cx={x} cy="26" r="3.5" className="fill-table" />)}
        <path d="M96 78 90 56l24 10h20l24-10-6 22v34a28 28 0 0 1-56 0Z" className="fill-table" />
        <g className="fill-white stroke-cloth" strokeWidth="4"><circle cx="110" cy="86" r="13" /><circle cx="138" cy="86" r="13" /></g>
        <circle cx="110" cy="86" r="5" className="fill-ink" /><circle cx="138" cy="86" r="5" className="fill-ink" />
        <path d="m119 98 5 9 5-9Z" className="fill-rose" />
        <path d="M108 122q8 6 16 0 8 6 16 0" fill="none" className="stroke-rose" strokeWidth="4" strokeLinecap="round" />
        <text x="176" y="82" fontSize="21" fontWeight="800" className="fill-ink font-display">Night</text>
        <text x="176" y="104" fontSize="21" fontWeight="800" className="fill-ink font-display">Owls</text>
        <rect x="176" y="116" width="64" height="18" rx="9" className="fill-cloth" />
      </svg>
      <figcaption className="px-3.5 py-2 text-sm text-on-table">night-owls-demo.png</figcaption>
    </figure>
  );
}

function Podium() {
  return (
    <div className={cx(box, "on-dark bg-table p-4 text-center text-white")}>
      <svg viewBox="0 0 220 96" className="mx-auto w-full max-w-56" aria-hidden="true">
        <path className="rise fill-on-table-soft" d="M8 96V62a6 6 0 0 1 6-6h56v40Z" style={{ animationDelay: "150ms" }} />
        <path className="rise fill-on-table-soft" d="M150 96V72h56a6 6 0 0 1 6 6v18Z" />
        <path className="rise fill-rose" d="M72 96V40a6 6 0 0 1 6-6h64a6 6 0 0 1 6 6v56Z" style={{ animationDelay: "300ms" }} />
        <text x="110" y="76" textAnchor="middle" fontSize="34" fontWeight="800" className="fill-table font-display">1</text>
        <text x="39" y="84" textAnchor="middle" fontSize="24" fontWeight="800" className="fill-table font-display">2</text>
        <text x="181" y="90" textAnchor="middle" fontSize="18" fontWeight="800" className="fill-table font-display">3</text>
        {people.map((p, i) => (
          <g key={p.name} className="pop" style={{ animationDelay: `${700 + i * 140}ms` }}>
            <circle cx={82 + i * 28} cy={i === 1 ? 14 : 20} r="13" style={{ fill: `var(--color-seat-${p.seat})` }} />
            <text x={82 + i * 28} y={i === 1 ? 19 : 25} textAnchor="middle" fontSize="14" fontWeight="800" className="fill-ink font-display">{p.name.charAt(0)}</text>
          </g>
        ))}
      </svg>
      <p className="mt-3 font-display text-xl leading-tight font-extrabold">Night Owls win!</p>
      <p className="font-display text-3xl font-extrabold text-rose">{money(PRIZE)}</p>
    </div>
  );
}

export function ChatCard({ card, pick }: { card: Card; pick: number }) {
  switch (card.type) {
    case "poll":
      return <Poll pick={pick} />;
    case "rule":
      return (
        <div className={cx(box, "bg-table p-4 text-white")}>
          <p className="flex items-center gap-3"><Mark className="h-9 w-auto text-rose" /><strong className="font-display text-lg leading-tight">Night Owls&rsquo; table</strong></p>
          <RuleBar equal={card.equal} compact onDark className="mt-3" />
          <p className="mt-2 text-sm text-on-table">{card.equal}% equal, {100 - card.equal}% by secret vote. Three seats.</p>
        </div>
      );
    case "photo":
      return <Photo />;
    case "address":
      return (
        <div className={cx(box, "flex items-center gap-3 bg-table p-3.5 text-white")}>
          <Mark className="h-10 w-auto shrink-0 text-rose" />
          <p className="leading-snug"><strong className="block font-display">Night Owls&rsquo; table</strong><span className="text-sm text-on-table">{short(card.address)}</span></p>
        </div>
      );
    case "receipt":
      return (
        <div className={cx(box, "border-2 border-line bg-white p-3.5")}>
          <p className="flex items-center gap-2 font-display font-bold text-ok">
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="pop" d="m2.5 8.5 3.5 3.5 7.5-8" /></svg>
            Submission received
          </p>
          <dl className="mt-1.5 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted">Project</dt><dd className="font-semibold">Night Owls</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Prize goes to</dt><dd className="font-semibold">{short(card.address)}</dd></div>
          </dl>
        </div>
      );
    case "sealed": {
      const person = people[card.seat];
      return (
        <div className={cx(box, "gingham p-1.5 [--check:8px]")}>
          <div className="flex items-center gap-3 rounded-[1.375rem] rounded-tl-none bg-white px-3 py-2">
            <EnvelopeIcon owner={person} className="pop w-14 shrink-0" />
            <p className="min-w-0 leading-snug">
              <strong className="block font-display">{person.name}&rsquo;s vote</strong>
              <span className="text-sm break-all text-muted">{card.sealed ? short(card.sealed) : "covered"}</span>
            </p>
          </div>
        </div>
      );
    }
    case "podium":
      return <Podium />;
    case "envelopes":
      return (
        <div className={cx(box, "flex justify-between gap-2 bg-rose p-3.5")}>
          {people.map((p, i) => <span key={p.name} className="pop flex-1" style={{ animationDelay: `${i * 160}ms` }}><EnvelopeIcon owner={p} className="w-full" /></span>)}
        </div>
      );
    case "sticker":
      return (
        <svg viewBox="0 0 150 104" className="mt-1 w-36" role="img" aria-label={card.art === "cheers" ? "Sticker: three teammates around one table" : "Sticker: a tired owl"}>
          {card.art === "cheers" ? (
            <>
              <circle cx="75" cy="56" r="30" className="fill-table" />
              <g transform="translate(43 24)" className="fill-rose"><path d="M30.5 14v28a14 14 0 0 1 0-28Z" /><path d="M33.5 22v28a14 14 0 0 0 0-28Z" /></g>
              {[[24, 34], [126, 34], [75, 12]].map(([x, y], i) => (
                <g key={i} className="pop" style={{ animationDelay: `${200 + i * 160}ms` }}>
                  <circle cx={x} cy={y + 4} r="16" style={{ fill: `var(--color-seat-${i + 1})` }} />
                  <path d={`M${x - 6} ${y + 6}q6 6 12 0M${x - 5} ${y}v.1M${x + 5} ${y}v.1`} fill="none" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
                </g>
              ))}
            </>
          ) : (
            <>
              <path d="M44 40 36 14l28 12h22l28-12-8 26v34a31 31 0 0 1-62 0Z" className="fill-table" />
              <path d="M52 52q8 7 16 0M82 52q8 7 16 0" fill="none" className="stroke-rose" strokeWidth="4" strokeLinecap="round" />
              <path d="m69 64 6 10 6-10Z" className="fill-rose" />
              <text x="118" y="30" fontSize="20" fontWeight="800" className="pop fill-cloth font-display">z</text>
              <text x="130" y="18" fontSize="15" fontWeight="800" className="pop fill-cloth font-display">z</text>
            </>
          )}
        </svg>
      );
  }
}
