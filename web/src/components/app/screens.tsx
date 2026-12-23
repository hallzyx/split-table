"use client";

/**
 * The five moments of a table. Both modes use these; only the functions behind the buttons differ.
 */
import { useId, useState } from "react";
import { Cloth } from "@/components/brand/cloth";
import { EnvelopeIcon } from "@/components/brand/envelope";
import { Gingham } from "@/components/brand/gingham";
import { Mark } from "@/components/brand/logo";
import { Ring60 } from "@/components/brand/ring60";
import { Seat, seatBg, seatVar } from "@/components/brand/seat";
import { Button } from "@/components/ui/button";
import { PRIZE } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";
import { cx } from "@/lib/cx";
import { money, EQUAL_SHARES, type EqualShare } from "@/lib/split";
import { CashOut } from "./cash-out";
import { Action, CopyButton, dollars, RuleBar, ScreenTitle, TableTop, type Person } from "./parts";

export const STEPS = ["Agree", "Share address", "Vote", "Get paid"];

type ActionState = { busy?: string; error?: string };

const ruleNames: Record<EqualShare, string> = { 30: "Mostly by vote", 50: "Half and half", 70: "Mostly equal" };

/** The logo as a live chart: the cut moves with the rule. */
function RuleTable({ equal, people }: { equal: number; people: Person[] }) {
  const id = useId();
  const [pool, each] = [(PRIZE * equal) / 100, (PRIZE * equal) / 100 / people.length];
  const R = 112;
  const seam = -R + (2 * R * equal) / 100;
  const spots = [{ x: 46, y: 74, face: 30 }, { x: 382, y: 146, face: 180 }, { x: 46, y: 214, face: -30 }];
  return (
    <svg
      viewBox="0 0 428 292"
      className="h-auto w-full"
      role="img"
      aria-label={`A table cut in two. ${money(pool)} is split equally, ${money(PRIZE - pool)} follows secret votes.`}
    >
      <defs>
        <Gingham id={id} check={12} />
        <clipPath id={`${id}l`}><rect x={-R} y={-R} width={2 * R} height={2 * R} className="move [transform-box:fill-box] origin-left" style={{ transform: `scaleX(${equal / 100 - 0.012})` }} /></clipPath>
        <clipPath id={`${id}r`}><rect x={-R} y={-R} width={2 * R} height={2 * R} className="move [transform-box:fill-box] origin-right" style={{ transform: `scaleX(${1 - equal / 100 - 0.012})` }} /></clipPath>
      </defs>
      <g transform="translate(214 146)" textAnchor="middle" className="font-display">
        <g transform="translate(0 -13)">
          <circle r={R} className="fill-table" clipPath={`url(#${id}l)`} />
          <g className="move fill-white" style={{ transform: `translate(${(seam - R) / 2 + (equal < 50 ? 6 : 0)}px, 0)` }}>
            <text y="4" fontSize={equal < 50 ? 23 : 32} fontWeight="800">{money(pool)}</text>
            <text y="26" fontSize="16" fontWeight="600" className="fill-on-table">equal</text>
          </g>
        </g>
        <g transform="translate(0 13)">
          <circle r={R} fill={`url(#${id})`} clipPath={`url(#${id}r)`} />
          <g className="move fill-ink" style={{ transform: `translate(${(seam + R) / 2 - (equal > 50 ? 5 : 0)}px, 0)` }}>
            <rect x={equal > 50 ? -29 : -46} y="-27" width={equal > 50 ? 58 : 92} height="62" rx="13" className="fill-white" />
            <text y="4" fontSize={equal > 50 ? 22 : 30} fontWeight="800">{money(PRIZE - pool)}</text>
            <text y="25" fontSize="16" fontWeight="600">by vote</text>
          </g>
        </g>
      </g>
      {people.map((person, i) => (
        <g key={person.name} transform={`translate(${spots[i].x} ${spots[i].y})`} textAnchor="middle" className="font-display">
          <path d="M-19-27A33 33 0 0 0-19 27" transform={`rotate(${spots[i].face})`} fill="none" className="stroke-table" strokeWidth="6" strokeLinecap="round" />
          <circle r="23" fill={seatVar(person.seat)} />
          <text y="8" fontSize="23" fontWeight="800" className="fill-ink">{person.name.charAt(0)}</text>
          <text y="54" fontSize="19" fontWeight="800" className="fill-ink">{money(each)}+</text>
        </g>
      ))}
    </svg>
  );
}

