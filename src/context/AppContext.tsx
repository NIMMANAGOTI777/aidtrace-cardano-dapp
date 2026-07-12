'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, initDb } from '../services/db';
import { cardanoService, WalletSession } from '../services/cardano';
import { Profile, Organization, Campaign, Donation, Expense, ImpactReport, BlockchainTransaction } from '../services/seedData';
import { BrowserWallet } from '@meshsdk/core';

interface AppContextType {
  currentUser: Profile | null;
  currentOrg: Organization | null;
  wallet: WalletSession | null;
  campaigns: Campaign[];
  donations: Donation[];
  expenses: Expense[];
  reports: ImpactReport[];
  txs: BlockchainTransaction[];
  stats: {
    totalRaised: number;
    totalSpent: number;
    remainingBalance: number;
    utilizationPercentage: number;
    totalDonors: number;
    totalCampaigns: number;
  };
  isLoading: boolean;
  error: string | null;
  success: string | null;
  
  // Auth & Roles
  switchUserRole: (role: 'donor' | 'ngo') => void;
  logout: () => void;
  
  // Wallet
  connectCardanoWallet: (name: string) => Promise<boolean>;
  disconnectCardanoWallet: () => void;
  // Allow Navbar to set wallet session directly after a native CIP-30 enable() call
  setWalletDirect: (session: WalletSession) => void;
  setErrorDirect: (msg: string | null) => void;
  setSuccessDirect: (msg: string | null) => void;
  
  // Campaign actions
  addNewCampaign: (campaign: Omit<Campaign, 'id' | 'ngoId' | 'raisedAmount' | 'status' | 'createdAt' | 'ngoName' | 'ngoVerified'>) => void;
  
  // Donation actions
  donateToCampaign: (campaignId: string, amount: number, donorName: string) => Promise<string | null>;
  
