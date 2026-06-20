import { useState, useRef } from "react";
import { ethers } from "ethers";
import { uploadToPinata } from "../utils/helpers";
import { MARKETPLACE_ADDRESS } from "../constants";
import { gasOptions } from "../utils/gasOptions";
import "./Create.css";

export default function Create({ account, nftContract, marketplaceContract, onConnect, addToast }) {
  const [step, setStep] = useState(1); // 1=upload, 2=mint, 3=list
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", royalty: "5", price: "" });
  const [mintedTokenId, setMintedTokenId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [listOnMarket, setListOnMarket] = useState(true);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleMint = async () => {
    if (!account) { onConnect(); return; }
    if (!file || !form.name) { addToast("error", "Please fill in the name and select the file"); return; }

    setLoading(true);
    let toastId;
    try {
      // Upload to IPFS
      toastId = addToast("loading", "Uploading IPFS...");
      const tokenURI = await uploadToPinata(file, {
        name: form.name,
        description: form.description,
      });
      const royaltyBps = Math.round(parseFloat(form.royalty) * 100);
      console.log("✅ tokenURI:", tokenURI);
      console.log("account:", account);
      console.log("royaltyBps:", royaltyBps);      
      addToast("loading", "Mint NFT...", toastId);

      const tx = await nftContract.mintNFT(account, tokenURI, royaltyBps, gasOptions);
      addToast("loading", "Waiting for comfirm...", toastId);
      const receipt = await tx.wait();

      // Parse tokenId from Transfer event
      let tokenId = null;
      for (const log of receipt.logs) {
        try {
          const parsed = nftContract.interface.parseLog(log);
          if (parsed?.name === "Transfer") tokenId = parsed.args[2].toString();
        } catch {}
      }
      setMintedTokenId(tokenId);
      addToast("success", `Mint success! Token #${tokenId}`, toastId);

      // List on marketplace
      if (listOnMarket && form.price) {
        await handleList(tokenId);
      } else {
        setStep(3);
      }
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Lỗi mint", toastId);
    } finally {
      setLoading(false);
    }
  };

  const handleList = async (tokenId) => {
    if (!form.price || parseFloat(form.price) <= 0) { addToast("error", "Nhập giá hợp lệ"); return; }
    setLoading(true);
    let toastId;
    try {
      toastId = addToast("loading", "Approving marketplace...");
      const approveTx = await nftContract.setApprovalForAll(MARKETPLACE_ADDRESS, true, gasOptions);
      await approveTx.wait();

      addToast("loading", "Listing NFT...", toastId);
      const priceWei = ethers.parseEther(form.price);
      const listTx = await marketplaceContract.listNFT(tokenId, priceWei, gasOptions);
      await listTx.wait();
      addToast("success", "Listing success! 🎉", toastId);
      setStep(3);
    } catch (err) {
      addToast("error", err?.reason || err?.message || "Error listing", toastId);
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) return (
    <div className="create-page">
      <div className="success-screen">
        <div className="success-icon">🎉</div>
        <h2>NFT created</h2>
        {mintedTokenId && <p>Token ID: <strong>#{mintedTokenId}</strong></p>}
        <div className="success-actions">
          <a href="/" className="btn-primary">Home</a>
          <a href="/profile" className="btn-secondary">My NFT</a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="create-page">
      <div className="create-header">
        <h1>Create NFT</h1>
        <p>Plz select</p>
      </div>

      <div className="create-layout">
        {/* Left - Upload */}
        <div className="create-left">
          <h3>Image, Video, Audio, or 3D Model</h3>
          <p className="upload-hint">Support: JPG, PNG, GIF, SVG, MP4, WEBM, MP3, WAV. Max 100MB</p>

          <div
            className={`upload-zone ${preview ? "has-preview" : ""}`}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current.click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" className="upload-preview" />
            ) : (
              <>
                <div className="upload-icon">🖼️</div>
                <p>Drag & drop file</p>
                <p className="upload-sub">hoặc Browse media on my device</p>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*,video/*,audio/*" hidden onChange={(e) => handleFile(e.target.files[0])} />
          {preview && (
            <button className="btn-change" onClick={() => { setFile(null); setPreview(null); }}>
              Change
            </button>
          )}
        </div>

        {/* Right - Form */}
        <div className="create-right">
          <div className="form-group">
            <label>Name NFT *</label>
            <input
              type="text" placeholder="Ex: My Awesome NFT"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3} placeholder="Des..."
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Royalties (%)</label>
              <input
                type="number" min="0" max="10" step="0.5" placeholder="5"
                value={form.royalty} onChange={(e) => setForm({ ...form, royalty: e.target.value })}
              />
              <span className="hint">Max 10%</span>
            </div>
            <div className="form-group">
              <label>Price (POL)</label>
              <input
                type="number" min="0" step="0.001" placeholder="0.05"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
          </div>

          <label className="checkbox-row">
            <input type="checkbox" checked={listOnMarket} onChange={(e) => setListOnMarket(e.target.checked)} />
            <span>Listing marketplace</span>
          </label>

          <button className="btn-upload" onClick={handleMint} disabled={loading || !account}>
            {!account ? "Connect Metamask" : loading ? "Processing..." : "Upload & Mint"}
          </button>
        </div>
      </div>
    </div>
  );
}
