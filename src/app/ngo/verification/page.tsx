'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import { useApp } from '../../../context/AppContext';

export default function NgoVerification() {
  const router = useRouter();
  const { currentOrg, submitNGOVerification, verifyNGOOrganization, isLoading } = useApp();

  const [name, setName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [repName, setRepName] = useState('');
  const [repEmail, setRepEmail] = useState('');
  const [docFile, setDocFile] = useState('reg_certificate.pdf');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !regNumber || !repName || !repEmail) {
      alert('Please fill out all required fields.');
      return;
    }

    submitNGOVerification(name, regNumber, `https://ipfs.io/ipfs/QmP9J2y3X1k.../${docFile}`);
  };

  const handleInstantVerify = () => {
    if (currentOrg) {
      verifyNGOOrganization(currentOrg.id);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background text-on-surface font-body-base pt-12 pb-20 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto">
        <div className="max-w-2xl mx-auto">
          
          {/* Back button */}
          <button
            onClick={() => router.push('/ngo')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors mb-6 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to NGO Dashboard
          </button>

          {/* Verification Status Banner (If registered already) */}
          {currentOrg && (
            <div className="bg-white rounded-2xl border border-outline-variant/30 p-6 shadow-sm space-y-4 mb-6">
              <div className="flex justify-between items-center border-b border-outline-variant/20 pb-3">
                <h3 className="text-xs font-black text-on-surface uppercase tracking-wider font-label-mono">On-Chain Registry</h3>
                {currentOrg.isVerified ? (
                  <span className="text-primary font-bold bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full flex items-center gap-1 uppercase text-[10px]">
                    <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span> Verified
                  </span>
                ) : (
                  <span className="text-secondary font-bold bg-secondary-container/20 px-3 py-1 rounded-full uppercase text-[10px]">
                    ⌛ Under Review
                  </span>
                )}
              </div>

              <div className="space-y-2.5 text-xs text-on-surface-variant font-semibold">
                <div className="flex justify-between">
                  <span className="text-outline">NGO Name:</span>
                  <span className="font-bold text-on-surface">{currentOrg.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Registration Number:</span>
                  <span className="font-mono text-on-surface">{currentOrg.registrationNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Anchored Document URI:</span>
                  <span className="font-mono text-primary text-[10px] truncate max-w-[200px]">{currentOrg.documentUrl}</span>
                </div>
              </div>

              {/* Evaluator Panel Trigger */}
              {!currentOrg.isVerified && (
                <div className="pt-4 border-t border-outline-variant/20 bg-secondary-container/5 p-4 rounded-xl border border-secondary-container/20 mt-2 space-y-2">
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block font-label-mono">Sandbox Reviewer Panel</span>
                  <p className="text-[10px] text-on-secondary-container leading-normal">
                    For hackathon evaluation, click "Authorize NGO Verification" to simulate the governance approval node verifying registration credentials on-chain.
                  </p>
                  <button
                    onClick={handleInstantVerify}
                    className="bg-secondary-container hover:brightness-105 text-on-secondary-container px-4 py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    Authorize NGO Verification (Demo)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Form Card */}
          <div className="bg-white rounded-2xl border border-outline-variant/30 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary font-label-mono">KYC Onboarding Portal</span>
              <h1 className="text-display-lg text-display-lg-mobile md:text-2xl text-primary font-black mt-1">NGO Verification Request</h1>
              <p className="text-xs text-on-surface-variant mt-0.5">Submit official corporate credentials and representative profiles to anchor credentials on-chain.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-on-surface-variant">
              
              {/* Organization Info */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-extrabold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-1">Organization Information</h4>
                <div>
                  <label className="block mb-1">Official Name of NGO *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vidya Vahini Foundation"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant/30 px-3 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">Registration Certificate (Number) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NGO/TEL/2022/89456"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant/30 px-3 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Representative Info */}
              <div className="space-y-3 pt-2">
                <h4 className="text-[10px] font-extrabold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-1">Authorized Representative</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1">Director / Signatory Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Srilatha V."
                      value={repName}
                      onChange={(e) => setRepName(e.target.value)}
                      className="w-full rounded-lg border border-outline-variant/30 px-3 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Official Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="contact@vidyavahini.org"
                      value={repEmail}
                      onChange={(e) => setRepEmail(e.target.value)}
                      className="w-full rounded-lg border border-outline-variant/30 px-3 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Document upload fields */}
              <div className="space-y-3 pt-2">
                <h4 className="text-[10px] font-extrabold text-outline uppercase tracking-wider border-b border-outline-variant/20 pb-1">KYC Credentials Upload</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block mb-1">Registration Certificate (PDF/JPG) *</label>
                    <div className="rounded-lg border border-dashed border-outline-variant/40 p-4 bg-surface-container-low text-center relative hover:bg-surface-container transition-colors">
                      <span className="text-xl">📁</span>
                      <p className="text-[10px] text-on-surface-variant font-bold mt-1">reg_certificate.pdf</p>
                      <input
                        type="file"
                        disabled
                        className="absolute inset-0 opacity-0 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block mb-1">Authorized Signatory ID Proof *</label>
                    <div className="rounded-lg border border-dashed border-outline-variant/40 p-4 bg-surface-container-low text-center relative hover:bg-stone-100/50 transition-colors">
                      <span className="text-xl">📁</span>
                      <p className="text-[10px] text-on-surface-variant font-bold mt-1">representative_id.pdf</p>
                      <input
                        type="file"
                        disabled
                        className="absolute inset-0 opacity-0 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-primary-fixed/10 border border-primary-fixed/20 rounded-xl p-3.5 flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary text-lg mt-0.5">verified_user</span>
                <p className="text-[10px] text-on-primary-fixed-variant font-medium leading-relaxed">
                  "Proof will be cryptographically verified and anchored to Cardano." Document hashes will be recorded on the verification registry for public auditability.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary-container text-white py-3.5 rounded-lg font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer text-xs"
              >
                {isLoading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                    Submitting Registration...
                  </>
                ) : (
                  <>
                    <span>🛡️</span>
                    Submit Verification Details
                  </>
                )}
              </button>

            </form>
          </div>

        </div>
      </main>
    </>
  );
}
