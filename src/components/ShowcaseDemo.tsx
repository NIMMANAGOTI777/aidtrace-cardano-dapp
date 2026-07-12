'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

// ─── Step data ────────────────────────────────────────────────────────────────
const STEPS = [
  {
    id: 1,
    icon: 'campaign',
    label: 'Campaign Created',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    pill: 'bg-blue-100 text-blue-700',
    headline: 'An NGO creates a verified fundraising campaign',
    sub: 'Every campaign is linked to a verified organization and published on-chain.',
  },
  {
    id: 2,
    icon: 'volunteer_activism',
    label: 'Donor Contributes',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    pill: 'bg-purple-100 text-purple-700',
    headline: 'A donor chooses the campaign and donates',
    sub: 'The donation is signed by the donor\'s Cardano wallet and recorded immediately.',
  },
  {
    id: 3,
    icon: 'link',
    label: 'Cardano Blockchain Record',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    pill: 'bg-indigo-100 text-indigo-700',
    headline: 'The transaction is anchored on Cardano',
    sub: 'An immutable, tamper-proof record is created — visible to anyone, forever.',
  },
  {
    id: 4,
    icon: 'account_balance',
    label: 'Funds Allocated',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    pill: 'bg-amber-100 text-amber-700',
    headline: 'The NGO allocates funds to specific categories',
    sub: 'Every allocation is declared publicly before any spending begins.',
  },
  {
    id: 5,
    icon: 'receipt_long',
    label: 'Expense Proof Added',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    pill: 'bg-rose-100 text-rose-700',
    headline: 'Bills and receipts are uploaded as proof',
    sub: 'Each receipt is cryptographically hashed and anchored on Cardano — it cannot be faked.',
  },
  {
    id: 6,
    icon: 'visibility',
    label: 'Public Transparency Dashboard',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    pill: 'bg-teal-100 text-teal-700',
    headline: 'Anyone can verify every rupee on the transparency dashboard',
    sub: 'Full fund flow — raised, spent, remaining — visible to donors, media, and regulators.',
  },
  {
    id: 7,
    icon: 'military_tech',
    label: 'Final Impact Report',
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200',
    pill: 'bg-green-100 text-green-700',
    headline: 'The campaign closes with a certified impact report',
    sub: 'Beneficiary count, outcomes, and proof — all permanently recorded on-chain.',
  },
];

const DEMO_TX_HASH = '3f7a1b9c2e8d4f0a6b5c3d7e1f2a8b4c9d0e5f1a2b3c4d5e6f7a8b9c0d1e2f3a';

