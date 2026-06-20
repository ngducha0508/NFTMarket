import { useState, useCallback } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useWallet } from "./hooks/useWallet";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import Home from "./pages/Home";
import Create from "./pages/Create";
import NFTDetail from "./pages/NFTDetail";
import Profile from "./pages/Profile";

export default function App() {
  const { account, nftContract, marketplaceContract, connect, disconnect, connecting } = useWallet();
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, msg, existingId = null) => {
    const id = existingId ?? Date.now();
    setToasts((prev) => {
      const filtered = prev.filter((t) => t.id !== id);
      const toast = { id, type, msg };
      const next = [...filtered, toast];
      // Auto-remove success/error after 5s
      if (type !== "loading") {
        setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 5000);
      }
      return next;
    });
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleConnect = async () => {
    try { await connect(); }
    catch (err) { addToast("error", err.message); }
  };

  const sharedProps = { account, nftContract, marketplaceContract, onConnect: handleConnect, addToast };

  return (
    <BrowserRouter>
      <Navbar
        account={account}
        onConnect={handleConnect}
        onDisconnect={disconnect}
        connecting={connecting}
      />
      <Routes>
        <Route path="/" element={<Home {...sharedProps} />} />
        <Route path="/create" element={<Create {...sharedProps} />} />
        <Route path="/nft/:tokenId" element={<NFTDetail {...sharedProps} />} />
        <Route path="/profile" element={<Profile account={account} />} />
      </Routes>
      <Toast toasts={toasts} onClose={removeToast} />
    </BrowserRouter>
  );
}
