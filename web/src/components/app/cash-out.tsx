"use client";

/**
 * Concept only: how cashing out to local currency could look. No provider exists,
 * the rates are made up and nothing is ever sent.
 */
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/logo";
import { ZamaWordmark } from "@/components/brand/zama-wordmark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UNIT } from "@/lib/chain/config";
import { cx } from "@/lib/cx";
import { dollars, type Person } from "./parts";

/** Amounts are written the way each country writes them. */
const CURRENCIES = [
  { code: "PEN", name: "Peruvian sol", locale: "es-PE", rate: 3.4, digits: 2 },
  { code: "MXN", name: "Mexican peso", locale: "es-MX", rate: 18.5, digits: 2 },
  { code: "COP", name: "Colombian peso", locale: "es-CO", rate: 4000, digits: 0 },
  { code: "EUR", name: "Euro", locale: "es-ES", rate: 0.92, digits: 2 },
] as const;
type Currency = (typeof CURRENCIES)[number];
const FEE = 0.01;

function Flag({ code }: { code: Currency["code"] }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0 rounded-full" aria-hidden="true">
      {code === "PEN" && <><path d="M0 0h24v24H0Z" fill="#d91023" /><path d="M8 0h8v24H8Z" fill="#fff" /></>}
      {code === "MXN" && <><path d="M0 0h8v24H0Z" fill="#006847" /><path d="M8 0h8v24H8Z" fill="#fff" /><path d="M16 0h8v24h-8Z" fill="#ce1126" /><circle cx="12" cy="12" r="2.6" fill="#8a5a2b" /></>}
      {code === "COP" && <><path d="M0 0h24v12H0Z" fill="#fcd116" /><path d="M0 12h24v6H0Z" fill="#003893" /><path d="M0 18h24v6H0Z" fill="#ce1126" /></>}
      {code === "EUR" && <>
        <path d="M0 0h24v24H0Z" fill="#039" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={12 + Math.round(Math.cos((i * Math.PI) / 6) * 70) / 10} cy={12 + Math.round(Math.sin((i * Math.PI) / 6) * 70) / 10} r="1.2" fill="#fc0" />
        ))}
      </>}
    </svg>
  );
}

/** Bars from the characters of a reference: always the same for the same ticket. */
function Barcode({ text }: { text: string }) {
  const widths = Array.from(text.repeat(5)).slice(0, 46).map((c, i) => 1 + ((c.charCodeAt(0) + i * 7) % 4));
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((sum, w) => sum + w + 2, 0));
  const total = starts[starts.length - 1] + widths[widths.length - 1];
  return (
    <svg viewBox={`0 0 ${total} 26`} preserveAspectRatio="none" className="h-9 w-full fill-ink" aria-hidden="true">
      {widths.map((w, i) => <rect key={i} x={starts[i]} width={w} height="26" />)}
    </svg>
  );
}

function Ticket({ currency, local, amount, person, paid }: { currency: Currency; local: string; amount: string; person: Person; paid: boolean }) {
  const you = person.name === "You";
  const reference = `NO-${currency.code}-${BigInt(amount) % 1_000_000n}`;
  const row = "flex items-baseline justify-between gap-4";
  return (
    <div className="relative w-full overflow-hidden rounded-t-field bg-white text-ink">
      <div className="flex items-center justify-between bg-ink px-5 py-3.5">
        <ZamaWordmark className="h-6 w-auto" />
        <span className="flex items-center gap-2 font-display font-bold text-white"><Mark className="h-6 w-auto text-rose" />SplitTable</span>
      </div>
      <div className="px-5 pt-4 pb-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Flag code={currency.code} />{you ? "You receive" : `${person.name} receives`}</p>
        <p key={local} className="slide-in mt-1 font-display text-4xl leading-tight font-extrabold tracking-tight tabular-nums">{local}</p>
        <p className="text-sm text-muted">{currency.name} ({currency.code})</p>
      </div>
      <div className="relative">
        <div className="relative border-t-2 border-dashed border-control" aria-hidden="true">
          <span className="absolute -top-3 -left-3 size-6 rounded-full bg-rose" />
          <span className="absolute -top-3 -right-3 size-6 rounded-full bg-rose" />
        </div>
        {!paid && (
          <div className="space-y-4 px-5 pt-6 pb-8" aria-hidden="true">
            {["w-3/5", "w-2/5", "w-1/2", "w-2/5"].map((width, i) => (
              <div key={i} className="flex justify-between gap-6"><span className="h-3 w-14 rounded-full bg-blush" /><span className={cx("h-3 rounded-full bg-line", width)} /></div>
            ))}
            <div className="opacity-15"><Barcode text={reference} /></div>
          </div>
        )}
        {paid && <dl className="space-y-1.5 px-5 pt-6 text-base">
          <div className={row}><dt className="text-muted">From</dt><dd className="text-right font-semibold">{you ? "Your" : `${person.name}’s`} private balance</dd></div>
          <div className={row}><dt className="text-muted">Sent</dt><dd className="font-semibold tabular-nums">{dollars(amount)}</dd></div>
          <div className={row}><dt className="text-muted">Rate</dt><dd className="font-semibold tabular-nums">1 USD = {currency.rate} {currency.code}</dd></div>
          <div className={row}><dt className="text-muted">Fee, 1%</dt><dd className="font-semibold tabular-nums">{dollars(String(Math.round(Number(amount) * FEE)))}</dd></div>
          <div className={row}><dt className="text-muted">To</dt><dd className="font-semibold">Bank account ••42</dd></div>
          <div className="flex items-center justify-between gap-4"><dt className="text-muted">Others see</dt><dd className="gingham h-7 w-24 rounded-full [--check:7px]"><span className="sr-only">a covered amount</span></dd></div>
        </dl>}
        {paid && <div className="px-5 pt-4 pb-6"><Barcode text={reference} /><p className="mt-1 text-center text-sm tracking-widest text-muted">{reference}</p></div>}
        {paid && <span className="stamp absolute -top-6 right-3 -rotate-8 rounded-field border-4 border-ok bg-white px-3 py-1 font-display text-xl font-extrabold text-ok" aria-hidden="true">Paid out</span>}
        <svg viewBox="0 0 240 8" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-2.5 w-full fill-rose" aria-hidden="true">
          <path d={`M0 8${"l6-8 6 8".repeat(20)}Z`} />
        </svg>
      </div>
    </div>
  );
}