// ─── Step content renderers ───────────────────────────────────────────────────
function StepContent({ stepId, animate }: { stepId: number; animate: boolean }) {
  const cls = animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4';
  const base = `transition-all duration-500 ${cls}`;

  if (stepId === 1) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-blue-200 shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
          <div className="flex items-center gap-2 text-xs font-bold mb-1 opacity-80">
            <span className="material-symbols-outlined text-[14px]">verified</span>
            VERIFIED NGO · Shiksha Foundation
          </div>
          <h3 className="text-xl font-black leading-tight">School Kits for 100 Students</h3>
          <p className="text-sm opacity-80 mt-1">Providing essential stationery and bags to underprivileged students in rural Maharashtra.</p>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Goal Amount</span>
            <span className="font-black text-blue-700 text-lg">₹50,000</span>
          </div>
          <div className="h-3 w-full bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full w-[62%] bg-blue-600 rounded-full animate-pulse" />
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>₹31,000 raised so far</span>
            <span>62%</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="bg-blue-50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">Beneficiaries</p>
              <p className="font-bold text-blue-700">100 Students</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">Category</p>
              <p className="font-bold text-blue-700">Education</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (stepId === 2) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-purple-200 shadow-md p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm">RA</div>
          <div>
            <p className="font-bold text-gray-900">Rahul Agarwal</p>
            <p className="text-xs text-gray-500 font-mono">addr_test1qz8...4f2a</p>
          </div>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
          <p className="text-xs text-purple-600 font-bold uppercase tracking-wider mb-1">Donation Amount</p>
          <p className="text-3xl font-black text-purple-700">₹5,000</p>
          <p className="text-xs text-gray-500 mt-1">≈ 106.38 ADA (at ₹47/ADA)</p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-green-600 text-[20px]">check_circle</span>
          <div>
            <p className="text-sm font-bold text-green-700">Transaction Signed</p>
            <p className="text-xs text-gray-500">Signed by Lace wallet · Preprod Network</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-gray-500 text-[20px]">lock</span>
          <p className="text-xs text-gray-600">No seed phrase or private key accessed. Read-only CIP-30 connection.</p>
        </div>
      </div>
    </div>
  );

  if (stepId === 3) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-indigo-200 shadow-md p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-indigo-600">link</span>
          <p className="font-bold text-gray-900">Cardano Preprod Blockchain</p>
          <span className="ml-auto text-[9px] font-bold bg-amber-100 text-amber-700 border border-amber-300 px-2 py-0.5 rounded-full">DEMO TRANSACTION</span>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 font-mono">
          <p className="text-[10px] text-gray-400 mb-1">Transaction Hash</p>
          <p className="text-green-400 text-[11px] break-all leading-relaxed">{DEMO_TX_HASH}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Block Height</p>
            <p className="font-black text-indigo-700">8,945,102</p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Confirmations</p>
            <p className="font-black text-indigo-700">12 ✓</p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Epoch</p>
            <p className="font-black text-indigo-700">412</p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Slot</p>
            <p className="font-black text-indigo-700">110,294,851</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-green-600 text-[18px]">verified_user</span>
          <p className="text-xs text-green-700 font-bold">Immutable — cannot be altered or deleted</p>
        </div>
      </div>
    </div>
  );

  if (stepId === 4) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-amber-200 shadow-md p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-bold text-gray-900">Campaign: School Kits</p>
          <span className="text-sm font-bold text-amber-700">₹50,000 total</span>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Books & Stationery', amount: 30000, pct: 60, color: 'bg-amber-500' },
            { label: 'School Bags', amount: 15000, pct: 30, color: 'bg-amber-400' },
            { label: 'Transportation', amount: 3000, pct: 6, color: 'bg-amber-300' },
            { label: 'Remaining Buffer', amount: 2000, pct: 4, color: 'bg-gray-200' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700 font-medium">{item.label}</span>
                <span className="font-bold text-amber-700">₹{item.amount.toLocaleString('en-IN')} <span className="text-gray-400 font-normal text-xs">({item.pct}%)</span></span>
              </div>
              <div className="h-2 w-full bg-amber-50 rounded-full overflow-hidden border border-amber-100">
                <div className={`h-full ${item.color} rounded-full transition-all duration-1000`} style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-amber-600 text-[18px]">verified</span>
          <p className="text-xs text-amber-700 font-semibold">Allocation declared on-chain before spending</p>
        </div>
      </div>
    </div>
  );

  if (stepId === 5) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-rose-200 shadow-md p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-rose-600">receipt_long</span>
          </div>
          <div>
            <p className="font-bold text-gray-900">Books & Stationery Invoice</p>
            <p className="text-xs text-gray-500">Shiksha Foundation · 12 Jul 2025</p>
          </div>
          <span className="ml-auto text-[9px] font-bold bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">VERIFIED ✓</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-rose-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Vendor</p>
            <p className="font-bold text-rose-700 text-sm">Navneet Publications</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Amount</p>
            <p className="font-bold text-rose-700 text-sm">₹30,000</p>
          </div>
        </div>
        <div className="bg-gray-900 rounded-xl p-3 font-mono">
          <p className="text-[9px] text-gray-400 mb-1">SHA-256 Proof Hash</p>
          <p className="text-green-400 text-[10px] break-all">e3b0c44298fc1c149afb4c8996fb92427ae41e4649b934ca495991b7852b855</p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-green-600 text-[18px]">lock</span>
          <p className="text-xs text-green-700 font-semibold">Hash anchored on Cardano — proof cannot be altered</p>
        </div>
      </div>
    </div>
  );

  if (stepId === 6) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-teal-200 shadow-md p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="material-symbols-outlined text-teal-600">dashboard</span>
          <p className="font-bold text-gray-900">Transparency Dashboard</p>
          <span className="ml-auto flex items-center gap-1 text-[9px] font-bold text-green-700">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block" />
            LIVE
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Total Raised', value: '₹50,000', icon: 'trending_up', c: 'text-teal-700 bg-teal-50' },
            { label: 'Total Spent', value: '₹48,000', icon: 'payments', c: 'text-rose-700 bg-rose-50' },
            { label: 'Remaining', value: '₹2,000', icon: 'savings', c: 'text-amber-700 bg-amber-50' },
            { label: 'Utilization', value: '96%', icon: 'pie_chart', c: 'text-purple-700 bg-purple-50' },
          ].map((item) => (
            <div key={item.label} className={`${item.c} rounded-xl p-3`}>
              <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
              <p className="font-black text-lg leading-none mt-1">{item.value}</p>
              <p className="text-[10px] opacity-70 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 space-y-2">
          <p className="text-xs font-bold text-teal-700">Verified Transactions</p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600 font-mono">3f7a...2f3a</span>
            <span className="font-bold text-teal-700">Donation · ₹5,000</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600 font-mono">a1b2...9c0d</span>
            <span className="font-bold text-rose-600">Expense Proof · ₹30,000</span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3">
          <span className="material-symbols-outlined text-green-600 text-[18px]">public</span>
          <p className="text-xs text-green-700 font-semibold">Accessible to everyone — donors, media, regulators</p>
        </div>
      </div>
    </div>
  );

  if (stepId === 7) return (
    <div className={base}>
      <div className="bg-white rounded-2xl border border-green-300 shadow-md p-5 space-y-4">
        <div className="text-center py-2">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-green-600 text-[32px]">military_tech</span>
          </div>
          <h3 className="font-black text-green-700 text-xl">Campaign Completed!</h3>
          <p className="text-sm text-gray-500 mt-1">School Kits for 100 Students</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: '🎒', value: '100', label: 'Kits Distributed' },
            { icon: '📚', value: '100', label: 'Students Supported' },
            { icon: '✅', value: '96%', label: 'Funds Utilized' },
          ].map((item) => (
            <div key={item.label} className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
              <div className="text-2xl mb-1">{item.icon}</div>
              <p className="font-black text-green-700 text-lg">{item.value}</p>
              <p className="text-[10px] text-gray-500">{item.label}</p>
            </div>
          ))}
        </div>
        <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl p-4 text-white text-center">
          <p className="font-bold text-sm">📋 Impact Report Published</p>
          <p className="text-xs opacity-80 mt-1">Verified on Cardano Blockchain · Block #8,945,310</p>
          <p className="text-[10px] opacity-60 font-mono mt-1">Hash: 9d8e7f...1a2b3c</p>
        </div>
      </div>
    </div>
  );

  return null;
}

