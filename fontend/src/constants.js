// Cập nhật sau khi deploy
export const NFT_ADDRESS = "0xb61A4d0583539Aa004CF398C842FD78bFF238edE";
export const MARKETPLACE_ADDRESS = "0x89DBE0555aa845BC6f3FfF2e2806fC11D20c5E9d";

export const AMOY_CHAIN_ID = "0x13882";
export const AMOY_RPC = "https://polygon-amoy.drpc.org";

export const NFT_ABI = [
  "function mintNFT(address recipient, string memory tokenURI, uint96 royaltyPercent) public returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function balanceOf(address owner) public view returns (uint256)",
  "function totalSupply() external view returns (uint256)",
  "function getRoyalty(uint256 tokenId) external view returns (address creator, uint96 percent)",
  "function approve(address to, uint256 tokenId) public",
  "function setApprovalForAll(address operator, bool approved) public",
  "function isApprovedForAll(address owner, address operator) public view returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event NFTMinted(uint256 indexed tokenId, address indexed creator, string tokenURI, uint96 royaltyPercent)",
];

export const MARKETPLACE_ABI = [
  "function listNFT(uint256 tokenId, uint256 price) external",
  "function buyNFT(uint256 tokenId) external payable",
  "function unlistNFT(uint256 tokenId) external",
  "function updatePrice(uint256 tokenId, uint256 newPrice) external",
  "function getListing(uint256 tokenId) external view returns (tuple(uint256 tokenId, address seller, uint256 price, bool active, uint256 listedAt))",
  "function getActiveListings() external view returns (tuple(uint256 tokenId, address seller, uint256 price, bool active, uint256 listedAt)[])",
  "function platformFeePercent() external view returns (uint96)",
  "event Listed(uint256 indexed tokenId, address indexed seller, uint256 price)",
  "event Sale(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)",
  "event Unlisted(uint256 indexed tokenId, address indexed seller)",
];

export const PINATA_GATEWAY = "https://tomato-fantastic-anteater-822.mypinata.cloud/ipfs/";
