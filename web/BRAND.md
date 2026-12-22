# SplitTable brand and design guide

## The idea

People sit down at a table with strangers. The table is cut once, cleanly, in front of everyone. What is private stays under a cloth.

Everything visual comes from that scene. If an element does not belong to it, leave it out: no padlocks, shields, coins, chains, glowing grids or gradients.

## Signature elements

| Element | Meaning | Where it lives | Rule |
| --- | --- | --- | --- |
| **The split table** | One prize, one rule, two parts | `Mark`, `Logo`, `SplitTableHero` | Round table cut vertically, halves slid along the seam to form an S. Left goes up, right goes down. Never rotate or mirror it |
| **The cloth** (pink gingham) | Private: this viewer cannot read it | `Cloth`, `gingham` utility | Never decoration. If it is checked, it is covering something private |
| **Seats** | A person | `Seat` | Colour belongs to people. One member keeps one seat number on every screen |
| **The ring of 60** | The points a member hands out | `Ring60` | Always exactly 60 marks |
| **The slide** | Two parts of one thing | Layout and motion | In a two-column pair, the right column may sit lower than the left. Shift the whole panel, so top and bottom are offset by the same amount, and give both panels a 2 px `table` border so the offset reads as deliberate |

## Logo

- `Logo` (mark and name) in headers; `Mark` alone at small sizes or as a large graphic. Both inherit the text colour.
- Oxblood on light surfaces, rose on oxblood. One flat colour, never a seat colour.
- Keep clear space of at least half the mark's width around it. Minimum height 16 px.
- Files: `public/brand/mark.svg`, `mark-on-dark.svg`, `app-icon.svg`. The favicon is `src/app/icon.svg`.
- Written as **SplitTable**: one word, capital S and T.

## Tokens

Defined in `src/app/globals.css` under `@theme`. Each is a CSS variable (`--color-table`) and a Tailwind class (`bg-table`). Tailwind's default colours are removed, so classes like `bg-gray-100` do nothing.

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#3A0A20` | Text |
| `muted` | `#7B3F57` | Secondary text (5.3:1 on rose, 7.2:1 on blush) |
| `table` | `#5E1132` | Primary action, selected state, dark surfaces |
| `table-deep` | `#450A23` | Hover, footer |
| `rose` | `#FFC6D0` | Brand surface, landing bands, neutral badge |
| `blush` | `#FFF2F3` | Page background for product screens |
| `white` | `#FFFFFF` | Cards |
| `cloth` | `#DD2F63` | The gingham, and the current step bar. Not for body text |
| `line` | `#EBC3CB` | Dividers and empty tracks, not input borders |
| `control` | `#A8667C` | Input borders (at least 3:1 on white and blush) |
| `on-table`, `on-table-soft` | `#FFC6D0`, `#E9A9B8` | Text on `table` |
| `seat-1` to `seat-6` | orange, blue, green, yellow, lilac, lime | People only, always with `ink` text (at least 7:1) |
| `ok`, `bad` and their `-soft` pairs | | Result messages, always with words |

Rough balance: 60% blush and white, 25% rose, 10% oxblood, 5% seats and cloth. Add `on-dark` to any oxblood container so focus rings stay visible.

Seat colours are not distinguishable by everyone. Always show the initial or name.

### Type

- **Gabarito** (`font-display`), 700 or 800: headings, buttons, amounts.
- **Onest** (`font-sans`): everything else. Never below 14 px.
- Sizes: `text-hero` (landing only), `text-title` (one per screen), `text-heading`, `text-lead`, then body at 17 px.
- Amounts use `font-display` with `tabular-nums`.
- Sentence case everywhere. No all-caps labels.

### Shape, space, depth

- Radii: `rounded-full` for actions and people, `rounded-field` (14 px) for inputs, `rounded-card` (28 px), `rounded-sheet` (40 px) for large panels.
- Tailwind's 4 px spacing scale. 12 inside groups, 20 to 24 between cards, 40 between tasks. Page width comes from `wrap`.
- Surfaces are flat and separate by colour. `shadow-lifted` is only for something lifted off the table: a dialog or a guide popover.

### Motion

- One easing, `ease-slide`. 200 ms for state changes, 500 to 700 ms for the cloth, 1100 ms for the table split.
- Movement must explain something: the table splits, a person sits down, a cloth lifts or falls, points fill the ring. No generic fade-ins and no confetti. The only loop is `TableSpinner`.
- On the landing page each section has one moment. Mark the element with `data-scene` and give the moving parts an `in-*` class (`globals.css`); `Scenes` plays it once on scroll. Without JavaScript everything is visible and still.
- `Entrance` plays once per visit, lasts under 1.5 s and never catches a click.
- Reduced motion is handled globally in `globals.css`. For JavaScript animation (Driver.js, for example), check `prefers-reduced-motion` and turn it off.

