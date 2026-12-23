# Integrations

Every external piece, what it does here and where to find it in the code.

## At a glance

```mermaid
flowchart TB
  APP["SplitTable web app"]
  APP -->|"viem: read, deploy, send"| BNB["BNB Smart Chain testnet"]
  APP -->|"@fhevm/sdk: encrypt, decrypt"| ZAMA["Zama relayer"]
  APP -->|"EIP-1193"| WALLET["Browser wallet"]
  BNB --> ST["SplitTeam<br/>@fhevm/solidity"]
  ST -->|"wrap, confidentialTransfer"| CT["Confidential USDC"]
  CT --- U["Test USDC"]
  ST -.->|"encrypted computation"| ZAMA
```

## Zama: on-chain (`@fhevm/solidity`)

`SplitTeam` inherits `ZamaMultiChainConfig`, which wires it to Zama's contracts on the current chain.

| Call | Why SplitTable uses it |
| --- | --- |
| `FHE.fromExternal` | accepts a voter's encrypted points after checking the input proof |
| `FHE.le`, `FHE.eq`, `FHE.and` | checks the voting rules without reading the points |
| `FHE.select` | swaps an invalid ballot for an even split, invisibly |
| `FHE.add` | accumulates points received per member |
| `FHE.mul`, `FHE.div` | turns points into money |
| `FHE.allowThis` | lets the contract keep using a value in later transactions |
| `FHE.allow` | lets one member decrypt their own payout |
| `FHE.allowTransient` | lets the token move a share within the same transaction |

Access control is the privacy model: the points received are only ever `allowThis`, so **no person can decrypt
them**.

## Zama: off-chain (`@fhevm/sdk`)

All of it is in [`web/src/lib/chain/fhe.ts`](../web/src/lib/chain/fhe.ts), shared by the server and the browser.

| Function | What it does | Used for |
| --- | --- | --- |
| `encryptPoints` | encrypts whole numbers for one contract and one sender, with a proof | votes, unwrap amount |
| `readPrivate` | the owner signs a permit (EIP-712) and the relayer returns the value to them only | reading your payout |
| `readPublic` | decrypts a value the contract made public, with a proof the chain can verify | converting to USDC |

Things worth knowing:

- The network's public key is verified against Ethereum Sepolia, where Zama registers it, so the app also makes
  read-only calls there.
- The SDK runs single-threaded and loads its own WebAssembly, so Next.js is told not to bundle it
  (`serverExternalPackages`) and to ship its files (`outputFileTracingIncludes`).
- Encrypting a ballot is the slowest step, usually around 20 seconds.
- On a local chain the SDK's **cleartext client** is used. It mimics the protocol for development and **provides no
  secrecy**.

## Zama: confidential token (ERC-7984 wrapper)

On BSC testnet the app uses Zama's deployed mock tokens.

| Token | Address |
| --- | --- |
| Confidential USDC wrapper | [`0xbD875FBC6048461f703691793049Da082CeF9e78`](https://testnet.bscscan.com/address/0xbD875FBC6048461f703691793049Da082CeF9e78) |
| Test USDC | [`0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC`](https://testnet.bscscan.com/address/0xF468c93b4F9c5Fc72698d0674B7C5c61ceD124DC) |

Test USDC has an open mint and **no monetary value**. Both use 6 decimals. The app only needs the wrapper's
address: the contract asks it for the underlying token.

- `wrap` turns the prize into a confidential balance.
- `confidentialTransfer` pays each share with a hidden amount.
- `unwrap` and `finalizeUnwrap` convert back.

The local chain has no official token, so `Mocks.sol` provides `MockUSDC` and `MockWrapper` with the same shape.

## BNB Smart Chain testnet

Chain id 97. Default RPC: `https://bsc-testnet-rpc.publicnode.com`, replaceable with `NEXT_PUBLIC_RPC_URL`.
Explorer links point to BscScan. Contracts are compiled with Solidity 0.8.27 for the `cancun` EVM.

A full demo costs about 6 million gas, roughly 0.0006 tBNB at 0.1 gwei, plus about 0.0001 per conversion
(estimate).

## viem

Reads, simulations, deployments and signatures, on both sides. The server simulates each contract call before sending it.

## Browser wallet

`/try` uses the injected EIP-1193 provider (`window.ethereum`), for example MetaMask. It asks for the address,
switches or adds the network, then asks for signatures.

## driver.js

The optional guide in `/demo`. It highlights the next button without dimming or blocking the page.

## Tooling

Next.js 16 (App Router), React 19, Tailwind CSS 4, Hardhat 3 with Zama's plugin, TypeScript, Docker.