// ─── Main Modal Component ─────────────────────────────────────────────────────
export default function ShowcaseDemo({ onClose }: { onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [animateIn, setAnimateIn] = useState(true);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoRef = useRef<NodeJS.Timeout | null>(null);

  const totalSteps = STEPS.length;
  const step = STEPS[currentStep - 1];

  const goTo = (n: number) => {
    if (n < 1 || n > totalSteps) return;
    setAnimateIn(false);
    setTimeout(() => {
      setCurrentStep(n);
      setAnimateIn(true);
    }, 200);
  };

  const next = () => goTo(currentStep + 1);
  const prev = () => goTo(currentStep - 1);
  const restart = () => goTo(1);

  // Auto-play
  useEffect(() => {
    if (isAutoPlaying) {
      autoRef.current = setTimeout(() => {
        if (currentStep < totalSteps) {
          next();
        } else {
          setIsAutoPlaying(false);
        }
      }, 4500);
    }
    return () => { if (autoRef.current) clearTimeout(autoRef.current); };
  }, [isAutoPlaying, currentStep]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [currentStep]);

  const isFinal = currentStep > totalSteps;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-2xl bg-surface rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 bg-surface flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">Demo Mode</span>
            <span className="text-[10px] text-on-surface-variant ml-1">· Simulated · No real transactions</span>
          </div>
          <button type="button" onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* ── Progress bar ── */}
        <div className="flex gap-1 px-5 pt-4 flex-shrink-0">
          {STEPS.map((s) => (
            <button key={s.id} type="button" onClick={() => goTo(s.id)}
              className={`flex-1 h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                s.id < currentStep ? 'bg-primary' : s.id === currentStep ? 'bg-primary animate-pulse' : 'bg-surface-container-high'
              }`}
              title={`Step ${s.id}: ${s.label}`}
            />
          ))}
        </div>

        {/* ── Step indicator ── */}
        {!isFinal && (
          <div className="px-5 pt-3 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${step.pill}`}>
                <span className="material-symbols-outlined text-[14px]">{step.icon}</span>
                Step {currentStep} of {totalSteps} · {step.label}
              </span>
            </div>
          </div>
        )}

        {/* ── Scrollable content ── */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!isFinal ? (
            <div className="space-y-4">
              <div className={`transition-all duration-300 ${animateIn ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
                <h2 className="text-lg sm:text-xl font-black text-on-surface leading-tight">{step.headline}</h2>
                <p className="text-sm text-on-surface-variant mt-1">{step.sub}</p>
              </div>
              <StepContent stepId={currentStep} animate={animateIn} />
            </div>
          ) : (
            /* Final screen */
            <div className={`text-center py-6 space-y-6 transition-all duration-500 ${animateIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-primary text-[40px]">verified_user</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-primary">From donation to impact,</h2>
                <h2 className="text-2xl font-black text-secondary-container">every step is visible.</h2>
                <p className="text-sm text-on-surface-variant mt-3 max-w-sm mx-auto">
                  AidTrace uses Cardano blockchain to make charity fully transparent — no hidden fees, no diverted funds, no broken promises.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                {[
                  { icon: '🔒', label: 'Immutable Records' },
                  { icon: '👁️', label: 'Public Verification' },
                  { icon: '📊', label: 'Full Audit Trail' },
                ].map((item) => (
                  <div key={item.label} className="bg-primary-fixed/10 rounded-xl p-3 border border-primary-fixed/20">
                    <div className="text-2xl mb-1">{item.icon}</div>
                    <p className="text-xs font-bold text-primary">{item.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Link href="/campaigns" onClick={onClose}
                  className="px-5 py-3 bg-secondary-container text-on-secondary-container rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-[18px]">campaign</span>
                  Explore Campaigns
                </Link>
                <Link href="/transparency" onClick={onClose}
                  className="px-5 py-3 bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-[18px]">visibility</span>
                  Transparency Dashboard
                </Link>
                <button type="button" onClick={restart}
                  className="px-5 py-3 bg-white border border-outline-variant rounded-xl font-bold hover:bg-surface-container-low transition-all flex items-center justify-center gap-2 text-sm text-on-surface">
                  <span className="material-symbols-outlined text-[18px]">replay</span>
                  Restart Demo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer controls ── */}
        {!isFinal && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-outline-variant/30 bg-surface flex-shrink-0 gap-3">
            <button type="button" onClick={prev} disabled={currentStep === 1}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-outline-variant text-on-surface-variant font-bold text-sm hover:bg-surface-container-low disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex items-center gap-2 flex-1 justify-center">
              <button type="button"
                onClick={() => setIsAutoPlaying((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isAutoPlaying ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'bg-surface-container-low text-on-surface-variant border border-outline-variant'
                }`}>
                <span className="material-symbols-outlined text-[14px]">{isAutoPlaying ? 'pause' : 'play_arrow'}</span>
                {isAutoPlaying ? 'Pause' : 'Auto-play'}
              </button>
              <span className="text-xs text-on-surface-variant font-mono">{currentStep}/{totalSteps}</span>
            </div>

            {currentStep < totalSteps ? (
              <button type="button" onClick={next}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary font-bold text-sm hover:brightness-110 transition-all cursor-pointer">
                <span className="hidden sm:inline">Next</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            ) : (
              <button type="button" onClick={() => { setCurrentStep(totalSteps + 1); setAnimateIn(true); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 text-white font-bold text-sm hover:brightness-110 transition-all cursor-pointer">
                <span className="hidden sm:inline">Finish</span>
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
