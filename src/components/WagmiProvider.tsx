"use client";

import { getWagmiConfig } from "@/lib/wagmi";
import { useState } from "react";
import { State } from "wagmi";
import { WagmiProvider as WP } from "@privy-io/wagmi";

export const WagmiProvider = ({
  children,
  initialState,
}: {
  children: React.ReactNode;
  initialState: State | undefined;
}) => {
  const [config] = useState(() => getWagmiConfig());

  return (
    <WP config={config} initialState={initialState}>
      {children}
    </WP>
  );
};
