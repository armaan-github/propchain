import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (request: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}

interface WalletContextType {
  walletAddress: string | null;
  walletConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const WalletContext = createContext<WalletContextType>({
  walletAddress: null,
  walletConnected: false,
  isConnecting: false,
  error: null,
  connectWallet: async () => {},
  disconnectWallet: () => {},
  isModalOpen: false,
  openModal: () => {},
  closeModal: () => {}
});

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletConnected, setWalletConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const isMetaMaskInstalled = typeof window !== 'undefined' && window.ethereum?.isMetaMask;
  // Initiates connection to MetaMask wallet - handles permissions, errors, and state updates
  const connectWallet = async (): Promise<void> => {
    setIsConnecting(true);
    setError(null);

    try {
      if (!isMetaMaskInstalled) {
        throw new Error('MetaMask is not installed');
      }
      const accounts = await window.ethereum!.request({ 
        method: 'eth_requestAccounts' 
      });

      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setWalletConnected(true);
        localStorage.setItem('walletConnected', 'true');
        localStorage.setItem('walletAddress', accounts[0]);
      } else {
        throw new Error('No accounts found');
      }
    } catch (err: any) {
      if (err.code === 4001) {
        setError('You rejected the connection request');
      } else if (err.message === 'MetaMask is not installed') {
        setError('Please install MetaMask extension');
      } else {
        setError(err.message || 'Failed to connect to wallet');
      }
      console.error(err);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = (): void => {
    setWalletAddress(null);
    setWalletConnected(false);
    localStorage.removeItem('walletConnected');
    localStorage.removeItem('walletAddress');
  };

  // Restore connection from localStorage if available
  // Important for persisting user session across page refreshes
  useEffect(() => {
    const checkConnection = async () => {
      const savedWalletConnected = localStorage.getItem('walletConnected') === 'true';
      const savedWalletAddress = localStorage.getItem('walletAddress');

      if (savedWalletConnected && savedWalletAddress && isMetaMaskInstalled) {
        try {
          const accounts = await window.ethereum!.request({ 
            method: 'eth_accounts' 
          });
          
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0]);
            setWalletConnected(true);
          } else {
            disconnectWallet();
          }
        } catch (err) {
          console.error('Failed to restore wallet connection:', err);
          disconnectWallet();
        }
      }
    };

    checkConnection();
  }, []);

  // Listen for account changes in MetaMask
  // This handles cases where users switch accounts or disconnect via the extension itself
  useEffect(() => {
    if (!isMetaMaskInstalled) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== walletAddress) {
        setWalletAddress(accounts[0]);
        localStorage.setItem('walletAddress', accounts[0]);
      }
    };

    window.ethereum!.on('accountsChanged', handleAccountsChanged);

    return () => {
      window.ethereum!.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, [walletAddress]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const value = {
    walletAddress,
    walletConnected,
    isConnecting,
    error,
    connectWallet,
    disconnectWallet,
    isModalOpen,
    openModal,
    closeModal
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  return useContext(WalletContext);
};