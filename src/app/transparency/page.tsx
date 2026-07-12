'use client';

import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import { useApp } from '../../context/AppContext';

export default function TransparencyLedger() {
  const { txs, stats } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter transaction ledger based on vendor search
  const filteredTxs = txs.filter((tx) =>
    tx.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.txHash.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Navbar />

      <main className="bg-background text-on-surface font-body-base pt-12 pb-20 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto min-h-screen">
        {/* Hero Dashboard Section */}
        <header className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-tertiary-fixed text-on-tertiary-fixed rounded-full text-xs font-label-mono uppercase tracking-wider">
                  Global Cardano Registry
                </span>
                <div className="flex items-center gap-1 text-primary text-xs font-semibold">
                  <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    verified
                  </span>
                  Verified on Cardano
                </div>
              </div>
              <h1 className="text-display-lg text-display-lg-mobile md:text-5xl text-primary font-black leading-tight">
                Public Transparency Ledger
              </h1>
              <p className="text-on-surface-variant mt-2 max-w-2xl">
                Real-time cryptographically verified audit logs of all NGO campaign donations and vendor-level expenses.
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 border border-outline-variant/40 rounded-lg hover:bg-surface-container transition-all cursor-pointer text-sm">
                <span className="material-symbols-outlined text-sm">share</span>
                Share Ledger
              </button>
            </div>
          </div>
        </header>

        {/* Bento Grid Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-12">
          <div className="glass-card p-6 rounded-xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-label-mono text-on-surface-variant uppercase font-bold">Total Funds Raised</span>
            <div className="mt-4">
              <span className="text-2xl font-black text-primary">₹{stats.totalRaised.toLocaleString('en-IN')}</span>
              <div className="flex items-center gap-1 text-primary text-xs mt-1">
                <span className="material-symbols-outlined text-[14px]">history_edu</span>
                {txs.filter((t) => t.type === 'donation').length} On-chain TXs
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-label-mono text-on-surface-variant uppercase font-bold">Total Funds Spent</span>
            <div className="mt-4">
              <span className="text-2xl font-black text-secondary">₹{stats.totalSpent.toLocaleString('en-IN')}</span>
              <div className="flex items-center gap-1 text-secondary text-xs mt-1">
                <span className="material-symbols-outlined text-[14px]">receipt_long</span>
                {txs.filter((t) => t.type === 'expense_anchor').length} Verified Proofs
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-label-mono text-on-surface-variant uppercase font-bold">Remaining Balance</span>
            <div className="mt-4">
              <span className="text-2xl font-black text-on-surface">₹{stats.remainingBalance.toLocaleString('en-IN')}</span>
              <div className="flex items-center gap-1 text-on-surface-variant text-xs mt-1">
                <span className="material-symbols-outlined text-[14px]">account_balance_wallet</span>
                Multisig Treasury
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl shadow-sm border-2 border-primary/20">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-label-mono text-on-surface-variant uppercase font-bold">Fund Utilization</span>
              <span className="text-lg font-black text-primary">{stats.utilizationPercentage}%</span>
            </div>
            <div className="w-full bg-surface-container-highest rounded-full h-3 mb-4">
              <div className="bg-primary h-3 rounded-full" style={{ width: `${stats.utilizationPercentage}%` }}></div>
            </div>
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              Proven to-impact conversion rate. Directly tracked using IPFS receipt hashes.
            </p>
          </div>
        </div>

        {/* Traceability Journey Flow */}
        <section className="mb-16">
          <h2 className="text-headline-md font-headline-md mb-8 flex items-center gap-3 font-bold text-xl">
            <span className="material-symbols-outlined text-primary">route</span>
            Traceability Journey
          </h2>
          <div className="flex flex-col lg:flex-row items-stretch gap-4 overflow-x-auto pb-4">
            {/* Step 1 */}
            <div className="flex-1 min-w-[260px] bg-white border border-outline-variant/30 p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-2 right-2 p-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-3xl opacity-20">savings</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white mb-4 text-xs font-bold font-label-mono">1</div>
              <h3 className="font-bold text-base mb-1">Donation Received</h3>
              <p className="text-xs text-on-surface-variant mb-4">Funds pooled into the transparent Cardano smart contract vault.</p>
              <div className="text-[9px] font-label-mono bg-surface-container px-2 py-1 rounded truncate">Hash: 8a7c2b...f9e1</div>
            </div>
            
            <div className="hidden lg:flex items-center justify-center">
              <span className="material-symbols-outlined text-outline-variant">arrow_forward</span>
            </div>

            {/* Step 2 */}
            <div className="flex-1 min-w-[260px] bg-white border border-outline-variant/30 p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-2 right-2 p-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-3xl opacity-20">assignment</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white mb-4 text-xs font-bold font-label-mono">2</div>
              <h3 className="font-bold text-base mb-1">Funds Allocated</h3>
              <p className="text-xs text-on-surface-variant mb-4">Approved by board members through multisig governance vote.</p>
              <div className="text-[9px] font-label-mono bg-surface-container px-2 py-1 rounded truncate">Hash: 3d1f8a...02c4</div>
            </div>

            <div className="hidden lg:flex items-center justify-center">
              <span className="material-symbols-outlined text-outline-variant">arrow_forward</span>
            </div>

            {/* Step 3 */}
            <div className="flex-1 min-w-[260px] bg-white border border-outline-variant/30 p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-2 right-2 p-3">
                <span className="material-symbols-outlined text-primary-fixed-dim text-3xl opacity-20">receipt</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white mb-4 text-xs font-bold font-label-mono">3</div>
              <h3 className="font-bold text-base mb-1">Expenses Recorded</h3>
              <p className="text-xs text-on-surface-variant mb-4">Direct payments to vendors for books and hardware assets.</p>
              <div className="text-[9px] font-label-mono bg-surface-container px-2 py-1 rounded truncate">Hash: 5e6b9c...91b0</div>
            </div>

            <div className="hidden lg:flex items-center justify-center">
              <span className="material-symbols-outlined text-outline-variant">arrow_forward</span>
            </div>

            {/* Step 4 */}
            <div className="flex-1 min-w-[260px] bg-white border-2 border-secondary-container/40 p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-2 right-2 p-3">
                <span className="material-symbols-outlined text-secondary-container text-3xl opacity-30">photo_library</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white mb-4 text-xs font-bold font-label-mono">4</div>
              <h3 className="font-bold text-base mb-1">Proofs Uploaded</h3>
              <p className="text-xs text-on-surface-variant mb-4">IPFS linked photo receipts and vendor invoices verified.</p>
              <div className="text-[9px] font-label-mono bg-surface-container px-2 py-1 rounded truncate">Hash: a2d4f5...e887</div>
            </div>
          </div>
        </section>

        {/* Detailed Expense Table */}
        <section>
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-outline-variant/20 pb-4">
            <h2 className="text-headline-md font-headline-md font-bold text-xl text-primary">On-Chain Transaction History</h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
                  search
                </span>
                <input
                  className="pl-10 pr-4 py-2 border border-outline-variant/30 rounded-lg bg-white text-xs focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="Search ledger..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/35 text-[10px] font-label-mono uppercase text-on-surface-variant">
                <tr>
                  <th className="px-6 py-4">Transaction Details</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Cardano TX Hash</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 text-sm">
                {filteredTxs.length > 0 ? (
                  filteredTxs.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-surface-container-lowest transition-colors">
                      <td className="px-6 py-4 font-semibold text-on-surface text-xs md:text-sm">
                        {tx.details}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-surface-container-high rounded text-[10px] font-bold font-label-mono uppercase text-on-surface-variant">
                          {tx.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-primary text-xs md:text-sm">
                        {tx.amountInr ? `₹${tx.amountInr.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="px-6 py-4 font-mono text-[10px] text-tertiary-container font-semibold">
                        {tx.txHash.substring(0, 16)}...
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded-full text-[10px] font-bold font-label-mono">
                          {tx.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-xs text-on-surface-variant">
                      No blockchain transactions recorded in the ledger yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
