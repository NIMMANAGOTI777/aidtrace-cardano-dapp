'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';
import DonationModal from '../components/DonationModal';
import ShowcaseDemo from '../components/ShowcaseDemo';

export default function LandingPage() {
  const { campaigns, txs, stats } = useApp();
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; title: string; ngoName: string } | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  // Featured / Urgent campaigns
  const featuredCampaigns = campaigns.slice(0, 3);

  // Extract last 2 transactions for live feed
  const liveTxs = txs.slice(0, 2);

  return (
    <>
      <Navbar />
      
      <main className="bg-background text-on-surface font-body-base overflow-x-hidden min-h-screen">
        {/* Hero Section */}
        <section className="relative py-12 lg:py-28 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-fixed text-on-primary-fixed rounded-full mb-6 font-label-mono text-label-mono text-xs">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              Powered by Cardano Blockchain
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-5xl lg:text-6xl text-primary font-black leading-tight mb-6">
              Every Donation. <br />
              <span className="text-secondary-container">Fully Traceable.</span>
            </h1>
            <p className="text-on-surface-variant text-base md:text-lg mb-8 leading-relaxed">
              AidTrace bridges the trust gap in Indian philanthropy. Track every Rupee from your wallet to the ground-level impact through radical, on-chain transparency.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/campaigns"
                className="px-8 py-4 bg-secondary-container text-on-secondary-container rounded-xl font-bold shadow-lg hover:brightness-110 transition-all flex items-center gap-2"
              >
                Explore Campaigns 
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
              <Link
                href="/ngo"
                className="px-8 py-4 bg-white border border-outline-variant text-primary rounded-xl font-bold hover:bg-surface-container-low transition-all"
              >
                Start a Campaign
              </Link>
            </div>

            {/* Demo CTA */}
            <button
              type="button"
              onClick={() => setShowDemo(true)}
              className="mt-4 inline-flex items-center gap-2.5 px-6 py-3 rounded-xl border-2 border-dashed border-primary/40 text-primary font-bold hover:border-primary hover:bg-primary/5 transition-all duration-200 group"
            >
              <span className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              </span>
              See How AidTrace Works
              <span className="text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-300 px-1.5 py-0.5 rounded-full">LIVE DEMO</span>
            </button>
          </div>
          
          {/* Live Feed Container */}
          <div className="relative hidden md:block">
            <div className="glass-card p-8 rounded-3xl border border-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className="px-3 py-1 bg-primary-fixed/50 text-on-primary-fixed text-xs font-bold rounded-full">LIVE FEED</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-primary mb-6">Real-time Impact</h3>
              
              <div className="space-y-6">
                {liveTxs.length > 0 ? (
                  liveTxs.map((tx, idx) => (
                    <div key={idx} className="flex justify-between items-end border-b border-outline-variant/30 pb-4 last:border-0 last:pb-0">
                      <div>
                        <p className="font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider text-xs mb-1">
                          {tx.type === 'donation' ? 'Donation Received' : tx.type === 'expense_anchor' ? 'Expense Verified' : 'Block Anchor'}
                        </p>
                        <p className="font-bold text-primary">
                          {tx.amountInr ? `₹${tx.amountInr.toLocaleString('en-IN')}` : 'Verified'}{' '}
                          <span className="text-xs font-normal text-on-surface-variant">
                            {tx.type === 'donation' ? 'contributed to cause' : 'anchored for audit'}
                          </span>
                        </p>
                        <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">{tx.details}</p>
                      </div>
                      <span className="text-xs text-tertiary font-label-mono ml-4">
                        {tx.txHash.substring(0, 6)}...{tx.txHash.substring(tx.txHash.length - 4)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-on-surface-variant">No active transactions found on-chain.</p>
                )}
              </div>
              
              <div className="mt-8 p-4 bg-primary/5 rounded-xl border border-primary/10 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white">
                  <span className="material-symbols-outlined">security</span>
                </div>
                <div>
                  <p className="font-bold text-primary">Trust Guarantee</p>
                  <p className="text-sm text-on-surface-variant">100% On-Chain Proof of Reserve</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Dashboard */}
        <section className="py-12 bg-primary">
          <div className="px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-gutter text-on-primary">
              <div className="text-center md:text-left md:border-r md:border-on-primary-container/20">
                <p className="font-label-mono text-label-mono opacity-80 text-[10px] sm:text-xs mb-2">Total Donations</p>
                <p className="font-display-lg text-2xl lg:text-4xl font-extrabold">₹{stats.totalRaised.toLocaleString('en-IN')}</p>
              </div>
              <div className="text-center md:text-left md:border-r md:border-on-primary-container/20">
                <p className="font-label-mono text-label-mono opacity-80 text-[10px] sm:text-xs mb-2">Verified Campaigns</p>
                <p className="font-display-lg text-2xl lg:text-4xl font-extrabold">{stats.totalCampaigns}</p>
              </div>
              <div className="text-center md:text-left md:border-r md:border-on-primary-container/20">
                <p className="font-label-mono text-label-mono opacity-80 text-[10px] sm:text-xs mb-2">Verified Expenses</p>
                <p className="font-display-lg text-2xl lg:text-4xl font-extrabold">{stats.utilizationPercentage}%</p>
              </div>
              <div className="text-center md:text-left">
                <p className="font-label-mono text-label-mono opacity-80 text-[10px] sm:text-xs mb-2">Total Donors</p>
                <p className="font-display-lg text-2xl lg:text-4xl font-extrabold">{stats.totalDonors}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Campaigns */}
        <section className="py-24 bg-surface-container-low/30 border-b border-outline-variant/30">
          <div className="px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <h2 className="font-display-lg text-display-lg-mobile md:text-4xl text-primary font-black mb-4">Urgent Campaigns</h2>
                <p className="text-on-surface-variant max-w-xl">Transparently managed relief efforts requiring immediate support. Track your impact in real-time.</p>
              </div>
              <Link href="/campaigns" className="text-primary font-bold flex items-center gap-2 hover:underline font-label-mono text-sm">
                View All Campaigns 
                <span className="material-symbols-outlined">arrow_right_alt</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {featuredCampaigns.map((c) => {
                const percent = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100)) || 0;
                return (
                  <article key={c.id} className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col h-full">
                    <div className="relative h-56 overflow-hidden">
                      <img 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        src={c.imageUrl} 
                        alt={c.title}
                      />
                      <div className="absolute top-4 left-4 bg-primary/95 text-white px-3 py-1 rounded-full text-xs font-bold font-label-mono flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">category</span> {c.category}
                      </div>
                      {c.status === 'completed' && (
                        <div className="absolute top-4 right-4 bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full text-[10px] font-bold font-label-mono">
                          COMPLETED
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-label-mono text-on-surface-variant font-semibold">NGO: {c.ngoName}</span>
                        {c.ngoVerified && (
                          <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                        )}
                      </div>
                      
                      <Link href={`/campaigns/${c.id}`} className="hover:text-primary transition-colors">
                        <h3 className="font-headline-md text-lg font-bold text-on-surface mb-4 leading-snug group-hover:text-primary">{c.title}</h3>
                      </Link>
                      
                      <div className="mt-auto space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-end">
                            <span className="text-data-metric font-data-metric text-primary text-base font-bold">
                              ₹{c.raisedAmount.toLocaleString('en-IN')}{' '}
                              <span className="text-xs font-label-mono text-on-surface-variant font-normal">raised</span>
                            </span>
                            <span className="text-xs font-bold text-primary font-label-mono">{percent}%</span>
                          </div>
                          
                          <div className="h-2.5 w-full bg-primary-fixed/20 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" style={{ width: `${percent}%` }}></div>
                          </div>
                          
                          <div className="flex justify-between text-[11px] font-label-mono text-on-surface-variant/80">
                            <span>Goal: ₹{c.targetAmount.toLocaleString('en-IN')}</span>
                            <span>Target: {c.beneficiaryCount} Beneficiaries</span>
                          </div>
                        </div>
                        
                        <div className="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
                          <span className="material-symbols-outlined text-secondary text-[20px]">target</span>
                          <div>
                            <p className="text-[10px] text-on-surface-variant uppercase font-bold font-label-mono leading-none">Location</p>
                            <p className="text-xs font-semibold text-on-surface mt-0.5">{c.location}</p>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => setSelectedCampaign({ id: c.id, title: c.title, ngoName: c.ngoName })}
                          className="w-full py-3 bg-secondary-container text-on-secondary-container font-bold rounded-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                        >
                          Donate Now
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section className="py-16 md:py-24 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display-lg text-display-lg-mobile md:text-4xl text-primary font-black mb-4">How AidTrace Works</h2>
            <p className="text-on-surface-variant">Bridging Web3 Cardano architecture with direct, audited field operations for verified transparency.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-white border border-outline-variant/30 rounded-2xl">
              <span className="text-4xl font-black text-primary-fixed/80 font-label-mono">01</span>
              <h4 className="text-lg font-bold text-primary mt-4 mb-2">Connect & Donate</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Connect your Cardano wallet. Make P2P donations directly into campaign wallets. Transactions are secured and verified on the ledger instantly.
              </p>
            </div>
            <div className="p-6 bg-white border border-outline-variant/30 rounded-2xl">
              <span className="text-4xl font-black text-primary-fixed/80 font-label-mono">02</span>
              <h4 className="text-lg font-bold text-primary mt-4 mb-2">Anchored Expenditures</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                NGOs record every purchase order, invoice, and vendor payment. Receipts are cryptographically hashed and anchored on Cardano to prevent falsification.
              </p>
            </div>
            <div className="p-6 bg-white border border-outline-variant/30 rounded-2xl">
              <span className="text-4xl font-black text-primary-fixed/80 font-label-mono">03</span>
              <h4 className="text-lg font-bold text-primary mt-4 mb-2">Audited Outcomes</h4>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Impact reports detail project outcomes. Every rupee is cross-referenced with vendor invoices, physical receipts, and on-chain hash anchors.
              </p>
            </div>
          </div>
        </section>
      </main>

      {selectedCampaign && (
        <DonationModal
          campaignId={selectedCampaign.id}
          campaignTitle={selectedCampaign.title}
          ngoName={selectedCampaign.ngoName}
          onClose={() => setSelectedCampaign(null)}
        />
      )}

      {showDemo && <ShowcaseDemo onClose={() => setShowDemo(false)} />}
    </>
  );
}
