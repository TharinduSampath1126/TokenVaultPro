import hre from "hardhat";
import * as fs from "fs";

async function main() {
  const { ethers, network } = hre;

  const Vault = await ethers.getContractFactory("TokenVaultPro");
  const vault = await Vault.deploy();
  await vault.waitForDeployment();

  const contractAddress = vault.target;
  console.log("Vault deployed to:", contractAddress);

  // Save deployment info to deployment.txt
  const deploymentText = `TokenVaultPro Deployment Information
=====================================
Contract Address: ${contractAddress}
Network: ${network.name}
Chain ID: ${network.config.chainId}
Deployed At: ${new Date().toISOString()}
=====================================

Etherscan Link: https://sepolia.etherscan.io/address/${contractAddress}
`;

  fs.writeFileSync("deployment.txt", deploymentText);
  console.log("Deployment info saved to deployment.txt");
}

main();
