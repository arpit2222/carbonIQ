import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useEffect } from 'react';
import { updateContext } from '../utils/contextEngine';
import { useWallet } from '../context/WalletContext';
import { useAccount } from 'wagmi';

export function WalletLogin() {
  const { setWalletAddress } = useWallet();
  const { address, isConnected } = useAccount();

  useEffect(() => {
    if (isConnected && address) {
      const current = localStorage.getItem('carboniq_wallet');
      setWalletAddress(address);
      const existing = current ? JSON.parse(localStorage.getItem(`carboniq_ctx_${address}`) || 'null') : null;
      const sessionCount = (existing?.sessionCount || 0) + 1;
      updateContext(address, { sessionCount });
    } else {
      setWalletAddress(null);
    }
  }, [address, isConnected, setWalletAddress]);

  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openChainModal, mounted }) => {
        const ready = mounted;
        const connected = ready && account && chain;
        const address = account?.address || '';
        return (
          <div>
            {!connected ? (
              <button
                type="button"
                onClick={openConnectModal}
                className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#071009] transition hover:bg-emerald-400"
              >
                Connect Wallet
              </button>
            ) : (
              <button
                type="button"
                onClick={openChainModal}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-[#132019] px-4 py-2 text-sm font-medium text-slate-100"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(34,197,94,0.15)]" />
                <span>{`${address.slice(0, 6)}...${address.slice(-4)}`}</span>
              </button>
            )}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
