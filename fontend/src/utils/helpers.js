import { ethers } from "ethers";
import { NFT_ADDRESS, NFT_ABI, MARKETPLACE_ADDRESS, MARKETPLACE_ABI, AMOY_RPC, PINATA_GATEWAY } from "../constants";

// Short address
export const shortAddr = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";

// Read-only provider (không cần wallet)
export const getReadProvider = () => new ethers.JsonRpcProvider(AMOY_RPC);

export const getReadContracts = () => {
  const provider = getReadProvider();
  return {
    nft: new ethers.Contract(NFT_ADDRESS, NFT_ABI, provider),
    marketplace: new ethers.Contract(MARKETPLACE_ADDRESS, MARKETPLACE_ABI, provider),
  };
};

// Fetch metadata từ tokenURI
export const fetchMetadata = async (tokenURI) => {
  if (!tokenURI) return null; // Chặn ngay nếu URI rỗng
  try {
    let url = tokenURI;
    if (tokenURI.startsWith("ipfs://")) {
      // Đảm bảo không bị lỗi 2 dấu gạch chéo
      url = PINATA_GATEWAY.replace(/\/$/, "") + "/" + tokenURI.replace("ipfs://", "");
    }
    console.log("Đang tải Metadata từ:", url); // Log để dễ debug
    
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Lỗi tải Metadata: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("Lỗi fetchMetadata:", err);
    return null; // Trả về null để UI tự động dùng placeholder
  }
};

// Convert IPFS image URL
export const resolveImage = (imageUrl) => {
  if (!imageUrl || imageUrl === "ipfs://" || imageUrl === "ipfs://undefined") return "";
  if (imageUrl.startsWith("ipfs://")) {
    return PINATA_GATEWAY.replace(/\/$/, "") + "/" + imageUrl.replace("ipfs://", "");
  }
  return imageUrl;
};

// Upload file lên Pinata (Đã nâng cấp chống Silent Fail)
export const uploadToPinata = async (file, metadata) => {
  const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
  const pinataSecret = import.meta.env.VITE_PINATA_SECRET;

  if (!pinataApiKey || !pinataSecret) {
    throw new Error("Thiếu cấu hình API Key của Pinata trong file .env!");
  }

  // 1. Upload file ảnh
  const formData = new FormData();
  formData.append("file", file);
  
  const fileRes = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { pinata_api_key: pinataApiKey, pinata_secret_api_key: pinataSecret },
    body: formData,
  });

  // Bắt lỗi ngay nếu Pinata từ chối file
  if (!fileRes.ok) {
    const errorText = await fileRes.text();
    throw new Error(`Pinata từ chối file ảnh: ${errorText}`);
  }

  const fileData = await fileRes.json();
  if (!fileData.IpfsHash) throw new Error("Pinata không trả về mã Hash của ảnh!");
  const imageIPFS = "ipfs://" + fileData.IpfsHash;

  // 2. Upload siêu dữ liệu (JSON)
  const meta = { ...metadata, image: imageIPFS };
  const metaRes = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      pinata_api_key: pinataApiKey,
      pinata_secret_api_key: pinataSecret,
    },
    body: JSON.stringify({ pinataContent: meta }),
  });

  // Bắt lỗi ngay nếu Pinata từ chối JSON
  if (!metaRes.ok) {
    const errorText = await metaRes.text();
    throw new Error(`Pinata từ chối file JSON: ${errorText}`);
  }

  const metaData = await metaRes.json();
  if (!metaData.IpfsHash) throw new Error("Pinata không trả về mã Hash của JSON!");
  
  return "ipfs://" + metaData.IpfsHash;
};

export const formatMatic = (wei) => {
  try {
    return parseFloat(ethers.formatEther(wei)).toFixed(4);
  } catch {
    return "0.0000";
  }
};

export const timeAgo = (timestamp) => {
  if (!timestamp || timestamp.toString() === "0") return "Chưa rõ";
  const diff = Date.now() / 1000 - Number(timestamp);
  if (diff < 60) return "Vừa xong";
  if (diff < 3600) return Math.floor(diff / 60) + " phút trước";
  if (diff < 86400) return Math.floor(diff / 3600) + " giờ trước";
  return Math.floor(diff / 86400) + " ngày trước";
};
