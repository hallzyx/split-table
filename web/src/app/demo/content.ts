import type { Person } from "@/components/app/parts";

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

export type Stage = "create" | "agree" | "share" | "vote" | "prize" | "lift" | "done";

export const guide: Record<Stage, { title: string; description: (name: string) => string }> = {
  create: { title: "Start here", description: () => "Mia sets the rule before anyone writes a line of code. Press the button." },
  agree: { title: "Every seat agrees", description: (n) => `You are ${n} now. Nothing counts until all three agree.` },
  share: { title: "One address for the prize", description: () => "The team gives the organizer the table's address, not a person's wallet." },
  vote: { title: "A vote nobody can read", description: (n) => `You are ${n}. Move the points if you like, then cast the vote.` },
  prize: { title: "You won", description: () => "Now play the organizer and pay the team." },
  lift: { title: "Only yours", description: (n) => `${n} lifts the cloth and sees one amount. Nobody else can.` },
  done: { title: "That's the whole table", description: () => "Switch seats to see each share, or try it with your own wallet." },
};

/** The team chat, in the order it unfolds. `from` is the step that reveals the line. */
export const chat: { from: number; who: number; text: string }[] = [
  { from: 0, who: 2, text: "We're in! First time building with you two." },
  { from: 0, who: 1, text: "Quick one: if we win, whose wallet gets the prize?" },
  { from: 0, who: 0, text: "Nobody's. Let's set a table and agree the split now." },
  { from: 1, who: 0, text: "Table is up. Take your seats and agree to the rule." },
  { from: 2, who: 1, text: "All agreed. Putting the table's address in the submission." },
  { from: 3, who: 2, text: "Submitted! Vote before the results, everyone." },
  { from: 4, who: 0, text: "All votes are in. Results drop tonight." },
  { from: 5, who: 1, text: "WE PLACED! The prize is on the table." },
  { from: 6, who: 2, text: "Got mine. No idea what you gave me, and that's fine." },
];
