"use client";

/** Live demo: one viewer walks a team of three through a whole table. */
import { useEffect, useState } from "react";
import type { Address } from "viem";
import { Mark } from "@/components/brand/logo";
import { Seat } from "@/components/brand/seat";
import { TableSpinner } from "@/components/brand/table-spinner";
import { Action, dollars, Technical } from "@/components/app/parts";
import { AgreeScreen, CreateScreen, PaidScreen, ShareScreen, STEPS, VoteScreen, WaitingScreen } from "@/components/app/screens";
import { api, useAction, type Mark as Report } from "@/components/app/use-action";
import { agreeWork, convertWork, createWork, prizeWork, revealWork, voteWork, type Work } from "@/components/app/working/works";
import { WorkArea } from "@/components/app/working/working";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { Steps } from "@/components/ui/steps";
import { useTable } from "@/lib/chain/use-table";
import { cx } from "@/lib/cx";
import { createChat, type Who } from "./chat-store";
import { guide, people, script, suggestions, type Stage } from "./content";
import type { Entry } from "./public-view";
import { ChatPeek, SidePanel } from "./side-panel";
import { useGuide } from "./use-guide";

type Facts = Record<string, string | number | undefined>;

/** Starting over is a new table: whatever the old one was still waiting for no longer matters. */
export function Demo() {
  const [round, setRound] = useState(0);
  const [guided, setGuided] = useState(true);
  return <Round key={round} guided={guided} setGuided={setGuided} onStartOver={() => setRound(round + 1)} />;
}

