"use client";

import { PrivyProvider as _PrivyProvider } from "@privy-io/react-auth";
import React from "react";

const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID!;

export function PrivyProvider({ children }: { children: React.ReactNode }) {
  const isDarkMode = false;
  return (
    <_PrivyProvider
      appId={privyAppId}
      config={{
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
          solana: {
            createOnLogin: "users-without-wallets",
          },
          showWalletUIs: false,
        },
        appearance: isDarkMode ? { theme: "dark" } : { theme: "light" },
      }}
    >
      {children}
    </_PrivyProvider>
  );
}
