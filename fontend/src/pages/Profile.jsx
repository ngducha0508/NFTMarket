import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getReadContracts, fetchMetadata, resolveImage, formatMatic, shortAddr } from "../utils/helpers";
import "./Profile.css";

export default function Profile({ account }) {
  const [ownedTokens, setOwnedTokens] = useState([]);
  const [listedTokens, setListedTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("owned"); // owned | listed

  useEffect(() => {
    if (account) loadProfile();
  }, [account]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const { nft, marketplace } = getReadContracts();
      const total = await nft.totalSupply();
      const allListings = await marketplace.getActiveListings();

      // Find tokens owned by user
      const owned = [];
      for (let i = 0; i < Number(total); i++) {
        try {
          const owner = await nft.ownerOf(i);
          if (owner.toLowerCase() === account.toLowerCase()) {
            const uri = await nft.tokenURI(i);
            const meta = await fetchMetadata(uri);
            owned.push({ tokenId: i, meta });
          }
        } catch {}
      }

      // Find listings by user
      const listed = allListings
        .filter((l) => l.seller.toLowerCase() === account.toLowerCase())
        .map((l) => l);

      setOwnedTokens(owned);
      setListedTokens(listed);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const gradients = [
    "linear-gradient(135deg,#3d1c8a,#7b61ff)",
    "linear-gradient(135deg,#1a3a6b,#378add)",
    "linear-gradient(135deg,#0f3d2e,#1d9e75)",
    "linear-gradient(135deg,#4a1508,#d85a30)",
  ];

  if (!account) return (
    <div className="profile-page">
      <div className="empty-state">
        <p>Vui lòng kết nối ví để xem profile</p>
      </div>
    </div>
  );

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">{account.slice(2, 4).toUpperCase()}</div>
        <div>
          <h1 className="profile-addr">{shortAddr(account)}</h1>
          <p className="profile-sub">Polygon Amoy Testnet</p>
        </div>
        <div className="profile-stats">
          <div className="stat"><span className="stat-num">{ownedTokens.length}</span><span className="stat-label">NFTs sở hữu</span></div>
          <div className="stat"><span className="stat-num">{listedTokens.length}</span><span className="stat-label">Đang listing</span></div>
        </div>
      </div>

      <div className="profile-tabs">
        {["Listed NFTs", "Own NFT", "Liked", "Following", "Followers"].map((t, i) => (
          <button
            key={t}
            className={`ptab ${(i === 0 && tab === "listed") || (i === 1 && tab === "owned") ? "active" : ""}`}
            onClick={() => setTab(i === 0 ? "listed" : "owned")}
          >
            {t}
          </button>
        ))}
        <div className="ptab-sort">Most Recent ▾</div>
      </div>

      {loading ? (
        <div className="loading-grid">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
        </div>
      ) : tab === "owned" ? (
        ownedTokens.length === 0 ? (
          <div className="empty-state">
            <p>Bạn chưa sở hữu NFT nào</p>
            <Link to="/create" className="btn-create">Mint NFT đầu tiên →</Link>
          </div>
        ) : (
          <div className="profile-grid">
            {ownedTokens.map(({ tokenId, meta }) => (
              <Link to={`/nft/${tokenId}`} key={tokenId} className="profile-card">
                {meta?.image ? (
                  <img src={resolveImage(meta.image)} alt={meta.name} className="pcard-img" />
                ) : (
                  <div className="pcard-placeholder" style={{ background: gradients[tokenId % gradients.length] }}>
                    #{tokenId}
                  </div>
                )}
                <div className="pcard-body">
                  <p className="pcard-name">{meta?.name || `NFT #${tokenId}`}</p>
                  <p className="pcard-id">#{tokenId}</p>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : (
        listedTokens.length === 0 ? (
          <div className="empty-state"><p>Bạn chưa listing NFT nào</p></div>
        ) : (
          <div className="profile-grid">
            {listedTokens.map((l) => (
              <Link to={`/nft/${l.tokenId}`} key={l.tokenId.toString()} className="profile-card">
                <div className="pcard-placeholder" style={{ background: gradients[Number(l.tokenId) % gradients.length] }}>
                  #{l.tokenId.toString()}
                </div>
                <div className="pcard-body">
                  <p className="pcard-name">NFT #{l.tokenId.toString()}</p>
                  <p className="pcard-price">{formatMatic(l.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
}
