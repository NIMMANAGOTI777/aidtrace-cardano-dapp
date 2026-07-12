'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { cardanoService, CardanoWallet, WalletSession } from '../services/cardano';

// ─── Diagnostic shape ────────────────────────────────────────
interface WalletDiag {
  cardanoType: string;
  laceType: string;
  laceEnableType: string;
  allKeys: string[];
  hostname: string;
}

function getDiag(): WalletDiag {
  if (typeof window === 'undefined') {
    return { cardanoType: 'undefined (SSR)', laceType: '—', laceEnableType: '—', allKeys: [], hostname: '' };
  }
  const c = (window as any).cardano;
  return {
    cardanoType: typeof c,
    laceType: typeof c?.lace,
    laceEnableType: typeof c?.lace?.enable,
    allKeys: c ? Object.keys(c) : [],
    hostname: window.location.hostname + ':' + window.location.port,
  };
}

// ─── Component ───────────────────────────────────────────────
export default function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    wallet,
    connectCardanoWallet,
    disconnectCardanoWallet,
    setWalletDirect,
    setErrorDirect,
    setSuccessDirect,
    switchUserRole,
  } = useApp();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [connectingKey, setConnectingKey] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [detectedWallets, setDetectedWallets] = useState<CardanoWallet[]>([]);
  const [showDiag, setShowDiag] = useState(false);
  const [diag, setDiag] = useState<WalletDiag | null>(null);

  const refreshWallets = useCallback(() => {
    setDetectedWallets(cardanoService.getAvailableWallets());
    setDiag(getDiag());
  }, []);

  useEffect(() => {
    if (showWalletModal) refreshWallets();
  }, [showWalletModal, refreshWallets]);

  // ─── Connect handler ─────────────────────────────────────────
  const handleConnectWallet = async (
    e: React.MouseEvent,
    cip30Key: string,
    displayName: string,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    console.log('[AidTrace] ── Wallet button clicked ──────────');
    console.log('[AidTrace] cip30Key:', cip30Key, '| display:', displayName);

    setWalletError(null);
    setConnectingKey(cip30Key);

    // ── Demo wallet path (no user-gesture constraint) ──────────
    if (cip30Key.startsWith('__mock_')) {
      const success = await connectCardanoWallet(cip30Key);
      if (success) { setShowWalletModal(false); setWalletError(null); }
      else { setWalletError('Demo wallet connection failed.'); }
      setConnectingKey(null);
      return;
    }

    // ── Real CIP-30 wallet path ────────────────────────────────
    const cardano = (window as any)?.cardano;

    // Diagnostics (synchronous — no await)
    console.log('[AidTrace] typeof window.cardano              :', typeof cardano);
    console.log('[AidTrace] typeof window.cardano?.lace        :', typeof cardano?.lace);
    console.log('[AidTrace] typeof window.cardano?.lace?.enable:', typeof cardano?.lace?.enable);
    console.log('[AidTrace] All window.cardano keys            :', cardano ? Object.keys(cardano) : 'N/A');

    if (!cardano || !cardano[cip30Key] || typeof cardano[cip30Key].enable !== 'function') {
      const keys = cardano ? Object.keys(cardano) : [];
      const msg =
        `${displayName} not found in window.cardano. ` +
        `Keys: [${keys.join(', ') || 'none'}]. ` +
        `Install and enable the ${displayName} Chrome extension, then hard-refresh.`;
      console.error('[AidTrace] Pre-flight FAILED:', msg);
      setWalletError(msg);
      setConnectingKey(null);
      return;
    }

    // ══════════════════════════════════════════════════════════
    // 🔑  FIRST AWAIT — window.cardano[key].enable()
    //
    // This is the native CIP-30 permission request.
    // It MUST be the very first `await` in this function.
    // Any await before this call consumes the browser's
    // user-activation token, causing Lace to silently
    // drop the permission popup.
    //
    // No MeshJS wrapper, no AppContext hops, no state updates
    // between the click and this line.
    // ══════════════════════════════════════════════════════════
    try {
      console.log('[AidTrace] Calling window.cardano.' + cip30Key + '.enable() …');
      const rawApi = await cardano[cip30Key].enable();
      console.log('[AidTrace] ✅ enable() succeeded. rawApi:', rawApi);
      console.log('[AidTrace]    rawApi keys:', Object.keys(rawApi ?? {}));

      // ── Milestone 1 reached: popup appeared and user approved ──
      // Now retrieve wallet data using the raw CIP-30 API methods.
      // All calls below are safe — permission has already been granted.

      // --- Address ---
      let address = '';
      try {
        const usedAddrs: string[] = await rawApi.getUsedAddresses();
        console.log('[AidTrace] getUsedAddresses():', usedAddrs);
        address = usedAddrs[0] ?? await rawApi.getChangeAddress();
        console.log('[AidTrace] address (raw):', address);
      } catch (addrErr) {
        console.warn('[AidTrace] getUsedAddresses error:', addrErr);
        try { address = await rawApi.getChangeAddress(); } catch { address = 'unknown'; }
      }

      // --- Network ID ---
      let networkId = -1;
      try {
        networkId = await rawApi.getNetworkId();
        console.log('[AidTrace] networkId:', networkId);
      } catch (netErr) {
        console.warn('[AidTrace] getNetworkId error:', netErr);
      }

      // --- Balance (raw CBOR — display as hex for now) ---
      let balanceCbor = '';
      try {
        balanceCbor = await rawApi.getBalance();
        console.log('[AidTrace] getBalance() raw CBOR:', balanceCbor);
      } catch (balErr) {
        console.warn('[AidTrace] getBalance error:', balErr);
      }

      // Simple lovelace estimate from CBOR hex (no external lib needed):
      // CIP-30 Value is either a plain CBOR uint (ADA only) or [uint, map] (multi-asset).
      // For pure-ADA preprod wallets, extract the leading integer from the CBOR.
      let balanceAda = 0;
      if (balanceCbor) {
        try {
          const hex = balanceCbor.startsWith('82') ? balanceCbor.slice(2) : balanceCbor;
          const fb = parseInt(hex.slice(0, 2), 16);
          if (fb <= 0x17) balanceAda = fb / 1e6;
          else if (fb === 0x18) balanceAda = parseInt(hex.slice(2, 4), 16) / 1e6;
          else if (fb === 0x19) balanceAda = parseInt(hex.slice(2, 6), 16) / 1e6;
          else if (fb === 0x1a) balanceAda = parseInt(hex.slice(2, 10), 16) / 1e6;
          else if (fb === 0x1b) balanceAda = parseInt(hex.slice(2, 18), 16) / 1e6;
          console.log('[AidTrace] estimated balanceAda:', balanceAda);
        } catch { /* leave as 0 */ }
      }

      // --- Preprod validation ---
      const isValidNetwork =
        networkId === 0 && address.startsWith('addr_test1');

      const session: WalletSession = {
        connected: true,
        walletName: displayName,
        address: address || 'addr_unknown',
        balanceAda,
        isMock: false,
        networkId,
        isValidNetwork,
      };

      setWalletDirect(session);
      setSuccessDirect(`Connected: ${displayName}`);
      console.log('[AidTrace] Session set:', session);

      if (!isValidNetwork) {
        const netLabel = networkId === 1 ? 'Mainnet' : `Network ID ${networkId}`;
        const errMsg = `Wrong network! Lace is on ${netLabel}. Go to Lace → Settings → Network → Preprod, then reconnect.`;
        setWalletError(errMsg);
        setErrorDirect(errMsg);
      } else {
        setShowWalletModal(false);
        setWalletError(null);
      }

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[AidTrace] ❌ enable() FAILED:', err);
      // Show the REAL error — no generic fallback
      setWalletError(`${displayName} error: ${msg}`);
    }

    setConnectingKey(null);
  };

  const navLinks = [
    { href: '/campaigns', label: 'Explore Campaigns' },
    { href: '/transparency', label: 'Transparency' },
  ];

  const realWallets = detectedWallets.filter((w) => !w.isMock);
  const mockWallets = detectedWallets.filter((w) => w.isMock);

  return (
    <>
      {/* ── Header ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-surface/80 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
        <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto h-20">

          <Link href="/" className="flex flex-col group">
            <span className="text-2xl font-extrabold tracking-tight text-primary flex items-center gap-1.5 font-sans">
              Aid<span className="text-secondary-container">Trace</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed border border-primary/20 flex items-center gap-1 font-label-mono">
                Cardano Verified
              </span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/"
              className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${pathname === '/' ? 'text-primary font-bold border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'}`}>
              Home
            </Link>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}
                className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${pathname === link.href ? 'text-primary font-bold border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'}`}>
                {link.label}
              </Link>
            ))}
            {currentUser?.role === 'ngo' && (
              <Link href="/ngo"
                className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${pathname.startsWith('/ngo') ? 'text-primary font-bold border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'}`}>
                NGO Dashboard
              </Link>
            )}
            {currentUser?.role === 'donor' && (
              <Link href="/donor"
                className={`font-label-mono text-label-mono transition-colors duration-150 py-1.5 border-b-2 ${pathname === '/donor' ? 'text-primary font-bold border-primary' : 'text-on-surface-variant border-transparent hover:text-primary'}`}>
                My Donations
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Role switcher */}
            <div className="hidden sm:flex items-center rounded-xl bg-surface-container-low p-1 border border-outline-variant/30">
              <button type="button" onClick={() => switchUserRole('donor')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${currentUser?.role === 'donor' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>
                Donor
              </button>
              <button type="button" onClick={() => switchUserRole('ngo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${currentUser?.role === 'ngo' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>
                NGO
              </button>
            </div>

            {/* Wallet widget */}
            {wallet?.connected ? (
              <div className={`relative flex items-center gap-2.5 rounded-xl border px-3.5 py-2 pl-3 shadow-sm transition-all duration-200 ${wallet.isValidNetwork ? 'border-primary-fixed/50 bg-primary-fixed/20' : 'border-orange-300 bg-orange-50/50'}`}>
                <div className={`w-2 h-2 rounded-full animate-pulse ${wallet.isValidNetwork ? 'bg-primary' : 'bg-orange-500'}`} />
                <div className="flex flex-col text-left">
                  <span className={`text-[9px] font-bold font-label-mono uppercase tracking-wider leading-none ${wallet.isValidNetwork ? 'text-primary' : 'text-orange-800'}`}>
                    {wallet.walletName.split(' ')[0]} {wallet.isValidNetwork ? '✓ Preprod' : '⚠ Wrong Net'}
                  </span>
                  <span className={`text-xs font-bold mt-0.5 font-label-mono ${wallet.isValidNetwork ? 'text-primary' : 'text-orange-950'}`}>
                    {wallet.balanceAda.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳
                  </span>
                </div>
                <button type="button" onClick={disconnectCardanoWallet}
                  title="Disconnect Wallet"
                  className="ml-2 p-1 rounded-md hover:bg-primary-fixed/30 text-primary transition-colors">
                  <span className="material-symbols-outlined text-[16px]">logout</span>
                </button>
              </div>
            ) : (
              <button type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setWalletError(null); setShowWalletModal(true); }}
                className="px-4 py-2 sm:px-6 bg-primary text-on-primary rounded-lg font-bold hover:bg-primary-container transition-all scale-95 hover:scale-100 active:scale-95 flex items-center gap-1.5 shadow-md cursor-pointer text-xs sm:text-sm">
                <span className="material-symbols-outlined text-[16px] sm:text-[18px]">account_balance_wallet</span>
                Connect Wallet
              </button>
            )}

            <button type="button" onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="flex md:hidden p-2 rounded-lg hover:bg-surface-container-high text-on-surface cursor-pointer">
              <span className="material-symbols-outlined">{showMobileMenu ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile drawer ─────────────────────────────────────── */}
      {showMobileMenu && (
        <div className="md:hidden fixed inset-x-0 top-20 z-40 bg-surface border-b border-outline-variant/30 shadow-lg p-6 space-y-4">
          <div className="flex sm:hidden items-center justify-between p-2 rounded-xl bg-surface-container-low border border-outline-variant/30">
            <span className="text-xs font-bold text-on-surface-variant pl-2">View Role:</span>
            <div className="flex items-center bg-white rounded-lg p-0.5 border border-outline-variant/20">
              <button type="button" onClick={() => { switchUserRole('donor'); setShowMobileMenu(false); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${currentUser?.role === 'donor' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant'}`}>
                Donor
              </button>
              <button type="button" onClick={() => { switchUserRole('ngo'); setShowMobileMenu(false); }}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${currentUser?.role === 'ngo' ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant'}`}>
                NGO
              </button>
            </div>
          </div>
          <nav className="flex flex-col space-y-3">
            <Link href="/" onClick={() => setShowMobileMenu(false)} className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${pathname === '/' ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>Home</Link>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setShowMobileMenu(false)} className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${pathname === link.href ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>{link.label}</Link>
            ))}
            {currentUser?.role === 'ngo' && <Link href="/ngo" onClick={() => setShowMobileMenu(false)} className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${pathname.startsWith('/ngo') ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>NGO Dashboard</Link>}
            {currentUser?.role === 'donor' && <Link href="/donor" onClick={() => setShowMobileMenu(false)} className={`font-label-mono text-label-mono py-2 border-b border-outline-variant/10 ${pathname === '/donor' ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>My Donations</Link>}
          </nav>
        </div>
      )}

      {/* ── Wallet modal ──────────────────────────────────────── */}
      {showWalletModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowWalletModal(false); setWalletError(null); } }}
        >
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl border border-outline-variant/35 overflow-y-auto max-h-[90vh] relative"
            onClick={(e) => e.stopPropagation()}>

            <button type="button" onClick={() => { setShowWalletModal(false); setWalletError(null); }}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface font-bold text-lg cursor-pointer">✕</button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-secondary-container/20 text-secondary border border-secondary-container/30">
                <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface">Connect Cardano Wallet</h3>
                <p className="text-xs text-on-surface-variant">CIP-30 · No keys or seed phrases accessed</p>
              </div>
            </div>

            {/* Error banner */}
            {walletError && (
              <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] text-red-500 flex-shrink-0 mt-0.5">error</span>
                <span>{walletError}</span>
              </div>
            )}

            {/* Real wallets */}
            {realWallets.length > 0 ? (
              <div className="mb-4">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse" />
                  Real Wallet — Detected
                </p>
                <div className="space-y-2">
                  {realWallets.map((w) => (
                    <button key={w.cip30Key} type="button"
                      disabled={connectingKey !== null}
                      onClick={(e) => handleConnectWallet(e, w.cip30Key, w.name)}
                      className="w-full flex items-center justify-between rounded-xl border-2 border-primary/40 bg-primary-fixed/10 p-3.5 hover:border-primary hover:bg-primary-fixed/20 text-left transition-all duration-150 disabled:opacity-50 group cursor-pointer">
                      <div className="flex items-center gap-3">
                        {(w.icon.startsWith('data:') || w.icon.startsWith('http')) ? (
                          <img src={w.icon} alt={w.name} className="w-8 h-8 rounded-lg" />
                        ) : (
                          <span className="text-2xl">{w.icon}</span>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm text-on-surface group-hover:text-primary">{w.name}</span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-green-100 text-green-700 border border-green-200">REAL</span>
                          </div>
                          <p className="text-[10px] text-on-surface-variant font-mono">window.cardano.<strong>{w.cip30Key}</strong></p>
                        </div>
                      </div>
                      {connectingKey === w.cip30Key
                        ? <span className="material-symbols-outlined animate-spin text-primary">sync</span>
                        : <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-bold text-amber-800">⚠ No real wallet extension detected</p>
                <p className="text-[10px] text-amber-700 mt-1">
                  window.cardano keys: [{diag?.allKeys.join(', ') || 'none'}].<br />
                  Install the Lace Chrome extension, unlock it, and hard-refresh the page.
                </p>
              </div>
            )}

            {/* Simulated wallets */}
            <div className="border-t border-outline-variant/30 pt-4">
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-gray-400 inline-block" />
                Demo / Simulated — No Extension Needed
              </p>
              <div className="space-y-2">
                {mockWallets.map((w) => (
                  <button key={w.cip30Key} type="button"
                    disabled={connectingKey !== null}
                    onClick={(e) => handleConnectWallet(e, w.cip30Key, w.name)}
                    className="w-full flex items-center justify-between rounded-xl border border-outline-variant/30 bg-white p-3 hover:border-outline hover:bg-surface-container-low text-left transition-all duration-150 disabled:opacity-50 group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{w.icon}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm text-on-surface-variant group-hover:text-on-surface">{w.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 border border-gray-200">SIMULATED</span>
                        </div>
                        <p className="text-[10px] text-on-surface-variant">Instant sandbox — no real transaction</p>
                      </div>
                    </div>
                    {connectingKey === w.cip30Key
                      ? <span className="material-symbols-outlined animate-spin text-on-surface-variant text-[18px]">sync</span>
                      : <span className="material-symbols-outlined text-on-surface-variant text-[18px]">arrow_forward</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnostic panel */}
            <div className="mt-4 border-t border-outline-variant/30 pt-3">
              <button type="button" onClick={() => setShowDiag((v) => !v)}
                className="w-full text-left text-[10px] text-on-surface-variant flex items-center gap-1.5 hover:text-on-surface">
                <span className="material-symbols-outlined text-[14px]">bug_report</span>
                {showDiag ? 'Hide' : 'Show'} CIP-30 Diagnostics
              </button>
              {showDiag && diag && (
                <div className="mt-2 rounded-lg bg-surface-container-low border border-outline-variant/30 p-3 font-mono text-[10px] space-y-1">
                  <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                    <span className="text-on-surface-variant">typeof window.cardano</span>
                    <span className={diag.cardanoType === 'object' ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>{diag.cardanoType}</span>
                    <span className="text-on-surface-variant">typeof window.cardano.lace</span>
                    <span className={diag.laceType === 'object' ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>{diag.laceType}</span>
                    <span className="text-on-surface-variant">typeof lace.enable</span>
                    <span className={diag.laceEnableType === 'function' ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>{diag.laceEnableType}</span>
                    <span className="text-on-surface-variant">Detected keys</span>
                    <span className="text-on-surface break-all">[{diag.allKeys.join(', ') || 'none'}]</span>
                    <span className="text-on-surface-variant">Origin</span>
                    <span className="text-on-surface">{diag.hostname}</span>
                  </div>
                  <button type="button" onClick={refreshWallets} className="mt-2 text-[10px] text-primary underline">↻ Refresh detection</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
