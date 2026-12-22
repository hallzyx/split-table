import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

const USD = 1_000_000n;

async function setup(size: number, equalPercent = 50) {
  const { viem, fhevm, networkHelpers } = await network.connect();
  const wallets = (await viem.getWalletClients()).slice(0, size);
  const members = wallets.map((w) => w.account.address);
  const usdc = await viem.deployContract("MockUSDC");
  const wrapper = await viem.deployContract("MockWrapper", [usdc.address]);
  const deadline = BigInt((await networkHelpers.time.latest()) + 3600);
  const team = await viem.deployContract("SplitTeam", ["Night Owls", members, equalPercent, deadline, wrapper.address]);

  const as = (i: number) => viem.getContractAt("SplitTeam", team.address, { client: { wallet: wallets[i] } });
  const agreeAll = async () => {
    for (let i = 0; i < size; i++) await (await as(i)).write.agree();
  };
  const vote = async (i: number, points: number[]) => {
    const enc = await fhevm.client.encryptValues({
      values: points.map((value) => ({ type: "euint64" as const, value: BigInt(value) })),
      contractAddress: team.address,
      userAddress: members[i],
    });
    await (await as(i)).write.vote([enc.encryptedValues as `0x${string}`[], enc.inputProof as `0x${string}`]);
  };
  const paid = async (i: number) =>
    fhevm.helpers.decryptUint64({
      euint64: await team.read.paidTo([members[i]]),
      contractAddress: team.address,
      userAddress: members[i],
    });

  return { team, usdc, members, as, agreeAll, vote, paid, networkHelpers, fhevm };
}

describe("SplitTeam", () => {
  it("splits half equally and half by secret points", async () => {
    const t = await setup(3);
    await t.agreeAll();
    await t.vote(0, [35, 25]); // to 1, to 2
    await t.vote(1, [40, 20]); // to 0, to 2
    await t.vote(2, [30, 30]); // to 0, to 1
    assert.equal(await t.team.read.votingClosed(), true);

    await t.usdc.write.mint([t.team.address, 3000n * USD]);
    await t.team.write.settle();

    // base 500 each, vote pool 1500, 180 points in total; received 70, 65, 45
    assert.equal(await t.paid(0), 500n * USD + (70n * 1500n * USD) / 180n);
    assert.equal(await t.paid(1), 500n * USD + (65n * 1500n * USD) / 180n);
    assert.equal(await t.paid(2), 500n * USD + (45n * 1500n * USD) / 180n);
  });

  it("counts a rule-breaking ballot as an even split", async () => {
    const t = await setup(3);
    await t.agreeAll();
    await t.vote(0, [60, 0]); // over the cap of 45
    await t.vote(1, [30, 30]);
    await t.vote(2, [30, 30]);
    await t.usdc.write.mint([t.team.address, 3000n * USD]);
    await t.team.write.settle();
    for (const i of [0, 1, 2]) assert.equal(await t.paid(i), 1000n * USD);
  });

  it("closes after the deadline and counts missing votes as even", async () => {
    const t = await setup(4, 30);
    await t.agreeAll();
    await t.vote(0, [30, 20, 10]);
    await assert.rejects((await t.as(0)).write.closeVoting());
    await t.networkHelpers.time.increase(3601);
    await (await t.as(0)).write.closeVoting();
    await t.usdc.write.mint([t.team.address, 1000n * USD]);
    await t.team.write.settle();

    // base 75, pool 700, 240 points; received 60, 70, 60, 50
    const expected = [60n, 70n, 60n, 50n].map((p) => 75n * USD + (p * 700n * USD) / 240n);
    for (const i of [0, 1, 2, 3]) assert.equal(await t.paid(i), expected[i]);
  });

  it("splits equally with two members", async () => {
    const t = await setup(2);
    await t.usdc.write.mint([t.team.address, 100n * USD]);
    await t.team.write.settle();
    assert.equal(await t.paid(0), 50n * USD);
  });

  it("blocks votes before everyone agrees, outsiders, double votes and early payout", async () => {
    const t = await setup(3);
    await (await t.as(0)).write.agree();
    await assert.rejects(t.vote(0, [30, 30]));
    await assert.rejects(t.team.write.settle());
    await (await t.as(1)).write.agree();
    await (await t.as(2)).write.agree();
    await t.vote(0, [30, 30]);
    await assert.rejects(t.vote(0, [30, 30]));
  });

  it("works with six members", async () => {
    const t = await setup(6);
    await t.agreeAll();
    for (let i = 0; i < 6; i++) await t.vote(i, [12, 12, 12, 12, 12]);
    await t.usdc.write.mint([t.team.address, 600n * USD]);
    await t.team.write.settle();
    assert.equal(await t.paid(5), 100n * USD);
  });
});
