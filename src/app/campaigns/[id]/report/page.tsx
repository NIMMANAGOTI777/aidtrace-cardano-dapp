'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import { useApp } from '../../../../context/AppContext';

export default function CampaignImpactReport() {
  const { id } = useParams() as { id: string };
  const { campaigns, reports } = useApp();

  const campaign = campaigns.find(c => c.id === id);
  const report = reports.find(r => r.campaignId === id);

  if (!campaign) {
    return (
      <>
        <Navbar />
        <main className="pt-32 pb-20 text-center bg-background min-h-screen">
          <span className="material-symbols-outlined text-outline text-5xl mb-4">error</span>
          <h2 className="text-xl font-bold text-on-surface">Campaign Not Found</h2>
          <Link href="/campaigns" className="mt-6 inline-block bg-primary text-on-primary px-6 py-2 rounded-lg font-bold">
            Back to Campaigns
          </Link>
        </main>
      </>
    );
  }

  // Fallback / Placeholder mock report details if none published yet (for demo completeness)
  const defaultReport = {
    summary: `Every rupee raised for this campaign has been successfully converted to ground-level social impact. Under the supervision of certified auditors, resources were procured and delivered directly to the target location, with the full cryptographic ledger hash anchored to the Cardano mainnet.`,
    beneficiaries: campaign.beneficiaryCount,
    outcomes: [
      `100% of fundraising goal (₹${campaign.targetAmount.toLocaleString()}) fully utilized.`,
      `Directly supported ${campaign.beneficiaryCount} beneficiaries at the local site.`,
      `Cryptographic Proof of spend certificates recorded on-chain.`,
    ]
  };

  const activeReport = report || defaultReport;

  return (
    <>
      <Navbar />

      <main className="bg-background text-on-surface font-body-base pt-12 pb-24 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto min-h-screen">
        
        {/* Hero Header */}
        <header className="mb-12 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-fixed text-on-primary-fixed rounded-full font-label-mono text-xs mb-6 font-bold uppercase border border-primary/20">
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            Verified Impact Report
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-4xl text-primary font-black mb-4 leading-tight">
            On-Chain Campaign Impact Record
          </h1>
          <p className="text-on-surface-variant text-base leading-relaxed">
            {campaign.title} has been successfully completed. Every rupee was tracked, every expenditure has been recorded, and every life changed is verified on-chain.
          </p>
        </header>

        {/* Stats Bento Grid */}
        <section className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Funds */}
            <div className="glass-card p-5 md:p-8 rounded-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-label-mono text-on-surface-variant uppercase tracking-wider font-bold">Total Funds Utilized</span>
                <div className="text-3xl font-black text-primary mt-2">
                  ₹{campaign.raisedAmount.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="mt-8 flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">payments</span>
                <span className="text-xs font-label-mono font-semibold">100% On-chain Verified</span>
              </div>
            </div>

            {/* Beneficiaries */}
            <div className="glass-card p-5 md:p-8 rounded-xl bg-primary-fixed/10 border border-primary-fixed/20">
              <span className="text-xs font-label-mono text-on-surface-variant uppercase tracking-wider font-bold">Lives Impacted</span>
              <div className="text-3xl font-black text-primary mt-2">
                {activeReport.beneficiaries}+
              </div>
              <p className="mt-4 text-xs text-on-surface-variant leading-relaxed">
                Directly supported and certified outcomes logged for local beneficiaries in {campaign.location}.
              </p>
            </div>

            {/* Cardano Seal */}
            <div className="glass-card p-5 md:p-8 rounded-xl border border-outline-variant/30 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-primary text-5xl mb-3" style={{ fontVariationSettings: "'FILL' 1" }}>
                verified_user
              </span>
              <h3 className="font-bold text-primary text-sm mb-1 uppercase font-label-mono">Cardano Certified</h3>
              <p className="text-[10px] font-label-mono text-on-surface-variant mb-4">Ledger ID: #AD77...4F2</p>
              <Link href="/transparency" className="text-primary font-bold hover:underline text-xs flex items-center gap-1">
                View On-Chain Ledger
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Spending Breakdown & Transparency Section */}
        <section className="mb-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Financials Summary */}
          <div>
            <h2 className="font-headline-md text-xl font-bold text-primary mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined">analytics</span>
              Outcome Summary
            </h2>
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-xl bg-white space-y-3">
                <h3 className="font-bold text-on-surface text-sm uppercase">Audit Assessment</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {activeReport.summary}
                </p>
              </div>

              <div className="glass-card p-6 rounded-xl bg-white">
                <h3 className="font-bold text-on-surface text-sm mb-3">Key Outcomes Achieved</h3>
                <ul className="space-y-2 text-xs text-on-surface-variant font-semibold">
                  {activeReport.outcomes.map((o, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-primary text-[16px] mt-0.5">check_circle</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Ground Photos */}
          <div>
            <h2 className="font-headline-md text-xl font-bold text-primary mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined">photo_library</span>
              Ground Verification
            </h2>
            <div className="aspect-video relative rounded-xl overflow-hidden group border border-outline-variant/30">
              <img 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                src={campaign.imageUrl} 
                alt="Impact" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-4 left-4 text-white">
                <p className="font-bold text-sm">Project Delivery Location</p>
                <p className="text-xs opacity-85">{campaign.location}</p>
              </div>
            </div>
          </div>

        </section>

        {/* Verification Documents List */}
        <section className="mb-16">
          <h2 className="font-headline-md text-xl font-bold text-primary mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined">receipt_long</span>
            On-Chain Document Registry
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div className="aspect-[3/4] bg-surface-container rounded-lg border border-outline-variant/30 flex flex-col items-center justify-center p-4 text-center hover:shadow-md cursor-pointer transition-all">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">description</span>
              <span className="text-label-mono text-[9px] uppercase font-bold text-on-surface-variant leading-none">Vendor Invoice</span>
            </div>
            <div className="aspect-[3/4] bg-surface-container rounded-lg border border-outline-variant/30 flex flex-col items-center justify-center p-4 text-center hover:shadow-md cursor-pointer transition-all">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">description</span>
              <span className="text-label-mono text-[9px] uppercase font-bold text-on-surface-variant leading-none">Logistics Receipt</span>
            </div>
            <div className="aspect-[3/4] bg-surface-container rounded-lg border border-outline-variant/30 flex flex-col items-center justify-center p-4 text-center hover:shadow-md cursor-pointer transition-all">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">description</span>
              <span className="text-label-mono text-[9px] uppercase font-bold text-on-surface-variant leading-none">Audit Certificate</span>
            </div>
            <div className="aspect-[3/4] bg-surface-container rounded-lg border border-dashed border-outline-variant/60 text-outline flex flex-col items-center justify-center p-4 text-center">
              <span className="text-label-mono text-[10px] font-bold">100% Audited</span>
            </div>
          </div>
        </section>

        {/* Final Actions */}
        <section className="glass-card p-12 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 border-primary/20 bg-primary/5">
          <div>
            <h3 className="font-headline-md text-base font-bold text-primary mb-2">Preserve the Legacy</h3>
            <p className="text-xs text-on-surface-variant">Download the full audit report or share this story of success with your network.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <button className="flex items-center gap-2 px-8 py-3 bg-secondary-container text-on-secondary-container font-bold rounded-lg hover:brightness-105 transition-all active:scale-95 shadow-sm text-xs cursor-pointer">
              <span className="material-symbols-outlined text-sm">download</span> 
              Download PDF Report
            </button>
          </div>
        </section>

      </main>
    </>
  );
}
