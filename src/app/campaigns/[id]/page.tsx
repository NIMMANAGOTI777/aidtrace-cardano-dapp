'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import { useApp } from '../../../context/AppContext';
import DonationModal from '../../../components/DonationModal';

export default function CampaignDetail() {
  const { id } = useParams() as { id: string };
  const { campaigns, expenses, reports, donations, wallet } = useApp();
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; title: string; ngoName: string } | null>(null);
  
  const [allocations, setAllocations] = useState<any[]>([]);

  // Find Campaign
  const campaign = campaigns.find(c => c.id === id);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const allAllocations = JSON.parse(localStorage.getItem('aidtrace_allocations') || '[]');
      setAllocations(allAllocations.filter((a: any) => a.campaignId === id));
    }
  }, [id]);

  if (!campaign) {
    return (
      <>
        <Navbar />
        <main className="pt-32 pb-20 text-center bg-background min-h-screen">
          <span className="material-symbols-outlined text-outline text-5xl mb-4">error</span>
          <h2 className="text-xl font-bold text-on-surface">Campaign Not Found</h2>
          <p className="text-on-surface-variant text-sm mt-2">The campaign you are looking for does not exist or has been removed.</p>
          <Link href="/campaigns" className="mt-6 inline-block bg-primary text-on-primary px-6 py-2 rounded-lg font-bold">
            Back to Campaigns
          </Link>
        </main>
      </>
    );
  }

  // Stats calculation
  const campaignExpenses = expenses.filter(e => e.campaignId === id);
  const campaignDonations = donations.filter(d => d.campaignId === id);
  const report = reports.find(r => r.campaignId === id);
  
  const totalRaised = campaign.raisedAmount;
  const totalSpent = campaignExpenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingFunds = totalRaised - totalSpent;
  const utilizationPercent = totalRaised > 0 ? Math.min(100, Math.round((totalSpent / totalRaised) * 100)) : 0;
  const percentFunded = Math.min(100, Math.round((totalRaised / campaign.targetAmount) * 100)) || 0;

  return (
    <>
      <Navbar />

      <main className="bg-background text-on-surface font-body-base min-h-screen">
        {/* Hero Section */}
        <section className="relative w-full overflow-hidden bg-surface-container-lowest border-b border-outline-variant/30">
          <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-gutter items-center">
            
            <div className="order-2 lg:order-1 space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full font-label-mono text-[10px] font-bold border border-primary/20">
                    {campaign.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-tertiary font-label-mono text-xs font-semibold">
                    <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      verified
                    </span>
                    <span>NGO: {campaign.ngoName}</span>
                    {campaign.ngoVerified && (
                      <span className="text-[10px] bg-primary-fixed text-on-primary-fixed px-1.5 py-0.5 rounded font-bold ml-1">
                        VERIFIED
                      </span>
                    )}
                  </div>
                </div>
                <h1 className="font-display-lg text-display-lg-mobile md:text-4xl lg:text-5xl text-primary font-black leading-tight">
                  {campaign.title}
                </h1>
                <p className="text-on-surface-variant text-base leading-relaxed max-w-xl">
                  {campaign.description}
                </p>
              </div>

              {/* Progress Counters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-surface p-4 rounded-xl border border-outline-variant/40 shadow-sm">
                  <p className="text-on-surface-variant font-label-mono text-[10px] uppercase tracking-wider mb-1">Raised</p>
                  <p className="font-data-metric text-lg font-bold text-primary">₹{totalRaised.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-surface p-4 rounded-xl border border-outline-variant/40 shadow-sm">
                  <p className="text-on-surface-variant font-label-mono text-[10px] uppercase tracking-wider mb-1">Spent</p>
                  <p className="font-data-metric text-lg font-bold text-primary">₹{totalSpent.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-surface p-4 rounded-xl border border-outline-variant/40 shadow-sm">
                  <p className="text-on-surface-variant font-label-mono text-[10px] uppercase tracking-wider mb-1">Donors</p>
                  <p className="font-data-metric text-lg font-bold text-primary">{campaignDonations.length}</p>
                </div>
                <div className="bg-surface p-4 rounded-xl border border-outline-variant/40 shadow-sm">
                  <p className="text-on-surface-variant font-label-mono text-[10px] uppercase tracking-wider mb-1">Status</p>
                  <p className="font-data-metric text-lg font-bold text-secondary uppercase text-xs mt-1">
                    {campaign.status}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-4">
                <div className="flex justify-between items-end font-label-mono text-xs">
                  <span className="text-on-surface-variant">Funding Progress</span>
                  <span className="text-primary font-bold">
                    {percentFunded}% (₹{totalRaised.toLocaleString('en-IN')} of ₹{campaign.targetAmount.toLocaleString('en-IN')})
                  </span>
                </div>
                <div className="h-3 w-full bg-primary/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-1000"
                    style={{ width: `${percentFunded}%` }}
                  ></div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4 pt-4">
                <button
                  onClick={() => setSelectedCampaign({ id: campaign.id, title: campaign.title, ngoName: campaign.ngoName })}
                  className="bg-secondary-container text-on-secondary-container px-10 py-4 rounded-xl font-bold flex items-center gap-3 transition-transform hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
                >
                  <span className="material-symbols-outlined">favorite</span>
                  Donate Now
                </button>
                {report && (
                  <Link
                    href={`/campaigns/${campaign.id}/report`}
                    className="border-2 border-primary text-primary px-10 py-4 rounded-xl font-bold flex items-center gap-3 transition-transform hover:scale-105 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[20px]">analytics</span>
                    View Impact Report
                  </Link>
                )}
              </div>
            </div>
            
            <div className="order-1 lg:order-2 relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl relative">
                <img 
                  className="w-full h-full object-cover" 
                  src={campaign.imageUrl} 
                  alt={campaign.title}
                />
                <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md p-3 rounded-2xl flex items-center gap-3 border border-outline-variant/30">
                  <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">verified_user</span>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold leading-none">On-Chain</p>
                    <p className="text-xs font-bold text-primary mt-1">Cardano Anchored</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Main Content Details Grid */}
        <section className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          
          {/* Left Column: Details, Allocations, Expenditures */}
          <div className="lg:col-span-8 space-y-16">
            
            {/* Description */}
            <article className="space-y-6">
              <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-3 font-bold text-xl">
                <span className="material-symbols-outlined text-primary">description</span>
                About the Campaign
              </h2>
              <div className="space-y-4 text-on-surface-variant leading-relaxed text-base">
                <p>
                  AidTrace ensures complete transparency in social funding. Every donation made is recorded on the Cardano public ledger.
                  The funds are locked securely and are only disbursed against validated NGO invoices and receipts.
                </p>
                <p>
                  By publishing this campaign, the NGO has committed to direct fund utilization guidelines. Below, you can review the 
                  detailed budget allocation, vendor payments, and verified receipts associated with this project.
                </p>
              </div>
            </article>

            {/* Fund Utilization Plan */}
            <article className="space-y-6">
              <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-3 font-bold text-xl">
                <span className="material-symbols-outlined text-primary">pie_chart</span>
                Fund Utilization Plan
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {allocations.length > 0 ? (
                  allocations.map((alloc) => (
                    <div key={alloc.id} className="bg-surface p-6 rounded-2xl border border-outline-variant/30 text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                        <span className="material-symbols-outlined">payments</span>
                      </div>
                      <p className="font-bold text-primary mb-1">₹{alloc.amount.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-on-surface-variant">{alloc.purpose}</p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 text-center py-6 text-xs text-on-surface-variant">
                    No budget allocations recorded for this campaign.
                  </div>
                )}
              </div>
            </article>

            {/* Expenses Breakdown Table */}
            <article className="space-y-6">
              <div className="flex justify-between items-center border-b border-outline-variant/20 pb-4">
                <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-3 font-bold text-xl">
                  <span className="material-symbols-outlined text-primary">receipt_long</span>
                  Expense Breakdown
                </h2>
                <span className="bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full text-[10px] font-bold font-label-mono uppercase">
                  Live On-Chain
                </span>
              </div>
              
              <div className="border border-outline-variant/30 rounded-2xl bg-white shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low font-label-mono text-[10px] uppercase text-on-surface-variant">
                    <tr>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Vendor</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Proof Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-sm">
                    {campaignExpenses.length > 0 ? (
                      campaignExpenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-surface-container-lowest transition-colors">
                          <td className="px-6 py-4 font-bold text-on-surface">{exp.category}</td>
                          <td className="px-6 py-4 text-on-surface-variant">{exp.vendor}</td>
                          <td className="px-6 py-4 font-bold text-primary">₹{exp.amount.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4 text-on-surface-variant text-xs">{exp.date}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="text-xs font-label-mono text-tertiary-container hover:underline inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">verified</span>
                              Tx: {exp.txHash.substring(0, 6)}...
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-xs text-on-surface-variant">
                          No expenditures have been recorded yet for this campaign.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </article>

            {/* Impact Photos */}
            <article className="space-y-6">
              <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-3 font-bold text-xl">
                <span className="material-symbols-outlined text-primary">gallery_thumbnail</span>
                Impact Photos
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {report && report.gallery && report.gallery.length > 0 ? (
                  report.gallery.map((img, idx) => (
                    <div key={idx} className="aspect-square rounded-2xl overflow-hidden group relative border border-outline-variant/30">
                      <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" src={img} alt="Impact" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-3xl">zoom_in</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-4 py-8 text-center bg-surface-container-low/20 rounded-xl border border-dashed border-outline-variant/40 text-xs text-on-surface-variant">
                    Impact gallery will be populated once the campaign completes and reports are published.
                  </div>
                )}
              </div>
            </article>

          </div>

          {/* Right Column: Transparency Timeline Activity Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-surface-container-low/50 rounded-3xl p-5 md:p-8 border border-outline-variant/30 sticky top-28">
              <h3 className="font-headline-md text-lg font-bold text-primary mb-8 flex items-center gap-3">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  timeline
                </span>
                Activity Timeline
              </h3>
              
              <div className="space-y-8 relative">
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-outline-variant/30"></div>
                
                {/* Timeline status markers */}
                {report && (
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center ring-4 ring-white">
                      <span className="material-symbols-outlined text-white text-xs">check</span>
                    </div>
                    <p className="text-[10px] font-label-mono text-on-surface-variant mb-1 font-semibold uppercase">Published Report</p>
                    <p className="font-bold text-primary text-xs mb-1">Impact Verified</p>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      {report.summary}
                    </p>
                  </div>
                )}

                {campaignExpenses.length > 0 && (
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center ring-4 ring-white">
                      <span className="material-symbols-outlined text-white text-xs">check</span>
                    </div>
                    <p className="text-[10px] font-label-mono text-on-surface-variant mb-1 font-semibold uppercase">Expenses Recorded</p>
                    <p className="font-bold text-primary text-xs mb-1">Funds Disbursed</p>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">
                      ₹{totalSpent.toLocaleString('en-IN')} has been disbursed across {campaignExpenses.length} expenditures.
                    </p>
                  </div>
                )}

                <div className="relative pl-10">
                  <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center ring-4 ring-white">
                    <span className="material-symbols-outlined text-white text-xs">check</span>
                  </div>
                  <p className="text-[10px] font-label-mono text-on-surface-variant mb-1 font-semibold uppercase">Goal Status</p>
                  <p className="font-bold text-primary text-xs mb-1">₹{totalRaised.toLocaleString('en-IN')} Raised</p>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    Contributions recorded from {campaignDonations.length} donor transactions.
                  </p>
                </div>

                <div className="relative pl-10">
                  <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-outline-variant flex items-center justify-center ring-4 ring-white">
                    <span className="material-symbols-outlined text-white text-xs">flag</span>
                  </div>
                  <p className="text-[10px] font-label-mono text-on-surface-variant mb-1 font-semibold uppercase">Setup</p>
                  <p className="font-bold text-on-surface-variant text-xs mb-1">Campaign Launched</p>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    Created on {new Date(campaign.createdAt).toLocaleDateString()}.
                  </p>
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-outline-variant/30 text-center">
                <p className="text-xs text-on-surface-variant mb-4">Want to see the raw ledger?</p>
                <Link
                  href="/transparency"
                  className="w-full py-3 bg-white border border-outline text-primary rounded-xl font-bold text-xs hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-xs">database</span>
                  Cardanoscan Explorer
                </Link>
              </div>
            </div>
          </aside>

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
    </>
  );
}
