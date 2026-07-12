'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import { useApp } from '../../../context/AppContext';
import { storageService } from '../../../services/storage';

export default function AddExpense() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { campaigns, recordNGOExpense, isLoading, success, error, clearMessages } = useApp();

  const [campaignId, setCampaignId] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [vendor, setVendor] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [invoiceUrl, setInvoiceUrl] = useState('');
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Active NGO campaigns
  const activeCampaigns = campaigns;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignId || !category || !amount || !vendor || !date || !description) {
      alert('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);
    setLocalSuccess(null);
    setLocalError(null);
    clearMessages();

    try {
      let finalUrl = invoiceUrl;
      
      // If a real file is chosen, upload to storage first
      if (selectedFile) {
        finalUrl = await storageService.uploadReceipt(selectedFile);
      }

      const success = await recordNGOExpense({
        campaignId,
        category,
        amount: parseFloat(amount),
        vendor,
        date,
        description,
        invoiceUrl: finalUrl || 'https://example.com/receipt-invoice.pdf',
      });

      if (success) {
        setLocalSuccess('Expense anchored to Cardano and recorded successfully!');
        // Reset form
        setCampaignId('');
        setCategory('');
        setAmount('');
        setVendor('');
        setDate('');
        setDescription('');
        setInvoiceUrl('');
        setSelectedFile(null);
      } else {
        setLocalError('Failed to anchor expense. Check wallet connection.');
      }
    } catch (err: any) {
      setLocalError(err?.message || 'Error occurred during anchoring.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-12 min-h-screen bg-background">
        <div className="max-w-4xl mx-auto">
          
          {/* Breadcrumb & Header */}
          <div className="mb-10">
            <div className="flex items-center gap-2 text-on-surface-variant mb-4">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <Link href="/ngo" className="font-label-mono text-xs hover:text-primary transition-colors uppercase font-bold">
                NGO Dashboard
              </Link>
              <span className="text-outline text-xs">/</span>
              <span className="font-label-mono text-xs text-primary font-bold uppercase">Record Spending</span>
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-3xl text-primary font-black mb-2">
              Record New Expense
            </h1>
            <p className="text-on-surface-variant max-w-2xl text-xs md:text-sm leading-relaxed">
              Ensure radical transparency by documenting every expenditure. All records are cryptographically verified and anchored on the Cardano blockchain.
            </p>
          </div>

          {localSuccess && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl bg-primary-fixed/30 p-3.5 border border-primary/20 text-xs text-primary font-semibold">
              <span className="material-symbols-outlined">check_circle</span>
              <span>{localSuccess}</span>
            </div>
          )}
          {localError && (
            <div className="mb-6 flex items-center gap-2.5 rounded-xl bg-error-container/20 p-3.5 border border-error-container/30 text-xs text-error font-semibold">
              <span className="material-symbols-outlined">error</span>
              <span>{localError}</span>
            </div>
          )}

          {/* Main Form Canvas */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
            
            {/* Left: Form Fields */}
            <div className="lg:col-span-2 space-y-gutter">
              
              <div className="bg-white border border-outline-variant/30 p-5 md:p-8 rounded-xl shadow-sm space-y-6">
                
                {/* Campaign & Category Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-bold text-on-surface-variant">
                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">CAMPAIGN SELECTOR *</label>
                    <select
                      required
                      value={campaignId}
                      onChange={e => setCampaignId(e.target.value)}
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-semibold"
                    >
                      <option value="">Select Target Campaign</option>
                      {activeCampaigns.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.title} (Goal: ₹{c.targetAmount.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">CATEGORY *</label>
                    <select
                      required
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-semibold"
                    >
                      <option value="">Select Expense Type</option>
                      <option value="Supplies & Materials">Supplies & Materials</option>
                      <option value="Logistics & Transport">Logistics & Transport</option>
                      <option value="Staff Salaries">Staff Salaries</option>
                      <option value="Administrative">Administrative</option>
                      <option value="Medical Equipment">Medical Equipment</option>
                    </select>
                  </div>
                </div>

                {/* Amount & Vendor Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-bold text-on-surface-variant">
                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">AMOUNT (₹) *</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold text-sm">₹</span>
                      <input
                        required
                        type="number"
                        placeholder="0.00"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full h-12 pl-10 pr-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-bold"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">VENDOR NAME *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Metro Stationers"
                      value={vendor}
                      onChange={e => setVendor(e.target.value)}
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-semibold"
                    />
                  </div>
                </div>

                {/* Date & Invoice URL Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-bold text-on-surface-variant">
                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">DATE OF TRANSACTION *</label>
                    <input
                      required
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-semibold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="font-label-mono block uppercase tracking-wider">INVOICE URL / RECEIPT URL</label>
                    <input
                      type="url"
                      placeholder="https://example.com/invoice.pdf"
                      value={invoiceUrl}
                      onChange={e => setInvoiceUrl(e.target.value)}
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary font-semibold"
                      disabled={!!selectedFile}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2 text-xs font-bold text-on-surface-variant">
                  <label className="font-label-mono block uppercase tracking-wider">DESCRIPTION *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Briefly explain what these funds were used for..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full p-4 rounded-lg border border-outline-variant/30 bg-white text-on-surface outline-none focus:border-primary resize-none font-semibold"
                  />
                </div>
              </div>

              {/* Upload Proof Box */}
              <div className="bg-white border border-outline-variant/30 p-5 md:p-8 rounded-xl shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">description</span>
                    <h2 className="font-headline-md text-base font-bold text-on-surface">Proof of Spending</h2>
                  </div>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-error text-xs hover:underline font-bold"
                    >
                      Clear File
                    </button>
                  )}
                </div>
                
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".jpg,.jpeg,.png,.pdf"
                />

                <div 
                  onClick={triggerFileSelect}
                  className="border-2 border-dashed border-outline-variant/30 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:border-primary hover:bg-primary-fixed/10 transition-all cursor-pointer"
                >
                  <div className="w-16 h-16 bg-primary-fixed/50 rounded-full flex items-center justify-center mb-4 text-primary">
                    <span className="material-symbols-outlined text-3xl">
                      {selectedFile ? 'task' : 'upload_file'}
                    </span>
                  </div>
                  
                  {selectedFile ? (
                    <>
                      <p className="font-bold text-primary mb-1 text-sm">{selectedFile.name}</p>
                      <p className="text-xs text-on-surface-variant">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Selected
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold text-on-surface mb-1 text-sm">Click to select files</p>
                      <p className="text-xs text-on-surface-variant mb-6">Upload invoice, receipt, or site photos (JPG, PNG, PDF)</p>
                      <button className="bg-surface-container-high border border-outline-variant/30 text-on-surface px-6 py-2 rounded-lg font-label-mono text-xs hover:bg-surface-container-highest transition-all" type="button">
                        Browse Files
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Panel: Cardano Context & Actions */}
            <div className="space-y-6">
              <div className="bg-primary text-on-primary p-5 md:p-8 rounded-xl shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-primary-fixed">lock</span>
                    <span className="font-label-mono text-xs uppercase tracking-widest text-primary-fixed font-bold">
                      Cardano Integrity
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed mb-6 text-on-primary-container font-medium">
                    This expense and its proof will be hashed and anchored to the Cardano blockchain for public verification.
                  </p>
                  <div className="flex items-start gap-3 bg-primary-container/40 p-4 rounded-lg mb-8 border border-primary-fixed/20">
                    <span className="material-symbols-outlined text-primary-fixed text-sm mt-0.5">verified_user</span>
                    <p className="text-[10px] text-on-primary-container leading-normal font-semibold">
                      Tamper-proof record created. Once anchored, this record cannot be modified or deleted.
                    </p>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-secondary-container text-on-secondary-container font-bold py-4 rounded-lg flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer text-xs"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                        Anchoring Hash...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-sm">hub</span>
                        Anchor to Cardano
                      </>
                    )}
                  </button>
                </div>
                {/* Icon Background */}
                <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '180px' }}>
                    fingerprint
                  </span>
                </div>
              </div>

              {/* Campaign Health Card */}
              <div className="bg-surface-container-low border border-outline-variant/30 p-6 rounded-xl">
                <h3 className="font-label-mono text-on-surface-variant text-[10px] mb-4 uppercase font-bold tracking-wider">
                  Campaign Health
                </h3>
                <div className="space-y-4">
                  <div className="pt-4 border-t border-outline-variant/30 flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant font-medium">Transparency Score</span>
                    <span className="px-2 py-0.5 bg-primary-fixed text-on-primary-fixed text-[10px] font-bold rounded">
                      A+ RATING
                    </span>
                  </div>
                </div>
              </div>

              {/* Help Box */}
              <div className="p-4 flex gap-4 bg-tertiary-fixed/20 rounded-lg border border-tertiary-fixed/30">
                <span className="material-symbols-outlined text-tertiary text-lg">lightbulb</span>
                <p className="text-[10px] text-on-tertiary-fixed-variant leading-normal font-semibold">
                  Need help? Organizations following the <strong className="text-tertiary">Proof of Spend</strong> protocol receive higher priority in search results.
                </p>
              </div>
            </div>

          </form>
        </div>
      </main>
    </>
  );
}
