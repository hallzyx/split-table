# Architecture

SplitTable has three moving parts: one contract per team, a web app, and Zama's confidential computing protocol.
There is no database. Everything the product remembers lives on the chain, except a little convenience state in
the visitor's browser.

## System map

```mermaid
flowchart LR
  subgraph Browser
    L["Landing page /"]
    D["Live demo /demo"]
    T["Do it yourself /try"]
    W["Visitor wallet"]
  end
  subgraph Server["Next.js server"]
    AD["POST /api/demo"]
    AT["POST /api/try"]
    APP["lib/server/app.ts<br/>app wallets, queue, limits"]
  end
  subgraph Chain["BNB Smart Chain testnet"]
    ST["SplitTeam<br/>one per table"]
    CT["Confidential USDC wrapper<br/>ERC-7984"]
    U["Test USDC<br/>ERC-20"]
  end
  Z["Zama protocol<br/>relayer, coprocessor, KMS"]

  D --> AD --> APP
  T --> AT --> APP
  T --> W --> ST
  W --> CT
  APP --> ST
  APP --> CT
  APP --> U
  ST --> CT --> U
  APP <--> Z
  T <--> Z
  ST -.-> Z
  D -. "reads public state" .-> ST
  T -. "reads public state" .-> ST
```

## The three parts

### 1. `SplitTeam` contract

One deployment per team. Its address **is** the team's payout wallet: you paste it where a hackathon asks for a
wallet. It holds the rule, the member list, the encrypted votes and the payout logic. It has no owner and no
withdraw function. See [contract.md](./contract.md).

### 2. Web app (`web/`)

Next.js App Router with three routes.

| Route | Who signs | Who encrypts | Purpose |
| --- | --- | --- | --- |
| `/` | nobody | nobody | Explains the idea |
| `/demo` | the app, for all three members | the server | One viewer walks through a whole table, no wallet |
| `/try` | the visitor for seat 1, the app for seats 2 and 3 | the visitor's browser for their own vote | Same flow with a real wallet |

### 3. Zama protocol

The contract computes on encrypted numbers. Encryption happens off chain with `@fhevm/sdk`, the chain keeps
references (*handles*) to the ciphertexts, and Zama's network does the computation and controls who may read a
result. See [integrations.md](./integrations.md).

## Code map

```
contracts/
  contracts/SplitTeam.sol       the product
  contracts/mocks/Mocks.sol     stand-in tokens for the local chain only
  test/SplitTeam.ts             6 tests
  scripts/export.mjs            copies ABI and bytecode into the web app
  scripts/setup-testnet.mjs     creates the app's test wallet

web/src/
  app/                          routes, API handlers, demo screens and team chat
  components/app/               product screens shared by /demo and /try
  components/app/working/       waiting scenes and their progress stages
  components/brand, ui, landing visual system (see web/BRAND.md)
  lib/chain/config.ts           network, addresses, constants
  lib/chain/fhe.ts              encrypt, private read, public read
  lib/chain/read.ts             everything public about a table
  lib/chain/wrapper.ts          confidential token calls used to convert back
  lib/server/app.ts             server-only wallets and actions
```

## Server design

The server only exists to play the example teammates and the organizer, and to pay gas. It holds no user data.

- **One key, four wallets.** `APP_PRIVATE_KEY` is the organizer. The three example members are derived as
  `keccak256(key ‖ name)`, so the same key always gives the same accounts.
- **One transaction at a time.** Visitors share these wallets, so writes go through an in-memory queue to avoid
  nonce collisions.
- **Gas floor.** The public RPC can suggest a price of zero. A zero-priced transaction is never mined and blocks
  the account, so the app never goes below 0.1 gwei.
- **Automatic top-up.** A wallet is funded from the organizer only when it runs low.
- **Limit.** 30 new tables per hour.
- **Scoped API.** Before any action, the server checks that the address really is a table seating its own example
  members.

The queue and the limit live in memory, so **run a single instance**. Two instances sharing one key (for example a
laptop and a server) will collide.

## Honest progress

Encrypted steps take time, so the screens show what is really happening. A client that asks for
`application/x-ndjson` receives one line per real event, then the result.

```mermaid
sequenceDiagram
  participant UI
  participant API
  participant Chain
  UI->>API: POST vote (accept NDJSON)
  API-->>UI: received
  API->>API: encrypt points
  API-->>UI: sealed
  API->>Chain: vote
  API-->>UI: vote sent, with hash
  Chain-->>API: mined
  API-->>UI: vote done
  API-->>UI: result
```

A stage on screen ends only when its event arrives. Estimated durations pace the bar and never advance a stage.
A reverse proxy that buffers responses will deliver the lines all at once: the flow still works, but the stages
jump at the end.

## State

| State | Where it lives |
| --- | --- |
| Members, rule, who agreed, who voted, totals | the contract |
| Votes and payouts, encrypted | the contract (handles) and Zama's network |
| Which table a `/try` visitor was on | `localStorage`, keyed by chain and wallet |
| Demo chat and activity log | memory, lost on reload |

The browser polls the table every 5 seconds. The public RPC can answer parallel reads from different blocks, so
`readTable` treats "everyone voted" as "voting closed" to avoid showing an impossible state.
