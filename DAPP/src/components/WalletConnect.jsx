import { useWeb3 } from '../context/Web3Context';

function WalletConnect() {
  const { account, connectWallet, isLoading } = useWeb3();

  // Format address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (account) {
    return (
      <div className="wallet-connected">
        <p>Connected address: </p>
        <span className="wallet-indicator"></span>
        <span className="wallet-address">{formatAddress(account)}</span>
      </div>
    );
  }

  return (
    
    <button 
      className="connect-wallet-btn" 
      onClick={connectWallet}
      disabled={isLoading}
    >
        
      {isLoading ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
}

export default WalletConnect;
