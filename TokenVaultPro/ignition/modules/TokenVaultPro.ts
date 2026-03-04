// Ignition module for TokenVaultPro
// This file is a placeholder for Hardhat Ignition deployment
// The main deployment is handled via scripts/deploy.ts

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const TokenVaultProModule = buildModule("TokenVaultProModule", (m) => {
  const tokenVaultPro = m.contract("TokenVaultPro");

  return { tokenVaultPro };
});

export default TokenVaultProModule;
