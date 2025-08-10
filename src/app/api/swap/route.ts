import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const chainId = searchParams.get("chainId");
  const sellToken = searchParams.get("sellToken");
  const buyToken = searchParams.get("buyToken");
  const sellAmount = searchParams.get("sellAmount");
  const taker = searchParams.get("taker");

  if (!chainId || !sellToken || !buyToken || !sellAmount || !taker) {
    return NextResponse.json(
      { error: "Missing required parameters" },
      { status: 400 }
    );
  }

  const apiKey = process.env.ZEROX_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "0x API key not configured" },
      { status: 500 }
    );
  }

  try {
    const quoteUrl = `https://api.0x.org/swap/permit2/quote?chainId=${chainId}&sellToken=${sellToken}&buyToken=${buyToken}&sellAmount=${sellAmount}&taker=${taker}`;

    const response = await fetch(quoteUrl, {
      headers: {
        "0x-api-key": apiKey,
        "0x-version": "v2",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.reason || response.statusText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch quote from 0x" },
      { status: 500 }
    );
  }
}
