import { useState, useCallback } from "react";
import { useWallets, useSign7702Authorization } from "@privy-io/react-auth";
import {
  parseUnits,
  getContract,
  maxUint256,
  encodeFunctionData,
  size,
  numberToHex,
  concat,
  SignedAuthorization,
  Account,
} from "viem";
import { useSwapQuote } from "./useSwapQuote";
import { getPublicClientByChainId } from "@/lib/viem";
import { SmartAccountClient } from "permissionless";

export type SwapStatus =
  | "idle"
  | "quoting"
  | "approving"
  | "confirming"
  | "executing"
  | "success"
  | "error";

const PERMIT2_ADDRESS = "0x000000000022D473030F116dDEE9F6B43aC78BA3" as const;
const NATIVE_ETH_CONTRACT_ADDRESS =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as const;

const ERC20_ABI = [
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

const getTokenAddress = (token: string): string => {
  if (!token || token === "0x0000000000000000000000000000000000000000") {
    return NATIVE_ETH_CONTRACT_ADDRESS;
  }
  return token;
};

export const useSwap7702 = ({
  accountClient,
  account,
  implementationOverride,
}: {
  accountClient: SmartAccountClient | null;
  account: Account | null;
  implementationOverride?: string;
}) => {
  const { signAuthorization } = useSign7702Authorization();
  const { wallets } = useWallets();
  const { mutateAsync: getQuote } = useSwapQuote();
  const [status, setStatus] = useState<SwapStatus>("idle");
  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const getPrivyWalletAndProvider = useCallback(async () => {
    const wallet = wallets.find((w) => w.walletClientType === "privy");
    if (!wallet) throw new Error("No Privy wallet found");
    const provider = await wallet.getEthereumProvider();
    return { wallet, provider };
  }, [wallets]);

  const executeSwap = async ({
    sellToken,
    buyToken,
    sellAmount,
    slippage,
    chainId,
    onSuccess,
    onError,
  }: {
    sellToken: string;
    buyToken: string;
    sellAmount: string;
    slippage: number;
    chainId: number;
    onSuccess?: (txHash: string) => void;
    onError?: (error: Error) => void;
  }) => {
    try {
      if (!accountClient || !account)
        throw new Error("Account not initialized");
      const { wallet: privyWallet, provider: privyProvider } =
        await getPrivyWalletAndProvider();
      await privyWallet.switchChain(chainId);

      setStatus("quoting");
      setError(null);
      setTxHash(null);

      if (!privyWallet) throw new Error("No wallet connected");

      const publicClient = getPublicClientByChainId(chainId);

      const eoaNonce = await publicClient.getTransactionCount({
        address: privyWallet.address as `0x${string}`,
      });

      const authorizationAddress = implementationOverride
        ? (implementationOverride as `0x${string}`)
        : (accountClient.account?.authorization?.address as `0x${string}`);
      const authorization: SignedAuthorization<number> =
        await signAuthorization({
          contractAddress: authorizationAddress,
          chainId,
          nonce: eoaNonce,
          executor: "self",
        });

      console.log("authorization", authorization);

      const quoteResponse = await getQuote({
        chainId,
        sellToken: getTokenAddress(sellToken),
        buyToken: getTokenAddress(buyToken),
        sellAmount: parseUnits(sellAmount, 18).toString(),
        taker: privyWallet.address as `0x${string}`,
      });

      console.log("quoteResponse", quoteResponse);

      const { transaction, permit2 } = quoteResponse;

      const transactionData = transaction.data as `0x${string}`;
      let finalTransactionData: `0x${string}` = transactionData;

      const calls: Array<{
        to: `0x${string}`;
        value: bigint;
        data: `0x${string}`;
      }> = [];

      // Check if we need approval for ERC20 tokens. We will batch the approval as the first call
      // executed by the smart account (Kernel) so the owner is the smart account address.
      const isNativeToken =
        !sellToken ||
        sellToken === NATIVE_ETH_CONTRACT_ADDRESS ||
        sellToken === "0x0000000000000000000000000000000000000000";

      if (!isNativeToken && publicClient) {
        const tokenContract = getContract({
          address: sellToken as `0x${string}`,
          abi: ERC20_ABI,
          client: publicClient,
        });

        const currentAllowance = await tokenContract.read.allowance([
          privyWallet.address as `0x${string}`,
          PERMIT2_ADDRESS,
        ]);

        const requiredAmount = parseUnits(sellAmount, 18);

        if (currentAllowance < requiredAmount) {
          const approveData = encodeFunctionData({
            abi: ERC20_ABI,
            functionName: "approve",
            args: [PERMIT2_ADDRESS, maxUint256],
          });
          calls.push({
            to: sellToken as `0x${string}`,
            value: BigInt(0),
            data: approveData as `0x${string}`,
          });
        }
      }

      if (permit2) {
        setStatus("confirming");

        try {
          const signature = await privyProvider.request({
            method: "eth_signTypedData_v4",
            params: [privyWallet.address, JSON.stringify(permit2.eip712)],
          });

          if (!signature.startsWith("0x") || signature.length !== 132) {
            throw new Error(`Invalid signature format: ${signature}`);
          }

          const signatureLengthInHex = numberToHex(size(signature), {
            signed: false,
            size: 32,
          });

          finalTransactionData = concat([
            transactionData,
            signatureLengthInHex as `0x${string}`,
            signature as `0x${string}`,
          ]) as `0x${string}`;
        } catch (signErr) {
          throw new Error(
            "Failed to approve token transfer. Please try again."
          );
        }
      }

      const txParams = {
        to: transaction.to as `0x${string}`,
        data: finalTransactionData,
        value: BigInt(transaction.value || "0"),
      };

      calls.push(txParams);

      try {
        const txnHash = await accountClient?.sendTransaction({
          calls: calls,
          paymasterContext: {
            sponsorshipPolicyId: process.env.NEXT_PUBLIC_SPONSORSHIP_POLICY_ID,
          },
          ...(authorization && { authorization }),
        });

        console.log(`Transaction hash: ${txnHash}`);
        console.log(
          `View on Etherscan: https://base.etherscan.io/tx/${txnHash}`
        );

        setTxHash(txnHash || "");
        setStatus("success");

        if (onSuccess) {
          onSuccess(txnHash || "");
        }

        return txHash;
      } catch (err: any) {
        throw err;
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error");
      setError(error);
      setStatus("error");

      if (onError) {
        onError(error);
      }

      throw error;
    }
  };

  const reset = () => {
    setStatus("idle");
    setError(null);
    setTxHash(null);
  };

  return {
    executeSwap,
    status,
    error,
    txHash,
    reset,
  };
};
