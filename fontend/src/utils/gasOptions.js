import { ethers } from "ethers";

export const gasOptions = {
  maxFeePerGas: ethers.parseUnits("50", "gwei"),
  maxPriorityFeePerGas: ethers.parseUnits("30", "gwei"),
};
