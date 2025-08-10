import { useCreateKernelAccount } from "@/hooks/useCreateKernelAccount";
import useSendToken7702 from "@/hooks/useSendToken";
import { useState } from "react";
import TokenAddressInput from "./TokenAddressInput";

const TransferKernel7 = () => {
  const [to, setTo] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [tokenAddress, setTokenAddress] = useState<string>("");
  const [txHash, setTxHash] = useState<string>("");
  const { smartAccountClient, smartAccount } = useCreateKernelAccount();
  const { sendToken } = useSendToken7702({
    smartAccount,
    smartAccountClient,
  });

  const handleTransfer = async () => {
    const tx = await sendToken({
      token: {
        contractAddress: tokenAddress as `0x${string}`,
        decimals: 18,
      },
      amount,
      recipient: to as `0x${string}`,
      chain: "base",
    });
    setTxHash(tx.hash);
  };
  return (
    <div className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <p className="text-xs text-gray-500">
          Smart Account: {smartAccount?.address}
        </p>
        <p className="text-xs text-gray-500">
          Authorization: {smartAccountClient?.account?.authorization?.address}
        </p>
        <div className="p-2 bg-green-100 text-green-500 border border-green-200 rounded-md text-xs">
          Expected to work.
        </div>
        <div className="flex flex-col">
          <label>To</label>
          <input
            type="text"
            placeholder="To"
            className="border border-gray-300 rounded-md p-2"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label>Amount</label>
          <input
            type="text"
            placeholder="Amount"
            className="border border-gray-300 rounded-md p-2"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <TokenAddressInput
          value={tokenAddress}
          onChange={setTokenAddress}
          ownerAddress={smartAccount?.address as `0x${string}` | undefined}
          label="Token address"
          placeholder="Token address"
        />
      </div>
      <button
        className="bg-blue-500 text-white rounded-md p-2"
        onClick={handleTransfer}
      >
        Transfer Kernel 0.7
      </button>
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

export default TransferKernel7;
