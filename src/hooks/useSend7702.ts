import { Account, SignedAuthorization } from "viem";
import { useSign7702Authorization } from "@privy-io/react-auth";

interface Send7702Props {
  to: `0x${string}`;
  value: string;
  data: `0x${string}`;
}

const useSend7702 = ({
  smartAccount,
  smartAccountClient,
}: {
  smartAccount: Account;
  smartAccountClient: any;
}) => {
  const { signAuthorization } = useSign7702Authorization();
  const send = async ({ to, value, data }: Send7702Props) => {
    if (!smartAccountClient) {
      throw new Error("Smart account client not initialized");
    }
    if (!smartAccount) {
      throw new Error("Smart account not initialized");
    }

    const authorizationAddress = smartAccountClient.account?.authorization
      ?.address as `0x${string}`;
    console.log("authorizationAddress", authorizationAddress);
    const authorization: SignedAuthorization<number> = await signAuthorization({
      contractAddress: authorizationAddress,
      chainId: 8453,
    });

    try {
      const userOpHash = await smartAccountClient.sendUserOperation({
        // @ts-ignore
        callData: await smartAccount.encodeCalls([
          {
            to,
            value: BigInt(value),
            data,
          },
        ]),
        authorization,
      });

      const { receipt } = await smartAccountClient.waitForUserOperationReceipt({
        hash: userOpHash,
      });

      return receipt;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  return { send, isReady: !!smartAccount && !!smartAccountClient };
};

export default useSend7702;
