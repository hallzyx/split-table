/**
 * The app's own wallets: the organizer who creates tables and sends example prizes,
 * and the example teammates. Keys stay on the server.
 */
import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import {
  concat, createPublicClient, createWalletClient, getAddress, http, isAddress, keccak256, numberToHex, parseEther, parseGwei, stringToHex,
  type Abi, type Address, type Hex,
} from "viem";
import { mnemonicToAccount, privateKeyToAccount } from "viem/accounts";
import { chain, isLive, LIVE_WRAPPER, PRIZE, UNIT } from "../chain/config";
import contracts from "../chain/contracts.json";
import { encryptPoints, readPrivate, readPublic } from "../chain/fhe";
import { teamAbi } from "../chain/read";
import { requestIdFrom, wrapperAbi } from "../chain/wrapper";

export const publicClient = createPublicClient({ chain, transport: http() });

export class AppError extends Error {}

/** Tells the waiting page what has really happened so far. Does nothing when nobody is listening. */
type Report = (step: string, data?: Record<string, string>) => void;
const NDJSON = "application/x-ndjson";
const listener = new AsyncLocalStorage<Report>();
const report: Report = (step, data) => listener.getStore()?.(step, data);

function accounts() {
  if (!isLive) {
    // Publicly known development accounts; they only exist on a local chain.
    const dev = (addressIndex: number) =>
      mnemonicToAccount("test test test test test test test test test test test junk", { addressIndex });
    return { organizer: dev(0), members: [dev(1), dev(2), dev(3)] };
  }
  const raw = process.env.APP_PRIVATE_KEY?.trim();
  const key = raw && ((raw.startsWith("0x") ? raw : `0x${raw}`) as Hex);
  if (!key) throw new AppError("The app is not set up yet. Run `npm run setup:testnet` in the contracts folder.");
  const derived = (name: string) => privateKeyToAccount(keccak256(concat([key, stringToHex(name)])));
  return { organizer: privateKeyToAccount(key), members: [derived("mia"), derived("leo"), derived("ana")] };
}

export const memberAddresses = () => accounts().members.map((a) => a.address);
type Account = ReturnType<typeof accounts>["organizer"];
const wallet = (account: Account) => createWalletClient({ account, chain, transport: http() });

// One transaction at a time, so visitors sharing these wallets never collide.
let queue: Promise<unknown> = Promise.resolve();
let ahead = 0;
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  if (ahead++) report("queued");
  const start = () => {
    report("turn");
    return job();
  };
  const next = queue.then(start, start).finally(() => ahead--);
  queue = next.catch(() => {});
  return next;
}

async function confirm(hash: Hex) {
  const receipt = await publicClient.waitForTransactionReceipt({ hash, timeout: 120_000 });
  if (receipt.status !== "success") throw new AppError("The network rejected that step. Try again.");
  return receipt;
}

/**
 * The public RPC sometimes suggests a fee of zero. A transaction sent at zero is never mined and blocks every later
 * one from that account, so never go below the network's usual price.
 */
async function gasPrice() {
  const suggested = await publicClient.getGasPrice();
  const floor = isLive ? parseGwei("0.1") : 0n;
  return suggested > floor ? suggested : floor;
}

/** Keeps a wallet able to pay for its own steps. */
async function topUp(address: Address) {
  const { organizer } = accounts();
  const price = await gasPrice();
  const need = price * 5_000_000n;
  const floor = isLive ? parseEther("0.001") : parseEther("1");
  const target = need > floor ? need : floor;
  if ((await publicClient.getBalance({ address })) >= target) return;
  await confirm(await wallet(organizer).sendTransaction({ to: address, value: target * 2n, gasPrice: price }));
}

async function send(account: Account, address: Address, abi: Abi, functionName: string, args: unknown[] = []) {
  const { request } = await publicClient.simulateContract({ account, address, abi, functionName, args });
  const hash = await wallet(account).writeContract({ ...request, gasPrice: await gasPrice() } as Parameters<ReturnType<typeof wallet>["writeContract"]>[0]);
  report(`${functionName}:sent`, { hash });
  await confirm(hash);
  report(`${functionName}:done`, { hash });
  return hash;
}

