import { useWeb3 } from '../context/Web3Context';

function BalanceDisplay() {
  const { userBalance, contractBalance, account, refreshBalances, isLoading } = useWeb3();

  if (!account) {
    return null;
  }

  return (
    <div className="balance-display">
      <div className="balance-card user-balance">
        <h3>Your Deposited Balance</h3>
        <p className="balance-amount">{parseFloat(userBalance).toFixed(6)} ETH</p>
      </div>
      
      <div className="balance-card contract-balance">
        <h3>Total Contract Balance</h3>
        <p className="balance-amount">{parseFloat(contractBalance).toFixed(6)} ETH</p>
      </div>
      
      <button 
        className="refresh-btn"
        onClick={() => refreshBalances()}
        disabled={isLoading}
      >
        🔄 Refresh Balances
      </button>
    </div>
  );
}

export default BalanceDisplay;
