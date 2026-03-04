// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TokenVaultPro
 * @notice A vault contract that allows users to deposit ETH with per-user balance tracking
 * @dev Implements per-user deposits, self-withdrawal, owner emergency drain, and deposit caps
 */
contract TokenVaultPro is Ownable {
    /// @notice Maximum deposit amount per transaction (1 ETH)
    uint256 public constant MAX_DEPOSIT = 1 ether;

    /// @notice Mapping to track each user's deposited balance
    mapping(address => uint256) public userBalances;

    /// @notice Emitted when a user deposits ETH
    /// @param user The address of the depositor
    /// @param amount The amount of ETH deposited
    event Deposited(address indexed user, uint256 amount);

    /// @notice Emitted when a user withdraws their ETH
    /// @param user The address of the withdrawer
    /// @param amount The amount of ETH withdrawn
    event UserWithdrew(address indexed user, uint256 amount);

    /// @notice Emitted when the owner performs an emergency drain
    /// @param owner The address of the owner
    /// @param amount The total amount drained
    event EmergencyDrained(address indexed owner, uint256 amount);

    /// @notice Error thrown when deposit exceeds maximum allowed
    error DepositExceedsMaximum(uint256 attempted, uint256 maximum);

    /// @notice Error thrown when withdrawal amount exceeds user's balance
    error InsufficientUserBalance(uint256 requested, uint256 available);

    /// @notice Error thrown when withdrawal amount is zero
    error WithdrawalAmountZero();

    /// @notice Error thrown when transfer fails
    error TransferFailed();

    /**
     * @notice Contract constructor
     * @dev Sets the deployer as the initial owner
     */
    constructor() Ownable(msg.sender) {}

    /**
     * @notice Deposit ETH into the vault
     * @dev Deposits must not exceed 1 ETH per transaction
     */
    function deposit() external payable {
        if (msg.value > MAX_DEPOSIT) {
            revert DepositExceedsMaximum(msg.value, MAX_DEPOSIT);
        }
        if (msg.value == 0) {
            revert WithdrawalAmountZero();
        }

        // Effects: Update user balance before any external calls
        userBalances[msg.sender] += msg.value;

        emit Deposited(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw a specified amount from the user's deposited balance
     * @dev Follows Checks-Effects-Interactions pattern
     * @param amount The amount of ETH to withdraw (in wei)
     */
    function userWithdraw(uint256 amount) external {
        // Checks
        if (amount == 0) {
            revert WithdrawalAmountZero();
        }
        
        uint256 userBalance = userBalances[msg.sender];
        if (amount > userBalance) {
            revert InsufficientUserBalance(amount, userBalance);
        }

        // Effects: Update state before external call
        userBalances[msg.sender] = userBalance - amount;

        // Interactions: External call last
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) {
            revert TransferFailed();
        }

        emit UserWithdrew(msg.sender, amount);
    }

    /**
     * @notice Emergency function to drain all contract funds to owner
     * @dev Only callable by the contract owner
     */
    function emergencyDrain() external onlyOwner {
        uint256 contractBalance = address(this).balance;
        
        // Interactions: Transfer to owner
        (bool success, ) = payable(owner()).call{value: contractBalance}("");
        if (!success) {
            revert TransferFailed();
        }

        emit EmergencyDrained(owner(), contractBalance);
    }

    /**
     * @notice Get the deposited balance of a specific user
     * @param user The address to query
     * @return The user's deposited balance in wei
     */
    function getUserBalance(address user) external view returns (uint256) {
        return userBalances[user];
    }

    /**
     * @notice Get the total contract balance
     * @return The total ETH held by the contract in wei
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @notice Fallback function to receive ETH via direct transfers
     * @dev Routes to deposit function logic with same restrictions
     */
    receive() external payable {
        if (msg.value > MAX_DEPOSIT) {
            revert DepositExceedsMaximum(msg.value, MAX_DEPOSIT);
        }
        if (msg.value == 0) {
            revert WithdrawalAmountZero();
        }

        userBalances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }
}
