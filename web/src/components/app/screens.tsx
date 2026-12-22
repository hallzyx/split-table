"use client";

/**
 * The five moments of a table. Both modes use these; only the functions behind the buttons differ.
 */
import { useState } from "react";
import { Cloth } from "@/components/brand/cloth";
import { Ring60 } from "@/components/brand/ring60";
import { Seat } from "@/components/brand/seat";
import { Button } from "@/components/ui/button";
import { PRIZE } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";
import { cx } from "@/lib/cx";
import { money, EQUAL_SHARES, type EqualShare } from "@/lib/split";
import { CashOut } from "./cash-out";
import { Action, CopyButton, dollars, People, ScreenTitle, type Person } from "./parts";

export const STEPS = ["Agree", "Share address", "Vote", "Get paid"];

type ActionState = { busy?: string; error?: string };

export function CreateScreen({ people, onCreate, action, label = "Create the table" }: {
  people: Person[];
  onCreate: (equal: EqualShare) => void;
  action: ActionState;
  label?: string;
}) {
  const [equal, setEqual] = useState<EqualShare>(50);
  const each = (PRIZE * equal) / 100 / people.length;
  return (
    <>
      <ScreenTitle title="Set your table">How much of the prize is shared equally? The rest follows your secret votes.</ScreenTitle>
      <fieldset className="mt-8">
        <legend className="sr-only">Share split equally</legend>
        <div className="flex gap-3">
          {EQUAL_SHARES.map((value) => (
            <label
              key={value}
              className={cx(
                "flex-1 cursor-pointer rounded-field px-3 py-4 text-center font-display text-2xl font-extrabold inset-ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                equal === value ? "bg-table text-white inset-ring-table" : "bg-white inset-ring-control",
              )}
            >
              <input type="radio" name="equal" className="sr-only" checked={equal === value} onChange={() => setEqual(value)} />
              {value}%
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4" aria-live="polite">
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
      <People people={people} done={table.agreed} doneLabel="Agreed" waitingLabel="Not yet" />
      {table.agreed[me] ? (
        <p role="status" className="mt-8 font-semibold">Waiting for {waiting.join(" and ")} to agree.</p>
      ) : (
        <Action label="Agree to this rule" onClick={onAgree} {...action} />
      )}
    </>
  );
}

export function ShareScreen({ table, onDone }: { table: Table; onDone: () => void }) {
  return (
    <>
      <ScreenTitle title="Send the prize here">
        Paste your table&rsquo;s address where the submission form asks for a wallet. The prize then lands on the table, not in one
        person&rsquo;s pocket.
      </ScreenTitle>
      <div className="mt-8 rounded-card bg-white p-5">
        <p className="text-sm font-semibold text-muted">Wallet address field</p>
        <p className="mt-2 rounded-field px-4 py-3 text-base break-all inset-ring-2 inset-ring-control">{table.address}</p>
        <div className="mt-4">
          <CopyButton text={table.address} label="Copy the table's address" />
        </div>
      </div>
      <Button id="next-action" className="mt-8 w-full sm:w-auto" onClick={onDone}>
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
      <div className="mt-8 rounded-card bg-white p-5 sm:p-6">
        <Ring60
          className="mx-auto size-52"
          label={mates.map((m, i) => `${points[i]} points to ${m.name}`).join(", ")}
          shares={mates.map((m, i) => ({ seat: m.seat, points: points[i] }))}
        >
          <text x="120" y="128" textAnchor="middle" className="fill-white font-display text-5xl font-extrabold">{left}</text>
          <text x="120" y="152" textAnchor="middle" className="fill-on-table text-sm">points left</text>
        </Ring60>
        {mates.map((mate, i) => (
          <div key={mate.name} className="mt-5">
            <div className="flex items-center gap-3">
              <Seat name={mate.name} seat={mate.seat} size="sm" />
              <label htmlFor={`points-${i}`} className="flex-1 font-semibold">{mate.name}</label>
              <button type="button" aria-label={`Take a point from ${mate.name}`} onClick={() => set(i, points[i] - 1)} className="size-11 rounded-full text-2xl inset-ring-2 inset-ring-control">−</button>
              <output className="w-10 text-center font-display text-2xl font-extrabold tabular-nums">{points[i]}</output>
              <button type="button" aria-label={`Give ${mate.name} a point`} onClick={() => set(i, points[i] + 1)} className="size-11 rounded-full text-2xl inset-ring-2 inset-ring-control">+</button>
            </div>
            <input id={`points-${i}`} type="range" min={0} max={table.cap} value={points[i]} onChange={(e) => set(i, Number(e.target.value))} className="mt-2 w-full accent-table" />
          </div>
        ))}
      </div>
      <Action
        label="Cast my secret vote"
        disabled={left !== 0}
        onClick={() => onVote(points)}
        busy={action.busy}
        error={action.error}
      />
      <p className="text-muted">{left ? `Hand out ${left} more ${left === 1 ? "point" : "points"} to send your vote.` : "Your vote cannot be changed after you send it."}</p>
    </>
  );
}

export function WaitingScreen({ table, people, title, children }: {
  table: Table;
  people: Person[];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <ScreenTitle title={title}>{children}</ScreenTitle>
      <People people={people} done={table.voted} doneLabel="Voted" waitingLabel="Still deciding" />
    </>
  );
}

export function PaidScreen({ person, amount, converted, onLift, onConvert, action }: {
  person: Person;
  /** Only known after this member lifts the cloth. */
  amount?: string;
  onLift: () => void;
  /** Set once the share has been turned into ordinary USDC. */
  converted?: string;
  onConvert: () => void;
  action: ActionState;
}) {
  const [confirming, setConfirming] = useState(false);
  const [cashingOut, setCashingOut] = useState(false);
  return (
    <>
      <ScreenTitle title="You've been paid">
        {person.name === "You" ? "One amount, straight to your private balance. Only you can see it." : `One amount, straight to ${person.name}’s private balance. Only ${person.name} can see it.`}
      </ScreenTitle>
      <div className="mt-8 flex flex-col items-center rounded-card bg-white p-8 text-center">
        <Seat name={person.name} seat={person.seat} size="lg" />
        <p className="mt-3 font-semibold">{person.name === "You" ? "Your share" : `${person.name}’s share`}</p>
        <Cloth lifted={!!amount} label="Amount hidden" className="mt-4 h-20 w-full max-w-72">
          <span className="text-4xl">{amount && dollars(amount)}</span>
        </Cloth>
      </div>
      {!amount ? (
        <Action label="Lift the cloth" onClick={onLift} {...action} />
      ) : converted !== undefined ? (
        <p role="status" className="mt-8 rounded-field bg-ok-soft px-4 py-3 text-ok">
          {BigInt(converted) > 0n
            ? `${dollars(converted)} in USDC is now in ${person.name === "You" ? "your" : `${person.name}’s`} wallet. That amount is public.`
            : "There was nothing left to convert."}
        </p>
      ) : confirming ? (
        <div className="mt-8 rounded-card bg-rose p-5">
          <h2 className="text-heading">This will be visible</h2>
          <p className="mt-2">
            Once converted, anyone can see that {dollars(amount)} arrived in this wallet. Votes stay secret, but the amount will not.
          </p>
          <Action label={`Convert ${dollars(amount)}`} onClick={onConvert} {...action} />
          <Button variant="secondary" size="md" onClick={() => setConfirming(false)} disabled={!!action.busy}>
            Keep it private
          </Button>
        </div>
      ) : cashingOut ? (
        <CashOut amount={amount} onClose={() => setCashingOut(false)} />
      ) : (
        <>
          <p className="mt-8 text-muted">Your balance stays private while you keep it here.</p>
          <div className="mt-4 flex flex-wrap gap-3">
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
