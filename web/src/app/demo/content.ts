import type { Person } from "@/components/app/parts";
import type { Line, Who } from "./chat-store";

export const people: Person[] = [
  { name: "Mia", seat: 1 },
  { name: "Leo", seat: 2 },
  { name: "Ana", seat: 3 },
];

/** Starting points for each member's vote, so the demo moves quickly. The viewer can change them. */
export const suggestions = [
  [35, 25],
  [40, 20],
  [30, 30],
];

export type Stage = "create" | "agree" | "share" | "vote" | "prize" | "lift" | "opened" | "done";

/** The end has no hint: the closing card says what to do next, and a popover would cover it. */
export const guide: Partial<Record<Stage, { title: string; description: (name: string) => string; side?: "right" | "bottom" }>> = {
  create: { title: "Start here", description: () => "You are Mia. Pick a rule before anyone writes a line of code, then create the table." },
  agree: { title: "Every seat agrees", description: (n) => `You are ${n} now. Nothing counts until all three agree.` },
  share: { title: "One address for the prize", description: () => "The team gives the organizer the table's address, not a person's wallet." },
  vote: { title: "A vote nobody can read", description: (n) => `You are ${n}. Move the points if you like, then cast the vote.` },
  prize: { title: "You won", description: () => "Now play the organizer and pay the team." },
  lift: { title: "Only yours", description: (n) => `${n} lifts the cloth and sees one amount. Nobody else can.` },
  opened: { title: "Yours to spend", description: () => "See how it could reach a bank, or sit in another seat.", side: "bottom" },
};

/* ------------------------------------------------------------------ the team chat */

const [MIA, LEO, ANA] = [0, 1, 2] as const;
type Extra = Omit<Extract<Line, { kind: "say" }>, "kind" | "who" | "text">;
const say = (who: Who, text?: string, extra: Extra = {}): Line => ({ kind: "say", who, text, ...extra });
/** Small talk while something takes its time. */
const chat = (who: Who, text: string, wait = 4200): Line => ({ kind: "say", who, text, wait, idle: true });
const event = (text: string, who?: Who, hash?: string): Line => ({ kind: "event", text, who, hash });
const react = (...pairs: [string, Who][]) => pairs.map(([emoji, from]) => ({ emoji, from }));

type Context = { address?: string; equal?: number; amount?: string } & Record<string, string | number | undefined>;

/**
 * What the team says, keyed by what just happened. Keys are `moment:event`, where the event comes from the step itself
 * ("start", what the network reports, "done"). A key without lines says nothing.
 */
