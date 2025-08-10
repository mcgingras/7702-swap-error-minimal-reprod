import { useMutation } from "@tanstack/react-query";

interface SwapQuoteResponse {
  permit2?: {
    eip712: any;
  };
  transaction: {
    to: string;
    data: string;
    value: string;
    gas: string;
    gasPrice: string;
  };
}

export const useSwapQuote = () => {
  return useMutation({
    mutationFn: async ({
      chainId,
      sellToken,
      buyToken,
      sellAmount,
      taker,
    }: {
      chainId: number;
      sellToken: string;
      buyToken: string;
      sellAmount: string;
      taker: string;
    }) => {
      const searchParams = new URLSearchParams();
      searchParams.set("chainId", chainId.toString());
      searchParams.set("sellToken", sellToken);
      searchParams.set("buyToken", buyToken);
      searchParams.set("sellAmount", sellAmount);
      searchParams.set("taker", taker);

      const response = await fetch(`/api/swap?${searchParams.toString()}`);
      const data = await response.json();
      return data as SwapQuoteResponse;
    },
  });
};
