/** Example team used by the landing page illustrations. Not real people. */
export const EXAMPLE_PRIZE = 3000;

export const EXAMPLE_TEAM = [
  { name: "Mia", seat: 1, points: 75 },
  { name: "Leo", seat: 2, points: 60 },
  { name: "Ana", seat: 3, points: 45 },
] as const;

export const EQUAL_SHARES = [30, 50, 70] as const;
export type EqualShare = (typeof EQUAL_SHARES)[number];

/** Illustration only: the real calculation happens in the team contract. */
export function splitPrize(
  prize: number,
  equalShare: number,
  team: readonly { points: number }[],
) {
  const equalPool = (prize * equalShare) / 100;
  const votePool = prize - equalPool;
  const allPoints = team.reduce((sum, member) => sum + member.points, 0);
  return team.map((member) => {
    const equal = equalPool / team.length;
    const voted = (votePool * member.points) / allPoints;
    return { equal, voted, total: equal + voted };
  });
}

export const money = (amount: number) =>
  `$${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
