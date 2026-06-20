import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { NFT_ADDRESS, MARKETPLACE_ADDRESS, NFT_ABI, MARKETPLACE_ABI, AMOY_CHAIN_ID, AMOY_RPC } from "../constants";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [nftContract, setNftContract] = useState(null);
  const [marketplaceContract, setMarketplaceContract] = useState(null);
  const [connecting, setConnecting] = useState(false);

  const switchToAmoy = async () => {
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: AMOY_CHAIN_ID }] });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: AMOY_CHAIN_ID,
            chainName: "Polygon Amoy Testnet",
            nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
            rpcUrls: [AMOY_RPC],
            blockExplorerUrls: ["https://amoy.polygonscan.com/"],
          }],
        });
      }
    }
  };

  const connect = useCallback(async () => {
    if (!window.ethereum) throw new Error("Vui lòng cài MetaMask");
    setConnecting(true);
    try {
      await switchToAmoy();
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await web3Provider.getSigner();
      setAccount(accounts[0]);
      setProvider(web3Provider);
      setNftContract(new ethers.Contract(NFT_ADDRESS, NFT_ABI, signer));
      setMarketplaceContract(new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, signer));
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setNftContract(null);
    setMarketplaceContract(null);
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const onAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnect();
      else setAccount(accounts[0]);
    };
    window.ethereum.on("accountsChanged", onAccountsChanged);
    return () => window.ethereum.removeListener("accountsChanged", onAccountsChanged);
  }, [disconnect]);

  return { account, provider, nftContract, marketplaceContract, connect, disconnect, connecting };
}
