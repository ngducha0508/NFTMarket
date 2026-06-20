// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MyNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    // Royalty info per token
    struct RoyaltyInfo {
        address creator;
        uint96 royaltyPercent; // basis points: 500 = 5%
    }
    mapping(uint256 => RoyaltyInfo) public royalties;

    event NFTMinted(uint256 indexed tokenId, address indexed creator, string tokenURI, uint96 royaltyPercent);

    constructor(address initialOwner)
        ERC721("DApp Do An", "DDA")
        Ownable(initialOwner)
    {}

    function mintNFT(
        address recipient,
        string memory tokenURI,
        uint96 royaltyPercent
    ) public returns (uint256) {
        require(royaltyPercent <= 1000, "Royalty max 10%");
        uint256 tokenId = _nextTokenId++;
        _mint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI);
        royalties[tokenId] = RoyaltyInfo({ creator: msg.sender, royaltyPercent: royaltyPercent });
        emit NFTMinted(tokenId, msg.sender, tokenURI, royaltyPercent);
        return tokenId;
    }

    function getRoyalty(uint256 tokenId) external view returns (address creator, uint96 percent) {
        RoyaltyInfo memory r = royalties[tokenId];
        return (r.creator, r.royaltyPercent);
    }

    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }
}