function Round({ guided, setGuided, onStartOver }: { guided: boolean; setGuided: (on: boolean) => void; onStartOver: () => void }) {
  const [address, setAddress] = useState<Address>();
  const [shared, setShared] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [amounts, setAmounts] = useState<(string | undefined)[]>([]);
  const [converted, setConverted] = useState<(string | undefined)[]>([]);
  const [chosen, setChosen] = useState<number>();
  const [pick, setPick] = useState(50);
  const [chat] = useState(createChat);
  const { table, missing, refresh, open } = useTable(address);

  let stage: Exclude<Stage, "opened"> = "create";
  let actor = 0;
  if (table) {
    if (!table.agreed.every(Boolean)) {
      stage = "agree";
      actor = table.agreed.indexOf(false);
    } else if (!shared && !table.votingClosed && !table.voted.some(Boolean)) {
      stage = "share";
      actor = 1;
    } else if (!table.votingClosed) {
      stage = "vote";
      actor = table.voted.indexOf(false);
    } else if (table.paid === 0n) {
      stage = "prize";
    } else {
      const next = people.findIndex((_, i) => !amounts[i]);
      stage = next < 0 ? "done" : "lift";
      actor = chosen ?? Math.max(next, 0);
    }
  }
  const moment = `${stage}-${actor}`;
  const action = useAction(moment);
  const me = people[actor];
  const working = action.live && action.live.phase !== "leaving" ? action.live.work : undefined;
  // While a step runs, stay in the seat it was started from, even if the table has already moved on.
  const role: Who = working ? (working.who ? (people.indexOf(working.who) as Who) : "host") : stage === "prize" ? "host" : (actor as Who);

  const note = (text: string, hash: string) =>
    setLog((entries) => (entries.some((entry) => entry.hash === hash) ? entries : [...entries, { text, hash }]));
  const call = <T,>(body: Record<string, unknown>, mark?: Report) => api<T>("/api/demo", { table: address, ...body }, mark);

  const say = (key: string, facts?: Facts) => chat.play(script[key]?.({ address, equal: table?.equalPercent ?? pick, ...facts }) ?? []);
  /** Runs a step with its scene, and lets the team react to whatever happens in it. */
  const act = (beat: string, work: Work, job: (mark: Report) => Promise<Facts | void>) => {
    say(`${beat}:start`, { seat: actor });
    void action.run(work, async (mark) => {
      try {
        const facts = await job((name, data) => {
          mark(name, data);
          say(`${beat}:${name}`, data);
        });
        say(`${beat}:done`, { seat: actor, ...facts });
      } catch (error) {
        say("failed");
        throw error;
      }
    });
  };

  useEffect(() => {
    chat.play(script.open({}));
    return () => chat.clear();
  }, [chat]);

  const hint: Stage = stage === "lift" && amounts[actor] ? "opened" : stage;
  const tip = guide[hint];
  useGuide(
    guided && !!tip && !action.busy && !action.error && !action.live,
    `${hint}-${actor}`,
    tip?.title ?? "",
    tip?.description(me.name) ?? "",
    tip?.side ?? "right",
    () => setGuided(false),
  );

  const stepIndex = { create: 0, agree: 0, share: 1, vote: 2, prize: 3, lift: 3, done: 3 }[stage];

  let screen: React.ReactNode;
  if (address && (missing || !table)) {
    screen = <p role="status" className="flex items-center gap-3 text-lead">{!missing && <TableSpinner />}{missing ? "We lost this table. Start over below." : "Finding the table…"}</p>;
  } else if (!table) {
    screen = (
      <CreateScreen
        people={people}
        action={action}
        onPick={(equal) => {
          setPick(equal);
          say(`pick:${equal}`);
        }}
        onCreate={(equalPercent) =>
          act("create", createWork(people, equalPercent), async (mark) => {
            const result = await api<{ table: Address; hash: string }>("/api/demo", { op: "create", equalPercent }, mark);
            note("A table was set", result.hash);
            await open(result.table);
            mark("read");
            setAddress(result.table);
            return { hash: result.hash };
          })
        }
      />
    );
  } else if (stage === "agree") {
    screen = (
      <AgreeScreen
        table={table}
        people={people}
        me={actor}
        action={action}
        onAgree={() =>
          act(`agree-${actor}`, agreeWork(people, actor, table.agreed, table.equalPercent), async (mark) => {
            const { hash } = await call<{ hash: string }>({ op: "agree", seat: actor }, mark);
            note(`${me.name} agreed`, hash);
            await refresh();
            mark("read");
            return { hash };
          })
        }
      />
    );
  } else if (stage === "share") {
    screen = (
      <ShareScreen
        table={table}
        onCopy={() => say("share:copy")}
        onDone={() => {
          say("share:done");
          setShared(true);
        }}
      />
    );
  } else if (stage === "vote") {
    screen = (
      <VoteScreen
        key={actor}
        table={table}
        people={people}
        me={actor}
        suggestion={suggestions[actor]}
        action={action}
        onVote={(points) =>
          act(`vote-${actor}`, voteWork(people, actor, table.voted, points), async (mark) => {
            const { hash } = await call<{ hash: string }>({ op: "vote", seat: actor, points }, mark);
            note(`${me.name} voted (points hidden)`, hash);
            await refresh();
            mark("read");
            return { hash };
          })
        }
      />
    );
  } else if (stage === "prize") {
    screen = (
      <>
        <WaitingScreen table={table} people={people} title="Voting is closed">
          Results are next. Play the organizer and announce that the Night Owls won.
        </WaitingScreen>
        <Action
          label="Send the example prize"
          busy={action.busy}
          error={action.error}
          onClick={() =>
            act("prize", prizeWork(people), async (mark) => {
              const { prizeHash, splitHash } = await call<{ prizeHash: string; splitHash: string }>({ op: "prize" }, (name, data) => {
                mark(name, data);
                if (name === "mint:done" && data) note("The organizer paid the prize", data.hash);
              });
              note("The organizer paid the prize", prizeHash);
              note("The table split it (shares hidden)", splitHash);
              await refresh();
              mark("read");
              return { splitHash };
            })
          }
        >
          It goes to the table, not to a person.
        </Action>
      </>
    );
  } else {
    screen = (
      <PaidScreen
        key={actor}
        people={people}
        me={actor}
        table={table}
        amount={amounts[actor]}
        converted={converted[actor]}
        inTheOpen={converted}
        action={action}
        onSeat={setChosen}
        onCashOut={() => say("cashout", { seat: actor })}
        onConvert={() =>
          act("convert", convertWork(me, dollars(amounts[actor]!)), async (mark) => {
            const result = await call<{ hash: string; amount: string }>({ op: "convert", seat: actor }, mark);
            setChosen(actor);
            setConverted((all) => Object.assign([...all], { [actor]: result.amount }));
            note(`${me.name} converted ${dollars(result.amount)} (now visible)`, result.hash);
            return { hash: result.hash, amount: dollars(result.amount) };
          })
        }
        onLift={() =>
          act(`lift-${actor}`, revealWork(people, actor, table.handles[actor]), async (mark) => {
            const { amount } = await call<{ amount: string }>({ op: "reveal", seat: actor }, mark);
            setChosen(actor);
            setAmounts((all) => Object.assign([...all], { [actor]: amount }));
            if (people.every((_, i) => i === actor || amounts[i])) setTimeout(() => say("finale"), 0);
          })
        }
      />
    );
  }

  return (
    <PageShell
      wide
      progress={<Steps steps={STEPS} current={stepIndex} />}
      headerRight={
        <div className="flex gap-2 whitespace-nowrap max-sm:[&>button]:px-3 max-sm:[&>button]:text-sm">
          <Button variant="secondary" size="md" onClick={() => setGuided(!guided)} aria-pressed={guided}>
            {guided ? "Hide guide" : "Show guide"}
          </Button>
          {address && <Button variant="secondary" size="md" onClick={onStartOver}>Start over</Button>}
        </div>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <ChatPeek chat={chat} />
          <RoleBar role={role} />
          <WorkArea action={action}>
            {screen}
            {stage === "done" && <Recap steps={log.length} />}
          </WorkArea>
          {table && <Technical table={table} />}
        </div>
        <SidePanel chat={chat} me={role} pick={pick} table={table} log={log} converted={converted} />
      </div>
    </PageShell>
  );
}

/** Whose seat the viewer is in. The organizer plays only one scene. */
function RoleBar({ role }: { role: Who }) {
  const name = role === "host" ? "the organizer" : people[role].name;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-card bg-rose px-4 py-2.5">
      <span className="flex items-center gap-1.5" aria-hidden="true">
        {people.map((person, i) => (
          <span key={person.name} className={cx("rounded-full p-0.5 transition-all duration-300 ease-slide", role === i ? "scale-110 bg-table" : "opacity-45")}>
            <Seat name={person.name} seat={person.seat} size="sm" />
          </span>
        ))}
        <span className={cx("rounded-xl p-0.5 transition-all duration-300 ease-slide", role === "host" ? "scale-110 bg-table" : "opacity-45")}>
          <span className="grid size-8 place-items-center rounded-xl bg-ink font-display text-sm font-extrabold text-rose">O</span>
        </span>
      </span>
      <p className="font-semibold" aria-live="polite">You are <span key={name} className="slide-in inline-block">{name}</span></p>
      <p className="flex-1 basis-72 text-sm leading-snug">
        A live example team. SplitTable controls all three accounts so you can sit in every seat.
      </p>
    </div>
  );
}

/** What the viewer has just seen, once every envelope has been opened by its owner. */
function Recap({ steps }: { steps: number }) {
  const facts = [
    ["3", "secret votes, and no teammate read one"],
    ["0", "people ever held the whole prize"],
    [String(steps), "public records anyone can check"],
  ];
  return (
    <section className="on-dark mt-6 rounded-sheet bg-table p-6 text-white sm:p-8" aria-labelledby="recap">
      <div className="flex items-center gap-4">
        <Mark className="h-14 w-auto text-rose" />
        <h2 id="recap" className="text-heading">Three strangers got paid, and nobody had to argue.</h2>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-3">
        {facts.map(([figure, text], i) => (
          <li key={text} className="rise" style={{ animationDelay: `${300 + i * 150}ms` }}>
            <span className="block font-display text-5xl font-extrabold text-rose tabular-nums">{figure}</span>
            <span className="leading-snug">{text}</span>
          </li>
        ))}
      </ul>
      <ButtonLink href="/try" variant="primary-on-dark" className="mt-6">Try it with your own wallet</ButtonLink>
    </section>
  );
}
