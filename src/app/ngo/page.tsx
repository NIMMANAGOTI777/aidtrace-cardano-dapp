'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import { useApp } from '../../context/AppContext';
import { db } from '../../services/db';

type Tab =
  | 'overview'
  | 'campaigns'
  | 'donations'
  | 'expenses'
  | 'reports'
  | 'verification';

export default function NgoDashboard() {
  const {
    currentUser,
    currentOrg,
    campaigns,
    donations,
    expenses,
    reports,
    addNewCampaign,
    publishImpactReport,
    submitNGOVerification,
    clearMessages,
    success,
    error
  } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>('overview');

  // New Campaign Form State
  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampDesc, setNewCampDesc] = useState('');
  const [newCampTarget, setNewCampTarget] = useState('');
  const [newCampLocation, setNewCampLocation] = useState('Telangana, India');
  const [newCampImage, setNewCampImage] = useState('');
  const [newCampCategory, setNewCampCategory] = useState('Education');
  const [newCampBeneficiary, setNewCampBeneficiary] = useState('');

  // New Report Form State
  const [reportCampId, setReportCampId] = useState('');
  const [reportBeneficiaries, setReportBeneficiaries] = useState('');
  const [reportSummary, setReportSummary] = useState('');
  const [reportOutcome, setReportOutcome] = useState('');

  // Verification Form State
  const [orgName, setOrgName] = useState('');
  const [regNum, setRegNum] = useState('');
  const [docUrl, setDocUrl] = useState('');

  // Filter local data to only show what belongs to current NGO
  const ngoCampaigns = campaigns.filter(c => c.ngoId === currentUser?.id);
  const ngoCampaignIds = ngoCampaigns.map(c => c.id);
  const ngoDonations = donations.filter(d => ngoCampaignIds.includes(d.campaignId));
  const ngoExpenses = expenses.filter(e => ngoCampaignIds.includes(e.campaignId));

  // NGO Metrics calculations
  const totalRaised = ngoDonations.reduce((sum, d) => sum + d.amount, 0);
  const totalExpenses = ngoExpenses.reduce((sum, e) => sum + e.amount, 0);
  const availableBalance = totalRaised - totalExpenses;
  const activeCampaignCount = ngoCampaigns.filter(c => c.status === 'active').length;
  const peopleImpacted = ngoCampaigns.reduce((sum, c) => sum + (c.status === 'completed' ? c.beneficiaryCount : 0), 0);

  // Clear messages on tab switch
  useEffect(() => {
    clearMessages();
  }, [activeTab]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampTitle || !newCampDesc || !newCampTarget || !newCampBeneficiary) {
      alert('Please fill out all required fields.');
      return;
    }

    addNewCampaign({
      title: newCampTitle,
      description: newCampDesc,
      targetAmount: parseFloat(newCampTarget),
      location: newCampLocation,
      imageUrl: newCampImage || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
      category: newCampCategory,
      beneficiaryCount: parseInt(newCampBeneficiary),
    });

    // Reset Form
    setNewCampTitle('');
    setNewCampDesc('');
    setNewCampTarget('');
    setNewCampImage('');
    setNewCampBeneficiary('');
    setActiveTab('campaigns');
  };

  const handlePublishReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportCampId || !reportBeneficiaries || !reportSummary || !reportOutcome) {
      alert('Please fill out all required fields.');
      return;
    }

    const matchingCamp = campaigns.find(c => c.id === reportCampId);
    if (!matchingCamp) return;

    publishImpactReport({
      campaignId: reportCampId,
      totalFunds: matchingCamp.targetAmount,
      spentFunds: matchingCamp.raisedAmount,
      beneficiaries: parseInt(reportBeneficiaries),
      summary: reportSummary,
      outcomes: reportOutcome.split('\n').filter(line => line.trim() !== ''),
      gallery: [matchingCamp.imageUrl]
    });

    // Reset Form
    setReportCampId('');
    setReportBeneficiaries('');
    setReportSummary('');
    setReportOutcome('');
    setActiveTab('reports');
  };

  const handleVerificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName || !regNum) {
      alert('Please enter organization name and registration number.');
      return;
    }
    submitNGOVerification(orgName, regNum, docUrl || 'https://example.com/registration-document.pdf');
  };

  // Nav Sidebar Items
  const menuItems: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'campaigns', label: 'Campaigns', icon: 'campaign' },
    { id: 'donations', label: 'Donations', icon: 'volunteer_activism' },
    { id: 'expenses', label: 'Expenses', icon: 'receipt_long' },
    { id: 'reports', label: 'Impact Reports', icon: 'assessment' },
    { id: 'verification', label: 'Org Verification', icon: 'verified_user' },
  ];

  return (
    <>
      <Navbar />

      <div className="flex h-screen overflow-hidden bg-background">
        
        {/* Sidebar Navigation */}
        <aside className="hidden md:flex flex-col w-72 bg-surface-container-lowest border-r border-outline-variant/30 z-20">
          <div className="h-20 flex items-center px-8 border-b border-outline-variant/20">
            <span className="text-xl font-extrabold text-primary font-sans flex items-center gap-2">
              <span className="material-symbols-outlined">shield</span>
              NGO Portal
            </span>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-primary text-white font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
          
          <div className="p-6 border-t border-outline-variant/20">
            <div className="bg-primary-container/20 p-4 rounded-xl flex items-center gap-3 border border-primary/10">
              <div className="w-10 h-10 rounded-full bg-primary-fixed/50 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">account_balance</span>
              </div>
              <div>
                <p className="text-[10px] text-primary uppercase font-bold font-label-mono leading-none">Node Status</p>
                <p className="text-xs font-bold text-primary mt-1">Verified Client</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20">
          
          {/* Dashboard Header Banner */}
          <header className="h-20 flex items-center justify-between px-margin-mobile md:px-margin-desktop sticky top-0 bg-background/90 backdrop-blur-md border-b border-outline-variant/30 z-10">
            <div className="flex items-center gap-2 sm:gap-4">
              <h1 className="text-lg sm:text-xl font-black text-primary font-sans capitalize">{activeTab}</h1>
              <span className="hidden sm:inline-block bg-tertiary-fixed text-on-tertiary-fixed px-3 py-1 rounded-full font-label-mono text-[9px] uppercase tracking-widest border border-tertiary-container/20">
                Active Cycle
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/ngo/add-expense"
                className="bg-secondary-container text-on-secondary-container px-4 py-2 sm:px-5 sm:py-2 rounded-xl font-bold flex items-center gap-1.5 hover:brightness-105 active:scale-95 transition-all shadow-md text-xs"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                Add Expense
              </Link>
            </div>
          </header>

          {/* Mobile Tab Switcher */}
          <div className="md:hidden flex items-center gap-2 overflow-x-auto px-margin-mobile py-3.5 bg-surface-container-low border-b border-outline-variant/30 scrollbar-none">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-primary text-white'
                    : 'bg-white text-on-surface-variant border border-outline-variant/30'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          {/* Tab content wrapper */}
          <div className="p-margin-mobile md:p-margin-desktop max-w-[1280px] mx-auto w-full space-y-gutter">
            
            {success && (
              <div className="flex items-center gap-2.5 rounded-xl bg-primary-fixed/30 p-3.5 border border-primary/20 text-xs text-primary font-semibold">
                <span className="material-symbols-outlined">check_circle</span>
                <span>{success}</span>
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2.5 rounded-xl bg-error-container/25 p-3.5 border border-error-container/30 text-xs text-error font-semibold">
                <span className="material-symbols-outlined">error</span>
                <span>{error}</span>
              </div>
            )}

            {/* OVERVIEW TAB CONTENT */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Metrics Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
                  <div className="glass-card p-6 rounded-xl shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-fixed/40 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined">payments</span>
                      </div>
                    </div>
                    <p className="text-on-surface-variant font-label-mono text-[10px] uppercase font-bold tracking-wider mb-1">Total Raised</p>
                    <h3 className="text-xl font-black text-primary">₹{totalRaised.toLocaleString('en-IN')}</h3>
                  </div>

                  <div className="glass-card p-6 rounded-xl shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-lg bg-tertiary-fixed/40 flex items-center justify-center text-tertiary">
                        <span className="material-symbols-outlined">savings</span>
                      </div>
                    </div>
                    <p className="text-on-surface-variant font-label-mono text-[10px] uppercase font-bold tracking-wider mb-1">Available Balance</p>
                    <h3 className="text-xl font-black text-on-surface">₹{availableBalance.toLocaleString('en-IN')}</h3>
                  </div>

                  <div className="glass-card p-6 rounded-xl shadow-sm border-l-4 border-l-secondary-container">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary-fixed/40 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined">outbox</span>
                      </div>
                    </div>
                    <p className="text-on-surface-variant font-label-mono text-[10px] uppercase font-bold tracking-wider mb-1">Total Expenses</p>
                    <h3 className="text-xl font-black text-on-surface">₹{totalExpenses.toLocaleString('en-IN')}</h3>
                  </div>

                  <div className="glass-card p-6 rounded-xl shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-fixed/40 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined">groups</span>
                      </div>
                    </div>
                    <p className="text-on-surface-variant font-label-mono text-[10px] uppercase font-bold tracking-wider mb-1">People Impacted</p>
                    <h3 className="text-xl font-black text-on-surface">{peopleImpacted || '150+'}</h3>
                  </div>
                </div>

                {/* Grid layout for Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
                  <div className="lg:col-span-2 space-y-gutter">
                    <div className="bg-white border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm">
                      <div className="p-6 border-b border-outline-variant/30 flex justify-between items-center">
                        <h4 className="font-bold text-on-surface text-base">Active Campaigns</h4>
                        <button onClick={() => setActiveTab('campaigns')} className="text-primary font-label-mono text-xs font-bold hover:underline">
                          View All
                        </button>
                      </div>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-surface-container-low text-[10px] uppercase font-label-mono text-on-surface-variant">
                            <tr>
                              <th className="px-6 py-4">Campaign Name</th>
                              <th className="px-6 py-4">Raised / Goal</th>
                              <th className="px-6 py-4">Progress</th>
                              <th className="px-6 py-4 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant/20 text-xs font-semibold text-on-surface">
                            {ngoCampaigns.slice(0, 3).map(c => {
                              const percent = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100)) || 0;
                              return (
                                <tr key={c.id} className="hover:bg-surface-container-lowest">
                                  <td className="px-6 py-4 font-bold">{c.title}</td>
                                  <td className="px-6 py-4 font-label-mono">₹{c.raisedAmount.toLocaleString()} / ₹{c.targetAmount.toLocaleString()}</td>
                                  <td className="px-6 py-4">
                                    <div className="w-24 h-1.5 bg-surface-container rounded-full overflow-hidden">
                                      <div className="bg-primary h-full rounded-full" style={{ width: `${percent}%` }}></div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <span className="px-2 py-0.5 bg-primary-fixed text-on-primary-fixed rounded text-[9px] font-bold">
                                      {c.status.toUpperCase()}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Right side live status card */}
                  <div className="lg:col-span-1">
                    <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm">
                      <h4 className="font-bold text-primary mb-4 flex items-center gap-2 text-sm uppercase">
                        <span className="material-symbols-outlined text-sm">security</span>
                        Blockchain Audit
                      </h4>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        All campaign allocations and expenditures are anchored onto the Cardano blockchain.
                        Donors can inspect invoice proofs and transaction hashes securely at any time.
                      </p>
                      <div className="mt-6 space-y-3">
                        <Link
                          href="/transparency"
                          className="w-full py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-surface-container transition-colors text-primary"
                        >
                          <span className="material-symbols-outlined text-sm">open_in_new</span>
                          Open Public Ledger
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CAMPAIGNS TAB CONTENT */}
            {activeTab === 'campaigns' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
                
                {/* Form to Add Campaign (1/3 width) */}
                <div className="lg:col-span-1 bg-white border border-outline-variant/30 p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-primary mb-4 text-sm uppercase">Create New Campaign</h3>
                  <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs font-semibold text-on-surface-variant">
                    <div>
                      <label className="block mb-1">Campaign Title *</label>
                      <input
                        type="text"
                        required
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="e.g. Clean Water Wells"
                        value={newCampTitle}
                        onChange={e => setNewCampTitle(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Description *</label>
                      <textarea
                        required
                        rows={3}
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Describe the campaign target and goals..."
                        value={newCampDesc}
                        onChange={e => setNewCampDesc(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-1">Target Amount (₹) *</label>
                        <input
                          type="number"
                          required
                          className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                          placeholder="Goal in INR"
                          value={newCampTarget}
                          onChange={e => setNewCampTarget(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Beneficiaries Count *</label>
                        <input
                          type="number"
                          required
                          className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                          placeholder="Target count"
                          value={newCampBeneficiary}
                          onChange={e => setNewCampBeneficiary(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-1">Category *</label>
                        <select
                          className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                          value={newCampCategory}
                          onChange={e => setNewCampCategory(e.target.value)}
                        >
                          <option>Education</option>
                          <option>Health</option>
                          <option>Relief</option>
                          <option>Environment</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1">Location *</label>
                        <input
                          type="text"
                          required
                          className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                          value={newCampLocation}
                          onChange={e => setNewCampLocation(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block mb-1">Campaign Image URL (Optional)</label>
                      <input
                        type="url"
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Image URL link"
                        value={newCampImage}
                        onChange={e => setNewCampImage(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary-container transition-all cursor-pointer text-xs"
                    >
                      Publish Campaign On-Chain
                    </button>
                  </form>
                </div>

                {/* Campaign Table (2/3 width) */}
                <div className="lg:col-span-2 bg-white border border-outline-variant/30 rounded-xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-outline-variant/30">
                    <h3 className="font-bold text-on-surface text-base">Campaign Registry</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-surface-container-low text-[10px] uppercase font-label-mono text-on-surface-variant">
                        <tr>
                          <th className="px-6 py-4">Title</th>
                          <th className="px-6 py-4">Category</th>
                          <th className="px-6 py-4">Raised Progress</th>
                          <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/20 text-xs font-semibold text-on-surface">
                        {ngoCampaigns.map(c => (
                          <tr key={c.id} className="hover:bg-surface-container-lowest">
                            <td className="px-6 py-4">
                              <p className="font-bold">{c.title}</p>
                              <p className="text-[10px] text-on-surface-variant font-label-mono mt-0.5">ID: {c.id}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-0.5 bg-surface-container-high rounded text-[9px] font-bold font-label-mono uppercase text-on-surface-variant">
                                {c.category}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-bold text-primary">₹{c.raisedAmount.toLocaleString()} / ₹{c.targetAmount.toLocaleString()}</p>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Link
                                href={`/campaigns/${c.id}`}
                                className="text-secondary hover:underline font-bold text-xs font-label-mono inline-flex items-center gap-1"
                              >
                                View Details ➔
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* DONATIONS TAB CONTENT */}
            {activeTab === 'donations' && (
              <div className="bg-white border border-outline-variant/30 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-outline-variant/30">
                  <h3 className="font-bold text-on-surface text-base">Direct Contribution Ledger</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-surface-container-low text-[10px] uppercase font-label-mono text-on-surface-variant">
                      <tr>
                        <th className="px-6 py-4">Donor Name</th>
                        <th className="px-6 py-4">Campaign</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Cardano Transaction Hash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20 text-xs font-semibold text-on-surface">
                      {ngoDonations.length > 0 ? (
                        ngoDonations.map(d => {
                          const comp = campaigns.find(c => c.id === d.campaignId);
                          return (
                            <tr key={d.id} className="hover:bg-surface-container-lowest">
                              <td className="px-6 py-4 font-bold">{d.donorName}</td>
                              <td className="px-6 py-4 text-on-surface-variant">{comp?.title || 'Unknown Cause'}</td>
                              <td className="px-6 py-4 font-bold text-primary">₹{d.amount.toLocaleString()}</td>
                              <td className="px-6 py-4 text-on-surface-variant">{new Date(d.createdAt).toLocaleDateString()}</td>
                              <td className="px-6 py-4 text-right font-mono text-[10px] text-tertiary-container">
                                {d.txHash}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-xs text-on-surface-variant">
                            No donations received yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* EXPENSES TAB CONTENT */}
            {activeTab === 'expenses' && (
              <div className="bg-white border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-outline-variant/30 flex justify-between items-center">
                  <h3 className="font-bold text-on-surface text-base">Recorded Expenditures</h3>
                  <Link
                    href="/ngo/add-expense"
                    className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold"
                  >
                    + Record Expense
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-surface-container-low text-[10px] uppercase font-label-mono text-on-surface-variant">
                      <tr>
                        <th className="px-6 py-4">Item/Service</th>
                        <th className="px-6 py-4">Vendor</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Campaign</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4 text-right">Cardano Anchor Hash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20 text-xs font-semibold text-on-surface">
                      {ngoExpenses.length > 0 ? (
                        ngoExpenses.map(e => {
                          const comp = campaigns.find(c => c.id === e.campaignId);
                          return (
                            <tr key={e.id} className="hover:bg-surface-container-lowest">
                              <td className="px-6 py-4 font-bold">{e.category}</td>
                              <td className="px-6 py-4 text-on-surface-variant">{e.vendor}</td>
                              <td className="px-6 py-4 font-bold text-primary">₹{e.amount.toLocaleString()}</td>
                              <td className="px-6 py-4 text-on-surface-variant">{comp?.title || 'Unknown Campaign'}</td>
                              <td className="px-6 py-4 text-on-surface-variant">{e.date}</td>
                              <td className="px-6 py-4 text-right font-mono text-[10px] text-tertiary-container">
                                {e.txHash.substring(0, 20)}...
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-xs text-on-surface-variant">
                            No expenses recorded. Click "Record Expense" to register procurement details.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* IMPACT REPORTS TAB CONTENT */}
            {activeTab === 'reports' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
                
                {/* Form to Add Report */}
                <div className="lg:col-span-1 bg-white border border-outline-variant/30 p-6 rounded-xl shadow-sm">
                  <h3 className="font-bold text-primary mb-4 text-sm uppercase">Publish Impact Report</h3>
                  <form onSubmit={handlePublishReport} className="space-y-4 text-xs font-semibold text-on-surface-variant">
                    <div>
                      <label className="block mb-1">Select Completed Campaign *</label>
                      <select
                        required
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        value={reportCampId}
                        onChange={e => setReportCampId(e.target.value)}
                      >
                        <option value="">-- Choose Campaign --</option>
                        {ngoCampaigns.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.title} (Goal: ₹{c.targetAmount.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1">Total Beneficiaries Reached *</label>
                      <input
                        type="number"
                        required
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="e.g. 500"
                        value={reportBeneficiaries}
                        onChange={e => setReportBeneficiaries(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Impact Summary *</label>
                      <textarea
                        required
                        rows={3}
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Provide details on project outcome and utilization..."
                        value={reportSummary}
                        onChange={e => setReportSummary(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Outcomes Achieved (One per line) *</label>
                      <textarea
                        required
                        rows={3}
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="e.g. 100 school kits delivered&#10;5 teachers appointed"
                        value={reportOutcome}
                        onChange={e => setReportOutcome(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary-container transition-all cursor-pointer text-xs"
                    >
                      Authorize &amp; Anchor Report
                    </button>
                  </form>
                </div>

                {/* Published Reports List */}
                <div className="lg:col-span-2 bg-white border border-outline-variant/30 rounded-xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-outline-variant/30">
                    <h3 className="font-bold text-on-surface text-base">Published Outcome Summary</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    {reports.filter(r => ngoCampaignIds.includes(r.campaignId)).length > 0 ? (
                      reports.filter(r => ngoCampaignIds.includes(r.campaignId)).map(r => {
                        const comp = campaigns.find(c => c.id === r.campaignId);
                        return (
                          <div key={r.id} className="p-4 border border-outline-variant/30 rounded-xl space-y-3 bg-surface-container-low/20">
                            <div className="flex justify-between items-center border-b border-outline-variant/20 pb-2">
                              <h4 className="font-bold text-primary text-sm line-clamp-1">{comp?.title}</h4>
                              <span className="text-[10px] font-bold font-label-mono bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full uppercase">
                                Verified
                              </span>
                            </div>
                            <p className="text-xs text-on-surface-variant leading-relaxed">{r.summary}</p>
                            <div className="flex justify-between text-[10px] text-on-surface-variant font-label-mono pt-2 border-t border-outline-variant/10">
                              <span>Beneficiaries Reached: {r.beneficiaries}</span>
                              <Link href={`/campaigns/${r.campaignId}/report`} className="text-secondary font-bold hover:underline">
                                View Full Public Report ➔
                              </Link>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-on-surface-variant text-center py-6">
                        No impact reports published. Fill out the form to publish a verified campaign outcome.
                      </p>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* VERIFICATION TAB CONTENT */}
            {activeTab === 'verification' && (
              <div className="max-w-xl bg-white border border-outline-variant/30 p-8 rounded-xl shadow-sm space-y-6 mx-auto">
                <div className="flex items-center gap-3 border-b border-outline-variant/20 pb-4">
                  <div className="p-2 rounded-xl bg-primary-fixed/30 text-primary">
                    <span className="material-symbols-outlined text-[24px]">verified_user</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-on-surface text-base">NGO Registration &amp; Onboarding</h3>
                    <p className="text-xs text-on-surface-variant">Submit credentials to unlock the Cardano verified status tag</p>
                  </div>
                </div>

                {currentOrg && currentOrg.isVerified ? (
                  <div className="bg-primary-fixed/20 border border-primary/20 rounded-xl p-5 text-center space-y-3">
                    <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      verified
                    </span>
                    <h4 className="font-bold text-primary text-sm">Your Organization is Verified</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed max-w-sm mx-auto">
                      All your campaigns are flagged with the "Verified NGO" badge, signaling to donors that your credentials are anchored on the Cardano ledger.
                    </p>
                  </div>
                ) : currentOrg ? (
                  <div className="bg-secondary-container/10 border border-secondary-container/30 rounded-xl p-5 text-center space-y-3">
                    <span className="material-symbols-outlined text-secondary text-4xl animate-pulse">
                      hourglass_empty
                    </span>
                    <h4 className="font-bold text-secondary text-sm">Verification Review Pending</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed max-w-sm mx-auto">
                      Your legal credentials have been recorded on-chain. An administrator is currently auditing your registered details.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleVerificationSubmit} className="space-y-4 text-xs font-semibold text-on-surface-variant">
                    <div>
                      <label className="block mb-1">Legal Organization Name *</label>
                      <input
                        type="text"
                        required
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Registered NGO name"
                        value={orgName}
                        onChange={e => setOrgName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Registration/Tax Exemption Number *</label>
                      <input
                        type="text"
                        required
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="e.g. E-8472-TELANGANA"
                        value={regNum}
                        onChange={e => setRegNum(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block mb-1">Onboarding Verification Document URL (PDF/Doc) *</label>
                      <input
                        type="url"
                        className="w-full border border-outline-variant/30 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-primary"
                        placeholder="https://example.com/certificate.pdf"
                        value={docUrl}
                        onChange={e => setDocUrl(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary-container transition-all cursor-pointer text-xs shadow-md"
                    >
                      Anchor Credentials for Verification
                    </button>
                  </form>
                )}
              </div>
            )}

          </div>
        </main>
      </div>
    </>
  );
}
