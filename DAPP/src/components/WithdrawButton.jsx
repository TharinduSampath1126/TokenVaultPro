import { useWeb3 } from '../context/Web3Context';

function WithdrawButton() {
  const { withdraw, userBalance, isLoading, isCorrectNetwork, account } = useWeb3();

  const handleWithdraw = async () => {
    if (parseFloat(userBalance) <= 0) {
      return;
    }
    await withdraw(userBalance);
  };

  if (!account || !isCorrectNetwork) {
    return null;
  }

  const hasBalance = parseFloat(userBalance) > 0;

  return (
    <div className="withdraw-section">
      <h3>Withdraw Your Balance</h3>
      <button 
        className="withdraw-btn"
        onClick={handleWithdraw}
        disabled={isLoading || !hasBalance}
      >
        {isLoading 
          ? 'Processing...' 
          : hasBalance 
            ? `Withdraw My Balance (${parseFloat(userBalance).toFixed(6)} ETH)`
            : 'No Balance to Withdraw'
        }
      </button>
      
      {!hasBalance && (
        <p className="form-note">You have no deposited balance to withdraw</p>
      )}
    </div>
  );
}

export default WithdrawButton;
