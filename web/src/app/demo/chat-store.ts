/**
 * Plays the team chat like a real one: people take a moment, type, send, and react. Lines are queued in the order the
 * story needs, so the chat is always chronological. It never holds anything up: if the visitor is faster than the
 * chat, the chat types faster, and small talk that is no longer relevant is dropped.
 */
import type { Card } from "./chat-cards";

/** A seat, or the organizer. */
export type Who = 0 | 1 | 2 | "host";
export type Reaction = { emoji: string; from: Who[] };

export type Line =
  | {
      kind: "say";
      who: Who;
      text?: string;
      card?: Card;
      /** Pause before typing starts, in ms. */
      wait?: number;
      /** Small talk for a long wait. Dropped when the story moves on. */
      idle?: boolean;
      react?: { emoji: string; from: Who }[];
    }
  | { kind: "event"; text: string; who?: Who; hash?: string }
  /** A new day in the story, and what time it starts. */
  | { kind: "day"; text: string; clock: number };

type Sent = { id: number; time: string; reactions: Reaction[] };
export type Message = Line & Sent;

export type ChatState = { messages: Message[]; typing?: Who; draft?: string };

const clockText = (minutes: number) => `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, "0")}`;

export function createChat() {
  let state: ChatState = { messages: [] };
  let queue: Line[] = [];
  let current: Line | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let clock = 19 * 60 + 42;
  let nextId = 1;
  const later = new Set<ReturnType<typeof setTimeout>>();
  const listeners = new Set<() => void>();

  const set = (next: Partial<ChatState>) => {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  };
  const after = (ms: number, job: () => void) => {
    const id = setTimeout(() => {
      later.delete(id);
      job();
    }, ms);
    later.add(id);
  };
  /** The more there is to catch up on, the faster people type. */
  const pace = () => (queue.length > 5 ? 0.2 : queue.length > 3 ? 0.4 : queue.length > 1 ? 0.75 : 1);
  const idle = (line?: Line) => line?.kind === "say" && line.idle;

  function toggle(id: number, emoji: string, from: Who, on?: boolean) {
    set({
      messages: state.messages.map((message) => {
        if (message.id !== id) return message;
        const existing = message.reactions.find((r) => r.emoji === emoji);
        const has = !!existing?.from.includes(from);
        if (on && has) return message;
        const reactions = existing
          ? message.reactions.map((r) => (r === existing ? { emoji, from: has ? r.from.filter((w) => w !== from) : [...r.from, from] } : r))
          : [...message.reactions, { emoji, from: [from] }];
        return { ...message, reactions: reactions.filter((r) => r.from.length) };
      }),
    });
  }

  function send(line: Line) {
    if (line.kind === "day") clock = line.clock;
    else clock += state.messages.length % 3 === 0 ? 1 : 0;
    const message: Message = { ...line, id: nextId++, time: clockText(clock), reactions: [] };
    set({ messages: [...state.messages, message], typing: undefined, draft: undefined });
    if (line.kind === "say") {
      line.react?.forEach(({ emoji, from }, i) => after(700 + i * 650, () => toggle(message.id, emoji, from, true)));
    }
    next();
  }

  function next() {
    current = queue.shift();
    const line = current;
    if (!line) return;
    if (line.kind !== "say") {
      timer = setTimeout(() => send(line), 220 * pace());
      return;
    }
    timer = setTimeout(
      () => {
        set({ typing: line.who, draft: line.text });
        timer = setTimeout(() => send(line), Math.min(700 + (line.text?.length ?? 24) * 20, 2100) * pace());
      },
      (line.wait ?? 450) * (line.idle ? 1 : pace()),
    );
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: () => state,

    /** The story moved on. */
    play(lines: Line[]) {
      if (!lines.length) return;
      queue = [...queue.filter((line) => !idle(line)), ...lines];
      if (current && !(idle(current) && state.typing === undefined)) return;
      clearTimeout(timer);
      next();
    },

    /** The visitor reacts from their seat, to one message or to the latest, and somebody usually joins in. */
    react(emoji: string, from: Who, id?: number) {
      const target = state.messages.findLast((m) => m.kind === "say" && (id ? m.id === id : m.who !== from));
      if (target?.kind !== "say") return;
      const on = !target.reactions.find((r) => r.emoji === emoji)?.from.includes(from);
      toggle(target.id, emoji, from);
      const friend = ([0, 1, 2] as const).find((seat) => seat !== from && seat !== target.who);
      if (on && friend !== undefined) after(900, () => toggle(target.id, emoji, friend, true));
    },

    clear() {
      clearTimeout(timer);
      later.forEach(clearTimeout);
      later.clear();
      queue = [];
      current = undefined;
      clock = 19 * 60 + 42;
      set({ messages: [], typing: undefined, draft: undefined });
    },
  };
}

export type Chat = ReturnType<typeof createChat>;
