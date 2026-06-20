import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ethers } from "ethers";
import { getReadContracts, fetchMetadata, resolveImage, formatMatic, shortAddr, timeAgo } from "../utils/helpers";
import { gasOptions } from "../utils/gasOptions";
import { MARKETPLACE_ADDRESS } from "../constants";
import "./NFTDetail.css";

export default function NFTDetail({ account, nftContract, marketplaceContract, addToast }) {
  const { tokenId } = useParams();
  const [meta, setMeta] = useState(null);
  const [listing, setListing] = useState(null);
  const [owner, setOwner] = useState(null);
  const [royalty, setRoyalty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newPrice, setNewPrice] = useState("");
  const [tab, setTab] = useState("detail"); // detail | sell

  const isOwner = owner && account && owner.toLowerCase() === account.toLowerCase();
  const isSeller = listing?.active && listing?.seller?.toLowerCase() === account?.toLowerCase();
  const isListed = listing?.active;

  useEffect(() => {
    load();
  }, [tokenId]);

  const load = async () => {
    setLoading(true);
    try {
      const { nft, marketplace } = getReadContracts();
      
      // 1. TẢI DỮ LIỆU CƠ BẢN (Chắc chắn thành công nếu NFT tồn tại)
      const uri = await nft.tokenURI(tokenId);
      const ownerAddr = await nft.ownerOf(tokenId);
      setOwner(ownerAddr);

      // 2. TẢI DỮ LIỆU METADATA TỪ IPFS (Ngay lập tức hiển thị ảnh)
      try {
        if (uri) {
          const metadata = await fetchMetadata(uri);
          setMeta(metadata);
        }
      } catch (ipfsErr) {
        console.warn("Lỗi tải Metadata IPFS:", ipfsErr);
      }

      // 3. KIỂM TRA SÀN GIAO DỊCH (Cô lập lỗi: Nếu chưa list thì bỏ qua)
      try {
        const listingData = await marketplace.getListing(tokenId);
        setListing(listingData);
      } catch (listErr) {
        console.log("NFT chưa được đăng bán trên sàn.");
      }

      // 4. KIỂM TRA BẢN QUYỀN (Cô lập lỗi)
      try {
        const royaltyData = await nft.getRoyalty(tokenId);
        setRoyalty(royaltyData);
      } catch (royaltyErr) {
        console.log("Không có dữ liệu Royalty.");
      }

    } catch (err) {
      console.error("Lỗi truy xuất Blockchain cốt lõi:", err);
    } finally {
      setLoading(false);
    }
  };



  const handleBuy = async () => {
    if (!marketplaceContract || !listing) return;
    const tid = addToast("loading", "Processing...");
    try {
      const tx = await marketplaceContract.buyNFT(tokenId, { 
        value: listing.price, 
        ...gasOptions 
      });
      addToast("loading", "Waiting Comfirm...", tid);
      await tx.wait();
      addToast("success", "Buy NFT Success! 🎉", tid);
      load();
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Failed", tid);
    }
  };

  const handleList = async () => {
    if (!newPrice || parseFloat(newPrice) <= 0) { addToast("error", "Price"); return; }
    const tid = addToast("loading", "Approving...");
    try {
      const approveTx = await nftContract.setApprovalForAll(MARKETPLACE_ADDRESS, true, gasOptions);
      await approveTx.wait();
      addToast("loading", "Listing...", tid);
      const priceInWei = ethers.parseEther(newPrice.toString());
      const listTx = await marketplaceContract.listNFT(tokenId, priceInWei, gasOptions);
      await listTx.wait();
      addToast("success", "List Success!", tid);
      setNewPrice("");
      load();
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Failed", tid);
    }
  };

  const handleUnlist = async () => {
    const tid = addToast("loading", "Cancel listing...");
    try {
      const tx = await marketplaceContract.unlistNFT(tokenId, gasOptions);
      await tx.wait();
      addToast("success", "Cancel", tid);
      load();
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Failed", tid);
    }
  };

  const handleUpdatePrice = async () => {
    if (!newPrice) return;
    const tid = addToast("loading", "Updating Price...");
    try {
      const price = ethers.parseEther(newPrice);
      const tx = await marketplaceContract.updatePrice(tokenId, price, gasOptions);
      await tx.wait();
      addToast("success", "Price updated", tid);
      setNewPrice("");
      load();
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Failed", tid);
    }
  };

  if (loading) return <div className="detail-loading"><div className="spinner-lg" /></div>;

  return (
    <div className="detail-page">
      <div className="detail-layout">
        {/* Image */}
        <div className="detail-image-wrap">
          {meta?.image ? (
            <img src={resolveImage(meta.image)} alt={meta.name} className="detail-image" />
          ) : (
            <div className="detail-placeholder">#{tokenId}</div>
          )}
        </div>

        {/* Info */}
        <div className="detail-info">
          <div className="detail-tags">
            <span className="tag">NFT Lav</span>
            {isListed && <span className="tag tag-green">Sell</span>}
          </div>
          <h1 className="detail-name">{meta?.name || `NFT #${tokenId}`}</h1>
          <p className="detail-id">Token ID: #{tokenId}</p>
          {meta?.description && <p className="detail-desc">{meta.description}</p>}

          <div className="detail-meta">
            <div className="meta-item">
              <span className="meta-label">Owner</span>
              <a href={`https://amoy.polygonscan.com/address/${owner}`} target="_blank" rel="noreferrer" className="meta-value">
                {shortAddr(owner)} {isOwner && "(You)"}
              </a>
            </div>
            {royalty && (
              <div className="meta-item">
                <span className="meta-label">Royalty</span>
                <span className="meta-value">{(Number(royalty.percent) / 100).toFixed(1)}%</span>
              </div>
            )}
            {isListed && (
              <div className="meta-item">
                <span className="meta-label">Listed by</span>
                <span className="meta-value">{shortAddr(listing.seller)} {isSeller && "(You)"}</span>
              </div>
            )}
            {isListed && (
              <div className="meta-item">
                <span className="meta-label">Time listing</span>
                <span className="meta-value">{timeAgo(listing.listedAt)}</span>
              </div>
            )}
          </div>

          {/* Price + Actions */}
          {isListed && (
            <div className="price-box">
              <p className="price-label">Price</p>
              <p className="price-big">{formatMatic(listing.price)}</p>
              {!isOwner && !isSeller && account && (
                <button className="btn-action btn-buy-big" onClick={handleBuy}>Mua NFT này</button>
              )}
              {!account && (
                <p className="connect-hint">Connecting MetaMask</p>
              )}
            </div>
          )}

          {/* Owner actions */}
          {isOwner && account && (
            <div className="owner-actions">
              <div className="tabs">
                <button className={tab === "detail" ? "tab active" : "tab"} onClick={() => setTab("detail")}>Chi tiết</button>
                <button className={tab === "sell" ? "tab active" : "tab"} onClick={() => setTab("sell")}>
                  {isListed ? "Manage listing" : "Sell NFT"}
                </button>
              </div>

              {tab === "sell" && (
                <div className="sell-panel">
                  {!isListed ? (
                    <>
                      <p className="sell-title">ReSell Your Token, Set Price</p>
                      <div className="form-group">
                        <label>Giá (POL)</label>
                        <input
                          type="number" min="0" step="0.001" placeholder="0.05"
                          value={newPrice} onChange={(e) => setNewPrice(e.target.value)}
                        />
                      </div>
                      <button className="btn-action" onClick={handleList}>List NFT</button>
                    </>
                  ) : (
                    <>
                      <p className="sell-title">Update or Cancel</p>
                      <div className="form-group">
                        <label>New Price (POL)</label>
                        <input
                          type="number" min="0" step="0.001" placeholder={ethers.formatEther(listing.price)}
                          value={newPrice} onChange={(e) => setNewPrice(e.target.value)}
                        />
                      </div>
                      <div className="sell-btns">
                        <button className="btn-action" onClick={handleUpdatePrice} disabled={!newPrice}>Cập nhật giá</button>
                        <button className="btn-action btn-danger" onClick={handleUnlist}>Hủy listing</button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Polygonscan link */}
          <a
            href={`https://amoy.polygonscan.com/token/${import.meta.env.VITE_NFT_ADDRESS}?a=${tokenId}`}
            target="_blank" rel="noreferrer" className="scan-link"
          >
            Xem trên Polygonscan →
          </a>
        </div>
      </div>
    </div>
  );
}
