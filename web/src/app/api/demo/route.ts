import { AppError, agree, checkTable, convert, createTable, handle, memberAddresses, reveal, sendPrize, vote } from "@/lib/server/app";

/** Live demo: the app plays all three members. */
export async function POST(request: Request) {
  return handle(request, async (body) => {
    const members = memberAddresses();
    if (body.op === "create") {
      const { address, hash } = await createTable(members, Number(body.equalPercent));
      return { table: address, hash };
    }
    const table = await checkTable(body.table, members);
    if (body.op === "prize") return sendPrize(table);
    const seat = Number(body.seat);
    if (![0, 1, 2].includes(seat)) throw new AppError("Pick a member.");
    if (body.op === "agree") return { hash: await agree(table, seat) };
    if (body.op === "vote") return { hash: await vote(table, seat, body.points as number[]) };
    if (body.op === "convert") return convert(table, seat);
    if (body.op === "reveal") return { amount: String(await reveal(table, seat)) };
    throw new AppError("Unknown step.");
  });
}
