import React from "react";
import { State } from "wagmi";
import { PrivyProvider } from "@/components/PrivyProvider";
import { QueryClientProvider } from "@/components/QueryClientProvider";
import { WagmiProvider } from "@/components/WagmiProvider";

interface ProviderProps {
  children: React.ReactNode;
  initialState: State | undefined;
}

export function Providers({ children, initialState }: ProviderProps) {
  return (
    <PrivyProvider>
      <QueryClientProvider>
        <WagmiProvider initialState={initialState}>{children}</WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  );
}