export function CreateScreen({ people, onCreate, onPick, action, label = "Create the table" }: {
  people: Person[];
  onCreate: (equal: EqualShare) => void;
  /** Told about every change, so the team chat can react to it. */
  onPick?: (equal: EqualShare) => void;
  action: ActionState;
  label?: string;
}) {
  const [equal, setEqual] = useState<EqualShare>(50);
  const each = (PRIZE * equal) / 100 / people.length;
  return (
    <>
      <ScreenTitle title="Set your table">How much of the prize is shared equally? The rest follows your secret votes.</ScreenTitle>
      <div className="mt-5 grid items-center gap-x-8 gap-y-4 sm:grid-cols-[15rem_minmax(0,1fr)]">
        <fieldset>
          <legend className="sr-only">Share split equally</legend>
          <div className="flex gap-2 sm:flex-col sm:gap-2.5">
            {EQUAL_SHARES.map((value) => (
              <label
                key={value}
                className={cx(
                  "flex min-h-16 flex-1 cursor-pointer items-center gap-3 rounded-field px-4 transition-colors duration-200 max-sm:flex-col max-sm:justify-center max-sm:gap-0 max-sm:px-2 max-sm:py-2 max-sm:text-center",
                  "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-table",
                  equal === value ? "bg-table text-white" : "bg-white inset-ring-2 inset-ring-line hover:inset-ring-table",
                )}
              >
                <input
                  type="radio"
                  name="equal"
                  className="sr-only"
                  checked={equal === value}
                  onChange={() => {
                    setEqual(value);
                    onPick?.(value);
                  }}
                />
                <span className="font-display text-2xl font-extrabold tabular-nums">{value}%</span>
                <span className="text-sm leading-tight font-semibold">{ruleNames[value]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mx-auto w-full max-w-105"><RuleTable equal={equal} people={people} /></div>
      </div>
      <p className="mt-3" aria-live="polite">
        With an example prize of {money(PRIZE)}, everyone gets at least <strong>{money(each)}</strong>. The other{" "}
        <strong>{money(PRIZE - each * people.length)}</strong> follows the votes.
      </p>
      <Action label={label} onClick={() => onCreate(equal)} {...action} />
    </>
  );
}

export function AgreeScreen({ table, people, me, onAgree, action }: {
  table: Table;
  people: Person[];
  me: number;
  onAgree: () => void;
  action: ActionState;
}) {
  const waiting = people.filter((_, i) => !table.agreed[i]).map((p) => p.name);
  return (
    <>
      <ScreenTitle title="Take your seat">
        {table.equalPercent}% of the prize is split equally. The other {100 - table.equalPercent}% follows secret votes. Once all of you
        agree, nobody can change it.
      </ScreenTitle>
      <TableTop people={people} done={table.agreed} me={me} doneLabel="Agreed" waitingLabel="Not yet">
        <span className="font-display text-xl font-extrabold">The rule</span>
        <RuleBar equal={table.equalPercent} compact onDark className="mt-2 w-full" />
        <span className="mt-2 flex w-full justify-between text-sm text-on-table"><span>equal</span><span>by vote</span></span>
      </TableTop>
      {table.agreed[me] ? (
        <p role="status" className="mt-6 font-semibold">Waiting for {waiting.join(" and ")} to agree.</p>
      ) : (
        <Action label="Agree to this rule" onClick={onAgree} {...action} />
      )}
    </>
  );
}

export function ShareScreen({ table, onDone, onCopy }: { table: Table; onDone: () => void; onCopy?: () => void }) {
  const [pasted, setPasted] = useState(false);
  return (
    <>
      <ScreenTitle title="Send the prize here">
        Paste your table&rsquo;s address where the submission form asks for a wallet. The prize then lands on the table, not in one
        person&rsquo;s pocket.
      </ScreenTitle>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-table px-5 py-4 text-white on-dark">
        <Mark className="h-12 w-auto shrink-0 text-rose" />
        <p className="min-w-0 flex-1 basis-60">
          <span className="block font-display text-lg font-bold">Your table&rsquo;s address</span>
          <span className="block text-sm break-all text-on-table">{table.address}</span>
        </p>
        <span className="[&>button]:bg-rose [&>button]:text-ink [&>button]:hover:bg-white">
          <CopyButton
            text={table.address}
            label="Copy the table's address"
            onCopy={() => {
              setPasted(true);
              onCopy?.();
            }}
          />
        </span>
      </div>

      {/* The hackathon's own form, drawn */}
      <div className="mt-3 overflow-hidden rounded-card border-2 border-line bg-white">
        <p className="flex items-center gap-2 border-b-2 border-line px-5 py-2.5 text-sm font-semibold text-muted">
          <span className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-line" />)}</span>
          Project submission, example form
        </p>
        <div className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center">
          <span className="text-sm font-semibold text-muted">Project</span>
          <span className="font-semibold">Night Owls</span>
          <span className="text-sm font-semibold text-muted">Prize goes to</span>
          <span className={cx("flex min-h-12 items-center rounded-field px-4 py-2 text-base inset-ring-2", pasted ? "inset-ring-ok" : "inset-ring-control")}>
            {pasted ? (
              <span className="wipe flex min-w-0 items-center gap-3">
                <Mark className="h-7 w-auto shrink-0 text-table" />
                <span className="min-w-0 truncate font-semibold">{table.address}</span>
              </span>
            ) : (
              <span className="flex items-center gap-2 text-muted">
                <s>One person&rsquo;s wallet</s>
                <span aria-hidden="true">&rarr;</span> your table
              </span>
            )}
          </span>
        </div>
      </div>
      <Button id="next-action" className="mt-6 w-full sm:w-auto" onClick={onDone}>
        I&rsquo;ve added it to the form
      </Button>
    </>
  );
}

export function VoteScreen({ table, people, me, suggestion, onVote, action }: {
  table: Table;
  people: Person[];
  me: number;
  /** Starting points, in seat order without yourself. */
  suggestion?: number[];
  onVote: (points: number[]) => void;
  action: ActionState;
}) {
  const mates = people.filter((_, i) => i !== me);
  const [points, setPoints] = useState<number[]>(() => suggestion ?? mates.map(() => 0));
  const left = 60 - points.reduce((a, b) => a + b, 0);
  const set = (index: number, value: number) =>
    setPoints((current) => {
      const others = current.reduce((sum, p, i) => (i === index ? sum : sum + p), 0);
      const next = Math.max(0, Math.min(value, table.cap, 60 - others));
      return current.map((p, i) => (i === index ? next : p));
    });
  const names = mates.map((m) => m.name);

  return (
    <>
      <ScreenTitle title="Share your 60 points">
        Who did what? {names.join(" and ")} will never see what you choose. You can give one person up to {table.cap}.
      </ScreenTitle>
      <div className="mt-5 overflow-hidden rounded-card bg-white">
        <div className="grid items-center gap-x-8 gap-y-2 p-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:p-6">
          <Ring60
            className="mx-auto w-full max-w-52"
            label={mates.map((m, i) => `${points[i]} points to ${m.name}`).join(", ")}
            shares={mates.map((m, i) => ({ seat: m.seat, points: points[i] }))}
          >
            <text x="120" y="128" textAnchor="middle" className="fill-white font-display text-5xl font-extrabold">{left}</text>
            <text x="120" y="152" textAnchor="middle" className="fill-on-table text-sm">points left</text>
          </Ring60>
          <div>
            {mates.map((mate, i) => (
              <div key={mate.name} className="not-first:mt-5">
                <div className="flex items-center gap-3">
                  <Seat name={mate.name} seat={mate.seat} size="sm" />
                  <label htmlFor={`points-${i}`} className="flex-1 font-semibold">{mate.name}</label>
                  <button type="button" aria-label={`Take a point from ${mate.name}`} onClick={() => set(i, points[i] - 1)} className="size-11 rounded-full text-2xl inset-ring-2 inset-ring-control hover:bg-rose">−</button>
                  <output className="w-10 text-center font-display text-3xl font-extrabold tabular-nums">{points[i]}</output>
                  <button type="button" aria-label={`Give ${mate.name} a point`} onClick={() => set(i, points[i] + 1)} className="size-11 rounded-full text-2xl inset-ring-2 inset-ring-control hover:bg-rose">+</button>
                </div>
                <input id={`points-${i}`} type="range" min={0} max={table.cap} value={points[i]} onChange={(e) => set(i, Number(e.target.value))} className="mt-2 w-full accent-table" />
              </div>
            ))}
          </div>
        </div>
        {/* The same ballot, from the other side of the cloth */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t-2 border-line px-5 py-3 sm:px-6">
          <span className="text-sm font-semibold text-muted">What everyone else will see</span>
          {mates.map((mate) => (
            <span key={mate.name} className="flex items-center gap-2">
              <Seat name={mate.name} seat={mate.seat} size="sm" />
              <span className="gingham h-8 w-16 rounded-full [--check:7px]"><span className="sr-only">Covered points for {mate.name}</span></span>
            </span>
          ))}
        </div>
      </div>
      <Action
        label="Cast my secret vote"
        disabled={left !== 0}
        onClick={() => onVote(points)}
        busy={action.busy}
        error={action.error}
      >
        {left ? `Hand out ${left} more ${left === 1 ? "point" : "points"} to send your vote.` : "Your vote cannot be changed after you send it."}
      </Action>
    </>
  );
}

export function WaitingScreen({ table, people, title, children }: {
  table: Table;
  people: Person[];
  title: string;
  children: React.ReactNode;
}) {
  const closed = table.votingClosed;
  return (
    <>
      <ScreenTitle title={title}>{children}</ScreenTitle>
      <TableTop people={people} done={table.voted} doneLabel="Voted" waitingLabel="Still deciding" doneMark="envelope">
        {closed ? (
          <>
            <span className="rounded-full border-2 border-dashed border-rose px-5 py-1.5 font-display text-2xl font-extrabold text-rose">{money(PRIZE)}</span>
            <span className="mt-2 text-sm leading-tight text-on-table">goes here, if you win</span>
          </>
        ) : (
          <>
            <span className="font-display text-4xl font-extrabold">{table.voted.filter(Boolean).length} of 3</span>
            <span className="text-sm text-on-table">sealed votes</span>
          </>
        )}
      </TableTop>
    </>
  );
}

/** What each person gets from the equal part, in token units. Public, unlike the rest of their share. */
export const equalPart = (table: Table) => (table.paid * BigInt(table.equalPercent)) / 100n / BigInt(table.members.length);

/** Everyone's envelope in a row. Only your own can ever be open. */
function Envelopes({ people, me, amount, inTheOpen, onSeat }: {
  people: Person[];
  me: number;
  amount?: string;
  /** Amounts anyone can read by now, by seat. */
  inTheOpen: (string | undefined)[];
  onSeat?: (seat: number) => void;
}) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-3" role="group" aria-label={onSeat ? "Look from another seat" : "Everyone's share"}>
      {people.map((person, i) => {
        const own = i === me;
        const seen = inTheOpen[i] ?? (own ? amount : undefined);
        const inside = (
          <>
            <Seat name={person.name} seat={person.seat} size="sm" />
            <span className="min-w-0 flex-1 text-left leading-tight">
              <span className="block font-semibold">{person.name}{onSeat && <>&rsquo;s seat</>}</span>
              {seen
                ? <span className="font-display font-extrabold tabular-nums">{dollars(seen)}</span>
                : <span className="text-sm text-muted">{own ? "Yours to open" : `Only ${person.name} can`}</span>}
            </span>
            {inTheOpen[i] && <span className="text-sm text-muted">Public</span>}
            {!seen && <span className="gingham h-8 w-12 shrink-0 rounded-full [--check:7px]" aria-hidden="true" />}
          </>
        );
        const look = cx("flex min-h-15 items-center gap-2.5 rounded-field bg-white px-3 py-2", own && "inset-ring-2 inset-ring-table");
        return onSeat ? (
          <button key={person.name} type="button" aria-pressed={own} onClick={() => onSeat(i)} className={cx(look, !own && "hover:bg-rose")}>{inside}</button>
        ) : (
          <div key={person.name} className={look}>{inside}</div>
        );
      })}
    </div>
  );
}

export function PaidScreen({ people, me, table, amount, converted, inTheOpen = [], onLift, onConvert, onSeat, onCashOut, action }: {
  people: Person[];
  me: number;
  table: Table;
  /** Only known after this member lifts the cloth. */
  amount?: string;
  onLift: () => void;
  /** Set once the share has been turned into ordinary USDC. */
  converted?: string;
  /** What each seat has turned into ordinary USDC, which anyone can read. */
  inTheOpen?: (string | undefined)[];
  onConvert: () => void;
  /** Lets one viewer sit in every seat, in the live demo. */
  onSeat?: (seat: number) => void;
  onCashOut?: () => void;
  action: ActionState;
}) {
  const [confirming, setConfirming] = useState(false);
  const [cashingOut, setCashingOut] = useState(false);
  const person = people[me];
  const you = person.name === "You";
  const equal = equalPart(table);
  const voted = amount ? BigInt(amount) - equal : 0n;
  const share = amount && BigInt(amount) > 0n ? Number((equal * 100n) / BigInt(amount)) : 50;

  return (
    <>
      <ScreenTitle title="You've been paid">
        {converted
          ? `${you ? "Your" : `${person.name}’s`} share is ordinary USDC now, so anyone can see it. The votes stay secret.`
          : you ? "One amount, straight to your private balance. Only you can see it." : `One amount, straight to ${person.name}’s private balance. Only ${person.name} can see it.`}
      </ScreenTitle>
      <div className="mt-5 grid items-center gap-x-8 gap-y-3 rounded-card bg-white p-5 sm:min-h-52 sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-6">
        <EnvelopeIcon open={!!amount} arriving={!amount} owner={person} className="mx-auto w-36 sm:w-full" />
        <div className="text-center sm:text-left">
          <p className="font-semibold">{you ? "Your share" : `${person.name}’s share`}</p>
          <Cloth lifted={!!amount} label="Amount hidden" className="mt-1 h-20 w-full max-w-72 [--check:16px] [&>span]:px-0">
            <span className="block text-5xl sm:text-left">{amount && dollars(amount)}</span>
          </Cloth>
          {amount && converted === undefined && (
            <div className="rise mt-2">
              <span className="flex h-10 gap-1 font-display font-bold tabular-nums" aria-hidden="true">
                <span className="grid place-items-center rounded-l-full bg-table text-white" style={{ width: `${share}%` }}>{dollars(equal)}</span>
                <span className={cx("grid flex-1 place-items-center rounded-r-full", seatBg[person.seat])}>{dollars(voted)}</span>
              </span>
              <p className="mt-2 text-sm text-muted">
                <span className="sr-only">{dollars(equal)} equal part, {dollars(voted)} from votes. </span>
                The dark part is the same for everyone. The colored part comes from the votes.
              </p>
            </div>
          )}
          {!amount && <p className="mt-2 text-sm text-muted">Three envelopes left the table. Nobody knows what is in the others.</p>}
        </div>
      </div>
      <Envelopes people={people} me={me} amount={amount} inTheOpen={inTheOpen} onSeat={onSeat} />
      {!amount ? (
        <Action label="Lift the cloth" onClick={onLift} {...action} />
      ) : converted !== undefined ? (
        <p role="status" className="mt-6 flex items-center gap-4 rounded-card bg-ok-soft px-5 py-4 text-ok">
          <svg viewBox="0 0 24 24" className="size-8 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 13 5 5L20 6" /></svg>
          <span>
            {BigInt(converted) > 0n
              ? `${dollars(converted)} in USDC is now in ${you ? "your" : `${person.name}’s`} wallet. That amount is public.`
              : "There was nothing left to convert."}
          </span>
        </p>
      ) : confirming ? (
        <div className="mt-6 rounded-card bg-rose p-5 sm:p-6">
          <h2 className="text-heading">This will be visible</h2>
          <p className="mt-2">
            Once converted, anyone can see that {dollars(amount)} arrived in this wallet. Votes stay secret, but the amount will not.
          </p>
          <div className="mt-4 flex items-stretch gap-2 text-center sm:gap-4" aria-hidden="true">
            <div className="flex-1 rounded-field bg-white p-3">
              <p className="text-sm text-muted">Everyone sees now</p>
              <span className="gingham mx-auto mt-2 block h-10 w-full max-w-40 rounded-full" />
            </div>
            <span className="self-center font-display text-3xl font-extrabold">&rarr;</span>
            <div className="flex-1 rounded-field bg-white p-3">
              <p className="text-sm text-muted">Everyone sees after</p>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">{dollars(amount)}</p>
            </div>
          </div>
          <Action
            label={`Convert ${dollars(amount)}`}
            onClick={onConvert}
            busy={action.busy}
            error={action.error}
            aside={<Button variant="secondary" onClick={() => setConfirming(false)}>Keep it private</Button>}
          />
        </div>
      ) : cashingOut ? (
        <CashOut amount={amount} person={person} onSent={onCashOut} onClose={() => setCashingOut(false)} />
      ) : (
        <>
          <p className="mt-5 text-muted">Your balance stays private while you keep it here.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button id="next-action" onClick={() => setCashingOut(true)}>
              Cash out to my currency
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Turn it into USDC
            </Button>
          </div>
        </>
      )}
    </>
  );
}
