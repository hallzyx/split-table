import { Mark } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { cx } from "@/lib/cx";

const next = [
  {
    title: "Cash out in your own currency",
    text: "Move your share to your bank or mobile wallet through a payment provider, straight from your private balance.",
  },
  {
    title: "Tables built into the sign-up form",
    text: "Organizers offer a team table from the start, so sharing the prize is settled before anyone writes a line of code.",
  },
];

const questions = [
  {
    q: "Do I need to understand crypto?",
    a: "You need a wallet to take your seat and receive your share. Everything else is written in plain words, one step at a time.",
  },
  {
    q: "What does the organizer have to do?",
    a: "Send the prize to your team’s address, like any other payout address. Some organizers must pay a named person, so check the prize rules before you submit.",
  },
  {
    q: "Can my teammates find out how much I got?",
    a: "Your private balance is covered. If you turn it into ordinary USDC, the amount you convert becomes visible, and we tell you before you do it. Everyone already knows the equal part, so converting only that gives nothing away about the vote.",
  },
  {
    q: "How big can a team be?",
    a: "The secret vote needs at least three people. With two, the prize is simply split equally.",
  },
];

export function Vision() {
  return (
    <section className="wrap py-20 sm:py-28">
      <h2 className="max-w-3xl text-title">Team up with anyone, anywhere.</h2>
      <p className="mt-6 max-w-2xl text-lead text-muted">
        The best teammate for your idea may be someone you have never met. Money should not be the
        reason you build alone. Here is where we want to take it.
      </p>
      <div className="mt-12 grid gap-5 md:grid-cols-2 md:pb-12">
        {next.map(({ title, text }, i) => (
          <div key={title} data-scene className={cx("in-apart rounded-sheet border-2 border-table bg-white p-7 sm:p-9", i === 1 ? "md:translate-y-12 md:[--from:-24px]" : "md:[--from:24px]")}>
            <Badge>Coming soon</Badge>
            <h3 className="mt-5 text-heading">{title}</h3>
            <p className="mt-2 text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section
      id="questions"
      className="wrap grid scroll-mt-4 gap-10 pb-20 sm:pb-28 lg:grid-cols-[1fr_1.6fr] lg:gap-20"
    >
      <h2 className="text-title">Fair questions</h2>
      <div className="border-t-2 border-line">
        {questions.map(({ q, a }) => (
          <details key={q} className="group border-b-2 border-line">
            <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 font-display text-xl font-bold leading-snug [&::-webkit-details-marker]:hidden">
              {q}
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 transition-transform duration-300 ease-slide group-open:rotate-45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M10 2v16M2 10h16" />
              </svg>
            </summary>
            <p className="max-w-2xl pb-6 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCall() {
  return (
    <section className="on-dark overflow-hidden bg-table text-white">
      <div className="wrap py-20 text-center sm:py-28">
        <div data-scene>
          <Mark className="mx-auto mb-8 h-28 w-auto text-rose sm:h-36" />
        </div>
        <h2 className="mx-auto max-w-4xl text-hero">Pull up a chair.</h2>
        <p className="mx-auto mt-6 max-w-xl text-lead text-on-table">
          See one team go from first hello to payday, or take a seat and cast a vote yourself.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/demo" variant="primary-on-dark">
            Watch it live
          </ButtonLink>
          <ButtonLink href="/try" variant="secondary-on-dark">
            Try it yourself
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
