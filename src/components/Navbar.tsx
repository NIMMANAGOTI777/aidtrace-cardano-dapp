'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { cardanoService } from '../services/cardano';

export default function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    wallet,
    connectCardanoWallet,
    disconnectCardanoWallet,
    switchUserRole,
    isLoading
  } = useApp();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [connectingWalletName, setConnectingWalletName] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const walletsList = cardanoService.getAvailableWallets();

  const handleConnectWallet = async (name: string) => {
    setConnectingWalletName(name);
    const success = await connectCardanoWallet(name);
    if (success) {
      setShowWalletModal(false);
    }
    setConnectingWalletName(null);
  };

  const navLinks = [
    { href: '/campaigns', label: 'Explore Campaigns' },
    { href: '/transparency', label: 'Transparency' },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-surface/80 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
        <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto h-20">
          
          {/* Logo Section */}
          <Link href="/" className="flex flex-col group">
            <span className="text-2xl font-extrabold tracking-tight text-primary flex items-center gap-1.5 font-sans">
              Aid<span className="text-secondary-container">Trace</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed border border-primary/20 flex items-center gap-1 font-label-mono">
                Cardano Verified
              </span>
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${
                pathname === '/'
                  ? 'text-primary font-bold border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-primary'
              }`}
            >
              Home
            </Link>
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${
                    isActive
                      ? 'text-primary font-bold border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* NGO Nav Links */}
            {currentUser?.role === 'ngo' && (
              <Link
                href="/ngo"
                className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${
                  pathname.startsWith('/ngo')
                    ? 'text-primary font-bold border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-primary'
                }`}
              >
                NGO Dashboard
              </Link>
            )}

            {/* Donor Nav Links */}
            {currentUser?.role === 'donor' && (
              <Link
                href="/donor"
                className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${
                  pathname === '/donor'
                    ? 'text-primary font-bold border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-primary'
                }`}
              >
                My Donations
              </Link>
            )}
          </nav>

          {/* Right Action Side: Wallet & Role Switcher */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Quick Demo Switcher */}
            <div className="hidden sm:flex items-center rounded-xl bg-surface-container-low p-1 border border-outline-variant/30">
              <button
                onClick={() => switchUserRole('donor')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                  currentUser?.role === 'donor'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Donor
              </button>
              <button
                onClick={() => switchUserRole('ngo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                  currentUser?.role === 'ngo'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                NGO
              </button>
            </div>

            {/* Cardano Wallet Connection Widget */}
            {wallet?.connected ? (
              <div className={`relative flex items-center gap-2.5 rounded-xl border px-3.5 py-2 pl-3 shadow-sm transition-all duration-200 ${
                wallet.isValidNetwork
                  ? 'border-primary-fixed/50 bg-primary-fixed/20'
                  : 'border-orange-300 bg-orange-50/50'
              }`}>
                <div className={`w-2 h-2 rounded-full animate-pulse ${
                  wallet.isValidNetwork ? 'bg-primary' : 'bg-orange-500'
                }`} />
                <div className="flex flex-col text-left">
                  <span className={`text-[9px] font-bold font-label-mono uppercase tracking-wider leading-none ${
                    wallet.isValidNetwork ? 'text-primary' : 'text-orange-850'
                  }`}>
                    {wallet.walletName.split(' ')[0]} {wallet.isValidNetwork ? 'Preprod' : 'Wrong Net'}
                  </span>
                  <span className={`text-xs font-bold mt-0.5 font-label-mono ${
                    wallet.isValidNetwork ? 'text-primary' : 'text-orange-950'
                  }`}>
                    {wallet.balanceAda.toLocaleString()} ADA
                  </span>
                </div>
                <button
                  onClick={disconnectCardanoWallet}
                  title="Disconnect Wallet"
                  className={`ml-2 p-1 rounded-md transition-colors ${
                    wallet.isValidNetwork
                      ? 'hover:bg-primary-fixed/30 text-primary'
                      : 'hover:bg-orange-100 text-orange-800'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowWalletModal(true)}
                className="px-4 py-2 sm:px-6 bg-primary text-on-primary rounded-lg font-bold hover:bg-primary-container transition-all scale-95 hover:scale-100 active:scale-95 flex items-center gap-1.5 shadow-md cursor-pointer text-xs sm:text-sm"
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[18px]">account_balance_wallet</span>
                Connect Wallet
              </button>
            )}

            {/* Hamburger Button for Mobile */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="flex md:hidden p-2 rounded-lg hover:bg-surface-container-high text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined">{showMobileMenu ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {showMobileMenu && (
        <div className="md:hidden fixed inset-x-0 top-20 z-40 bg-surface border-b border-outline-variant/30 shadow-lg p-6 space-y-4">
          {/* Quick Demo Switcher for small screen sizes */}
          <div className="flex sm:hidden items-center justify-between p-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
            <span className="text-xs font-bold text-on-surface-variant pl-2">View Role:</span>
            <div className="flex items-center bg-white rounded-lg p-0.5 border border-outline-variant/20">
              <button
                onClick={() => { switchUserRole('donor'); setShowMobileMenu(false); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  currentUser?.role === 'donor'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-on-surface-variant'
                }`}
              >
                Donor
              </button>
              <button
                onClick={() => { switchUserRole('ngo'); setShowMobileMenu(false); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  currentUser?.role === 'ngo'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-on-surface-variant'
                }`}
              >
                NGO
              </button>
            </div>
          </div>

          <nav className="flex flex-col space-y-3">
            <Link
              href="/"
              onClick={() => setShowMobileMenu(false)}
              className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${
                pathname === '/' ? 'text-primary font-bold' : 'text-on-surface-variant'
              }`}
            >
              Home
            </Link>
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setShowMobileMenu(false)}
                  className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${
                    isActive ? 'text-primary font-bold' : 'text-on-surface-variant'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* NGO Nav Links */}
            {currentUser?.role === 'ngo' && (
              <Link
                href="/ngo"
                onClick={() => setShowMobileMenu(false)}
                className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${
                  pathname.startsWith('/ngo') ? 'text-primary font-bold' : 'text-on-surface-variant'
                }`}
              >
                NGO Dashboard
              </Link>
            )}

            {/* Donor Nav Links */}
            {currentUser?.role === 'donor' && (
              <Link
                href="/donor"
                onClick={() => setShowMobileMenu(false)}
                className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${
                  pathname === '/donor' ? 'text-primary font-bold' : 'text-on-surface-variant'
                }`}
              >
                My Donations
              </Link>
            )}
          </nav>
        </div>
      )}

      {/* Wallet Connection Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl border border-outline-variant/35 overflow-y-auto max-h-[90vh] relative">
            <button
              onClick={() => setShowWalletModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface font-bold text-lg cursor-pointer"
            >
              ✕
            </button>
            
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-secondary-container/20 text-secondary border border-secondary-container/30">
                <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface">Connect Cardano Wallet</h3>
                <p className="text-xs text-on-surface-variant">Select your preferred Cardano network wallet</p>
              </div>
            </div>

            <div className="space-y-2 mt-4">
              {walletsList.map((w) => (
                <button
                  key={w.name}
                  disabled={connectingWalletName !== null}
                  onClick={() => handleConnectWallet(w.name)}
                  className="w-full flex items-center justify-between rounded-xl border border-outline-variant/30 bg-white p-3.5 hover:border-primary hover:bg-primary-fixed/10 text-left transition-all duration-150 disabled:opacity-50 group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{w.icon}</span>
                    <div>
                      <span className="font-bold text-sm text-on-surface group-hover:text-primary">{w.name}</span>
                      <p className="text-[10px] text-on-surface-variant">
                        {w.isMock ? 'Instant sandbox environment connection' : 'Requires browser extension'}
                      </p>
                    </div>
                  </div>
                  {connectingWalletName === w.name ? (
                    <span className="material-symbols-outlined animate-spin text-primary">sync</span>
                  ) : (
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">arrow_forward</span>
                  )}
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-outline-variant/30 pt-4 text-center">
              <span className="text-[10px] text-on-surface-variant leading-normal flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary">security</span>
                Secured via Cardano Shelley cryptographic transaction layout protocol.
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
