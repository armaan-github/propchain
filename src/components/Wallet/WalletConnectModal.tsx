import React from 'react';
import { Wallet, X, AlertCircle, ExternalLink } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({ isOpen, onClose }) => {
  const { connectWallet, isConnecting, error, walletAddress } = useWallet();

  if (!isOpen) return null;

  const truncateAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const metaMaskInstalled = typeof window !== 'undefined' && window.ethereum?.isMetaMask;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 mx-4 mt-80  relative transform transition-all duration-300 scale-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Connect Wallet</h3>
          <p className="text-gray-600 mt-1">
            Connect with one of the available wallet providers
          </p>
        </div>

        {walletAddress ? (
          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 mb-6">
            <div className="text-center">
              <p className="text-sm text-emerald-700 font-medium">Wallet Connected</p>
              <p className="text-emerald-900 font-bold mt-2 text-lg">{truncateAddress(walletAddress)}</p>
              <button
                onClick={onClose}
                className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-4 mb-6 flex items-start">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-red-800">{error}</p>
                  {!metaMaskInstalled && (
                    <a
                      href="https://metamask.io/download/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center mt-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      Install MetaMask <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <button
                onClick={() => connectWallet()}
                disabled={isConnecting || !metaMaskInstalled}
                className={`w-full py-3 px-4 bg-white border border-gray-200 rounded-lg flex items-center justify-between transition-all duration-200 ${
                  metaMaskInstalled
                    ? 'hover:border-orange-500 hover:bg-orange-50 hover:shadow-md'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                    alt="MetaMask"
                    className="w-8 h-8 mr-3"
                  />
                  <span className="font-medium">MetaMask</span>
                </div>
                {isConnecting && (
                  <div className="w-5 h-5 border-2 border-gray-200 border-t-orange-500 rounded-full animate-spin"></div>
                )}
              </button>

              {/* Additional wallet options could be added here in the future */}
            </div>

            {!metaMaskInstalled && (
              <div className="mt-6 text-sm text-gray-600 text-center">
                MetaMask not detected.{' '}
                <a
                  href="https://metamask.io/download/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Install MetaMask
                </a>
              </div>
            )}
          </>
        )}

        <div className="mt-6 text-center text-xs text-gray-500">
          By connecting your wallet, you agree to our Terms of Service and Privacy Policy.
        </div>
      </div>
    </div>
  );
};