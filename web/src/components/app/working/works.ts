/**
 * What every waiting step says and shows. Each stage ends when `until` is reported by the step itself (see `Mark` in
 * use-action.ts), never by a clock. `ms` is how long it usually takes on the public network and only paces the bar.
 */
import type { Person } from "@/components/app/parts";
import { money } from "@/lib/split";
import { PRIZE } from "@/lib/chain/config";

export type Stage = { short: string; title: string; say: string[]; until: string; ms: number };

/** `turns` says whose turn each stage is; someone is finished once all of their stages are. */
export type Art =
  | { kind: "create"; people: Person[]; equal: number }
  | { kind: "agree"; people: Person[]; done: boolean[]; turns: number[]; equal: number }
  | { kind: "vote"; people: Person[]; me: number; done: boolean[]; turns: number[]; points: number[] }
  | { kind: "prize"; people: Person[] }
  | { kind: "reveal"; people: Person[]; me: number }
  /** `reads`: the first stage only looks the amount up. */
  | { kind: "convert"; person: Person; amount: string; reads: boolean }
  | { kind: "wallet"; person: Person };

export type Work = {
  title: string;
  who?: Person;
  stages: Stage[];
  art: Art;
  /** What anyone can see once this step is done. */
  open: string;
  /** What stays under the cloth, and who can read it. Leave out when nothing in this step is private. */
  covered?: { what: string; reader: string };
  /** The scrambled value this step is about, when it is already public. */
  stored?: string;
};

const isYou = (person: Person) => person.name === "You";
export const whose = (person: Person) => (isYou(person) ? "your" : `${person.name}’s`);
const Whose = (person: Person) => (isYou(person) ? "Your" : `${person.name}’s`);
const list = (names: string[]) => names.join(" and ");
const mates = (people: Person[], me: number) => people.filter((_, i) => i !== me).map((p) => p.name);

export function createWork(people: Person[], equal: number): Work {
  return {
    title: "Setting the table",
    who: people[0],
    art: { kind: "create", people, equal },
    stages: [
      { short: "Chairs", title: "Pulling up three chairs", until: "SplitTeam:sent", ms: 2500, say: [
        `This table will only ever know ${people[0].name === "You" ? "you" : people[0].name}, ${people[1].name} and ${people[2].name}.`,
      ] },
      { short: "Build", title: "Building the table", until: "SplitTeam:done", ms: 4800, say: [
        "It becomes a small program on BNB Chain, with an address of its own.",
        "It has no owner and no withdraw button. Not even for us.",
      ] },
      { short: "Rule", title: `Cutting it ${equal} / ${100 - equal}`, until: "read", ms: 800, say: [
        `${equal}% is the same for everyone. ${100 - equal}% follows the votes.`,
      ] },
    ],
    open: `The rule: ${equal}% equal, ${100 - equal}% by vote`,
  };
}

export function agreeWork(people: Person[], me: number, done: boolean[], equal: number, own = false): Work {
  const person = people[me];
  const turns = [me, me];
  const stages: Stage[] = [
    { short: "Sign", title: own ? "Confirm in your wallet" : "Signing the rule", until: "agree:sent", ms: own ? 6000 : 1000, say: [
      own ? "Your wallet asks you to agree to the rule. It costs a tiny network fee." : "One sentence, one signature.",
    ] },
    { short: "Publish", title: "Writing it down in public", until: "agree:done", ms: 1200, say: [
      `Anyone can check that ${isYou(person) ? "you" : person.name} agreed, and nobody can erase it.`,
      "Once all three have agreed, the rule can never change.",
    ] },
  ];
  if (own) {
    for (const i of people.keys()) {
      if (i === me || done[i]) continue;
      turns.push(i);
      stages.push({ short: people[i].name, title: `${people[i].name} takes a seat`, until: "agree:done", ms: 1500, say: [
        `${people[i].name} is an example teammate and answers on their own.`,
      ] });
    }
  }
  stages.push({ short: "Sit", title: "Pushing in the chair", until: "read", ms: 600, say: ["Reading the table back from the network."] });
  return {
    title: isYou(person) ? "Taking your seat" : `${person.name} takes a seat`,
    who: person,
    art: { kind: "agree", people, done, turns, equal },
    stages,
    open: isYou(person) ? "You agreed to the rule" : `${person.name} agreed to the rule`,
  };
}