## Components

| Component | Import from `@/components/` | Notes |
| --- | --- | --- |
| `Button`, `ButtonLink`, `buttonClass()` | `ui/button` | `primary`, `secondary`, and `-on-dark` versions. Sizes `md` (44 px) and `lg` (56 px) |
| `Card` | `ui/card` | Tones `paper`, `rose`, `table`, `outline`. Do not nest cards |
| `Badge` | `ui/badge` | Tones `neutral`, `outline`, `done`, `problem` |
| `Steps` | `ui/steps` | `steps`, zero-based `current`. Collapses to "Step 2 of 4" on phones |
| `PageShell` | `ui/page-shell` | Product frame: `headerRight`, `progress`, `wide` |
| `SiteHeader`, `SiteFooter` | `ui/page-shell` | Used by the landing page |
| `Seat` | `brand/seat` | `name`, `seat` 1 to 6, `size`. Pass `label` when the name is not shown beside it |
| `Cloth` | `brand/cloth` | `lifted`, `label`, children. **Do not send the real value to the browser until the viewer may see it.** The cloth is a picture, not a protection |
| `TableSpinner` | `brand/table-spinner` | Busy sign. Always next to words that say what is happening; `Action` already includes it |
| `Ring60` | `brand/ring60` | `shares` (seat and points), `label`. Unassigned points show as empty marks |

```tsx
<PageShell progress={<Steps steps={["Agree", "Share address", "Vote", "Get paid"]} current={2} />}>
  <h1 className="text-title">Share your 60 points</h1>
  <p className="mt-4 text-lead text-muted">Leo and Ana will never see what you choose.</p>
  {/* the task */}
  <Button className="mt-10">Cast my secret vote</Button>
</PageShell>
```

## Product screens

### One screen, one next action

1. **Where am I?** `Steps`, with the same four names everywhere: Agree, Share address, Vote, Get paid.
2. **What do I do?** One `text-title` that names the task, one sentence below it.
3. **The action.** One `primary` button, with a verb that says what happens. Anything else is `secondary` or a text link.
4. **What happens next?** After acting, say who the team is waiting for: "Waiting for Ana to agree."

When there is nothing to do, say so, and do not show a disabled button without a reason.

| Moment | Title | Primary action | Show |
| --- | --- | --- | --- |
| Create | Set your table | Create the table | 30, 50 or 70% picker with 50 selected |
| Join | Take your seat | Agree to this rule | The rule in one sentence, who has agreed |
| Share address | Send the prize here | Copy the table's address | Where to paste it |
| Vote | Share your 60 points | Cast my secret vote | `Ring60`, one control per teammate, points left |
| Waiting | Your vote is in | None | Who has voted, never how |
| Paid | You've been paid | Lift the cloth | One combined amount |
| Convert | Turn it into USDC | Convert $500 | The visibility warning, before the action |

### Hide the machinery, not the truth

- Put addresses, transaction links and network details inside a "Technical details" disclosure at the end of the screen. The live demo's "what the public sees" panel is the exception, because the evidence is its purpose.
- Describe waiting by what is happening ("Locking your vote"), not "Transaction pending".
- Before a wallet opens, say what it will ask and why.
- Shorten addresses in the middle and give each a copy button.
- The live demo controls all of its accounts, so it can read their data. Say so on that screen.

| Say | Instead of |
| --- | --- |
| table, team's address | smart contract, vault, multisig |
| secret vote | encrypted ballot, ciphertext |
| private balance | confidential token, cUSDC, ERC-7984 |
| lift the cloth, show my amount | decrypt |
| get paid | claim, settle, distribute |
| agree | sign the message |

Use the technical name once, in the details, when someone may need to look it up.

## Voice

A calm friend who has done this before. Short sentences, everyday words, a little warmth from the table. One table phrase per screen is enough; instructions and errors use plain words only.

Errors say what happened and what to do: "Your vote was not sent. Check your connection and try again." No apologies, no blame, no codes in the main message.

## Claims

| We can say | We do not say |
| --- | --- |
| Nobody can run off with the prize | Your money is 100% safe, audited |
| Nobody can see how you voted | Nobody can ever know what you earned |
| Your balance is private until you convert it | Converting is private |
| Coming soon: cash out in your own currency | Any provider name, date or partnership |
| Built on BNB Chain, with encryption by Zama | Partnered with, backed by |

Also: no invented users, numbers or testimonials. Mia, Leo, Ana and the Night Owls are illustrations; label example amounts as examples.

The landing page describes these behaviours, so the contract must match them or the copy must change:

- A missing vote counts as an even split and does not block payment.
- Fewer than three members means an equal split.
- The rule cannot change after everyone agrees, and no single member can withdraw the prize.
- Votes are encrypted on the voter's device, and points per person stay private.
- Voting closes before results are announced.
