import { parseAbi, parseEventLogs, type Hex, type TransactionReceipt } from "viem";

/** The part of the confidential token the app calls to turn a balance back into ordinary USDC. */
export const wrapperAbi = parseAbi([
  "function unwrap(address from, address to, bytes32 amount, bytes proof) returns (bytes32)",
  "function finalizeUnwrap(bytes32 requestId, uint64 amount, bytes proof)",
  "function unwrapRequester(bytes32 requestId) view returns (address)",
  "event UnwrapRequested(address indexed receiver, bytes32 indexed unwrapRequestId, bytes32 amount)",
]);

export function requestIdFrom(receipt: TransactionReceipt): Hex {
  const [log] = parseEventLogs({ abi: wrapperAbi, eventName: "UnwrapRequested", logs: receipt.logs });
  if (!log) throw new Error("No withdrawal request found");
  return log.args.unwrapRequestId;
}
