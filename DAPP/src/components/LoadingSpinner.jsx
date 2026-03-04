function LoadingSpinner() {
  return (
    <div className="loading-overlay">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Transaction Pending...</p>
        <p className="loading-subtext">Please confirm in MetaMask and wait for blockchain confirmation</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;
