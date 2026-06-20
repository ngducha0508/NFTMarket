import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getReadContracts, fetchMetadata, resolveImage, formatMatic, shortAddr, timeAgo } from "../utils/helpers";
import "./NFTCard.css";

export default function NFTCard({ listing, showBuyBtn = true, onBuy }) {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const { nft: nftContract } = getReadContracts();
        const uri = await nftContract.tokenURI(listing.tokenId);
        const metadata = await fetchMetadata(uri);
        setMeta(metadata);
      } catch {
        setMeta({ name: `NFT #${listing.tokenId}`, description: "", image: "" });
      }
    }
    load();
  }, [listing.tokenId]);

  const gradient = [
    "linear-gradient(135deg,#3d1c8a,#7b61ff)",
    "linear-gradient(135deg,#1a3a6b,#378add)",
    "linear-gradient(135deg,#2d1040,#9b4dca)",
    "linear-gradient(135deg,#0f3d2e,#1d9e75)",
    "linear-gradient(135deg,#4a1508,#d85a30)",
  ];
  const bg = gradient[Number(listing.tokenId) % gradient.length];

  return (
    <div className="nft-card">
      <Link to={`/nft/${listing.tokenId}`} className="card-image-wrap">
        {meta?.image ? (
          <img src={resolveImage(meta.image)} alt={meta.name} className="card-image" />
        ) : (
          <div className="card-placeholder" style={{ background: bg }}>
            #{listing.tokenId}
          </div>
        )}
        <div className="card-overlay">
          <span>Details</span>
        </div>
      </Link>

      <div className="card-body">
        <div className="card-header">
          <p className="card-name">{meta?.name || `NFT #${listing.tokenId}`}</p>
          <span className="card-id">#{listing.tokenId}</span>
        </div>
        <p className="card-seller">By {shortAddr(listing.seller)}</p>

        <div className="card-footer">
          <div className="price-block">
            <span className="price-label">Price</span>
            <span className="price-value">{formatMatic(listing.price)}</span>
          </div>
          {showBuyBtn && onBuy && (
            <button className="btn-buy" onClick={() => onBuy(listing)}>
              Buy
            </button>
          )}
        </div>
        <p className="card-time">{timeAgo(listing.listedAt)}</p>
      </div>
    </div>
  );
}