export function CashOut({ amount, person, onSent, onClose }: { amount: string; person: Person; onSent?: () => void; onClose: () => void }) {
  const [code, setCode] = useState<Currency["code"]>(CURRENCIES[0].code);
  const [sent, setSent] = useState(false);
  const section = useRef<HTMLElement>(null);
  const currency = CURRENCIES.find((c) => c.code === code)!;
  const usd = Number(BigInt(amount)) / Number(UNIT);
  const local = (usd * (1 - FEE) * currency.rate).toLocaleString(currency.locale, {
    style: "currency", currency: code, minimumFractionDigits: currency.digits, maximumFractionDigits: currency.digits,
  });

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.current?.focus({ preventScroll: true });
    section.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [sent]);

  return (
    <section ref={section} tabIndex={-1} aria-labelledby="cash-out-title" className="mt-6 scroll-my-4 overflow-hidden rounded-card bg-white outline-none">
      <div className="grid sm:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col p-5 sm:p-6">
          <Badge tone="outline" className="self-start">Concept</Badge>
          <h2 id="cash-out-title" className="mt-3 text-heading">Cash out, still private</h2>

          {sent ? (
            <>
              <p role="status" className="mt-2 text-lead">
                <strong>{local}</strong>, straight to {person.name === "You" ? "your" : `${person.name}’s`} bank.
              </p>
              <ul className="mt-5 space-y-3 text-base">
                {[
                  ["Your team", "sees that you cashed out, not how much"],
                  ["The public", "sees the same as your team"],
                  ["The payment provider", "sees the amount, to pay you"],
                ].map(([who, what], i) => (
                  <li key={who} className="flex items-center gap-3 leading-snug">
                    <span aria-hidden="true" className={cx("h-8 w-12 shrink-0 rounded-full [--check:6px]", i < 2 ? "gingham" : "grid place-items-center bg-rose font-display font-bold")}>{i === 2 && "$"}</span>
                    <span><strong>{who}</strong> {what}.</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <Button size="md" onClick={() => setSent(false)}>Pick another currency</Button>
                <Button variant="secondary" size="md" onClick={onClose}>Close</Button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-muted">An off-ramp that accepts Zama&rsquo;s confidential USDC and pays your bank.</p>
              <fieldset className="mt-5">
                <legend className="font-semibold">Receive in</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {CURRENCIES.map((c) => (
                    <label
                      key={c.code}
                      className={cx(
                        "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full px-3 font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-table",
                        code === c.code ? "bg-table text-white" : "inset-ring-2 inset-ring-line hover:inset-ring-table",
                      )}
                    >
                      <input type="radio" name="currency" className="sr-only" checked={code === c.code} onChange={() => setCode(c.code)} />
                      <Flag code={c.code} />
                      <span aria-hidden="true">{c.code}</span>
                      <span className="sr-only">{c.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <dl className="mt-5 space-y-1.5" aria-live="polite">
                <div className="flex justify-between gap-4"><dt className="text-muted">You send privately</dt><dd className="font-semibold tabular-nums">{dollars(amount)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Example rate, 1% fee</dt><dd className="font-semibold tabular-nums">1 USD = {currency.rate} {code}</dd></div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <Button size="md" onClick={() => { setSent(true); onSent?.(); }}>Preview the cash out</Button>
                <Button variant="secondary" size="md" onClick={onClose}>Close</Button>
              </div>
            </>
          )}
        </div>

        {/* The ticket comes out of the slot once the payout is previewed */}
        <div className="flex flex-col bg-rose px-5 pt-5 max-sm:pb-5 sm:min-h-116">
          <span className="relative z-10 h-4 shrink-0 rounded-full bg-table" aria-hidden="true" />
          <div className="-mt-2 overflow-hidden px-3">
            <div key={String(sent)} className={sent ? "print" : undefined}>
              <Ticket currency={currency} local={local} amount={amount} person={person} paid={sent} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
