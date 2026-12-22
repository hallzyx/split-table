import { getAddress, isAddress, isHex } from "viem";
import {
  AppError, agree, checkTable, createTable, finishConvert, fundVisitor, handle, memberAddresses, publicClient, sendPrize, vote,
} from "@/lib/server/app";
import { teamAbi } from "@/lib/chain/read";

/** Do it yourself: the visitor takes the first seat, the app plays the two teammates. */
export async function POST(request: Request) {
  return handle(request, async (body) => {
    const [, leo, ana] = memberAddresses();
    if (body.op === "create") {
      if (typeof body.visitor !== "string" || !isAddress(body.visitor)) throw new AppError("Connect your wallet first.");
      const visitor = getAddress(body.visitor);
      if (visitor === leo || visitor === ana) throw new AppError("Use a different wallet.");
      await fundVisitor(visitor);
      const { address, hash } = await createTable([visitor, leo, ana], Number(body.equalPercent));
      return { table: address, hash };
    }
    const table = await checkTable(body.table, [leo, ana]);
    const flag = async (name: "agreed" | "voted", member: string) =>
      (await publicClient.readContract({ address: table, abi: teamAbi, functionName: name, args: [member] })) as boolean;

    if (body.op === "agree") {
      const hashes = [];
      if (!(await flag("agreed", leo))) hashes.push(await agree(table, 1));
      if (!(await flag("agreed", ana))) hashes.push(await agree(table, 2));
      return { hashes };
    }
    if (body.op === "vote") {
      // Seat order without yourself: Leo votes for you and Ana, Ana for you and Leo.
      const hashes = [];
      if (!(await flag("voted", leo))) hashes.push(await vote(table, 1, [35, 25]));
      if (!(await flag("voted", ana))) hashes.push(await vote(table, 2, [40, 20]));
      return { hashes };
    }
    if (body.op === "prize") return sendPrize(table);
    if (body.op === "finish") {
      if (typeof body.requestId !== "string" || !isHex(body.requestId)) throw new AppError("Nothing to finish.");
      return finishConvert(table, body.requestId);
    }
    throw new AppError("Unknown step.");
  });
}
