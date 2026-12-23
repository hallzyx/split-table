"use client";

import { useSyncExternalStore } from "react";
import { Seat } from "@/components/brand/seat";
import { short, txUrl } from "@/lib/chain/config";
import { cx } from "@/lib/cx";
import { ChatCard } from "./chat-cards";
import type { Chat, Message, Who } from "./chat-store";
import { people } from "./content";

const QUICK = ["🔥", "👏", "😂", "❤️"];

export const useChatState = (chat: Chat) => useSyncExternalStore(chat.subscribe, chat.get, chat.get);

function Avatar({ who }: { who: Who }) {
  if (who === "host") {
    return <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-ink font-display text-sm font-extrabold text-rose">O</span>;
  }
  return <Seat name={people[who].name} seat={people[who].seat} size="sm" />;
}
const nameOf = (who: Who) => (who === "host" ? "Organizer" : people[who].name);

export function TypingDots({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => <span key={i} className="loop-dot size-1.5 rounded-full bg-current" style={{ animationDelay: `${i * 160}ms` }} />)}
    </span>
  );
}

function Row({ message, grouped, me, pick, onReact }: { message: Message; grouped: boolean; me: Who; pick: number; onReact: (emoji: string) => void }) {
  if (message.kind === "day") {
    return (
      <li className="slide-in flex items-center gap-3 pt-4 pb-1 text-sm font-semibold text-muted">
        <span className="h-px flex-1 bg-line" />{message.text}<span className="h-px flex-1 bg-line" />
      </li>
    );
  }
  if (message.kind === "event") {
    const url = message.hash && txUrl(message.hash);
    return (
      <li className="bubble-in mt-3 flex items-center gap-2.5 rounded-field bg-rose px-3 py-2 text-sm leading-snug">
        <span className={cx("size-3 shrink-0 rounded-full", typeof message.who !== "number" && "bg-table")} style={typeof message.who === "number" ? { background: `var(--color-seat-${people[message.who].seat})` } : undefined} aria-hidden="true" />
        <span className="flex-1 font-semibold">{message.text}</span>
        {message.hash && (url
          ? <a href={url} target="_blank" rel="noreferrer" className="shrink-0 underline">Proof</a>
          : <span className="shrink-0 text-muted">{short(message.hash).slice(0, 6)}…</span>)}
      </li>
    );
  }
  const you = message.who === me;
  return (
    <li className={cx("flex gap-2.5", grouped ? "mt-1" : "mt-4")}>
      {grouped ? <span className="w-8 shrink-0" /> : <span className="pop h-8"><Avatar who={message.who} /></span>}
      <div className="bubble-in min-w-0 flex-1">
        {!grouped && (
          <p className="flex items-baseline gap-2 leading-tight">
            <span className="font-semibold">{nameOf(message.who)}</span>
            {you && <span className="rounded-full bg-rose px-1.5 text-sm">you</span>}
            {message.who === "host" && !you && <span className="rounded-full bg-ink px-1.5 text-sm text-white">host</span>}
            <span className="text-sm text-muted">{message.time}</span>
          </p>
        )}
        {message.text && <p className="leading-snug">{message.text}</p>}
        {message.card && <ChatCard card={message.card} pick={pick} />}
        {message.reactions.length > 0 && (
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {message.reactions.map(({ emoji, from }) => (
              <button
                key={emoji}
                type="button"
                aria-pressed={from.includes(me)}
                aria-label={`${emoji} from ${from.map(nameOf).join(" and ")}`}
                onClick={() => onReact(emoji)}
                className={cx("pop flex h-7 items-center gap-1.5 rounded-full px-2 text-sm font-semibold", from.includes(me) ? "bg-rose inset-ring-2 inset-ring-table" : "bg-blush hover:bg-rose")}
              >
                <span aria-hidden="true">{emoji}</span>{from.length}
              </button>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

/** The Night Owls' group chat. It runs beside every step and never blocks one. */
export function TeamChat({ chat, me, pick }: { chat: Chat; me: Who; pick: number }) {
  const { messages, typing, draft } = useChatState(chat);
  const mine = typing === me;
  return (
    <>
      {/* column-reverse keeps the newest line in view without scripting. Not announced: the steps announce themselves. */}
      <div role="log" aria-live="off" aria-label="Team chat" tabIndex={0} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain rounded-field px-4">
        <div className="pb-3">
          <ul>
            {messages.map((message, i) => {
              const before = messages[i - 1];
              const grouped = message.kind === "say" && before?.kind === "say" && before.who === message.who;
              return (
                <Row key={message.id} message={message} grouped={grouped} me={me} pick={pick} onReact={(emoji) => chat.react(emoji, me, message.id)} />
              );
            })}
          </ul>
          <p className="mt-3 flex h-8 items-center gap-2.5 text-sm text-muted">
            {typing !== undefined && !mine && (
              <>
                <span className="pop h-8"><Avatar who={typing} /></span>
                <TypingDots className="h-7 rounded-full bg-blush px-3 text-table" />
                {nameOf(typing)} is typing
              </>
            )}
          </p>
        </div>
      </div>
      <div className="border-t-2 border-line p-3">
        <div className="flex min-h-12 items-center gap-2 rounded-full bg-blush py-1 pr-1.5 pl-2">
          <span key={me} className="pop h-8"><Avatar who={me} /></span>
          {mine ? (
            <p className="min-w-0 flex-1 truncate text-base">
              {draft ? <span className="type-in inline-block max-w-full truncate align-bottom">{draft}</span> : <TypingDots className="text-table" />}
            </p>
          ) : (
            <>
              <p className="min-w-0 flex-1 truncate text-sm text-muted"><span className="max-sm:sr-only">React as </span>{me === "host" ? "host" : nameOf(me)}</p>
              {QUICK.map((emoji) => (
                <button key={emoji} type="button" aria-label={`React with ${emoji} to the latest message`} onClick={() => chat.react(emoji, me)} className="grid size-9 place-items-center rounded-full text-lg transition-transform duration-200 hover:scale-115 hover:bg-white">
                  {emoji}
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
