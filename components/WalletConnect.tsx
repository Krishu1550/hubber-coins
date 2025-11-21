"use client";

import { useState } from "react";
import { ethers } from "ethers";

export default function WalletConnect({
  onConnected,
}: {
  onConnected: (provider: any, signer: any, address: string) => void;
}) {
  const [address, setAddress] = useState<string>("");

  const connectWallet = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    try {
      // Request account access
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const addr = await signer.getAddress();

      setAddress(addr);

      // Send to parent page component
      onConnected(provider, signer, addr);
    } catch (error) {
      console.error("Wallet Connect Error:", error);
      alert("Failed to connect wallet");
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <button
        onClick={connectWallet}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: "pointer",
          borderRadius: "8px",
          background: "#5f4dee",
          color: "white",
        }}
      >
        {address
          ? `Connected: ${address.slice(0, 6)}...${address.slice(-4)}`
          : "Connect Wallet"}
      </button>
    </div>
  );
}
