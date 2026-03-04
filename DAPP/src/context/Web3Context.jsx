import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../contracts/TokenVaultPro';

// Sepolia Chain ID
const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_ID_HEX = '0xaa36a7';

const Web3Context = createContext(null);

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [networkName, setNetworkName] = useState('');
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [userBalance, setUserBalance] = useState('0');
  const [contractBalance, setContractBalance] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get network name from chain ID
  const getNetworkName = (chainId) => {
    const networks = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
      31337: 'Hardhat Local',
    };
    return networks[chainId] || `Unknown Network (${chainId})`;
  };

  // Initialize provider and check for existing connection
  useEffect(() => {
    const init = async () => {
      if (typeof window.ethereum !== 'undefined') {
        const web3Provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(web3Provider);

        // Check if already connected
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await connectWallet();
        }

        // Get current chain
        const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
        const currentChainId = parseInt(chainIdHex, 16);
        setChainId(currentChainId);
        setNetworkName(getNetworkName(currentChainId));
        setIsCorrectNetwork(currentChainId === SEPOLIA_CHAIN_ID);
      }
    };

    init();
  }, []);

  // Listen for account and chain changes
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = async (accounts) => {
        if (accounts.length === 0) {
          // User disconnected
          setAccount(null);
          setSigner(null);
          setContract(null);
          setIsOwner(false);
          setUserBalance('0');
        } else {
          setAccount(accounts[0]);
          if (provider) {
            const newSigner = await provider.getSigner();
            setSigner(newSigner);
            if (isCorrectNetwork) {
              const newContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, newSigner);
              setContract(newContract);
              await checkOwnership(newContract, accounts[0]);
              await refreshBalances(newContract, accounts[0]);
            }
          }
        }
      };

      const handleChainChanged = (chainIdHex) => {
        const newChainId = parseInt(chainIdHex, 16);
        setChainId(newChainId);
        setNetworkName(getNetworkName(newChainId));
        setIsCorrectNetwork(newChainId === SEPOLIA_CHAIN_ID);
        // Reload page on chain change for clean state
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [provider, isCorrectNetwork]);

  // Check if connected account is the contract owner
  const checkOwnership = async (contractInstance, userAddress) => {
    try {
      const ownerAddress = await contractInstance.owner();
      setIsOwner(ownerAddress.toLowerCase() === userAddress.toLowerCase());
    } catch (err) {
      console.error('Error checking ownership:', err);
      setIsOwner(false);
    }
  };

  // Refresh balances
  const refreshBalances = useCallback(async (contractInstance = contract, userAddress = account) => {
    if (!contractInstance || !userAddress) return;

    try {
      const userBal = await contractInstance.getUserBalance(userAddress);
      const contractBal = await contractInstance.getContractBalance();
      
      setUserBalance(ethers.formatEther(userBal));
      setContractBalance(ethers.formatEther(contractBal));
    } catch (err) {
      console.error('Error refreshing balances:', err);
    }
  }, [contract, account]);

  // Connect wallet
  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not installed. Please install MetaMask to use this dApp.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Request account access
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAccount = accounts[0];
      setAccount(userAccount);

      // Get provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(web3Provider);
      
      const web3Signer = await web3Provider.getSigner();
      setSigner(web3Signer);

      // Get chain info
      const network = await web3Provider.getNetwork();
      const currentChainId = Number(network.chainId);
      setChainId(currentChainId);
      setNetworkName(getNetworkName(currentChainId));
      
      const correctNetwork = currentChainId === SEPOLIA_CHAIN_ID;
      setIsCorrectNetwork(correctNetwork);

      // Initialize contract if on correct network
      if (correctNetwork) {
        const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer);
        setContract(contractInstance);
        await checkOwnership(contractInstance, userAccount);
        await refreshBalances(contractInstance, userAccount);
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  };

  // Switch to Sepolia network
  const switchToSepolia = async () => {
    if (typeof window.ethereum === 'undefined') return;

    try {
      setIsLoading(true);
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (switchError) {
      // If Sepolia is not added to MetaMask, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: 'Sepolia Testnet',
                nativeCurrency: {
                  name: 'SepoliaETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://sepolia.infura.io/v3/'],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
        } catch (addError) {
          console.error('Error adding Sepolia network:', addError);
          setError('Failed to add Sepolia network to MetaMask');
        }
      } else {
        console.error('Error switching network:', switchError);
        setError('Failed to switch to Sepolia network');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Deposit ETH
  const deposit = async (amountInEth) => {
    if (!contract || !signer) {
      setError('Please connect your wallet first');
      return false;
    }

    const amountFloat = parseFloat(amountInEth);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    if (amountFloat > 1) {
      setError('Maximum deposit is 1 ETH per transaction');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      const amountInWei = ethers.parseEther(amountInEth.toString());
      const tx = await contract.deposit({ value: amountInWei });
      
      // Wait for transaction confirmation
      await tx.wait();
      
      // Refresh balances after successful transaction
      await refreshBalances();
      
      return true;
    } catch (err) {
      console.error('Error depositing:', err);
      const errorMessage = err.reason || err.message || 'Deposit failed';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Withdraw user balance
  const withdraw = async (amountInEth) => {
    if (!contract || !signer) {
      setError('Please connect your wallet first');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      const amountInWei = ethers.parseEther(amountInEth.toString());
      const tx = await contract.userWithdraw(amountInWei);
      
      // Wait for transaction confirmation
      await tx.wait();
      
      // Refresh balances after successful transaction
      await refreshBalances();
      
      return true;
    } catch (err) {
      console.error('Error withdrawing:', err);
      const errorMessage = err.reason || err.message || 'Withdrawal failed';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Emergency drain (owner only)
  const emergencyDrain = async () => {
    if (!contract || !signer || !isOwner) {
      setError('Only the contract owner can perform emergency drain');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      const tx = await contract.emergencyDrain();
      
      // Wait for transaction confirmation
      await tx.wait();
      
      // Refresh balances after successful transaction
      await refreshBalances();
      
      return true;
    } catch (err) {
      console.error('Error in emergency drain:', err);
      const errorMessage = err.reason || err.message || 'Emergency drain failed';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Clear error
  const clearError = () => setError(null);

  const value = {
    account,
    provider,
    signer,
    contract,
    chainId,
    networkName,
    isCorrectNetwork,
    isOwner,
    userBalance,
    contractBalance,
    isLoading,
    error,
    connectWallet,
    switchToSepolia,
    deposit,
    withdraw,
    emergencyDrain,
    refreshBalances,
    clearError,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}
