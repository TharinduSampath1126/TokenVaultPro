import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';

function EmergencyDrain() {
  const [showConfirm, setShowConfirm] = useState(false);
  const { emergencyDrain, isOwner, contractBalance, isLoading, isCorrectNetwork, account } = useWeb3();

  const handleDrain = async () => {
    const success = await emergencyDrain();
    if (success) {
      setShowConfirm(false);
    }
  };

  // Only show to owner on correct network
  if (!account || !isCorrectNetwork || !isOwner) {
    return null;
  }

  const hasContractBalance = parseFloat(contractBalance) > 0;

  return (
    <div className="emergency-drain-section">
      <h3>🚨 Owner Emergency Controls</h3>
      
      {!showConfirm ? (
        <button 
          className="emergency-btn"
          onClick={() => setShowConfirm(true)}
          disabled={isLoading || !hasContractBalance}
        >
          Emergency Drain
        </button>
      ) : (
        <div className="confirm-dialog">
          <p className="warning-text">
            ⚠️ This will transfer ALL contract funds ({parseFloat(contractBalance).toFixed(6)} ETH) to your wallet.
            This action cannot be undone!
          </p>
          <div className="confirm-buttons">
            <button 
              className="confirm-btn danger"
              onClick={handleDrain}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Confirm Drain'}
            </button>
            <button 
              className="confirm-btn cancel"
              onClick={() => setShowConfirm(false)}
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      
      {!hasContractBalance && (
        <p className="form-note">No funds in contract to drain</p>
      )}
    </div>
  );
}

export default EmergencyDrain;
