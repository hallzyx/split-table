"use client";

import { useState } from "react";
import { Seat } from "@/components/brand/seat";
import type { Table } from "@/lib/chain/read";
import { cx } from "@/lib/cx";
import type { Chat, Who } from "./chat-store";
import { people } from "./content";
import { PublicView, type Entry } from "./public-view";
import { TeamChat, TypingDots, useChatState } from "./team-chat";

type Tab = "chat" | "public";
const tabs: [Tab, string][] = [["chat", "Team chat"], ["public", "Public view"]];

/** The two things around the task: what the team says, and what a stranger can see. */
export function SidePanel({ chat, me, pick, table, log, converted }: {
  chat: Chat;
  me: Who;
  pick: number;
  table?: Table;
  log: Entry[];
  converted: (string | undefined)[];
}) {
  const [tab, setTab] = useState<Tab>("chat");
  // How much of each side the visitor has already seen.
  const [seen, setSeen] = useState({ chat: 0, public: 0 });
  const { messages } = useChatState(chat);
  const now = { chat: messages.filter((m) => m.kind === "say").length, public: log.length };
  const open = (id: Tab) => {
    setSeen({ ...seen, [tab]: now[tab], [id]: now[id] });
    setTab(id);
  };

  return (
    <aside
      id="team"
      aria-label="Around the table"
      className="flex h-[34rem] scroll-mt-4 flex-col self-start overflow-hidden rounded-card bg-white lg:sticky lg:top-4 lg:h-[clamp(30rem,100dvh-11.5rem,46rem)]"
    >
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div role="tablist" aria-label="Around the table" className="flex flex-1 gap-1 rounded-full bg-blush p-1">
          {tabs.map(([id, label]) => {
            const unread = tab === id ? 0 : Math.max(0, now[id] - seen[id]);
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => open(id)}
                className={cx("flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 font-display font-bold whitespace-nowrap transition-colors duration-200", tab === id ? "bg-table text-white" : "hover:bg-rose")}
              >
                {label}
                {unread > 0 && <span key={unread} className="pop grid h-5 min-w-5 place-items-center rounded-full bg-cloth px-1.5 font-sans text-sm leading-none font-semibold text-white">{unread}<span className="sr-only"> new</span></span>}
              </button>
            );
          })}
        </div>
      </div>
      {tab === "chat" && (
        <div className="flex items-center gap-2 border-b-2 border-line px-4 pb-3">
          <p className="flex-1 leading-tight"><strong className="font-display text-lg"># night-owls</strong></p>
          <span className="flex -space-x-1.5" aria-hidden="true">
            {people.map((p) => <Seat key={p.name} name={p.name} seat={p.seat} size="sm" className="size-6! text-xs! ring-2 ring-white" />)}
          </span>
          <span className="flex items-center gap-1.5 text-sm text-muted"><span className="size-2 rounded-full bg-ok" aria-hidden="true" />3 online</span>
        </div>
      )}
      {tab === "chat" ? <TeamChat chat={chat} me={me} pick={pick} /> : <PublicView table={table} log={log} converted={converted} />}
    </aside>
  );
}

/** On a phone the chat is further down, so the latest line stays in sight above the task. */
export function ChatPeek({ chat }: { chat: Chat }) {
  const { messages, typing } = useChatState(chat);
  const last = messages.findLast((m) => m.kind === "say" && m.text);
  const who = typing ?? (last?.kind === "say" ? last.who : undefined);
  if (who === undefined) return null;
  const person = who === "host" ? undefined : people[who];
  return (
    <button
      type="button"
      onClick={() => document.getElementById("team")?.scrollIntoView({ block: "start" })}
      className="mb-5 flex h-12 w-full items-center gap-2.5 rounded-full bg-white py-1 pr-4 pl-2 text-left text-base lg:hidden"
    >
      {person ? <Seat name={person.name} seat={person.seat} size="sm" /> : <span className="grid size-8 place-items-center rounded-xl bg-ink font-display text-sm font-extrabold text-rose" aria-hidden="true">O</span>}
      {typing !== undefined ? <TypingDots className="flex-1 text-table" /> : <span key={last?.id} className="slide-in min-w-0 flex-1 truncate">{last?.kind === "say" && last.text}</span>}
      <span className="text-sm font-semibold underline">Chat</span>
    </button>
  );
}
