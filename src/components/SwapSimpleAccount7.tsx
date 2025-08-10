import { useSwap7702 } from "@/hooks/useSwap";
import { useCreateSimpleSmartAccount } from "@/hooks/useCreateSimpleSmartAccount7";
import { useState } from "react";
import TokenAddressInput from "./TokenAddressInput";
import { useUser } from "@privy-io/react-auth";

const SwapSimpleAccount7 = () => {
  const [sellToken, setSellToken] = useState<string>("");
  const [buyToken, setBuyToken] = useState<string>("");
  const [sellAmount, setSellAmount] = useState<string>("");
  const { user } = useUser();

  const { smartAccountClient, smartAccount } = useCreateSimpleSmartAccount();
  const { executeSwap, error, status, txHash } = useSwap7702({
    accountClient: smartAccountClient,
    account: smartAccount,
    implementationOverride: "0xe6Cae83BdE06E4c305530e199D7217f42808555B", // simple account 7702
  });

  const handleSwap = () => {
    executeSwap({
      sellToken,
      buyToken,
      sellAmount,
      slippage: 100,
      chainId: 8453,
    });
  };

  console.log("smartAccountClient", smartAccountClient);
  console.log("smartAccount", smartAccount);

  return (
    <div className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <p className="text-xs text-gray-500">
          Smart Account: {smartAccount?.address}
        </p>
        <p className="text-xs text-gray-500">
          Authorization: {smartAccountClient?.account?.authorization?.address}
        </p>
        <div className="p-2 bg-yellow-100 text-yellow-500 border border-yellow-200 rounded-md text-xs">
          Not expected to work. <br /> "The nonce does not match the
          userOperation sender address" <br />
          This might be a permissionless problem tough since the account +
          client look underspecified.
        </div>
        <TokenAddressInput
          value={sellToken}
          onChange={setSellToken}
          ownerAddress={user?.wallet?.address as `0x${string}` | undefined}
          label="Sell token"
          placeholder="Sell token"
        />
        <TokenAddressInput
          value={buyToken}
          onChange={setBuyToken}
          ownerAddress={user?.wallet?.address as `0x${string}` | undefined}
          label="Buy token"
          placeholder="Buy token"
        />
        <div className="flex flex-col">
          <label>Sell amount</label>
          <input
            type="text"
            placeholder="Sell amount"
            className="border border-gray-300 rounded-md p-2"
            value={sellAmount}
            onChange={(e) => setSellAmount(e.target.value)}
          />
        </div>
      </div>
      <button
        className="bg-blue-500 text-white rounded-md p-2"
        onClick={handleSwap}
      >
        {status === "executing"
          ? "Executing..."
          : status === "error"
          ? "Error"
          : "Swap Simple Account 0.7"}
      </button>
      {error && <div className="text-red-500">{error.message}</div>}
      {txHash && (
        <div className="text-sm text-gray-600 mt-1">
          Transaction hash:{" "}
          <a
            href={`https://basescan.org/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {txHash}
          </a>
        </div>
      )}
    </div>
  );
};

export default SwapSimpleAccount7;
