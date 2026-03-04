# TokenVaultPro Smart Contract

A DeFi vault smart contract with per-user balance tracking, self-withdrawal, owner emergency drain, and deposit caps.

## Features

- **Per-user balance tracking**: Users can see how much ETH they have deposited
- **Self-withdrawal**: Users can withdraw only their own deposited ETH
- **Owner emergency drain**: Owner can withdraw the full contract balance in emergencies
- **Deposit cap**: No single deposit can exceed 1 ETH
- **Events**: Deposited, UserWithdrew, EmergencyDrained

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- MetaMask wallet with Sepolia testnet ETH

## Installation

```bash
npm install
```

## Configuration

1. Copy the environment example file:
```bash
cp .env.example .env
```

2. Edit `.env` with your values:
- `SEPOLIA_RPC_URL`: Your Sepolia RPC endpoint (from Infura, Alchemy, etc.)
- `PRIVATE_KEY`: Your wallet private key (without 0x prefix)

## Commands

### Compile contracts
```bash
npm run compile
```

### Run tests
```bash
npm run test
```

### Deploy to Sepolia
```bash
# npm run deploy:sepolia
npx hardhat run scripts/deploy.ts --network sepolia
```

### Verify on Etherscan
The deployment script automatically verifies the contract. To manually verify:
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## Contract Functions

### User Functions

- `deposit()`: Deposit ETH (max 1 ETH per transaction)
- `userWithdraw(uint256 amount)`: Withdraw your deposited ETH
- `getUserBalance(address user)`: Get a user's deposited balance
- `getContractBalance()`: Get the total contract balance

### Owner Functions

- `emergencyDrain()`: Withdraw all ETH from the contract (owner only)

## Security

- Follows Checks-Effects-Interactions pattern
- Uses OpenZeppelin's Ownable for access control
- Custom errors for gas-efficient reverts
- Comprehensive test coverage

## License

MIT
