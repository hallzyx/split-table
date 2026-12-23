# Running and deploying

Requires Node.js 22.

```powershell
npm install --prefix contracts
npm install --prefix web
```

```mermaid
flowchart LR
  subgraph local["On your computer"]
    D1["next dev :3000"] --> H["Hardhat node :8545<br/>no real encryption"]
  end
  subgraph server["On a server"]
    U["Visitor"] -->|"HTTPS"| PX["Reverse proxy"] --> C["web container :3000"]
    C --> B["BSC testnet"]
    C --> Z["Zama relayer"]
  end
```

## On your computer (no funds needed)

Leave `web/.env` and `web/.env.local` absent, or set `NEXT_PUBLIC_NETWORK=local`.

```powershell
npm run chain --prefix contracts
```

```powershell
npm run dev --prefix web
```

Open http://localhost:3000. This mode has no real encryption: it is for development.

## On BSC testnet

```powershell
npm run setup:testnet --prefix contracts
```

It writes a new test key to `web/.env.local` and prints the address. Send test BNB there (0.1 covers many demos),
then start the app. **Use this key for testing only and never commit it.**

## Configuration

| Variable | Needed | Meaning |
| --- | --- | --- |
| `NEXT_PUBLIC_NETWORK` | yes for testnet | `testnet`, anything else means local |
| `APP_PRIVATE_KEY` | yes for testnet | funded key of the organizer wallet, server only |
| `NEXT_PUBLIC_RPC_URL` | no | RPC endpoint |

`NEXT_PUBLIC_*` values are written into the browser code **at build time**. Changing them means rebuilding.

## Docker

Set `APP_PRIVATE_KEY` in the server environment or in a `.env` file next to `docker-compose.yml`, then:

```bash
docker compose up -d --build
```

The compose file exposes port 3000 to a reverse proxy and publishes no host port. Point your domain at the `web`
service, port 3000.

- Serve it over HTTPS.
- Keep **one replica**.
- Turn off response buffering for `/api/*` so progress arrives step by step.

## After changing the contract

```powershell
npm run compile --prefix contracts
```

This rebuilds and copies the ABI and bytecode into `web/src/lib/chain/contracts.json`. Commit that file.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| "The app is not set up yet" | `APP_PRIVATE_KEY` is missing |
| "Too many new tables this hour" | the limit of 30 per hour |
| "That step did not go through" | RPC or relayer hiccup, or no test BNB left. Press Try again and check the server log |
| Every step hangs | a stuck transaction, or two instances using the same key |
| Stages jump to the end | the proxy is buffering the response |
