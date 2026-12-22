import { erc20Abi, type Abi, type Address, type Hex, type PublicClient } from "viem";
import contracts from "./contracts.json";

export const teamAbi = contracts.SplitTeam.abi as Abi;

/** Everything about a table that anyone can read. */
export type Table = {
  address: Address;
  members: Address[];
  equalPercent: number;
  cap: number;
  agreed: boolean[];
  voted: boolean[];
  votingClosed: boolean;
  /** Prize waiting to be split, in token units. */
  waiting: bigint;
  /** Prize already split, in token units. */
  paid: bigint;
  /** Encrypted payout per member. */
  handles: Hex[];
};

export async function readTable(client: PublicClient, address: Address): Promise<Table> {
  const read = <T>(functionName: string, args: unknown[] = []) =>
    client.readContract({ address, abi: teamAbi, functionName, args }) as Promise<T>;

  const [members, equalPercent, cap, votingClosed, paid, token] = await Promise.all([
    read<Address[]>("members"),
    read<number>("equalPercent"),
    read<bigint>("cap"),
    read<boolean>("votingClosed"),
    read<bigint>("totalPaid"),
    read<Address>("prizeToken"),
  ]);
  const [agreed, voted, handles, waiting] = await Promise.all([
    Promise.all(members.map((m) => read<boolean>("agreed", [m]))),
    Promise.all(members.map((m) => read<boolean>("voted", [m]))),
    Promise.all(members.map((m) => read<Hex>("paidTo", [m]))),
    client.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [address] }),
  ]);
  return { address, members, equalPercent: Number(equalPercent), cap: Number(cap), agreed, voted, votingClosed, waiting, paid, handles };
}
