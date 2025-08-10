import { cookieStorage, createStorage, http } from "wagmi";
import { base } from "wagmi/chains";
import { createConfig } from "@privy-io/wagmi";

declare module "wagmi" {
  interface Register {
    config: ReturnType<typeof getWagmiConfig>;
  }
}

let config: ReturnType<typeof createConfig> | undefined;

export function getWagmiConfig() {
  if (config) return config;

  config = createConfig({
    chains: [base],
    ssr: true,
    storage: createStorage({ storage: cookieStorage }),
    transports: {
      [base.id]: http(process.env.NEXT_PUBLIC_BASE_RPC_URL!),
    },
  });

  return config;
}
