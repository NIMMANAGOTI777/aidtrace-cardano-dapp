'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import { useApp } from '../../context/AppContext';

export default function DonorDashboard() {
  const { wallet, donations, campaigns } = useApp();

  // For demo, we consider all donations in context since the donor role is selected
  // We can filter by donorName or wallet connected state
  const donorName = wallet?.connected ? wallet.walletName : 'Aryan';
  const myDonations = donations;

  // Calculate stats
  const totalDonated = myDonations.reduce((sum, d) => sum + d.amount, 0);
  
  // Unique campaigns funded
  const uniqueCampaignIds = Array.from(new Set(myDonations.map(d => d.campaignId)));
  const fundedCampaigns = campaigns.filter(c => uniqueCampaignIds.includes(c.id));
  
  // Lives impacted (mock calculation based on campaigns and beneficiary count)
  const totalLivesImpacted = fundedCampaigns.reduce((sum, c) => sum + Math.round(c.beneficiaryCount * 0.1), 0);

  return (
    <>
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-12 min-h-screen bg-background">
        {/* Header & Welcome */}
        <header className="mb-12">
          <h1 className="font-display-lg text-display-lg-mobile md:text-4xl text-primary font-black mb-2">
            Namaste, {donorName.split(' ')[0]}.
          </h1>
          <p className="text-on-surface-variant font-body-base max-w-2xl text-sm md:text-base">
            Your contributions are building a transparent future. Every Rupee you've donated is tracked on-chain from your wallet to the final beneficiary.
          </p>
        </header>

        {/* Stats Bento Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-12">
          <div className="bg-surface-container-lowest border border-outline-variant/40 p-5 md:p-8 rounded-xl shadow-sm hover:border-primary transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className="material-symbols-outlined text-primary text-3xl">account_balance_wallet</span>
              <span className="font-label-mono text-xs text-primary bg-primary-fixed px-3 py-1 rounded-full font-bold uppercase">
                Total Donated
              </span>
            </div>
            <div className="text-3xl font-black text-on-surface mb-1">
              ₹{totalDonated.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-on-surface-variant">Across {myDonations.length} contributions</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 p-5 md:p-8 rounded-xl shadow-sm hover:border-primary transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className="material-symbols-outlined text-primary text-3xl">diversity_1</span>
              <span className="font-label-mono text-xs text-primary bg-primary-fixed px-3 py-1 rounded-full font-bold uppercase">
                Lives Impacted
              </span>
            </div>
            <div className="text-3xl font-black text-on-surface mb-1">
              {totalLivesImpacted > 0 ? totalLivesImpacted : '150+'}
            </div>
            <p className="text-xs text-on-surface-variant">Verified outcome records</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/40 p-5 md:p-8 rounded-xl shadow-sm hover:border-primary transition-colors relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <span className="material-symbols-outlined text-primary text-3xl">verified</span>
                <span className="font-label-mono text-xs text-primary bg-primary-fixed px-3 py-1 rounded-full font-bold uppercase">
                  Trust Score
                </span>
              </div>
              <div className="text-3xl font-black text-on-surface mb-1">99.8%</div>
              <p className="text-xs text-on-surface-variant">On-chain verification rate</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
          
          {/* Left Column: Live Status */}
          <div className="lg:col-span-1 space-y-gutter">
            <h2 className="font-headline-md text-base font-bold text-on-surface flex items-center gap-2 mb-4 uppercase tracking-wider">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary-container animate-pulse"></span>
              Current Activity
            </h2>
            
            {fundedCampaigns.length > 0 ? (
              fundedCampaigns.slice(0, 2).map((c) => {
                const percent = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100)) || 0;
                return (
                  <div key={c.id} className="bg-white border border-outline-variant/40 p-6 rounded-xl shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-label-mono text-[10px] text-secondary font-bold bg-secondary-container/20 px-2 py-0.5 rounded uppercase">
                        {c.category}
                      </span>
                      <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                        security
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-on-surface mb-3 line-clamp-1">{c.title}</h3>
                    
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex-grow h-2 bg-primary-fixed/30 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${percent}%` }}></div>
                      </div>
                      <span className="font-label-mono text-xs text-primary font-bold">{percent}%</span>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-surface-container rounded-lg border border-outline-variant/20">
                      <span className="material-symbols-outlined text-primary text-[20px]">receipt_long</span>
                      <div>
                        <p className="text-[9px] font-label-mono text-on-surface-variant font-bold uppercase leading-none">CURRENT STATUS</p>
                        <p className="text-xs font-bold text-primary mt-1">
                          {c.status === 'active' ? 'Campaign Fundraising' : 'Funds Disbursed & Active'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white border border-outline-variant/40 p-6 rounded-xl shadow-sm text-center text-xs text-on-surface-variant">
                You have no active sponsorships. Click "Explore Campaigns" to get started.
              </div>
            )}
          </div>

          {/* Right Column: Donation History */}
          <div className="lg:col-span-2 space-y-gutter">
            <div className="flex justify-between items-end mb-4">
              <h2 className="font-headline-md text-base font-bold text-on-surface uppercase tracking-wider">Donation History</h2>
              <button className="text-primary font-label-mono text-xs hover:underline font-bold">
                Download Annual Report
              </button>
            </div>
            
            <div className="bg-white border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant/35 text-[10px] font-label-mono uppercase text-on-surface-variant">
                    <tr>
                      <th className="px-6 py-4">Campaign &amp; Date</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                      <th className="px-6 py-4">Verification</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-sm">
                    {myDonations.length > 0 ? (
                      myDonations.map((d) => {
                        const comp = campaigns.find(c => c.id === d.campaignId);
                        return (
                          <tr key={d.id} className="hover:bg-surface-container-lowest transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-bold text-on-surface text-xs md:text-sm line-clamp-1">{comp?.title || 'Relief Campaign'}</p>
                              <p className="text-[10px] text-on-surface-variant mt-1 font-label-mono">{new Date(d.createdAt).toLocaleDateString()}</p>
                            </td>
                            <td className="px-6 py-4 text-right font-bold text-on-surface">
                              ₹{d.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-primary">
                                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                                  verified
                                </span>
                                <span className="text-[10px] font-bold font-label-mono bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full">
                                  On-Chain
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Link
                                href={`/campaigns/${d.campaignId}`}
                                className="inline-flex items-center gap-1.5 text-secondary hover:text-secondary-container font-label-mono text-xs font-bold transition-colors"
                              >
                                Track Journey
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-xs text-on-surface-variant">
                          No donations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      </main>
    </>
  );
}
