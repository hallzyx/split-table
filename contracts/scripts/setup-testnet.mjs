// Creates the app's test wallet in web/.env.local. You run this once, then fund the address it prints.
// The key is for BNB testnet only. Never put real funds on it and never commit the file.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const file = new URL("../../web/.env.local", import.meta.url);
const current = existsSync(file) ? readFileSync(file, "utf8") : "";
let key = current.match(/^APP_PRIVATE_KEY=(0x[0-9a-fA-F]{64})/m)?.[1];
if (!key) {
  key = generatePrivateKey();
  writeFileSync(file, `${current}${current && !current.endsWith("\n") ? "\n" : ""}NEXT_PUBLIC_NETWORK=testnet\nAPP_PRIVATE_KEY=${key}\n`);
  console.log("Created web/.env.local");
}
console.log(`\nSend test BNB to this address: ${privateKeyToAccount(key).address}\n`);
