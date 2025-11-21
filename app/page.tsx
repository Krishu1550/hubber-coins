"use client";
import { useEffect, useState } from "react";
import { ethers } from "ethers";
import hubberAbi from "@/constants/abi/HubberToken.json";
import Link from "next/link";
import { ToastContainer, toast, cssTransition } from 'react-toastify';
import { saveBlockDetail } from "@/services/blockService";

export default function Home() {
  const [provider, setProvider] = useState<ethers.JsonRpcProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [address, setAddress] = useState<string>("");
  const [balance, setBalance] = useState<string>("0");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const AlchemyApiURL = process.env.NEXT_PUBLIC_ALCHEMY_API_URL!;
  const AlchemyProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

  useEffect(() => {
    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }
    setIsAdmin(false);
  }, []);

  const connectWallet = async () => {

    console.log("Alchemy API Key:", AlchemyApiURL);
    console.log("WalletConnect Project ID:", AlchemyProjectId);

    if (!window.ethereum) {
      alert("Please install MetaMask Wallet.");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const addr = await signer.getAddress();

      const rpc = new ethers.JsonRpcProvider(
        AlchemyApiURL
      );

      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, rpc);

      const rawBalance = await contract.balanceOf(addr);
      if (address.toLowerCase() === process.env.NEXT_PUBLIC_ADMIN_ADDRESS!.toLowerCase()) {

        toast.success("Admin connected successfully!", {
          position: "top-right",
          autoClose: 5000
        });
        setIsAdmin(true);
      }
      else {
        toast.success("Wallet connected successfully!", {
          position: "top-right",
          autoClose: 5000
        });
        setIsAdmin(false);
      }

      setAddress(addr);

      setProvider(rpc);
      setSigner(signer);
      setBalance(ethers.formatUnits(rawBalance, 18));
    } catch (err) {
      console.error("Wallet Connect Error:", err);
      alert("Failed to connect wallet");
    }
  };

  const transfer = async () => {
    if (!provider || !signer) {
      alert("Please connect your wallet first");
      return;
    }

    if (Number(amount) > 100) { alert("Amount exceeds maximum limit of 100 HUB"); return; }
    try {

      const providerWallet = new ethers.BrowserProvider(window.ethereum);
      const signerWallet = await providerWallet.getSigner();
      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, signerWallet);

      const tx = await contract.transfer(
        recipient,
        ethers.parseUnits(amount, 18)
      );
      await tx.wait();
      const reponse = await saveBlockDetail({
        from: address,
        to: recipient,
        amount: amount,
        txType: "transfer",
      });
      const rawBalance = await contract.balanceOf(address);
      setBalance(ethers.formatUnits(rawBalance, 18));

      setMessage("Transfer Successful!");
    } catch (err: any) {
      setMessage("Error: " + err.message);
    }
  };

  return (

    <>

      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8">
        <ToastContainer />
        {!isAdmin && address && (<div>
          <Link href={"/admin"} className="fixed right-7 top-5 bg-yellow-400 hover:bg-yellow-500 p-5
       text-black font-semibold py-2 rounded"> Admin DashBoard</Link>
        </div>)
        }

        <div className="max-w-lg mx-auto mt-20 bg-white/10 backdrop-blur-md shadow-xl p-8 rounded-2xl border border-white/20">

          <h1 className="text-4xl font-bold text-white text-center mb-2 drop-shadow">
            🚀 Hubbers Coin
          </h1>

          <p className="text-center text-purple-200 mb-6">
            Manage your <strong>Hubbers Coins (HUB)</strong> wallet, balance, and transfers.
          </p>

          {/* Wallet Status */}
          <div className="bg-white/20 p-4 rounded-xl mb-6 border border-white/30">
            <h2 className="text-lg font-semibold text-white mb-2">
              Wallet Status
            </h2>
            {address ? (
              <>
                <p className="text-white/90">
                  Connected as:{" "}
                  <strong className="text-white">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </strong>
                </p>
                <p className="mt-2 text-white/90">
                  HUB Balance:{" "}
                  <strong className="text-yellow-300">{balance} HUB</strong>
                </p>
              </>
            ) : (
              <p className="text-white/80">Not Connected</p>
            )}

            {!address && (
              <button
                onClick={connectWallet}
                className="mt-4 w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 rounded-xl"
              >
                Connect Wallet
              </button>
            )}
          </div>

          {/* Transfer Section */}
          {address && (
            <div className="bg-white/20 p-4 rounded-xl border border-white/30">
              <h2 className="text-lg font-semibold text-white mb-4">
                Transfer Hubber Coin (HUB)
              </h2>

              <input
                type="text"
                placeholder="Recipient Address"
                className="w-full mb-3 p-2 rounded-lg bg-white/30 text-white placeholder-white/60"
                onChange={(e) => setRecipient(e.target.value)}
              />

              <input
                type="number"
                placeholder="Amount (HUB) - Max 100"
                className="w-full mb-3 p-2 rounded-lg bg-white/30 text-white placeholder-white/60"
                onChange={(e) => setAmount(e.target.value)}
              />

              <button
                onClick={transfer}
                className="w-full bg-green-400 hover:bg-green-500 text-black font-semibold py-2 rounded-xl"
              >
                Send HUB Tokens
              </button>

              {message && (
                <p className="text-center mt-3 text-white/90">{message}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