async function deploy(name: keyof typeof contracts, args: unknown[]) {
  const { organizer } = accounts();
  const { abi, bytecode } = contracts[name];
  const hash = await wallet(organizer).deployContract({ abi: abi as Abi, bytecode: bytecode as Hex, args, gasPrice: await gasPrice() });
  report(`${name}:sent`, { hash });
  const receipt = await confirm(hash);
  report(`${name}:done`, { hash });
  return { address: getAddress(receipt.contractAddress!), hash };
}

// The local chain has no official token, so the app deploys one the first time.
const store = globalThis as unknown as { splitWrapper?: Address };
async function wrapperAddress() {
  if (isLive) return LIVE_WRAPPER;
  if (store.splitWrapper && (await publicClient.getCode({ address: store.splitWrapper }))) return store.splitWrapper;
  const usdc = await deploy("MockUSDC", []);
  store.splitWrapper = (await deploy("MockWrapper", [usdc.address])).address;
  return store.splitWrapper;
}

const recent: number[] = [];
function limit() {
  const hourAgo = Date.now() - 3_600_000;
  while (recent.length && recent[0] < hourAgo) recent.shift();
  if (recent.length >= 30) throw new AppError("Too many new tables this hour. Try again later.");
  recent.push(Date.now());
}

export function createTable(members: Address[], equalPercent: number) {
  if (![30, 50, 70].includes(equalPercent)) throw new AppError("Pick 30, 50 or 70%.");
  limit();
  return inTurn(async () => {
    const wrapper = await wrapperAddress();
    for (const member of members) await topUp(member);
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 24 * 60 * 60);
    return deploy("SplitTeam", ["Night Owls", members, equalPercent, deadline, wrapper]);
  });
}

/** Confirms the address is a table with exactly these members in the last seats. */
export async function checkTable(table: unknown, expected: Address[]): Promise<Address> {
  if (typeof table !== "string" || !isAddress(table)) throw new AppError("That table does not exist.");
  const members = (await publicClient.readContract({ address: table, abi: teamAbi, functionName: "members" }).catch(() => {
    throw new AppError("That table does not exist. Start a new one.");
  })) as Address[];
  const tail = members.slice(members.length - expected.length);
  if (members.length !== 3 || tail.join() !== expected.join()) throw new AppError("That table does not belong to this page.");
  return table;
}

export function agree(table: Address, seat: number) {
  return inTurn(() => send(accounts().members[seat], table, teamAbi, "agree"));
}

/** `points` go to the other two members, in seat order. */
export async function vote(table: Address, seat: number, points: number[]) {
  const account = accounts().members[seat];
  if (points.length !== 2 || !points.every((p) => Number.isInteger(p) && p >= 0 && p <= 60)) {
    throw new AppError("Give a whole number of points to each teammate.");
  }
  const { handles, proof } = await encryptPoints(publicClient, points, table, account.address);
  report("sealed", { sealed: handles[0] });
  return inTurn(() => send(account, table, teamAbi, "vote", [handles, proof]));
}

/** The organizer pays the example prize and the table splits it. */
export function sendPrize(table: Address) {
  return inTurn(async () => {
    const { organizer } = accounts();
    const at = { address: table, abi: teamAbi } as const;
    if (!(await publicClient.readContract({ ...at, functionName: "votingClosed" }))) {
      throw new AppError("The prize is announced after voting closes.");
    }
    if ((await publicClient.readContract({ ...at, functionName: "totalPaid" })) !== 0n) {
      throw new AppError("This table has already been paid.");
    }
    const token = (await publicClient.readContract({ ...at, functionName: "prizeToken" })) as Address;
    const prizeHash = await send(organizer, token, contracts.MockUSDC.abi as Abi, "mint", [table, BigInt(PRIZE) * UNIT]);
    const splitHash = await send(organizer, table, teamAbi, "settle");
    return { prizeHash, splitHash };
  });
}

