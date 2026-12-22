"use client";

/**
 * Concept only: how cashing out to local currency could look. No provider exists,
 * the rates are made up and nothing is ever sent.
 */
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cx } from "@/lib/cx";
import { dollars } from "./parts";
import { UNIT } from "@/lib/chain/config";

const CURRENCIES = [
  { code: "PEN", name: "Peruvian sol", rate: 3.4 },
  { code: "MXN", name: "Mexican peso", rate: 18.5 },
  { code: "COP", name: "Colombian peso", rate: 4000 },
  { code: "EUR", name: "Euro", rate: 0.92 },
];
const FEE = 0.01;

export function CashOut({ amount, onClose }: { amount: string; onClose: () => void }) {
  const [code, setCode] = useState(CURRENCIES[0].code);
  const [sent, setSent] = useState(false);
  const currency = CURRENCIES.find((c) => c.code === code)!;
  const usd = Number(BigInt(amount)) / Number(UNIT);
  const local = (usd * (1 - FEE) * currency.rate).toLocaleString("en-US", { style: "currency", currency: code });

  return (
    <section aria-labelledby="cash-out-title" className="mt-8 rounded-card bg-white p-5 sm:p-6">
      <Badge tone="outline">Concept preview</Badge>
      <h2 id="cash-out-title" className="mt-3 text-heading">Cash out, still private</h2>
      <p className="mt-2 text-muted">An off-ramp that accepts Zama&rsquo;s confidential USDC and pays your bank.</p>

      {sent ? (
        <p role="status" className="mt-5 rounded-field bg-ok-soft px-4 py-3 text-ok">
          That&rsquo;s how it would go: {local} on its way to your bank. This was a preview, so nothing moved and your balance is
          untouched.
        </p>
      ) : (
        <>
          <fieldset className="mt-5">
            <legend className="font-semibold">Receive in</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <label
                  key={c.code}
                  className={cx(
                    "flex min-h-11 cursor-pointer items-center rounded-full px-4 font-semibold inset-ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                    code === c.code ? "bg-table text-white inset-ring-table" : "inset-ring-control",
                  )}
                >
                  <input type="radio" name="currency" className="sr-only" checked={code === c.code} onChange={() => setCode(c.code)} />
                  <span aria-hidden>{c.code}</span>
                  <span className="sr-only">{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <dl className="mt-5 space-y-2" aria-live="polite">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">You send privately</dt>
              <dd className="font-semibold">{dollars(amount)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Example rate, 1% fee</dt>
              <dd className="font-semibold">1 USD = {currency.rate} {code}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Your bank receives</dt>
              <dd className="font-display text-2xl font-extrabold">{local}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">
            The provider would see your amount. Your teammates and the public would see that you cashed out, not how much.
          </p>
          <Button className="mt-5 w-full sm:w-auto" onClick={() => setSent(true)}>Preview the cash out</Button>
        </>
      )}
      <Button variant="secondary" size="md" className="mt-3" onClick={onClose}>Close</Button>
      <p className="mt-4 text-sm text-muted">Invented for this preview: the service is not live and the rates are examples.</p>
    </section>
  );
}