/** The teammates of someone with their own wallet, answering by themselves. */
export function teammatesWork(kind: "agree" | "vote", people: Person[], done: boolean[], equal: number): Work {
  const waiting = [1, 2].filter((i) => !done[i]);
  return {
    title: kind === "agree" ? "Asking your teammates" : "Your teammates are voting",
    art: kind === "agree"
      ? { kind: "agree", people, done, turns: waiting, equal }
      : { kind: "vote", people, me: waiting[0] ?? 1, done, turns: waiting, points: [] },
    stages: [
      ...waiting.map((i) => ({
        short: people[i].name,
        title: kind === "agree" ? `${people[i].name} takes a seat` : `${people[i].name} seals a vote`,
        until: `${kind}:done`,
        ms: kind === "agree" ? 1500 : 23000,
        say: [kind === "agree" ? "They read the same rule you did." : "You will not see how they vote, and they did not see yours."],
      })),
      { short: "Check", title: "Reading the table back", until: "read", ms: 1000, say: ["Almost there."] },
    ],
    open: kind === "agree" ? "Who has agreed" : "Who has voted",
    covered: kind === "vote" ? { what: "Every point they give", reader: "Only the person voting knows" } : undefined,
  };
}

export function voteWork(people: Person[], me: number, done: boolean[], points: number[], own = false): Work {
  const person = people[me];
  const others = mates(people, me);
  const turns = [me, me, me];
  const stages: Stage[] = [
    { short: "Cover", title: own ? "Covering your points on your device" : "Covering the points", until: "sealed", ms: 24000, say: [
      `${list(points.map(String))} turn into scrambled values that can be added up, but not read.`,
      `${list(others)} will never see them. Neither will the organizer.`,
      "This is the slow part: each number gets a proof that it was sealed properly.",
      "It happens before anything is sent, so the network never gets a readable number.",
    ] },
    { short: "Send", title: own ? "Confirm in your wallet" : "Sending the envelope", until: "vote:sent", ms: own ? 6000 : 1200, say: [
      own ? "Your wallet sends the sealed envelope. The numbers stay with you." : "Only the sealed envelope travels. The numbers stay behind.",
    ] },
    { short: "Check", title: "Checking it without opening it", until: "vote:done", ms: 1500, say: [
      "Do the points add up to 60? The table can tell, and still cannot read them.",
    ] },
  ];
  if (own) {
    for (const i of people.keys()) {
      if (i === me || done[i]) continue;
      turns.push(i);
      stages.push({ short: people[i].name, title: `${people[i].name} seals a vote`, until: "vote:done", ms: 23000, say: [
        `${people[i].name} is an example teammate and votes on their own.`,
        "Nobody sees how anyone voted. Not even now.",
      ] });
    }
  }
  stages.push({ short: "Count", title: "Adding it to the pile", until: "read", ms: 700, say: ["Covered votes are added to covered votes."] });
  return {
    title: `Sealing ${whose(person)} vote`,
    who: person,
    art: { kind: "vote", people, me, done, turns, points },
    stages,
    open: isYou(person) ? "That you voted" : `That ${person.name} voted`,
    covered: { what: others.map((name, i) => `${points[i]} to ${name}`).join(", "), reader: isYou(person) ? "Only you know" : `Only ${person.name} knows` },
  };
}

