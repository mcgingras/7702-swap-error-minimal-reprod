import { useEffect, useMemo, useState, useCallback } from "react";
import { useWallets } from "@privy-io/react-auth";
import { useSetActiveWallet } from "@privy-io/wagmi";
import { useWalletClient } from "wagmi";
import { http } from "viem";
import { base } from "viem/chains";
import { createSmartAccountClient, SmartAccountClient } from "permissionless";
import { createPimlicoClient } from "permissionless/clients/pimlico";
import { entryPoint07Address } from "viem/account-abstraction";
import { to7702KernelSmartAccount } from "permissionless/accounts";
import { getPublicClientByChainId } from "@/lib/viem";

export const useCreateKernelAccount = () => {
  const { wallets } = useWallets();
  const { data: walletClient } = useWalletClient();
  const embeddedWallet = wallets.find(
    (wallet) => wallet.walletClientType === "privy"
  );
  const [smartAccountClient, setSmartAccountClient] =
    useState<SmartAccountClient | null>(null);
  const [smartAccount, setSmartAccount] = useState<any | null>(null);

  const { setActiveWallet } = useSetActiveWallet();
  useEffect(() => {
    if (embeddedWallet) {
      setActiveWallet(embeddedWallet);
    }
  }, [embeddedWallet, setActiveWallet]);

  const publicClient = useMemo(() => getPublicClientByChainId(base.id), []);

  const pimlicoApiKey = process.env.NEXT_PUBLIC_PIMLICO_API_KEY;
  const pimlicoUrl = useMemo(
    () => `https://api.pimlico.io/v2/base/rpc?apikey=${pimlicoApiKey}`,
    [pimlicoApiKey]
  );
  const pimlicoClient = useMemo(
    () =>
      createPimlicoClient({
        transport: http(pimlicoUrl),
        entryPoint: {
          address: entryPoint07Address,
          version: "0.7",
        },
      }),
    [pimlicoUrl]
  );

  const createPimlicoAccount = useCallback(async () => {
    if (!walletClient) {
      throw new Error("No wallet client found");
    }

    const createdKernelSmartAccount = await to7702KernelSmartAccount({
      owner: walletClient,
      entryPoint: {
        address: entryPoint07Address as any,
        version: "0.7" as any,
      },
      version: "0.3.1",
      client: publicClient,
    });

    const createdSmartAccountClient = createSmartAccountClient({
      account: createdKernelSmartAccount,
      chain: base,
      bundlerTransport: http(pimlicoUrl),
      paymaster: pimlicoClient,
      userOperation: {
        estimateFeesPerGas: async () => {
          return (await pimlicoClient.getUserOperationGasPrice()).fast;
        },
      },
    });

    setSmartAccountClient(createdSmartAccountClient);
    setSmartAccount(createdKernelSmartAccount);
  }, [walletClient, publicClient, pimlicoClient, pimlicoUrl]);

  useEffect(() => {
    if (!walletClient) return;
    if (smartAccountClient) return; // already created
    createPimlicoAccount();
  }, [walletClient, smartAccountClient, createPimlicoAccount]);

  return {
    smartAccountClient,
    smartAccount,
  };
};
