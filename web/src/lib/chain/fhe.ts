/**
 * Encryption and private reading, the same on the server and in the browser.
 * Live network: Zama's relayer. Local chain: the SDK's cleartext client, which needs no relayer.
 */
import type { Address, Hex, PublicClient, TypedDataDefinition } from "viem";
import { isLive } from "./config";

export type Signer = { signTypedData: (data: TypedDataDefinition) => Promise<Hex> };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Client = any;
let cached: Promise<Client> | undefined;

async function create(publicClient: PublicClient): Promise<Client> {
  if (isLive) {
    const { createFhevmClient, setFhevmRuntimeConfig, hasFhevmRuntimeConfig } = await import("@fhevm/sdk/viem");
    const { bscTestnet, sepolia } = await import("@fhevm/sdk/chains");
    const { createPublicClient, http } = await import("viem");
    const { sepolia: ethSepolia } = await import("viem/chains");
    if (!hasFhevmRuntimeConfig()) setFhevmRuntimeConfig({ singleThread: true });
    // The network's public key is checked against Ethereum, where Zama registers it.
    const eth = createPublicClient({ chain: ethSepolia, transport: http("https://ethereum-sepolia-rpc.publicnode.com") });
    const client = createFhevmClient({
      chain: bscTestnet,
      publicClient,
      options: { keyVerification: { chain: sepolia, client: eth } },
    });
    await client.ready;
    return client;
  }

  const { setFhevmRuntimeConfig, hasFhevmRuntimeConfig } = await import("@fhevm/sdk/viem");
  const { createFhevmCleartextClient } = await import("@fhevm/sdk/viem/cleartext");
  const { defineFhevmChain } = await import("@fhevm/sdk/chains");
  if (!hasFhevmRuntimeConfig()) setFhevmRuntimeConfig({});
  // Addresses of the stack that `hardhat node` deploys.
  const at = (address: Address) => ({ address });
  const local = defineFhevmChain({
    id: 31337,
    fhevm: {
      contracts: {
        acl: at("0x50157CFfD6bBFA2DECe204a89ec419c23ef5755D"),
        inputVerifier: at("0x36772142b74871f255CbD7A3e89B401d3e45825f"),
        kmsVerifier: at("0x901F8942346f7AB3a01F6D7613119Bca447Bb030"),
        protocolConfig: at("0x44aA028fd264C76BF4A8f8B4d8A5272f6AE25CAc"),
      },
      relayerUrl: "http://127.0.0.1:8545",
      gateway: {
        id: 100733346448153,
        contracts: {
          decryption: at("0xEaaA2FC6BC259dF015Aa7Dc8e59e0B67df622721"),
          inputVerification: at("0x6189F6c0c3E40B4a3c72ec86262295D78d845297"),
        },
      },
    },
  });
  const client = createFhevmCleartextClient({ publicClient, chain: local });
  await client.ready;
  return client;
}

function getClient(publicClient: PublicClient) {
  cached ??= create(publicClient).catch((error) => {
    cached = undefined;
    throw error;
  });
  return cached;
}

/** Encrypts whole numbers for one contract and one sender. */
export async function encryptPoints(
  publicClient: PublicClient,
  points: number[],
  contractAddress: Address,
  userAddress: Address,
): Promise<{ handles: Hex[]; proof: Hex }> {
  const client = await getClient(publicClient);
  const { encryptedValues, inputProof } = await client.encryptValues({
    values: points.map((value) => ({ type: "euint64", value: BigInt(value) })),
    contractAddress,
    userAddress,
  });
  return { handles: encryptedValues as Hex[], proof: inputProof as Hex };
}

/** Reads one encrypted value. Only works for someone the contract allowed. */
export async function readPrivate(
  publicClient: PublicClient,
  handle: Hex,
  contractAddress: Address,
  signerAddress: Address,
  signer: Signer,
): Promise<bigint> {
  const client = await getClient(publicClient);
  const transportKeyPair = await client.generateTransportKeyPair();
  const signedPermit = await client.signDecryptionPermit({
    contractAddresses: [contractAddress],
    startTimestamp: Math.floor(Date.now() / 1000) - 60,
    durationSeconds: 24 * 60 * 60,
    signerAddress,
    signer,
    transportKeyPair,
  });
  const [value] = await client.decryptValues({
    encryptedValues: [handle],
    contractAddress,
    transportKeyPair,
    signedPermit,
  });
  return BigInt(value.value);
}

/** Reads a value the contract has made public, with the proof the contract needs to accept it. */
export async function readPublic(publicClient: PublicClient, handle: Hex): Promise<{ value: bigint; proof: Hex }> {
  const client = await getClient(publicClient);
  const { clearValues, checkSignaturesArgs } = await client.decryptPublicValuesWithSignatures({ encryptedValues: [handle] });
  return { value: BigInt(clearValues[0].value), proof: checkSignaturesArgs.decryptionProof as Hex };
}
