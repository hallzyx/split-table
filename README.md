# SplitTable

Hackathon teams agree how to split the prize before they win it. The prize goes to the team's own contract,
members vote in secret on who did what, and each one receives a private amount. Built on BNB Chain with Zama.

- `contracts/` the team contract (`SplitTeam.sol`) and its tests
- `web/` the landing page, the live demo (`/demo`) and do it yourself (`/try`). Brand rules in `web/BRAND.md`

## Run it on your computer (no funds, no wallet needed for the demo)

```powershell
npm install --prefix contracts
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

Tests: `npm test --prefix contracts`. After changing a contract: `npm run compile --prefix contracts`.

## Run it on BNB testnet

```powershell
npm run setup:testnet --prefix contracts
```

This writes a new test key to `web/.env.local` and prints its address. Send test BNB there (about 0.1 is plenty),
then start the app again. The app pays gas for the example members and for visitors from that wallet, and uses
Zama's mock USDC and its confidential wrapper.

## What stays private

| Public | Private |
| --- | --- |
| Members, the rule, who has voted | The points anyone gave |
| The prize that arrived | What each member receives |
| An amount once converted to USDC | |

Limits worth knowing: with three members, if every payout became public the votes could be worked out. The app
server holds the keys of the example accounts, so it can read their data, and the demo says so.

## Contract rules

- 30, 50 or 70% is split equally, the rest by points. Each member hands out 60 points; one teammate can get at most 1.5 times an even share.
- A ballot that breaks the rules counts as even. So does a missing one after the 24 hour deadline.
- Two members split equally. There is no owner and no withdraw function.

## Not built yet

"Cash out to my currency" is a concept preview: no provider exists, the rates are examples and nothing is sent.

## Deploy with Docker

`docker-compose.yml` builds the web app and exposes port 3000 to the reverse proxy, with no host port. Set
`APP_PRIVATE_KEY` (a funded BNB testnet key) in the server's environment or in a `.env` file next to the compose
file, then:

```bash
docker compose up -d --build
```

Point your proxy's domain at the `web` service, port 3000. Serve it over HTTPS and keep a single replica: the
transaction queue and the hourly limit live in memory.