  // Expense actions
  recordNGOExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'proofHash' | 'txHash'>) => Promise<boolean>;
  
  // NGO actions
  submitNGOVerification: (name: string, registrationNumber: string, documentUrl: string) => void;
  verifyNGOOrganization: (orgId: string) => void;
  
  // Impact actions
  publishImpactReport: (report: Omit<ImpactReport, 'id' | 'createdAt' | 'shareCount'>) => void;

  // Clear states
  clearMessages: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [wallet, setWallet] = useState<WalletSession | null>(null);
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [reports, setReports] = useState<ImpactReport[]>([]);
  const [txs, setTxs] = useState<BlockchainTransaction[]>([]);
  
  const [stats, setStats] = useState({
    totalRaised: 0,
    totalSpent: 0,
    remainingBalance: 0,
    utilizationPercentage: 0,
    totalDonors: 0,
    totalCampaigns: 0
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Sync state on load and DB updates
  const syncState = async () => {
    try {
      const freshCampaigns = await db.getCampaigns();
      const freshDonations = await db.getDonations();
      const freshExpenses = await db.getExpenses();
      const freshReports = await db.getImpactReports();
      const freshTxs = await db.getBlockchainTxs();
      const freshStats = await db.getPublicStats();
      
      setCampaigns(freshCampaigns);
      setDonations(freshDonations);
      setExpenses(freshExpenses);
      setReports(freshReports);
      setTxs(freshTxs);
      setStats(freshStats);

      const user = await db.getCurrentUser();
      setCurrentUser(user);
      if (user && user.role === 'ngo') {
        const org = await db.getOrgByProfileId(user.id);
        setCurrentOrg(org);
      } else {
        setCurrentOrg(null);
      }
    } catch (err: any) {
      console.error('Failed to sync state from database:', err);
    }
  };

  useEffect(() => {
    // Check if browser environment and initialize
    initDb();
    syncState();
  }, []);

  const switchUserRole = async (role: 'donor' | 'ngo') => {
    await db.switchUserRole(role);
    await syncState();
    setSuccess(`Switched active view to: ${role === 'ngo' ? 'NGO Organization' : 'Donor / Public Visitor'}`);
  };

  const logout = async () => {
    await db.setCurrentUser(null);
    setCurrentUser(null);
    setCurrentOrg(null);
    setSuccess('Logged out successfully');
  };

  const connectCardanoWallet = async (name: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const session = await cardanoService.connectWallet(name);
      setWallet(session);
      const networkCheck = cardanoService.validatePreprodNetwork(session);
      if (!networkCheck.valid) {
        setError(networkCheck.error || 'Connected, but wrong network! Please switch your wallet to Preprod.');
      } else {
        setSuccess(`Connected Cardano Wallet: ${name}`);
      }
      setIsLoading(false);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to connect Cardano wallet.');
      setIsLoading(false);
      return false;
    }
  };

  const disconnectCardanoWallet = () => {
    setWallet(null);
    setSuccess('Wallet disconnected');
  };

  // Direct setters — used by Navbar when it performs the native CIP-30 enable() itself
  const setWalletDirect = (session: WalletSession) => {
    setWallet(session);
  };
  const setErrorDirect = (msg: string | null) => {
    setError(msg);
  };
  const setSuccessDirect = (msg: string | null) => {
    setSuccess(msg);
  };

  const addNewCampaign = async (campaign: Omit<Campaign, 'id' | 'ngoId' | 'raisedAmount' | 'status' | 'createdAt' | 'ngoName' | 'ngoVerified'>) => {
    setIsLoading(true);
    try {
      const ngoId = currentUser?.id || 'anonymous-ngo';
      const ngoName = currentUser?.fullName || 'Anonymous NGO';
      const ngoVerified = currentOrg?.isVerified || false;
      await db.createCampaign({
        ...campaign,
        ngoId,
        ngoName,
        ngoVerified
      });
      await syncState();
      setSuccess('New campaign created and published successfully!');
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to create campaign.');
      setIsLoading(false);
    }
  };

  const donateToCampaign = async (campaignId: string, amount: number, donorName: string): Promise<string | null> => {
    setIsLoading(true);
    setError(null);
    
    if (!wallet || !wallet.connected) {
      setError('Please connect your Cardano Wallet first.');
      setIsLoading(false);
      return null;
    }

    // Validate network before allowing donation (Preprod only)
    const networkCheck = cardanoService.validatePreprodNetwork(wallet);
    if (!networkCheck.valid) {
      setError(networkCheck.error || 'Wrong network! Please switch your wallet network to Preprod.');
      setIsLoading(false);
      return null;
    }

    try {
      // 1. Submit live or simulated transaction on-chain
      const description = `Donation to Campaign ID: ${campaignId}`;
      const txHash = await cardanoService.submitTransaction(amount, description, wallet.walletName, wallet.isMock);
      
      // 2. Write donation to DB
      await db.createDonation({
        campaignId,
        donorName: donorName || wallet.walletName,
        amount,
        txHash
      });

      // 3. Update wallet balance locally if mock, or refetch on-chain balance
      if (wallet.isMock) {
        const adaAmount = amount / 47;
        setWallet(prev => prev ? {
          ...prev,
          balanceAda: Math.max(0, parseFloat((prev.balanceAda - adaAmount).toFixed(2)))
        } : null);
      } else {
        const walletInstance = await BrowserWallet.enable(wallet.walletName.toLowerCase());
        const balanceLovelace = await walletInstance.getLovelace();
        const balanceAda = parseFloat(balanceLovelace) / 1000000;
        setWallet(prev => prev ? { ...prev, balanceAda } : null);
      }

      await syncState();
      setSuccess(`Donation of ₹${amount} successful! Cardano Transaction Hash: ${txHash.substring(0, 12)}...`);
      setIsLoading(false);
      return txHash;
    } catch (err: any) {
      setError(err?.message || 'Blockchain transaction failed.');
      setIsLoading(false);
      return null;
    }
  };

  const recordNGOExpense = async (expense: Omit<Expense, 'id' | 'createdAt' | 'proofHash' | 'txHash'>): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      if (!wallet || !wallet.connected) {
        setError('Please connect your Cardano Wallet first to sign the spending proof.');
        setIsLoading(false);
        return false;
      }

      // 1. Generate cryptographic receipt hash (representing IPFS storage index)
      const mockReceiptText = `${expense.campaignId}-${expense.category}-${expense.amount}-${expense.vendor}-${expense.date}`;
      const proofHash = await cardanoService.calculateSHA256(mockReceiptText);
      
      // 2. Anchor the hash on the Cardano blockchain (real or mock)
      const txHash = await cardanoService.anchorProof(expense.category, proofHash, wallet.walletName, wallet.isMock);
      
      // 3. Record the expense with on-chain hashes
      await db.createExpense({
        ...expense,
        proofHash,
        txHash
      });

      await syncState();
      setSuccess(`Expense recorded. Spend proof anchored to Cardano: ${txHash.substring(0, 12)}...`);
      setIsLoading(false);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to record expense.');
      setIsLoading(false);
      return false;
    }
  };

  const submitNGOVerification = async (name: string, registrationNumber: string, documentUrl: string) => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      await db.submitOrgVerification({
        profileId: currentUser.id,
        name,
        registrationNumber,
        documentUrl
      });
      await syncState();
      setSuccess('NGO Registration details submitted for review.');
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || 'Verification submission failed.');
      setIsLoading(false);
    }
  };

  const verifyNGOOrganization = async (orgId: string) => {
    setIsLoading(true);
    try {
      await db.verifyOrganization(orgId);
      await syncState();
      setSuccess('NGO verification successfully authorized.');
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to authorize verification.');
      setIsLoading(false);
    }
  };

  const publishImpactReport = async (report: Omit<ImpactReport, 'id' | 'createdAt' | 'shareCount'>) => {
    setIsLoading(true);
    try {
      await db.createImpactReport(report);
      await syncState();
      setSuccess('Campaign Impact Report published successfully!');
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || 'Impact report publication failed.');
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentOrg,
        wallet,
        campaigns,
        donations,
        expenses,
        reports,
        txs,
        stats,
        isLoading,
        error,
        success,
        switchUserRole,
        logout,
        connectCardanoWallet,
        disconnectCardanoWallet,
        setWalletDirect,
        setErrorDirect,
        setSuccessDirect,
        addNewCampaign,
        donateToCampaign,
        recordNGOExpense,
        submitNGOVerification,
        verifyNGOOrganization,
        publishImpactReport,
        clearMessages
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