export function prizeWork(people: Person[]): Work {
  const prize = money(PRIZE);
  return {
    title: "The prize is on its way",
    art: { kind: "prize", people },
    stages: [
      { short: "Pay", title: `The organizer sends ${prize}`, until: "mint:sent", ms: 1500, say: ["It goes to the team’s address, not to a person."] },
      { short: "Land", title: "The prize lands on the table", until: "mint:done", ms: 5000, say: ["Everyone can see it arrived. Nobody can pick it up."] },
      { short: "Count", title: "Adding up votes under the cloth", until: "settle:sent", ms: 1200, say: ["The votes are added while they stay covered. Nobody ever sees a score."] },
      { short: "Fill", title: "Sliding each share into its envelope", until: "settle:done", ms: 2000, say: [
        "All three are paid at once, by the rule they agreed to.",
        "Each amount is covered before it leaves the table.",
      ] },
      { short: "Deliver", title: "Handing out the envelopes", until: "read", ms: 700, say: ["One for each seat."] },
    ],
    open: `${prize} in, three envelopes out`,
    covered: { what: "How much is in each envelope", reader: "Only its owner can look" },
  };
}

export function revealWork(people: Person[], me: number, stored?: string): Work {
  const person = people[me];
  const others = mates(people, me);
  const you = isYou(person);
  return {
    title: `Opening ${whose(person)} envelope`,
    stored,
    who: person,
    art: { kind: "reveal", people, me },
    stages: [
      { short: "Ask", title: you ? "Sign in your wallet" : `Showing that it is ${whose(person)}`, until: "signed", ms: you ? 6000 : 1000, say: [
        you ? "The signature proves the envelope is yours. It is free and moves no money." : `${person.name} signs a request. It is free and moves no money.`,
      ] },
      { short: "Open", title: you ? "Opening it for you only" : `Opening it for ${person.name} only`, until: "opened", ms: 11000, say: [
        `Zama’s network hands the amount to ${you ? "you" : person.name} and nobody else.`,
        `If ${list(others)} asked for it, they would be turned away.`,
      ] },
    ],
    open: "A value nobody can read",
    covered: { what: `${Whose(person)} amount`, reader: you ? "Only you can read it" : `Only ${person.name} can read it` },
  };
}

export function convertWork(person: Person, amount: string, own = false): Work {
  return {
    title: `Turning ${amount} into USDC`,
    who: person,
    art: { kind: "convert", person, amount, reads: !own },
    stages: [
      // With your own wallet the amount is already on your screen.
      ...(own ? [] : [{ short: "Look", title: `Reading ${whose(person)} balance`, until: "opened", ms: 17000, say: [
        `Only ${whose(person)} signature can open it.`,
        "Zama’s network answers in covered pieces. They only make sense together.",
        "Until the last stages, nobody else learns this amount.",
      ] }]),
      { short: "Cover", title: "Covering the request", until: "sealed", ms: own ? 14000 : 4000, say: [
        "Even the request to withdraw travels covered at first.",
      ] },
      { short: "Take out", title: own ? "Confirm in your wallet" : "Leaving the private balance", until: "unwrap:done", ms: own ? 7000 : 1600, say: [
        `The amount leaves ${whose(person)} private balance.`,
      ] },
      { short: "Uncover", title: "Lifting the cloth for everyone", until: "public", ms: 7000, say: [
        "Ordinary USDC is public, so this one amount has to be too.",
        "The votes stay covered.",
      ] },
      { short: "Pay", title: `Paying USDC to ${whose(person)} wallet`, until: "finalizeUnwrap:done", ms: 1800, say: ["The amount is checked once more, then released."] },
    ],
    open: `${amount} arriving in ${whose(person)} wallet`,
    covered: { what: "How anyone voted", reader: "Still only the voters know" },
  };
}

export function connectWork(person: Person): Work {
  return {
    title: "Opening your wallet",
    who: person,
    art: { kind: "wallet", person },
    stages: [
      { short: "Choose", title: "Pick an account in your wallet", until: "account", ms: 9000, say: ["It only shares your address. Nothing can be spent."] },
      { short: "Network", title: "Switching to the right network", until: "network", ms: 4000, say: ["Your wallet may ask once more."] },
    ],
    open: "Nothing yet",
  };
}
