import { useWeb3 } from '../context/Web3Context';

function ErrorMessage() {
  const { error, clearError } = useWeb3();

  if (!error) {
    return null;
  }

  return (
    <div className="error-message">
      <span className="error-icon">❌</span>
      <span className="error-text">{error}</span>
      <button className="error-close" onClick={clearError}>×</button>
    </div>
  );
}

export default ErrorMessage;
