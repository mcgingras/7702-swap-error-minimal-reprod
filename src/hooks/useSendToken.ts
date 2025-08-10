import { Account, encodeFunctionData, parseUnits } from "viem";
import useSend7702 from "./useSend7702";

const NATIVE_ETH_CONTRACT_ADDRESS =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";

const TRANSFER_ABI = [
  {
    constant: false,
    inputs: [
      {
        name: "_to",
        type: "address",
      },
      {
        name: "_value",
        type: "uint256",
      },
    ],
    name: "transfer",
    outputs: [
      {
        name: "",
        type: "bool",
      },
    ],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

interface SendToken7702Props {
  chain: string;
  token: {
    contractAddress: `0x${string}`;
    decimals: number;
  };
  amount: string;
  recipient: `0x${string}`;
}

const useSendToken7702 = ({
  smartAccount,
  smartAccountClient,
}: {
  smartAccount: Account;
  smartAccountClient: any;
}) => {
  const { send, isReady } = useSend7702({
    smartAccount,
    smartAccountClient,
  });

  const sendToken = async ({
    token,
    amount,
    recipient,
  }: SendToken7702Props) => {
    // For native ETH transfers
    if (
      token.contractAddress.toLowerCase() ===
      NATIVE_ETH_CONTRACT_ADDRESS.toLowerCase()
    ) {
      const receipt = await send({
        to: recipient,
        value: parseUnits(amount, 18).toString(),
        data: "0x",
      });
      return receipt.transactionHash;
    }

    // For ERC20 transfers
    const data = encodeFunctionData({
      abi: TRANSFER_ABI,
      functionName: "transfer",
      args: [recipient, parseUnits(amount, token.decimals)],
    });

    const receipt = await send({
      to: token.contractAddress,
      value: "0",
      data,
    });

    return receipt.transactionHash;
  };

  return { sendToken, isReady };
};

export default useSendToken7702;
