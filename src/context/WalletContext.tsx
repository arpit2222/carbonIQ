import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type WalletContextValue = {
  walletAddress: string | null;
  setWalletAddress: (address: string | null) => void;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(() => {
    return localStorage.getItem('carboniq_wallet') || null;
  });

  useEffect(() => {
    if (walletAddress) {
      localStorage.setItem('carboniq_wallet', walletAddress);
    } else {
      localStorage.removeItem('carboniq_wallet');
    }
  }, [walletAddress]);

  const value = useMemo(() => ({ walletAddress, setWalletAddress }), [walletAddress]);

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
