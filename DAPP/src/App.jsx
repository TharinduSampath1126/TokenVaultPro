import { useWeb3 } from './context/Web3Context';
import WalletConnect from './components/WalletConnect';
import NetworkStatus from './components/NetworkStatus';
import BalanceDisplay from './components/BalanceDisplay';
import DepositForm from './components/DepositForm';
import WithdrawButton from './components/WithdrawButton';
import EmergencyDrain from './components/EmergencyDrain';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';

function App() {
  const { account, isCorrectNetwork, isLoading } = useWeb3();

  return (
    <div className="app">
      {isLoading && <LoadingSpinner />}
      
      <header className="app-header">
        <h1>TokenVaultPro</h1>
        <p className="subtitle">Secure ETH Vault with Per-User Balance Tracking</p>
        <WalletConnect />
      </header>

      <main className="app-main">
        <ErrorMessage />
        <NetworkStatus />

        {!account && (
          <div className="connect-prompt">
            <h2>Welcome to TokenVaultPro</h2>
            <p>Connect your MetaMask wallet to get started</p>
            <ul className="features-list">
              <li> Track your personal deposits</li>
              <li> Deposit up to 1 ETH per transaction</li>
              <li> Withdraw your funds anytime</li>
              <li> Secure smart contract on Sepolia</li>
            </ul>
          </div>
        )}

        {account && !isCorrectNetwork && (
          <div className="wrong-network-message">
            <h2>⚠️ Wrong Network</h2>
            <p>Please switch to Sepolia Testnet to interact with TokenVaultPro</p>
          </div>
        )}

        {account && isCorrectNetwork && (
          <div className="vault-interface">
            <BalanceDisplay />
            
            <div className="actions-grid">
              <DepositForm />
              <WithdrawButton />
            </div>

            <EmergencyDrain />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>TokenVaultPro © 2024 | Deployed on Sepolia Testnet</p>
      </footer>
    </div>
  );
}

export default App;
