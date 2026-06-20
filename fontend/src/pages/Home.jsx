import { useState, useEffect } from "react";
import { ethers } from "ethers";
import NFTCard from "../components/NFTCard";
import { getReadContracts } from "../utils/helpers";
import { gasOptions } from "../utils/gasOptions";
import "./Home.css";

const FILTERS = ["All", "Images", "Videos", "Music", "Verified"];

export default function Home({ account, marketplaceContract, onConnect, addToast }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Tất cả");
  const [buying, setBuying] = useState(null);

  const loadListings = async () => {
    try {
      const { marketplace } = getReadContracts();
      const active = await marketplace.getActiveListings();
      setListings([...active].reverse());
    } catch (err) {
      console.error("Error listings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadListings(); }, []);

  const handleBuy = async (listing) => {
    if (!account) { onConnect(); return; }
    if (!marketplaceContract) return;
    if (listing.seller.toLowerCase() === account.toLowerCase()) {
      addToast("error", "Dont buy my NFT"); return;
    }
    setBuying(listing.tokenId.toString());
    const tid = addToast("loading", "Processing transaction...");
    try {
      const tx = await marketplaceContract.buyNFT(listing.tokenId, {
         value: listing.price,
	 ...gasOptions,
      });
      addToast("loading", `Waiting confirm...`, tid);
      await tx.wait();
      addToast("success", `Buy NFT #${listing.tokenId} success! 🎉`, tid);
      loadListings();
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Transaction Failed", tid);
    } finally {
      setBuying(null);
    }
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-text">
          <h1>Discover,<br />collect, and<br />sell <span className="highlight">NFTs</span> 🖼️</h1>
          <p>Dicover Polygon</p>
          {!account && (
            <button className="btn-hero" onClick={onConnect}>Start</button>
          )}
        </div>
        <div className="hero-grid">
          <div className="hc c1" />
          <div className="hc c2" />
          <div className="hc c3" />
          <div className="hc c4" />
        </div>
      </section>

      {/* Filters */}
      <section className="marketplace">
        <div className="section-header">
          <h2>NFTs listing</h2>
          <div className="filters">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <p>No NFTs</p>
            <p className="empty-sub">Plz buy and sell</p>
          </div>
        ) : (
          <div className="nft-grid">
            {listings.map((l) => (
              <NFTCard
                key={l.tokenId.toString()}
                listing={l}
                onBuy={buying ? null : handleBuy}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
