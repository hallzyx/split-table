import { defineChain, type Address } from "viem";

/** "testnet" is BNB testnet with Zama's relayer; anything else is a local development chain. */
export const isLive = process.env.NEXT_PUBLIC_NETWORK === "testnet";

const rpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL ||
  (isLive ? "https://bsc-testnet-rpc.publicnode.com" : "http://127.0.0.1:8545");

export const chain = defineChain({
  id: isLive ? 97 : 31337,
  name: isLive ? "BNB Smart Chain Testnet" : "Local chain",
  nativeCurrency: { name: "BNB", symbol: isLive ? "tBNB" : "ETH", decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
  ...(isLive && { blockExplorers: { default: { name: "BscScan", url: "https://testnet.bscscan.com" } } }),
});

/** Zama's confidential USDC wrapper on BNB testnet. The local chain deploys its own. */
export const LIVE_WRAPPER: Address = "0xbD875FBC6048461f703691793049Da082CeF9e78";

export const PRIZE = 3000;
export const UNIT = 1_000_000n; // the token has 6 decimals

export const txUrl = (hash: string) => (isLive ? `https://testnet.bscscan.com/tx/${hash}` : undefined);
export const addressUrl = (a: string) => (isLive ? `https://testnet.bscscan.com/address/${a}` : undefined);
export const short = (s: string) => `${s.slice(0, 6)}…${s.slice(-4)}`;
