"use client";

/** Do it yourself: your wallet takes the first seat; the app plays Leo and Ana. */
import { useState } from "react";
import { createWalletClient, custom, type Address, type EIP1193Provider } from "viem";
import { Action, dollars, ScreenTitle, Technical, type Person } from "@/components/app/parts";
import { AgreeScreen, CreateScreen, PaidScreen, ShareScreen, STEPS, VoteScreen, WaitingScreen } from "@/components/app/screens";
import { api, StepError, useAction } from "@/components/app/use-action";
import { ButtonLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { Steps } from "@/components/ui/steps";
import { chain, short } from "@/lib/chain/config";
import { encryptPoints, readPrivate } from "@/lib/chain/fhe";
import { teamAbi } from "@/lib/chain/read";
import { requestIdFrom, wrapperAbi } from "@/lib/chain/wrapper";
import { browserClient, useTable } from "@/lib/chain/use-table";

const people: Person[] = [
  { name: "You", seat: 1 },
  { name: "Leo", seat: 2 },
  { name: "Ana", seat: 3 },
];

type Saved = { table?: Address; shared?: boolean };
const key = (a: Address) => `splittable:${chain.id}:${a}`;
const load = (a: Address): Saved => {
  try {
    return JSON.parse(localStorage.getItem(key(a)) ?? "{}");
  } catch {
    return {};
  }
};

const injected = () => (window as unknown as { ethereum?: EIP1193Provider }).ethereum;

function walletFor(account: Address) {
  return createWalletClient({ account, chain, transport: custom(injected()!) });
}

async function switchToAppNetwork(account: Address) {
  const wallet = walletFor(account);
  if ((await wallet.getChainId()) === chain.id) return;
  try {
    await wallet.switchChain({ id: chain.id });
  } catch {
    await wallet.addChain({ chain });
  }
}

export function TryIt() {
  const [account, setAccount] = useState<Address>();
  const [saved, setSaved] = useState<Saved>({});
  const [amount, setAmount] = useState<string>();
  const [converted, setConverted] = useState<string>();
  const action = useAction();
  const { table, missing, refresh } = useTable(saved.table);

  const remember = (next: Saved) => {
    setSaved(next);
    if (account) localStorage.setItem(key(account), JSON.stringify(next));
  };

  const connect = () =>
    action.run("Opening your wallet", async () => {
      if (!injected()) {
        throw new StepError("We found no wallet in this browser. Install one such as MetaMask, or watch the live demo instead.");
      }
      const wallet = createWalletClient({ chain, transport: custom(injected()!) });
      const [address] = await wallet.requestAddresses();
      await switchToAppNetwork(address);
      setSaved(load(address));
      setAmount(undefined);
      setConverted(undefined);
      setAccount(address);
    });

  /** A step the visitor signs themselves. */
  const mine = async (functionName: "agree" | "vote", args: unknown[] = []) => {
    await switchToAppNetwork(account!);
    const hash = await walletFor(account!).writeContract({ address: saved.table!, abi: teamAbi, functionName, args });
    const receipt = await browserClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new StepError("The network rejected that step. Try again.");
  };

  const teammates = async (op: "agree" | "vote") => {
    await api("/api/try", { op, table: saved.table });
    await refresh();
  };

  let step = 0;
  let screen: React.ReactNode;

  if (!account) {
    screen = (
      <>
        <ScreenTitle title="Take your seat">
          You play one member with your own wallet. Leo and Ana are example teammates that answer on their own.
        </ScreenTitle>
        <Action label="Connect my wallet" onClick={connect} busy={action.busy} error={action.error} />
        <p className="text-muted">
          Connecting only shares your address. No wallet?{" "}
          <a href="/demo" className="font-semibold underline">Watch the live demo</a>.
        </p>
      </>
    );
  } else if (!saved.table || missing) {
    screen = (
      <CreateScreen
        people={people}
        action={action}
        onCreate={(equalPercent) =>
          action.run("Setting your table. This can take a minute", async () => {
            const { table } = await api<{ table: Address }>("/api/try", { op: "create", visitor: account, equalPercent });
            remember({ table });
          })
        }
      />
    );
  } else if (!table) {
    screen = <p role="status" className="text-lead">Finding your table…</p>;
  } else if (table.members[0] !== account) {
    screen = <p className="text-lead">This table belongs to another wallet. Switch back to it, or reload to start again.</p>;
  } else if (!table.agreed.every(Boolean)) {
    screen = (
      <>
        <AgreeScreen
          table={table}
          people={people}
          me={0}
          action={action}
          onAgree={() =>
            action.run("Confirm in your wallet, then Leo and Ana will answer", async () => {
              await mine("agree");
              await refresh();
              await teammates("agree");
            })
          }
        />
        {table.agreed[0] && <Action label="Ask them again" onClick={() => action.run("Asking Leo and Ana", () => teammates("agree"))} busy={action.busy} error={action.error} />}
      </>
    );
  } else if (!saved.shared && !table.voted[0] && !table.votingClosed) {
    step = 1;
    screen = <ShareScreen table={table} onDone={() => remember({ ...saved, shared: true })} />;
  } else if (!table.voted[0] && !table.votingClosed) {
    step = 2;
    screen = (
      <VoteScreen
        table={table}
        people={people}
        me={0}
        action={action}
        onVote={(points) =>
          action.run("Locking your vote on your device. This can take half a minute", async () => {
            const { handles, proof } = await encryptPoints(browserClient, points, saved.table!, account);
            await mine("vote", [handles, proof]);
            await refresh();
            await teammates("vote");
          })
        }
      />
    );
  } else if (!table.votingClosed) {
    step = 2;
    screen = (
      <>
        <WaitingScreen table={table} people={people} title="Your vote is in">Nobody can see what you chose. Waiting for your teammates.</WaitingScreen>
        <Action label="Ask them to vote" onClick={() => action.run("Leo and Ana are voting", () => teammates("vote"))} busy={action.busy} error={action.error} />
      </>
    );
  } else if (table.paid === 0n) {
    step = 3;
    screen = (
      <>
        <WaitingScreen table={table} people={people} title="Voting is closed">
          Results are next. Play the organizer and announce that your team won.
        </WaitingScreen>
        <Action
          label="Send the example prize"
          busy={action.busy}
          error={action.error}
          onClick={() =>
            action.run("The prize is landing on your table", async () => {
              await api("/api/try", { op: "prize", table: saved.table });
              await refresh();
            })
          }
        />
      </>
    );
  } else {
    step = 3;
    screen = (
      <>
        <PaidScreen
          person={people[0]}
          amount={amount}
          converted={converted}
          action={action}
          onConvert={() =>
            action.run("Confirm in your wallet. Your USDC arrives in a moment", async () => {
              await switchToAppNetwork(account);
              const wallet = walletFor(account);
              const token = (await browserClient.readContract({ address: table.address, abi: teamAbi, functionName: "token" })) as Address;
              const { handles, proof } = await encryptPoints(browserClient, [Number(amount)], token, account);
              const hash = await wallet.writeContract({ address: token, abi: wrapperAbi, functionName: "unwrap", args: [account, account, handles[0], proof] });
              const receipt = await browserClient.waitForTransactionReceipt({ hash });
              const result = await api<{ amount: string }>("/api/try", { op: "finish", table: table.address, requestId: requestIdFrom(receipt) });
              setConverted(result.amount);
            })
          }
          onLift={() =>
            action.run("Sign in your wallet to read your share. It costs nothing", async () => {
              const wallet = walletFor(account);
              const value = await readPrivate(browserClient, table.handles[0], table.address, account, {
                signTypedData: (data) => wallet.signTypedData({ ...data, account }),
              });
              setAmount(String(value));
            })
          }
        />
        <p className="mt-6 text-muted">The table split a prize of {dollars(table.paid)}.</p>
        <ButtonLink
          href="/try"
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setAmount(undefined);
            setConverted(undefined);
            remember({});
          }}
        >
          Set another table
        </ButtonLink>
      </>
    );
  }

  return (
    <PageShell
      headerRight={account && <span className="text-sm font-semibold text-muted">Your wallet {short(account)}</span>}
      progress={<Steps steps={STEPS} current={step} />}
    >
      {screen}
      {table && <Technical table={table} />}
    </PageShell>
  );
}
