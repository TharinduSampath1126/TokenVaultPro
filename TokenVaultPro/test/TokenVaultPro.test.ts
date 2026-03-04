import { expect } from "chai";
import { ethers } from "hardhat";
import { TokenVaultPro } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("TokenVaultPro", function () {
  let tokenVaultPro: TokenVaultPro;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;

  const ONE_ETH = ethers.parseEther("1");
  const HALF_ETH = ethers.parseEther("0.5");
  const TWO_ETH = ethers.parseEther("2");

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const TokenVaultProFactory = await ethers.getContractFactory("TokenVaultPro");
    tokenVaultPro = await TokenVaultProFactory.deploy();
    await tokenVaultPro.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await tokenVaultPro.owner()).to.equal(owner.address);
    });

    it("Should have zero initial balance", async function () {
      expect(await tokenVaultPro.getContractBalance()).to.equal(0);
    });

    it("Should have MAX_DEPOSIT set to 1 ETH", async function () {
      expect(await tokenVaultPro.MAX_DEPOSIT()).to.equal(ONE_ETH);
    });
  });

  describe("Deposit", function () {
    it("Should accept deposits up to 1 ETH", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: ONE_ETH });
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(ONE_ETH);
    });

    it("Should accept deposits less than 1 ETH", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(HALF_ETH);
    });

    it("Should reject deposits greater than 1 ETH", async function () {
      await expect(
        tokenVaultPro.connect(user1).deposit({ value: TWO_ETH })
      ).to.be.revertedWithCustomError(tokenVaultPro, "DepositExceedsMaximum");
    });

    it("Should reject zero deposits", async function () {
      await expect(
        tokenVaultPro.connect(user1).deposit({ value: 0 })
      ).to.be.revertedWithCustomError(tokenVaultPro, "WithdrawalAmountZero");
    });

    it("Should emit Deposited event", async function () {
      await expect(tokenVaultPro.connect(user1).deposit({ value: HALF_ETH }))
        .to.emit(tokenVaultPro, "Deposited")
        .withArgs(user1.address, HALF_ETH);
    });

    it("Should track multiple deposits from same user", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(ONE_ETH);
    });

    it("Should track deposits from different users separately", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      await tokenVaultPro.connect(user2).deposit({ value: ONE_ETH });

      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(HALF_ETH);
      expect(await tokenVaultPro.getUserBalance(user2.address)).to.equal(ONE_ETH);
    });

    it("Should update contract balance correctly", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      await tokenVaultPro.connect(user2).deposit({ value: ONE_ETH });

      expect(await tokenVaultPro.getContractBalance()).to.equal(HALF_ETH + ONE_ETH);
    });
  });

  describe("User Withdraw", function () {
    beforeEach(async function () {
      await tokenVaultPro.connect(user1).deposit({ value: ONE_ETH });
    });

    it("Should allow user to withdraw their full balance", async function () {
      await tokenVaultPro.connect(user1).userWithdraw(ONE_ETH);
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(0);
    });

    it("Should allow user to withdraw partial balance", async function () {
      await tokenVaultPro.connect(user1).userWithdraw(HALF_ETH);
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(HALF_ETH);
    });

    it("Should transfer ETH to user", async function () {
      const balanceBefore = await ethers.provider.getBalance(user1.address);
      const tx = await tokenVaultPro.connect(user1).userWithdraw(ONE_ETH);
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(user1.address);

      expect(balanceAfter).to.equal(balanceBefore + ONE_ETH - gasCost);
    });

    it("Should reject withdrawal exceeding user balance", async function () {
      await expect(
        tokenVaultPro.connect(user1).userWithdraw(TWO_ETH)
      ).to.be.revertedWithCustomError(tokenVaultPro, "InsufficientUserBalance");
    });

    it("Should reject zero withdrawal", async function () {
      await expect(
        tokenVaultPro.connect(user1).userWithdraw(0)
      ).to.be.revertedWithCustomError(tokenVaultPro, "WithdrawalAmountZero");
    });

    it("Should reject withdrawal from user with no deposits", async function () {
      await expect(
        tokenVaultPro.connect(user2).userWithdraw(HALF_ETH)
      ).to.be.revertedWithCustomError(tokenVaultPro, "InsufficientUserBalance");
    });

    it("Should emit UserWithdrew event", async function () {
      await expect(tokenVaultPro.connect(user1).userWithdraw(ONE_ETH))
        .to.emit(tokenVaultPro, "UserWithdrew")
        .withArgs(user1.address, ONE_ETH);
    });

    it("Should not affect other users' balances", async function () {
      await tokenVaultPro.connect(user2).deposit({ value: HALF_ETH });
      await tokenVaultPro.connect(user1).userWithdraw(ONE_ETH);

      expect(await tokenVaultPro.getUserBalance(user2.address)).to.equal(HALF_ETH);
    });
  });

  describe("Emergency Drain", function () {
    beforeEach(async function () {
      await tokenVaultPro.connect(user1).deposit({ value: ONE_ETH });
      await tokenVaultPro.connect(user2).deposit({ value: HALF_ETH });
    });

    it("Should allow owner to drain full contract balance", async function () {
      const contractBalance = await tokenVaultPro.getContractBalance();
      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);

      const tx = await tokenVaultPro.connect(owner).emergencyDrain();
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;

      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      expect(ownerBalanceAfter).to.equal(ownerBalanceBefore + contractBalance - gasCost);
    });

    it("Should set contract balance to zero", async function () {
      await tokenVaultPro.connect(owner).emergencyDrain();
      expect(await tokenVaultPro.getContractBalance()).to.equal(0);
    });

    it("Should emit EmergencyDrained event", async function () {
      const contractBalance = await tokenVaultPro.getContractBalance();
      await expect(tokenVaultPro.connect(owner).emergencyDrain())
        .to.emit(tokenVaultPro, "EmergencyDrained")
        .withArgs(owner.address, contractBalance);
    });

    it("Should reject emergency drain from non-owner", async function () {
      await expect(
        tokenVaultPro.connect(user1).emergencyDrain()
      ).to.be.revertedWithCustomError(tokenVaultPro, "OwnableUnauthorizedAccount");
    });
  });

  describe("Receive function", function () {
    it("Should accept direct ETH transfers up to 1 ETH", async function () {
      await user1.sendTransaction({
        to: await tokenVaultPro.getAddress(),
        value: HALF_ETH,
      });
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(HALF_ETH);
    });

    it("Should reject direct ETH transfers exceeding 1 ETH", async function () {
      await expect(
        user1.sendTransaction({
          to: await tokenVaultPro.getAddress(),
          value: TWO_ETH,
        })
      ).to.be.revertedWithCustomError(tokenVaultPro, "DepositExceedsMaximum");
    });

    it("Should emit Deposited event on direct transfer", async function () {
      await expect(
        user1.sendTransaction({
          to: await tokenVaultPro.getAddress(),
          value: HALF_ETH,
        })
      )
        .to.emit(tokenVaultPro, "Deposited")
        .withArgs(user1.address, HALF_ETH);
    });
  });

  describe("View Functions", function () {
    it("Should return correct user balance", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      expect(await tokenVaultPro.getUserBalance(user1.address)).to.equal(HALF_ETH);
    });

    it("Should return zero for users with no deposits", async function () {
      expect(await tokenVaultPro.getUserBalance(user2.address)).to.equal(0);
    });

    it("Should return correct contract balance", async function () {
      await tokenVaultPro.connect(user1).deposit({ value: HALF_ETH });
      await tokenVaultPro.connect(user2).deposit({ value: ONE_ETH });
      expect(await tokenVaultPro.getContractBalance()).to.equal(HALF_ETH + ONE_ETH);
    });
  });
});
