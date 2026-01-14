import React, { useEffect, useState, useCallback } from "react";

export default function ConnectWallet() {
  const [account, setAccount] = useState(null);
  const [network, setNetwork] = useState("");

  const handleAccounts = useCallback((accounts) => {
    if (Array.isArray(accounts)) {
      setAccount(accounts[0] || null);
    } else {
      setAccount(accounts || null);
    }
  }, []);

  // Check wallet connection
  useEffect(() => {
    if (!window.ethereum) return;

    window.ethereum
      .request({ method: "eth_accounts" })
      .then((acc) => handleAccounts(acc))
      .catch(() => {});

    const onAccountsChanged = (acc) => handleAccounts(acc);
    const onChainChanged = (chainId) => setNetwork(chainId);

    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", onAccountsChanged);
      window.ethereum.removeListener("chainChanged", onChainChanged);
    };
  }, [handleAccounts]);

  // Connect wallet
  async function connect() {
    if (!window.ethereum) {
      alert("No crypto wallet found. Please install MetaMask.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      handleAccounts(accounts);

      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      setNetwork(chainId);

      // Ensure Sepolia
      if (chainId !== "0xaa36a7") {
        alert("Please switch your MetaMask network to Sepolia Testnet.");
      }
    } catch (err) {
      console.error("Wallet connect failed:", err);
    }
  }

  function short(addr) {
    if (!addr) return "";
    return addr.slice(0, 6) + "..." + addr.slice(-4);
  }

  return (
    <div className="connect-wallet">
      {account ? (
        <button
          className="btn"
          onClick={() => navigator.clipboard?.writeText(account)}
          title="Click to copy"
        >
          {short(account)} {network === "0xaa36a7" ? "(Sepolia)" : ""}
        </button>
      ) : (
        <button className="btn" onClick={connect}>
          Connect Wallet
        </button>
      )}
    </div>
  );
}