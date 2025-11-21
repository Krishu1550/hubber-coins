"use client";

import { ethers } from "ethers";
import { useEffect, useState } from "react";
import hubberAbi from "@/constants/abi/HubberToken.json";
import { ToastContainer, toast, cssTransition } from 'react-toastify';
import { saveBlockDetail, getBlockDetails } from "@/services/blockService";
import { IBlockDetail } from "@/models/BlockDetails";

export default function Home() {
  const [providerAlchemy, setProviderAlchemy] = useState<ethers.JsonRpcProvider | null>(null);
  const [providerBrowser, setProviderBrowser] = useState<ethers.BrowserProvider | null>(null);
  const [signerBrowser, setSignerBrowser] = useState<ethers.Signer | null>(null);
  const [userAddress, setUserAddress] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);


  const [totalSupply, setTotalSupply] = useState("0");
  const [lookupAddress, setLookupAddress] = useState("");
  const [lookupBalance, setLookupBalance] = useState("");
  const [address, setAddress] = useState("");

  const [mintAmount, setMintAmount] = useState("");
  const [burnAmount, setBurnAmount] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [message, setMessage] = useState("");
  const [balance, setBalance] = useState("");

  const [transactions, setTransactions] = useState<IBlockDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const AlchemyApiURL = process.env.NEXT_PUBLIC_ALCHEMY_API_URL!;
  const AlchemyProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;
  const ADMIN_ADDRESS = process.env.NEXT_PUBLIC_ADMIN_ADDRESS!.toLowerCase();


  const connectWallet = async () => {
    if (!window.ethereum) return alert("Install MetaMask");

    const providerWeb = new ethers.BrowserProvider(window.ethereum);
    await providerWeb.send("eth_requestAccounts", []);

    const signer = await providerWeb.getSigner();
    const addr = (await signer.getAddress()).toLowerCase();

    const providerRPC = new ethers.JsonRpcProvider(
      AlchemyApiURL
    );

    const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, providerRPC);
    const supply = await contract.totalSupply();
    const balance = await contract.balanceOf(addr);


    setAddress(addr);
    setBalance(ethers.formatUnits(balance, 18));
    setUserAddress(addr);
    setSignerBrowser(signer);
    setProviderBrowser(providerWeb);

    setProviderAlchemy(providerRPC);


    setTotalSupply(ethers.formatUnits(supply, 18));


    console.log("Connected Address:", addr);

    if (addr.toLowerCase() === ADMIN_ADDRESS) setIsAdmin(true);
  };

  const getBalance = async () => {
    try {
      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, providerAlchemy);
      const bal = await contract.balanceOf(lookupAddress);
      setLookupBalance(ethers.formatUnits(bal, 18));
    } catch (err: any) {
      setLookupBalance("Error");
    }
  };

  const mintTokens = async () => {
    try {



      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, signerBrowser);
      const tx = await contract.mint(userAddress, ethers.parseUnits(mintAmount, 18));
      await tx.wait();

      const response =
        await saveBlockDetail({
          from: "0x0000000000000000000000000000000000000000",
          to: address,
          amount: mintAmount,
          txType: "mint",
        });

      setMessage("✅ Mint successful!");
      toast.success("Mint successful!", {
        position: "top-right",
        autoClose: 5000
      });
    } catch (err: any) {
      setMessage("❌ Error: " + err.message);
      toast.error("Mint failed: " + err.message, {
        position: "top-right",
        autoClose: 5000
      });
    }
  };

  const burnTokens = async () => {
    try {
      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, signerBrowser);
      const tx = await contract.burn(ethers.parseUnits(burnAmount, 18));
      await tx.wait();

      await saveBlockDetail({
        from: address,
        to: userAddress,
        amount: mintAmount,

        txType: "mint",

      });
      setMessage("🔥 Burn successful!");
      toast.success("Burn successful!", {
        position: "top-right",
        autoClose: 5000
      });
    } catch (err: any) {
      setMessage("❌ Error: " + err.message);
      toast.error("Burn failed: " + err.message, {
        position: "top-right",
        autoClose: 5000
      });
    }
  };

  const transferTokens = async () => {
    try {
      const contract = new ethers.Contract(AlchemyProjectId, hubberAbi, signerBrowser);
      const tx = await contract.transfer(
        transferTo,
        ethers.parseUnits(transferAmount, 18)

      );
      await tx.wait();
      const reposnse =
        await saveBlockDetail({
          from: address,
          to: transferTo,
          amount: transferAmount,
          txType: "transfer",
        });

      setMessage("📤 Transfer successful!");
      toast.success("Transfer successful!", {
        position: "top-right",
        autoClose: 5000
      });
    } catch (err: any) {
      setMessage("❌ Error: " + err.message);
      toast.error("Transfer failed: " + err.message, {
        position: "top-right",
        autoClose: 5000
      });
    }

  };


  useEffect(() => {


    async function load() {
      const res = await fetch("/api/block", {
        method: "GET",
      });
      const{ data, success } = await res.json();


      console.log("Fetched Transactions:", data);
      console.log("Status:", success); 
      // ✅ FIX: Extract the array from the object

      if (success && Array.isArray(data))
      {
        toast.success("Transactions Data loaded successfully!", {
          position: "top-right",
          autoClose: 5000
        });
      }
        
      
      setTransactions(Array.isArray(data) ? data : []);

      setLoading(false);
    }
    setIsAdmin(false);
    load();


  }, []);
  return (
    <div className="  justify-items-center text-center mx-auto
     min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8">
      <ToastContainer />
      <div className="max-w-3xl w-full bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-700">
        <h1 className="text-3xl font-bold text-indigo-600 text-center mb-6">
          Hubber Coin Admin Panel
        </h1>

        <button
          onClick={connectWallet}
          className="w-full p-3 bg-indigo-600 text-white rounded-xl mb-6"
        >
          {userAddress
            ? `Connected: ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`
            : "Connect Wallet"}
        </button>

        {!isAdmin && userAddress && (
          <p className="text-center text-red-500 font-semibold">
            ❌ You are NOT authorized to access admin panel.
          </p>
        )}

        {isAdmin && (
          <>
            {/* Total Supply */}
            <div className="bg-indigo-50 dark:bg-zinc-800 p-4 rounded-xl mb-6">
              <p className="text-center text-xl font-semibold text-indigo-600">
                Total Supply: {totalSupply} HUBS
              </p>
            </div>
            <div className="bg-indigo-50 dark:bg-zinc-800 p-4 rounded-xl mb-6">
              <p className="text-center text-xl font-semibold text-indigo-600">
                Current Balance: {balance} HUBS
              </p>
            </div>

            {/* User Balance Lookup */}
            <div className="mb-6">
              <p className="font-semibold mb-2">Check User Balance</p>
              <input
                type="text"
                placeholder="User Address"
                className="w-full p-3 border rounded-xl dark:bg-zinc-800"
                onChange={(e) => setLookupAddress(e.target.value)}
              />
              <button
                onClick={getBalance}
                className="w-full p-3 bg-indigo-600 text-white rounded-xl mt-3"
              >
                Get Balance
              </button>
              {lookupBalance && (
                <p className="mt-3 text-indigo-600 font-medium">
                  Balance: {lookupBalance} HUBS
                </p>
              )}
            </div>

            {/* Mint */}
            <div className="mb-6">
              <p className="font-semibold mb-2">Mint Tokens</p>
              <input
                type="number"
                placeholder="Amount"
                className="w-full p-3 border rounded-xl dark:bg-zinc-800"
                onChange={(e) => setMintAmount(e.target.value)}
              />
              <button
                onClick={mintTokens}
                className="w-full p-3 bg-green-600 text-white rounded-xl mt-3"
              >
                Mint
              </button>
            </div>

            {/* Burn */}
            <div className="mb-6">
              <p className="font-semibold mb-2">Burn Tokens</p>
              <input
                type="number"
                placeholder="Amount"
                className="w-full p-3 border rounded-xl dark:bg-zinc-800"
                onChange={(e) => setBurnAmount(e.target.value)}
              />
              <button
                onClick={burnTokens}
                className="w-full p-3 bg-red-600 text-white rounded-xl mt-3"
              >
                Burn
              </button>
            </div>

            {/* Admin Transfer */}
            <div className="mb-6">
              <p className="font-semibold mb-2">Admin Transfer</p>
              <input
                type="text"
                placeholder="Recipient"
                className="w-full p-3 border rounded-xl dark:bg-zinc-800 mb-3"
                onChange={(e) => setTransferTo(e.target.value)}
              />
              <input
                type="number"
                placeholder="Amount"
                className="w-full p-3 border rounded-xl dark:bg-zinc-800"
                onChange={(e) => setTransferAmount(e.target.value)}
              />
              <button
                onClick={transferTokens}
                className="w-full p-3 bg-indigo-600 text-white rounded-xl mt-3"
              >
                Send
              </button>
            </div>

            {message && (
              <p className="text-center mt-4 font-semibold text-red-500">
                {message}
              </p>
            )}



            {transactions.length > 0 && !loading && (


              <div className="p-6 mx-auto bg-indigo-50 dark:bg-zinc-800 rounded-xl my-25 overflow-auto">
                <h1 className="text-2xl font-bold mb-4">All Transactions</h1>

                <table className="w-full border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-3 py-2">From</th>
                      <th className="border px-3 py-2">To</th>
                      <th className="border px-3 py-2">Amount</th>
                      <th className="border px-3 py-2">Date</th>
                      <th className="border px-3 py-2">Tranaction Type</th>
                      
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.createdAt.toString()}>

                        <td className="border px-3 py-2">{tx.from}</td>
                        <td className="border px-3 py-2">{tx.to}</td>
                        <td className="border px-3 py-2">{tx.amount}</td>
                        <td className="border px-3 py-2">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="border px-3 py-2" >
                          {tx.txType}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
            }
          </>
        )}
      </div>
    </div>
  );
}
