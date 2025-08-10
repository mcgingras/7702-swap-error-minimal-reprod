import { createPublicClient, http } from "viem";
import { arbitrum, base, baseSepolia, mainnet } from "viem/chains";

export const mainnetPublicClient = createPublicClient({
  chain: mainnet,
  transport: http(process.env.NEXT_PUBLIC_MAINNET_RPC_URL),
});

export const arbitrumPublicClient = createPublicClient({
  chain: arbitrum,
  transport: http(process.env.NEXT_PUBLIC_ARBITRUM_RPC_URL),
});

export const basePublicClient = createPublicClient({
  chain: base,
  transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
});

export const baseSepoliaPublicClient = createPublicClient({
  chain: baseSepolia,
  transport: http(process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL),
});

export const getPublicClientByChainId = (chainId: number) => {
  switch (chainId) {
    case mainnet.id:
      return mainnetPublicClient;
    case arbitrum.id:
      return arbitrumPublicClient;
    case base.id:
      return basePublicClient;
    case baseSepolia.id:
      return baseSepoliaPublicClient;
    default:
      throw new Error(`Unsupported chain: ${chainId}`);
  }
};
