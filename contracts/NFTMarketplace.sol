// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./MyNFT.sol";

contract NFTMarketplace is ReentrancyGuard, Ownable {
    // Platform fee: 2.5%
    uint96 public platformFeePercent = 250;
    address public feeRecipient;

    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;       // in wei
        bool active;
        uint256 listedAt;
    }

    MyNFT public nftContract;
    mapping(uint256 => Listing) public listings;
    uint256[] public activeListingIds;

    event Listed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event Sale(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price);
    event Unlisted(uint256 indexed tokenId, address indexed seller);
    event PriceUpdated(uint256 indexed tokenId, uint256 newPrice);

    constructor(address _nftContract, address initialOwner) Ownable(initialOwner) {
        nftContract = MyNFT(_nftContract);
        feeRecipient = initialOwner;
    }

    // ===== LIST NFT =====
    function listNFT(uint256 tokenId, uint256 price) external nonReentrant {
        require(price > 0, "Price must be > 0");
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(
            nftContract.getApproved(tokenId) == address(this) ||
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );
        require(!listings[tokenId].active, "Already listed");

        listings[tokenId] = Listing({
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            active: true,
            listedAt: block.timestamp
        });
        activeListingIds.push(tokenId);

        emit Listed(tokenId, msg.sender, price);
    }

    // ===== BUY NFT =====
    function buyNFT(uint256 tokenId) external payable nonReentrant {
        Listing storage listing = listings[tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");
        require(msg.sender != listing.seller, "Seller cannot buy own NFT");

        address seller = listing.seller;
        uint256 price = listing.price;

        // Mark inactive before transfer (reentrancy guard)
        listing.active = false;
        _removeFromActiveListings(tokenId);

        // Calculate fees
        uint256 platformFee = (price * platformFeePercent) / 10000;
        (address creator, uint96 royaltyPercent) = nftContract.getRoyalty(tokenId);
        uint256 royaltyFee = (price * royaltyPercent) / 10000;
        uint256 sellerAmount = price - platformFee - royaltyFee;

        // Transfer NFT
        nftContract.safeTransferFrom(seller, msg.sender, tokenId);

        // Pay platform
        if (platformFee > 0) {
            payable(feeRecipient).transfer(platformFee);
        }
        // Pay royalty to creator (if not seller)
        if (royaltyFee > 0 && creator != seller) {
            payable(creator).transfer(royaltyFee);
        } else if (royaltyFee > 0) {
            sellerAmount += royaltyFee;
        }
        // Pay seller
        payable(seller).transfer(sellerAmount);

        // Refund excess
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }

        emit Sale(tokenId, seller, msg.sender, price);
    }

    // ===== UNLIST NFT =====
    function unlistNFT(uint256 tokenId) external nonReentrant {
        Listing storage listing = listings[tokenId];
        require(listing.active, "Not listed");
        require(listing.seller == msg.sender || owner() == msg.sender, "Not authorized");

        listing.active = false;
        _removeFromActiveListings(tokenId);

        emit Unlisted(tokenId, msg.sender);
    }

    // ===== UPDATE PRICE =====
    function updatePrice(uint256 tokenId, uint256 newPrice) external {
        Listing storage listing = listings[tokenId];
        require(listing.active, "Not listed");
        require(listing.seller == msg.sender, "Not seller");
        require(newPrice > 0, "Price must be > 0");

        listing.price = newPrice;
        emit PriceUpdated(tokenId, newPrice);
    }

    // ===== VIEWS =====
    function getListing(uint256 tokenId) external view returns (Listing memory) {
        return listings[tokenId];
    }

    function getActiveListings() external view returns (Listing[] memory) {
        Listing[] memory result = new Listing[](activeListingIds.length);
        for (uint256 i = 0; i < activeListingIds.length; i++) {
            result[i] = listings[activeListingIds[i]];
        }
        return result;
    }

    function getActiveListingCount() external view returns (uint256) {
        return activeListingIds.length;
    }

    // ===== INTERNAL =====
    function _removeFromActiveListings(uint256 tokenId) internal {
        for (uint256 i = 0; i < activeListingIds.length; i++) {
            if (activeListingIds[i] == tokenId) {
                activeListingIds[i] = activeListingIds[activeListingIds.length - 1];
                activeListingIds.pop();
                break;
            }
        }
    }

    // ===== ADMIN =====
    function setPlatformFee(uint96 newFee) external onlyOwner {
        require(newFee <= 500, "Max 5%");
        platformFeePercent = newFee;
    }

    function setFeeRecipient(address newRecipient) external onlyOwner {
        feeRecipient = newRecipient;
    }
}
