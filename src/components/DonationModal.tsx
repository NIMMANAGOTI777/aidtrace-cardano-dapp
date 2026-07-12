'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { cardanoService } from '../services/cardano';

interface DonationModalProps {
  campaignId: string;
  campaignTitle: string;
  ngoName: string;
  onClose: () => void;
}

type FlowStep = 1 | 2 | 3 | 4; // 1: Amount, 2: Connect, 3: Review, 4: Success

export default function DonationModal({ campaignId, campaignTitle, ngoName, onClose }: DonationModalProps) {
  const { wallet, connectCardanoWallet, donateToCampaign } = useApp();
  
  const [step, setStep] = useState<FlowStep>(wallet?.connected ? 1 : 2);
  const [amount, setAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [txHash, setTxHash] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Exchange rate: 1 ADA = ₹47
  const exchangeRate = 47;
  const activeAmount = customAmount ? parseFloat(customAmount) : amount;
  const adaAmount = parseFloat((activeAmount / exchangeRate).toFixed(2)) || 0;

  const handleWalletSelect = async (walletName: string) => {
    setIsSubmitting(true);
    setModalError(null);
    const success = await connectCardanoWallet(walletName);
    setIsSubmitting(false);
    if (success) {
      setStep(1); // Proceed to select amount
    } else {
      setModalError('Failed to connect wallet. Fallback to mock session.');
    }
  };

  const handleAmountSubmit = () => {
    if (isNaN(activeAmount) || activeAmount <= 0) {
      setModalError('Please enter a valid amount.');
      return;
    }
    const validation = cardanoService.validatePreprodNetwork(wallet);
    if (!validation.valid) {
      setModalError(validation.error || 'Wrong network! Please switch your wallet network to Preprod.');
      return;
    }
    setModalError(null);
    setStep(3); // Go to review
  };

  const handleConfirmDonation = async () => {
    setIsSubmitting(true);
    setModalError(null);
    
    // Simulate loading state (processing) inside submission
    const hash = await donateToCampaign(campaignId, activeAmount, donorName || 'Anonymous Donor');
    
    setIsSubmitting(false);
    if (hash) {
      setTxHash(hash);
      setStep(4); // Success!
    } else {
      setModalError('Transaction failed or was rejected by wallet.');
      setStep(3);
    }
  };

  const presets = [500, 1000, 2500, 5000];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-outline-variant/30 overflow-y-auto max-h-[90vh] relative">
        
        {/* Close Button */}
        {!isSubmitting && step !== 4 && (
          <button
            onClick={onClose}
            className="absolute top-8 right-8 text-on-surface-variant hover:text-on-surface font-bold text-lg cursor-pointer z-20"
          >
            ✕
          </button>
        )}

        {/* Progress Header */}
        <div className="bg-surface-container-low px-8 pt-8 pb-4 flex justify-between items-center border-b border-outline-variant/20">
          <div className="flex items-center gap-2">
            <span className="text-primary font-extrabold text-lg font-sans">AidTrace</span>
            <span className="text-on-surface-variant font-label-mono text-[10px] uppercase tracking-widest border-l border-outline-variant/30 pl-2 ml-2">
              Secure Donation
            </span>
          </div>
          <div className="flex gap-1.5" id="step-indicators">
            <div className={`w-8 h-1.5 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-outline-variant'}`}></div>
            <div className={`w-8 h-1.5 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-outline-variant'}`}></div>
            <div className={`w-8 h-1.5 rounded-full ${step >= 3 ? 'bg-primary' : 'bg-outline-variant'}`}></div>
            <div className={`w-8 h-1.5 rounded-full ${step >= 4 ? 'bg-primary' : 'bg-outline-variant'}`}></div>
          </div>
        </div>

        {modalError && (
          <div className="mx-8 mt-4 flex items-center gap-2.5 rounded-xl bg-error-container/20 p-3.5 border border-error-container/30 text-xs text-error">
            <span className="material-symbols-outlined text-[16px]">error</span>
            <span>{modalError}</span>
          </div>
        )}

        {/* STEP 1: Select Amount */}
        {step === 1 && (
          <section className="p-5 sm:p-8">
            <div className="mb-6">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider font-label-mono">Campaign: {ngoName}</span>
              <h2 className="font-headline-md text-xl text-on-surface font-bold mt-1 mb-2 line-clamp-1">{campaignTitle}</h2>
              <p className="text-on-surface-variant text-xs">Choose the amount in Indian Rupees (₹) you wish to sponsor.</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmount(val);
                    setCustomAmount('');
                  }}
                  className={`p-4 border rounded-lg text-left group transition-all cursor-pointer ${
                    amount === val && !customAmount
                      ? 'border-primary bg-primary-fixed/20'
                      : 'border-outline-variant/40 hover:border-primary hover:bg-primary-fixed/10'
                  }`}
                >
                  <span className="block text-[10px] font-label-mono text-on-surface-variant mb-1">Preset Amount</span>
                  <span className="text-base font-bold text-primary font-sans">₹{val.toLocaleString('en-IN')}</span>
                </button>
              ))}

              <div className="relative col-span-2">
                <span className="absolute left-4 top-4 text-[10px] font-label-mono text-on-surface-variant uppercase font-semibold">Custom Amount (₹)</span>
                <input
                  className="w-full pt-8 pb-3 px-4 border border-outline-variant/40 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-transparent text-lg font-bold text-primary placeholder:text-outline-variant/50 outline-none"
                  placeholder="₹ Minimum 100"
                  type="number"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmount(0);
                  }}
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-[10px] font-label-mono font-bold text-on-surface-variant uppercase mb-1.5">Donor Name (Optional)</label>
              <input
                className="w-full px-4 h-12 border border-outline-variant/40 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-transparent text-sm font-semibold outline-none"
                placeholder="Enter name or leave blank for anonymous"
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
              />
            </div>

            <div className="bg-primary-fixed/10 border border-primary-fixed/30 rounded-xl p-3.5 mb-6 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">verified_user</span>
              <p className="text-[10px] text-on-primary-fixed-variant leading-relaxed font-medium">
                Your wallet balance is <span className="font-bold">{wallet?.balanceAda} ADA</span>. This transaction will debit <span className="font-bold">~{adaAmount} ADA</span> + Cardano gas fees (~0.17 ADA).
              </p>
            </div>

            <button
              onClick={handleAmountSubmit}
              className="w-full py-4 bg-secondary-container text-on-secondary-container font-bold rounded-lg shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Next: Review Details
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </section>
        )}

        {/* STEP 2: Connect Wallet */}
        {step === 2 && (
          <section className="p-5 sm:p-8">
            <div className="mb-6">
              <h2 className="font-headline-md text-xl text-on-surface font-bold mb-1">Connect Cardano Wallet</h2>
              <p className="text-on-surface-variant text-xs">Choose your preferred secure wallet to authorize the donation.</p>
            </div>

            <div className="space-y-3 mb-6">
              {cardanoService.getAvailableWallets().map((w) => (
                <button
                  key={w.name}
                  disabled={isSubmitting}
                  onClick={() => handleWalletSelect(w.name)}
                  className="w-full flex items-center justify-between p-4 border border-outline-variant/40 rounded-lg hover:border-primary hover:bg-primary-fixed/10 transition-all group cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-xl">
                      {w.icon}
                    </div>
                    <div className="text-left">
                      <span className="font-bold text-sm text-on-surface group-hover:text-primary">{w.name}</span>
                      <p className="text-[9px] text-on-surface-variant mt-0.5">
                        {w.isMock ? 'Instant sandbox environment connection' : 'Browser injected wallet'}
                      </p>
                    </div>
                  </div>
                  {isSubmitting ? (
                    <span className="material-symbols-outlined animate-spin text-primary">sync</span>
                  ) : (
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">arrow_forward</span>
                  )}
                </button>
              ))}
            </div>

            <p className="text-center text-label-mono text-on-surface-variant text-xs flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                lock
              </span>
              Your private keys never leave your device.
            </p>
          </section>
        )}

        {/* STEP 3: Review & Process */}
        {step === 3 && (
          <section className="p-5 sm:p-8">
            {isSubmitting ? (
              <div className="text-center py-10">
                <div className="relative w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-primary-fixed border-t-primary animate-spin" />
                  <span className="material-symbols-outlined text-primary text-2xl animate-pulse">token</span>
                </div>
                <h3 className="font-headline-md text-base font-bold text-on-surface mb-2">Submitting to Cardano Network...</h3>
                <p className="text-xs text-on-surface-variant max-w-xs mx-auto leading-relaxed">
                  We are assembling the UTXO transaction with the campaign metadata. Please authorize in your wallet popup.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="p-2 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">arrow_back</span>
                  </button>
                  <div>
                    <h2 className="font-headline-md text-lg text-on-surface font-bold">Review Your Impact</h2>
                    <p className="text-on-surface-variant text-xs">Verify transaction details before confirming on-chain.</p>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-xl p-5 space-y-4 mb-6">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant">Donation Amount (INR)</span>
                    <span className="font-bold text-on-surface text-sm">₹{activeAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-outline-variant/30 pb-4 text-xs">
                    <span className="text-on-surface-variant">Cardano Equivalent</span>
                    <span className="font-bold text-primary text-sm">{adaAmount} ADA</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant">Connected Wallet</span>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                      <span className="font-label-mono text-on-surface">{wallet?.walletName}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant">Est. Network Fee</span>
                    <span className="font-label-mono text-on-surface-variant">0.17 ADA</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant">Donor Identity</span>
                    <span className="font-semibold text-on-surface">{donorName || 'Anonymous (Mesh Connected)'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-6 p-3 bg-primary-fixed/10 border border-primary-fixed/20 rounded-lg">
                  <span className="material-symbols-outlined text-primary">verified_user</span>
                  <p className="text-[10px] text-on-primary-fixed-variant leading-normal font-medium">
                    Your donation is securely routed through the AidTrace Smart Contract, ensuring 100% transparency.
                  </p>
                </div>

                 {!wallet?.isValidNetwork && !wallet?.isMock && (
                  <div className="mb-6 flex items-center gap-2.5 rounded-xl bg-orange-50 p-3.5 border border-orange-250/30 text-xs text-orange-900">
                    <span className="material-symbols-outlined text-[16px] text-orange-600">error</span>
                    <span>
                      Wrong network! Connected to <strong>{wallet?.networkMagic === 2 ? 'Preview' : 'Mainnet'}</strong>. Please switch your Lace wallet network settings to <strong>Preprod</strong>.
                    </span>
                  </div>
                )}

                <button
                  disabled={!wallet?.isValidNetwork && !wallet?.isMock}
                  onClick={handleConfirmDonation}
                  className={`w-full py-4 font-bold rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                    (!wallet?.isValidNetwork && !wallet?.isMock)
                      ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                      : 'bg-primary hover:bg-primary-container text-white'
                  }`}
                >
                  Confirm & Donate
                </button>
              </>
            )}
          </section>
        )}

        {/* STEP 4: Success Screen */}
        {step === 4 && (
          <section className="p-5 sm:p-8 text-center">
            <div className="mb-6 flex justify-center">
              <div className="w-20 h-20 bg-primary-fixed/50 rounded-full flex items-center justify-center text-primary shadow-lg border border-primary-fixed">
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'wght' 700" }}>
                  check_circle
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-secondary uppercase font-label-mono">Cardano Block Confirmed</span>
            <h2 className="font-headline-md text-xl text-on-surface font-black mt-1 mb-2">Thank you for the impact!</h2>
            <p className="text-on-surface-variant text-xs mb-6 px-4">
              Your contribution of <span className="font-bold text-on-surface">₹{activeAmount.toLocaleString('en-IN')}</span> has been successfully recorded on the Cardano blockchain.
            </p>

            <div className="bg-surface-container-low rounded-xl p-4 mb-6 text-left space-y-2 border border-outline-variant/20 max-w-sm mx-auto">
              <div className="flex justify-between items-center text-[10px] font-label-mono">
                <span className="text-on-surface-variant font-bold uppercase">Cardano Tx Hash</span>
                <span className="text-primary font-bold bg-primary-fixed/30 px-2 py-0.5 rounded">Verified</span>
              </div>
              <div className="font-mono text-[10px] text-on-surface-variant break-all bg-white p-2 rounded-lg border border-outline-variant/35">
                {txHash}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 max-w-xs mx-auto">
              <button
                onClick={onClose}
                className="w-full py-3.5 bg-primary hover:bg-primary-container text-white font-bold rounded-lg shadow-md transition-all cursor-pointer text-sm"
              >
                Track Live Dashboard
              </button>
              <button
                onClick={() => {
                  onClose();
                  window.location.reload();
                }}
                className="w-full py-2.5 text-primary text-xs font-bold hover:underline cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