/** Reads one example member's own payout. */
export async function reveal(table: Address, seat: number) {
  const account = accounts().members[seat];
  const handle = (await publicClient.readContract({
    address: table, abi: teamAbi, functionName: "paidTo", args: [account.address],
  })) as Hex;
  const amount = await readPrivate(publicClient, handle, table, account.address, {
    signTypedData: async (data) => {
      const signature = await account.signTypedData(data);
      report("signed");
      return signature;
    },
  });
  report("opened");
  return amount;
}

const tokenOf = async (table: Address) =>
  (await publicClient.readContract({ address: table, abi: teamAbi, functionName: "token" })) as Address;

/** Second half of a withdrawal: publish the amount with its proof, and the USDC is released. */
export async function finishConvert(table: Address, requestId: Hex) {
  const token = await tokenOf(table);
  const { value, proof } = await readPublic(publicClient, requestId);
  report("public");
  const hash = await inTurn(() =>
    send(accounts().organizer, token, wrapperAbi, "finalizeUnwrap", [requestId, value, proof]).catch(async (error) => {
      const done = await finishedBy(token, requestId);
      if (done) return done;
      throw error;
    }),
  );
  return { hash, amount: String(value) };
}

/**
 * Anyone may finish a conversion, and on the public network someone else sometimes does it first. Returns their
 * transaction, or nothing if the request is still open.
 */
async function finishedBy(token: Address, requestId: Hex) {
  const requester = await publicClient.readContract({ address: token, abi: wrapperAbi, functionName: "unwrapRequester", args: [requestId] });
  if (BigInt(requester) !== 0n) return;
  const fromBlock = numberToHex((await publicClient.getBlockNumber()) - 500n);
  const logs = await publicClient.request({
    method: "eth_getLogs",
    params: [{ address: token, fromBlock, topics: [null, null, requestId] }],
  });
  return logs.at(-1)?.transactionHash ?? undefined;
}

/** An example member turns their share into ordinary USDC. */
export async function convert(table: Address, seat: number) {
  const account = accounts().members[seat];
  const token = await tokenOf(table);
  const amount = await reveal(table, seat);
  const { handles, proof } = await encryptPoints(publicClient, [Number(amount)], token, account.address);
  report("sealed", { sealed: handles[0] });
  const hash = await inTurn(() =>
    send(account, token, wrapperAbi, "unwrap", [account.address, account.address, handles[0], proof]),
  );
  return finishConvert(table, requestIdFrom(await publicClient.getTransactionReceipt({ hash })));
}

/** Lets a visitor's wallet pay for its own two steps. */
export function fundVisitor(address: Address) {
  return inTurn(() => topUp(address));
}

/**
 * Wraps a route handler: JSON in, JSON out, readable errors. A page that asks for NDJSON gets the same answer as the
 * last line, after one line for each thing that really happened on the way.
 */
export async function handle(request: Request, run: (body: Record<string, unknown>) => Promise<unknown>) {
  const answer = async () => {
    try {
      return { result: await run(await request.json()) };
    } catch (error) {
      console.error(error);
      return { error: error instanceof AppError ? error.message : "That step did not go through. Try again." };
    }
  };

  if (!request.headers.get("accept")?.includes(NDJSON)) {
    const { result, error } = await answer();
    return error ? Response.json({ error }, { status: 400 }) : Response.json(result);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const write = (line: unknown) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
        } catch {
          // The visitor closed the page. The step still finishes.
        }
      };
      void listener.run((step, data) => write({ step, data }), async () => {
        write({ step: "received" });
        write(await answer());
        try {
          controller.close();
        } catch {}
      });
    },
  });
  // no-transform: a compressing proxy would hold the lines back until the end.
  return new Response(stream, { headers: { "content-type": NDJSON, "cache-control": "no-store, no-transform" } });
}
