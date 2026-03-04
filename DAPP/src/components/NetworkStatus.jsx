import { useWeb3 } from '../context/Web3Context';

function NetworkStatus() {
  const { chainId, networkName, isCorrectNetwork, switchToSepolia, isLoading } = useWeb3();

  return (
    <div className={`network-status ${isCorrectNetwork ? 'correct' : 'incorrect'}`}>
      <div className="network-info">
        <span className="network-label">Network:</span>
        <span className="network-name">{networkName || 'Not Connected'}</span>
        {chainId && <span className="chain-id">Chain ID: {chainId}</span>}
      </div>
      
      {!isCorrectNetwork && chainId && (
        <div className="network-warning">
          <p>⚠️ Please switch to Sepolia Testnet to use this dApp</p>
          <button 
            className="switch-network-btn"
            onClick={switchToSepolia}
            disabled={isLoading}
          >
            Switch to Sepolia
          </button>
        </div>
      )}
    </div>
  );
}

export default NetworkStatus;
