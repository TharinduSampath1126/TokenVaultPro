import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';

function DepositForm() {
  const [amount, setAmount] = useState('');
  const [validationError, setValidationError] = useState('');
  const { deposit, isLoading, isCorrectNetwork, account } = useWeb3();

  const validateAmount = (value) => {
    setValidationError('');
    
    if (value === '') {
      return true;
    }

    const numValue = parseFloat(value);
    
    if (isNaN(numValue)) {
      setValidationError('Please enter a valid number');
      return false;
    }
    
    if (numValue <= 0) {
      setValidationError('Amount must be greater than 0');
      return false;
    }
    
    if (numValue > 1) {
      setValidationError('Maximum deposit is 1 ETH per transaction');
      return false;
    }
    
    return true;
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setAmount(value);
    validateAmount(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateAmount(amount)) {
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setValidationError('Please enter an amount');
      return;
    }

    const success = await deposit(amount);
    if (success) {
      setAmount('');
      setValidationError('');
    }
  };

  if (!account || !isCorrectNetwork) {
    return null;
  }

  return (
    <div className="deposit-form">
      <h3>Deposit ETH</h3>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            type="number"
            step="0.0001"
            min="0"
            max="1"
            placeholder="Amount in ETH (max 1)"
            value={amount}
            onChange={handleAmountChange}
            disabled={isLoading}
          />
          <span className="input-suffix">ETH</span>
        </div>
        
        {validationError && (
          <p className="validation-error">{validationError}</p>
        )}
        
        <button 
          type="submit" 
          className="deposit-btn"
          disabled={isLoading || !!validationError || !amount}
        >
          {isLoading ? 'Processing...' : 'Deposit'}
        </button>
      </form>
      
      <p className="form-note">Maximum deposit: 1 ETH per transaction</p>
    </div>
  );
}

export default DepositForm;
