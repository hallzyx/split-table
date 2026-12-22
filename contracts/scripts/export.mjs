// Copies the compiled contracts the web app needs. Run after `npm run compile`.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const load = (path) => {
  const { abi, bytecode } = JSON.parse(readFileSync(new URL(path, root), "utf8"));
  return { abi, bytecode };
};
const out = {
  SplitTeam: load("artifacts/contracts/SplitTeam.sol/SplitTeam.json"),
  MockUSDC: load("artifacts/contracts/mocks/Mocks.sol/MockUSDC.json"),
  MockWrapper: load("artifacts/contracts/mocks/Mocks.sol/MockWrapper.json"),
};
writeFileSync(new URL("../web/src/lib/chain/contracts.json", root), JSON.stringify(out));
console.log("Wrote web/src/lib/chain/contracts.json");
