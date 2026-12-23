# SplitTable

<p align="center">
  <img src="./docs/assets/banner.svg" alt="SplitTable: agree before you win, vote in secret, get paid privately" width="100%">
</p>

<p align="center">
  <a href="./docs/integrations.md#bnb-smart-chain-testnet"><img alt="BNB Smart Chain testnet" src="https://img.shields.io/badge/BNB_Chain-testnet-F0B90B?style=for-the-badge&logo=bnbchain&logoColor=white"></a>
  <a href="./docs/integrations.md"><img alt="Zama FHEVM" src="https://img.shields.io/badge/Zama-FHEVM-FFD209?style=for-the-badge"></a>
  <a href="./docs/contract.md"><img alt="Solidity 0.8.27" src="https://img.shields.io/badge/Solidity-0.8.27-363636?style=for-the-badge&logo=solidity&logoColor=white"></a>
  <a href="./docs/architecture.md"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white"></a>
  <a href="./web"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="./docs/deployment.md#docker"><img alt="Docker ready" src="https://img.shields.io/badge/Docker-ready-2496ED?style=for-the-badge&logo=docker&logoColor=white"></a>
  <a href="./docs/contract.md#tests"><img alt="6 contract tests" src="https://img.shields.io/badge/tests-6_passing-0b6447?style=for-the-badge"></a>
</p>

<p align="center">
  <b><a href="https://split-table.arroz.dev">Live demo</a></b> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;·&nbsp;
  <a href="#documentation">Documentation</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a>
</p>

Hackathon teammates are often strangers, and the prize usually lands in one person's wallet. SplitTable gives each
team its own contract: that address goes in the submission form, the prize lands there, and it is split by a rule
everyone accepted beforehand. No one holds the money, and no one sees anyone else's vote or payout.

Built on BNB Smart Chain with [Zama](https://www.zama.org)'s confidential computing, for the BNB Privacy Hackathon.

> [!NOTE]
> The live demo runs on a test network. No real money is involved and no wallet is needed.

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

> [!IMPORTANT]
> Privacy has limits, especially in a team of three. They are spelled out in
> [docs/privacy.md](./docs/privacy.md#limits).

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