export const script: Record<string, (c: Context) => Line[]> = {
  "open": () => [
    { kind: "day", text: "Kickoff night", clock: 19 * 60 + 42 },
    say(ANA, "We're in! First time building with you two 👋", { wait: 300, react: react(["🎉", LEO]) }),
    say(LEO, "Quick one: if we win, whose wallet gets the prize?"),
    say(ANA, "ugh. last time it went to one guy. never heard from him again", { react: react(["😬", LEO]) }),
    say(MIA, "Nobody's wallet. Let's set a table and agree the split now."),
    say(MIA, undefined, { card: { type: "poll" }, react: react(["💯", LEO], ["💯", ANA]) }),
    chat(LEO, "half and half feels fair to me", 3500),
    chat(ANA, "Mia's idea, Mia's pick", 5000),
  ],
  "pick:30": () => [say(ANA, "ooh, mostly by vote. bold", { wait: 200 })],
  "pick:50": () => [say(LEO, "half and half, nice", { wait: 200 })],
  "pick:70": () => [say(LEO, "mostly equal works too", { wait: 200 })],

  "create:start": () => [
    say(MIA, "Setting it now, one sec", { wait: 100 }),
    say(LEO, "so Mia is our treasurer?", { wait: 900 }),
    chat(MIA, "no treasurer. the table holds it, not me", 1200),
    chat(ANA, "and what if one of us just disappears?", 1600),
    chat(LEO, "then their vote counts as even and we still get paid", 1800),
    chat(ANA, "ok I like this table", 2500),
  ],
  "create:done": (c) => [
    event("Mia set the table", MIA, c.hash as string),
    say(MIA, "Table is up. Take your seats!", { wait: 200, card: { type: "rule", equal: c.equal ?? 50 }, react: react(["🙌", ANA], ["🙌", LEO]) }),
  ],

  "agree-0:start": () => [chat(ANA, "reading the rule… it's one sentence. love that", 700)],
  "agree-0:done": (c) => [event("Mia took a seat", MIA, c.hash as string), say(LEO, "my turn")],
  "agree-1:start": () => [
    chat(ANA, "Leo signing something without a meme. historic", 900),
    chat(MIA, "once all three of us agree, not even I can change it", 1800),
  ],
  "agree-1:done": (c) => [event("Leo took a seat", LEO, c.hash as string), say(LEO, "I'm in", { react: react(["🤝", MIA]) })],
  "agree-2:start": () => [chat(LEO, "last chair is Ana's", 600), chat(MIA, "drumroll", 1500)],
  "agree-2:done": (c) => [
    event("Ana took a seat. The rule is set", ANA, c.hash as string),
    say(ANA, undefined, { card: { type: "sticker", art: "cheers" }, react: react(["❤️", MIA], ["❤️", LEO]) }),
    { kind: "day", text: "Two days later", clock: 15 * 60 + 8 },
    say(ANA, "IT WORKS. screenshot before it breaks again", { card: { type: "photo" }, react: react(["🦉", LEO], ["🔥", MIA]) }),
    say(LEO, "filling in the form. it wants ONE wallet for the prize. whose?"),
    say(MIA, "the table's!", { card: { type: "address", address: c.address! }, react: react(["👆", ANA]) }),
  ],

  "share:copy": () => [say(LEO, "copied. pasting it in", { wait: 150, react: react(["👌", MIA]) })],
  "share:done": (c) => [
    say(LEO, "Submitted!", { wait: 150, card: { type: "receipt", address: c.address! }, react: react(["🚀", MIA], ["🚀", ANA]) }),
    say(ANA, "Now vote before the results, while we still like each other 😅"),
  ],

  "vote-0:start": () => [
    say(MIA, "Voting first. No peeking", { wait: 150 }),
    chat(LEO, "can we really not see it?", 1500),
    chat(ANA, "it gets covered before it even leaves", 2600),
    chat(LEO, "good, because I broke the build twice", 3200),
    chat(ANA, "three times", 1800),
    chat(LEO, "…three times", 2200),
    chat(MIA, "still sealing. it's doing actual math", 2400),
    chat(LEO, "so not even the organizer can peek?", 2600),
    chat(ANA, "nobody. that's the point", 2200),
    chat(LEO, "ok, I trust math more than I trust me", 2800),
  ],
  "vote-0:sealed": (c) => [say(MIA, "this is all you get", { wait: 200, card: { type: "sealed", seat: 0, sealed: c.sealed as string }, react: react(["👀", LEO]) })],
  "vote-0:vote:sent": () => [chat(LEO, "refreshed the page. still gibberish", 700), chat(ANA, "it checks that it adds up to 60 without opening it. wild", 2600)],
  "vote-0:done": (c) => [event("Mia voted. Points hidden", MIA, c.hash as string), say(ANA, "Leo, you're up")],

  "vote-1:start": () => [
    say(LEO, "ok. thinking about who fixed the login at 4 am", { wait: 150 }),
    chat(ANA, "👀", 1500),
    chat(MIA, "be honest, we will never know", 2600),
    chat(ANA, "this would be SO awkward out loud", 3400),
    chat(MIA, "last team I was on just didn't talk about it. for a month", 3400),
    chat(ANA, "yikes", 1800),
    chat(MIA, "this is better", 2400),
  ],
  "vote-1:sealed": (c) => [say(LEO, undefined, { wait: 200, card: { type: "sealed", seat: 1, sealed: c.sealed as string } })],
  "vote-1:vote:sent": () => [chat(MIA, "two envelopes on the table", 900)],
  "vote-1:done": (c) => [event("Leo voted. Points hidden", LEO, c.hash as string), say(LEO, "done. Ana, last one", { react: react(["👍", ANA]) })],

  "vote-2:start": () => [
    say(ANA, "sealing mine", { wait: 150 }),
    chat(MIA, "results are tonight, right?", 1600),
    chat(LEO, "in an hour. I can't feel my hands", 2800),
    { kind: "say", who: MIA, wait: 2400, idle: true, card: { type: "sticker", art: "sleep" } },
    chat(LEO, "whatever happens, best team I've met on a Friday", 3400),
    chat(MIA, "aw. now I feel bad about my points", 3000),
    chat(LEO, "WHAT", 900),
    chat(MIA, "you'll never know 🙂", 1800),
  ],
  "vote-2:sealed": (c) => [say(ANA, "no idea what you two wrote, and I'm fine with that", { wait: 200, card: { type: "sealed", seat: 2, sealed: c.sealed as string } })],
  "vote-2:vote:sent": () => [chat(MIA, "that's three", 900)],
  "vote-2:done": (c) => [
    event("Ana voted. Voting is closed", ANA, c.hash as string),
    { kind: "day", text: "Results night", clock: 20 * 60 + 55 },
    say("host", "Results in five minutes. Thank you all for building!"),
    say(LEO, "I'm not nervous. you're nervous", { react: react(["😅", MIA], ["😅", ANA]) }),
  ],

  "prize:start": () => [
    say("host", undefined, { wait: 150, card: { type: "podium" }, react: react(["🎉", MIA], ["🎉", LEO], ["🎉", ANA], ["🔥", LEO]) }),
    say(ANA, "WE WON!!!", { wait: 200, react: react(["😭", MIA]) }),
    say(LEO, "AAAAAAA", { wait: 200 }),
  ],
  "prize:mint:done": (c) => [
    event("The organizer paid $3,000 to the table", "host", c.hash as string),
    say(MIA, "it's on the table. not in anyone's pocket", { wait: 200 }),
    chat(LEO, "wait, it's splitting by itself?", 1200),
    chat(ANA, "it's counting votes it can't read", 2000),
  ],
  "prize:done": (c) => [
    event("The table split the prize. Shares hidden", undefined, c.splitHash as string),
    say(MIA, "check your envelopes", { card: { type: "envelopes" } }),
  ],

  "lift-0:start": () => [chat(LEO, "Mia's going first", 500), chat(ANA, "don't tell us", 1500), chat(LEO, "tell us a little", 2400), chat(ANA, "LEO", 1200)],
  "lift-0:done": () => [say(MIA, "Got mine 🙂 not telling", { react: react(["🤐", LEO]) }), chat(LEO, "ok, somebody take my seat, I want to see mine", 5000)],
  "lift-1:start": () => [chat(ANA, "Leo's turn", 500)],
  "lift-1:done": () => [say(LEO, "okay wow. thank you, whoever that was", { react: react(["💛", ANA], ["💛", MIA]) })],
  "lift-2:start": () => [chat(MIA, "go on, Ana", 500)],
  "lift-2:done": () => [say(ANA, "Got mine. No idea what you gave me, and that's fine.", { react: react(["🫶", MIA], ["🫶", LEO]) })],
  "finale": () => [
    say(LEO, "and nobody had to ask “so, who did more?”", { wait: 900, react: react(["💯", MIA], ["💯", ANA]) }),
    say(MIA, "same team next time?", { card: { type: "sticker", art: "cheers" } }),
    say(ANA, "same table next time"),
  ],

  "cashout": (c) => [say(c.seat === 1 ? ANA : LEO, "straight to the bank? and we still can't see how much?", { wait: 500, react: react(["🤯", MIA]) })],

  "convert:start": (c) => [
    say(c.seat as Who, "turning mine into USDC. you'll be able to see this one", { wait: 150 }),
    chat(c.seat === 0 ? LEO : MIA, "your call. still won't know who voted what", 2400),
    chat(c.seat === 2 ? LEO : ANA, "I'm keeping mine covered for now", 4000),
    chat(c.seat === 0 ? LEO : MIA, "what are you buying first?", 3600),
    chat(c.seat as Who, "sleep", 2000),
    chat(c.seat === 2 ? LEO : ANA, "can you convert sleep into USDC", 3000),
    chat(c.seat === 0 ? LEO : MIA, "asking for a friend", 2200),
  ],
  "convert:done": (c) => [event(`${people[c.seat as number].name} converted ${c.amount}. Now visible`, c.seat as Who, c.hash as string)],

  "failed": () => [say(MIA, "hm, the network hiccuped. try that again?", { wait: 400 })],
};
