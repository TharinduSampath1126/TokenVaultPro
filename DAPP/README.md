# TokenVaultPro DApp

A React frontend for the TokenVaultPro smart contract deployed on Sepolia Testnet.

## Features

- 🔐 MetaMask wallet connection
- 🌐 Network detection with Sepolia enforcement
- 💰 Display user's personal deposited balance
- 📊 Display total contract balance
- 💳 Deposit ETH (max 1 ETH per transaction)
- 🔓 Withdraw your own deposited balance
- 🚨 Emergency drain (owner only)
- ⏳ Loading states during transactions
- 🔄 Auto-refresh balances after transactions

## Prerequisites

- Node.js >= 18.0.0
- MetaMask browser extension
- Sepolia testnet ETH (get from faucets)

## Installation

```bash
npm install
```

## Configuration

1. Deploy the TokenVaultPro contract to Sepolia using the contract project
2. Copy the deployed contract address
3. Update `src/contracts/TokenVaultPro.js` with your contract address:

```javascript
export const CONTRACT_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
```

## Development

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

## Usage

1. Connect your MetaMask wallet
2. Switch to Sepolia Testnet if not already connected
3. Deposit ETH (up to 1 ETH per transaction)
4. View your deposited balance
5. Withdraw your balance when needed

## Technical Stack

- React 18
- ethers.js v6
- Vite
- CSS3 with CSS Variables

## Project Structure

```
src/
├── App.jsx          # Main application component
├── App.css          # Application styles
├── main.jsx         # React entry point
├── components/      # React components
│   ├── WalletConnect.jsx
│   ├── NetworkStatus.jsx
│   ├── BalanceDisplay.jsx
│   ├── DepositForm.jsx
│   ├── WithdrawButton.jsx
│   ├── EmergencyDrain.jsx
│   ├── LoadingSpinner.jsx
│   └── ErrorMessage.jsx
├── context/         # React context
│   └── Web3Context.jsx
└── contracts/       # Contract ABI and address
    └── TokenVaultPro.js
```

## License

MIT
