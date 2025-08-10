import { useEffect, useMemo, useState } from "react";
import { formatUnits, isAddress } from "viem";
import { base } from "viem/chains";
import { getPublicClientByChainId } from "@/lib/viem";

type TokenAddressInputProps = {
  value: string;
  onChange: (value: string) => void;
  ownerAddress?: `0x${string}`;
  chainId?: number;
  label?: string;
  placeholder?: string;
  className?: string;
};

const NATIVE_ETH_CONTRACT_ADDRESS =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as const;

const ERC20_ABI = [
  {
    inputs: [{ name: "owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export default function TokenAddressInput({
  value,
  onChange,
  ownerAddress,
  chainId,
  label = "Token address",
  placeholder = "Token address",
  className,
}: TokenAddressInputProps) {
  const [balance, setBalance] = useState<string>("");
  const [isFetchingBalance, setIsFetchingBalance] = useState<boolean>(false);

  const resolvedChainId = chainId ?? base.id;
  const publicClient = useMemo(
    () => getPublicClientByChainId(resolvedChainId),
    [resolvedChainId]
  );

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        if (!ownerAddress) return;
        if (!isAddress(value)) {
          setBalance("");
          return;
        }
        setIsFetchingBalance(true);

        if (value.toLowerCase() === NATIVE_ETH_CONTRACT_ADDRESS.toLowerCase()) {
          const nativeBal = await publicClient.getBalance({
            address: ownerAddress,
          });
          setBalance(formatUnits(nativeBal, 18));
          return;
        }

        let tokenDecimals = 18;
        try {
          tokenDecimals = (await publicClient.readContract({
            address: value as `0x${string}`,
            abi: ERC20_ABI,
            functionName: "decimals",
          })) as number;
        } catch {
          // default 18
        }

        const raw = (await publicClient.readContract({
          address: value as `0x${string}`,
          abi: ERC20_ABI,
          functionName: "balanceOf",
          args: [ownerAddress],
        })) as bigint;
        setBalance(formatUnits(raw, tokenDecimals));
      } catch {
        setBalance("");
      } finally {
        setIsFetchingBalance(false);
      }
    };

    fetchBalance();
  }, [value, ownerAddress, publicClient]);

  return (
    <div className="flex flex-col">
      <label>{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        className={className ?? "border border-gray-300 rounded-md p-2"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {isAddress(value) && (
        <div className="text-sm text-gray-600 mt-1">
          {isFetchingBalance
            ? "Fetching balance..."
            : balance !== ""
            ? `Balance: ${balance}`
            : "Balance: -"}
        </div>
      )}
    </div>
  );
}
