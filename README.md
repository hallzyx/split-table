# SplitTable

**Agree on the split before you win. Vote in secret. Get paid privately.**

Hackathon teammates are often strangers, and the prize usually lands in one person's wallet. SplitTable gives each
team its own contract: that address goes in the submission form, the prize lands there, and it is split by a rule
everyone accepted beforehand. No one holds the money, and no one sees anyone else's vote or payout.

Built on BNB Smart Chain with [Zama](https://www.zama.org)'s confidential computing, for the BNB Privacy Hackathon.

**Live demo:** https://split-table.arroz.dev (test network, no real money)

## How it works

1. **Set the table.** Choose how much is split equally: 30, 50 or 70%.
2. **Everyone agrees.** The rule is locked before anyone knows the result.
3. **Vote in secret.** Each member hands out 60 points to the others, encrypted.
4. **Get paid.** The contract splits the prize without ever revealing the points. Each member reads only their own
   amount.

```mermaid
flowchart LR
  O["Organizer"] -- "prize, public" --> T["Team contract"]
  V["Members"] -- "votes, encrypted" --> T
  T -- "share, hidden amount" --> A["Member A"]
  T -- "share, hidden amount" --> B["Member B"]
  T -- "share, hidden amount" --> C["Member C"]
```

## What stays private

| Public | Private |
| --- | --- |
| Members, the rule, who has voted | The points anyone gave |
| The prize that arrived | What each member receives |
| An amount once converted to USDC | |

Privacy has limits, especially in a team of three. They are spelled out in
[docs/privacy.md](./docs/privacy.md#limits).

## Documentation

| Document | What is inside |
| --- | --- |
| [Architecture](./docs/architecture.md) | system map, code map, server design, progress streaming |
| [Flows](./docs/flows.md) | every step, with sequence diagrams |
| [Integrations](./docs/integrations.md) | Zama, the confidential token, BNB Chain, wallets |
| [Confidentiality design](./docs/privacy.md) | why encryption is needed, who sees what, limits |
| [Contract](./docs/contract.md) | functions, rules and the math |
| [Running and deploying](./docs/deployment.md) | local, testnet, Docker, troubleshooting |
| [Brand](./web/BRAND.md) | visual system and writing rules |

## Quick start

No funds or wallet needed for the demo.

```powershell
npm install --prefix contracts
```

```powershell
npm install --prefix web
```

In one terminal, the local chain:

```powershell
npm run chain --prefix contracts
```

In another, the app at http://localhost:3000:

```powershell
npm run dev --prefix web
```

Tests: `npm test --prefix contracts`.

## Repository

```
contracts/   SplitTeam.sol, tests, scripts
web/         Next.js app: landing, live demo (/demo), do it yourself (/try)
docs/        this documentation
```

## Status

A hackathon prototype on a test network. It has not been audited. "Cash out to my currency" is a concept preview:
no provider exists, the rates are examples and nothing is sent.
