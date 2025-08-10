"use client";

import { usePrivy } from "@privy-io/react-auth";
import { useState } from "react";
import TransferKernel7 from "@/components/TransferKernel7";
import SwapKernel7 from "@/components/SwapKernel7";
import SwapSimpleAccount7 from "@/components/SwapSimpleAccount7";
import SwapSimpleAccount8 from "@/components/SwapSimpleAccount8";

export default function Home() {
  const { ready, authenticated, user, login } = usePrivy();
  const [tab, setTab] = useState<
    "transfer" | "swapKernel7" | "swapSimpleAccount7" | "swapSimpleAccount8"
  >("transfer");

  if (!ready) return <div>Loading...</div>;

  if (!authenticated)
    return (
      <div>
        <button onClick={() => login()}>Login</button>
      </div>
    );

  return (
    <main className="min-h-screen w-full bg-white text-black p-4">
      <p className="font-bold">7702 0x swap reprod</p>
      <p>User: {user?.wallet?.address}</p>
      <p>Chain: {user?.wallet?.chainType}</p>
      <div className="flex gap-2 my-4">
        <button onClick={() => setTab("transfer")}>Transfer</button>
        <button onClick={() => setTab("swapKernel7")}>SwapKernel7</button>
        <button onClick={() => setTab("swapSimpleAccount7")}>
          SwapSimpleAccount7
        </button>
        <button onClick={() => setTab("swapSimpleAccount8")}>
          SwapSimpleAccount8
        </button>
      </div>
      {tab === "transfer" && <TransferKernel7 />}
      {tab === "swapKernel7" && <SwapKernel7 />}
      {tab === "swapSimpleAccount7" && <SwapSimpleAccount7 />}
      {tab === "swapSimpleAccount8" && <SwapSimpleAccount8 />}
    </main>
  );
}
