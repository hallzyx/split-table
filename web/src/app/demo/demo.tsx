"use client";

/** Live demo: one viewer walks a team of three through a whole table. */
import { useState } from "react";
import type { Address } from "viem";
import { TableSpinner } from "@/components/brand/table-spinner";
import { Seat } from "@/components/brand/seat";
import { dollars, Technical } from "@/components/app/parts";
import { AgreeScreen, CreateScreen, PaidScreen, ShareScreen, STEPS, VoteScreen, WaitingScreen } from "@/components/app/screens";
import { api, useAction } from "@/components/app/use-action";
import { Action } from "@/components/app/parts";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { Steps } from "@/components/ui/steps";
import { useTable } from "@/lib/chain/use-table";
import { cx } from "@/lib/cx";
import { guide, people, suggestions, type Stage } from "./content";
import { SidePanel, type Entry } from "./side-panel";
import { useGuide } from "./use-guide";

export function Demo() {
  const [address, setAddress] = useState<Address>();
  const [shared, setShared] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);
  const [amounts, setAmounts] = useState<(string | undefined)[]>([]);
  const [converted, setConverted] = useState<(string | undefined)[]>([]);
  const [chosen, setChosen] = useState<number>();
  const [guided, setGuided] = useState(true);
  const action = useAction();
  const { table, missing, refresh } = useTable(address);

  const note = (text: string, hash: string) => setLog((entries) => [...entries, { text, hash }]);
  const call = <T,>(body: Record<string, unknown>) => api<T>("/api/demo", { table: address, ...body });

  let stage: Stage = "create";
  let actor = 0;
  if (table) {
    if (!table.agreed.every(Boolean)) {
      stage = "agree";
      actor = table.agreed.indexOf(false);
    } else if (!shared && !table.votingClosed && !table.voted.some(Boolean)) {
      stage = "share";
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

  const stepIndex = { create: 0, agree: 0, share: 1, vote: 2, prize: 3, lift: 3, done: 3 }[stage];
  const chatProgress = !table ? 0 : { create: 0, agree: 1, share: 2, vote: 3, prize: 4, lift: amounts.some(Boolean) ? 6 : 5, done: 6 }[stage];
  const paidPhase = stage === "lift" || stage === "done";
  const me = people[actor];

  useGuide(
    guided && !action.busy && !action.error,
    `${stage}-${actor}`,
    guide[stage].title,
    guide[stage].description(me.name),
    () => setGuided(false),
  );

  const startOver = () => {
    setAddress(undefined);
    setShared(false);
    setLog([]);
    setAmounts([]);
    setConverted([]);
    setChosen(undefined);
    action.clearError();
  };

  let screen: React.ReactNode;
  if (address && (missing || !table)) {
    screen = <p role="status" className="flex items-center gap-3 text-lead">{!missing && <TableSpinner />}{missing ? "We lost this table. Start over below." : "Finding the table…"}</p>;
  } else if (!table) {
    screen = (
      <CreateScreen
        people={people}
        action={action}
        onCreate={(equalPercent) =>
          action.run("Setting the table. This can take a minute", async () => {
            const result = await api<{ table: Address; hash: string }>("/api/demo", { op: "create", equalPercent });
            note("A table was set", result.hash);
            setAddress(result.table);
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
          action.run(`Saving ${me.name}'s agreement`, async () => {
            const { hash } = await call<{ hash: string }>({ op: "agree", seat: actor });
            note(`${me.name} agreed`, hash);
            await refresh();
          })
        }
      />
    );
  } else if (stage === "share") {
    screen = <ShareScreen table={table} onDone={() => setShared(true)} />;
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
          action.run(`Locking ${me.name}'s vote`, async () => {
            const { hash } = await call<{ hash: string }>({ op: "vote", seat: actor, points });
            note(`${me.name} voted (points hidden)`, hash);
            await refresh();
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
            action.run("The prize is landing on the table", async () => {
              const { prizeHash, splitHash } = await call<{ prizeHash: string; splitHash: string }>({ op: "prize" });
              note("The organizer paid the prize", prizeHash);
              note("The table split it (shares hidden)", splitHash);
              await refresh();
            })
          }
        />
      </>
    );
  } else {
    screen = (
      <>
        <PaidScreen
          key={actor}
          person={me}
          amount={amounts[actor]}
          converted={converted[actor]}
          action={action}
          onConvert={() =>
            action.run(`Converting ${me.name}'s share`, async () => {
              const result = await call<{ hash: string; amount: string }>({ op: "convert", seat: actor });
              setChosen(actor);
              setConverted((all) => Object.assign([...all], { [actor]: result.amount }));
              note(`${me.name} converted ${dollars(result.amount)} (now visible)`, result.hash);
            })
          }
          onLift={() =>
            action.run(`Opening ${me.name}'s share`, async () => {
              const { amount } = await call<{ amount: string }>({ op: "reveal", seat: actor });
              setChosen(actor);
              setAmounts((all) => Object.assign([...all], { [actor]: amount }));
            })
          }
        />
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Look from another seat">
          {people.map((person, i) => (
            <button
              key={person.name}
              type="button"
              aria-pressed={i === actor}
              onClick={() => setChosen(i)}
              className={cx("flex min-h-11 items-center gap-2 rounded-full bg-white py-1 pr-4 pl-1 font-semibold", i === actor && "inset-ring-2 inset-ring-table")}
            >
              <Seat name={person.name} seat={person.seat} size="sm" />
              {person.name}&rsquo;s seat
            </button>
          ))}
        </div>
        {stage === "done" && (
          <ButtonLink href="/try" className="mt-8">Try it with your own wallet</ButtonLink>
        )}
      </>
    );
  }

  return (
    <PageShell
      wide
      progress={<Steps steps={STEPS} current={stepIndex} />}
      headerRight={
        <div className="flex gap-2 whitespace-nowrap max-sm:[&>button]:px-3 max-sm:[&>button]:text-sm">
          <Button variant="secondary" size="md" onClick={() => setGuided((g) => !g)} aria-pressed={guided}>
            {guided ? "Hide guide" : "Show guide"}
          </Button>
          {address && <Button variant="secondary" size="md" onClick={startOver}>Start over</Button>}
        </div>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <p className="mb-6 rounded-field bg-rose px-4 py-3 text-base">
            A live example team. SplitTable controls all three accounts so you can sit in every seat.
          </p>
          {table && !["share", "prize"].includes(stage) && !paidPhase && (
            <p className="mb-4 flex items-center gap-2 font-semibold">
              <Seat name={me.name} seat={me.seat} size="sm" /> You are {me.name}
            </p>
          )}
          {screen}
          {table && <Technical table={table} />}
        </div>
        <SidePanel progress={chatProgress} table={table} log={log} />
      </div>
    </PageShell>
  );
}
