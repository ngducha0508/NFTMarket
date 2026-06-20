import hre from "hardhat";
import fs from "fs";

async function main() {
  const connection = await hre.network.connect("amoy");
  const ethers = connection.ethers;
  const [deployer] = await ethers.getSigners();

  console.log("Deploying với tài khoản:", deployer.address);

  // ===== Deploy MyNFT =====
  console.log("1. Deploying MyNFT...");
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const nft = await MyNFT.deploy(deployer.address);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("✅ MyNFT deployed:", nftAddress);

  // ===== Deploy NFTMarketplace =====
  console.log("\n2. Deploying NFTMarketplace...");
  const NFTMarketplace = await ethers.getContractFactory("NFTMarketplace");
  const marketplace = await NFTMarketplace.deploy(nftAddress, deployer.address);
  await marketplace.waitForDeployment();
  const mpAddress = await marketplace.getAddress();
  console.log("✅ NFTMarketplace deployed:", mpAddress);

  // ===== Lưu địa chỉ =====
  const addresses = {
    network: "amoy",
    deployer: deployer.address,
    MyNFT: nftAddress,
    NFTMarketplace: mpAddress,
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync("./deployed-addresses.json", JSON.stringify(addresses, null, 2));

  console.log("\n📄 Đã lưu vào deployed-addresses.json");
  console.log("🔗 MyNFT:", `https://amoy.polygonscan.com/address/${nftAddress}`);
  console.log("🔗 Marketplace:", `https://amoy.polygonscan.com/address/${mpAddress}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
