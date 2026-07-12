import { supabase } from './supabaseClient';
import {
  SEED_PROFILES,
  SEED_ORGANIZATIONS,
  SEED_CAMPAIGNS,
  SEED_DONATIONS,
  SEED_ALLOCATIONS,
  SEED_EXPENSES,
  SEED_REPORTS,
  SEED_TXS,
  Profile,
  Organization,
  Campaign,
  Donation,
  FundAllocation,
  Expense,
  ImpactReport,
  BlockchainTransaction
} from './seedData';

// DB keys for localStorage
const KEYS = {
  PROFILES: 'aidtrace_profiles',
  ORGANIZATIONS: 'aidtrace_organizations',
  CAMPAIGNS: 'aidtrace_campaigns',
  DONATIONS: 'aidtrace_donations',
  ALLOCATIONS: 'aidtrace_allocations',
  EXPENSES: 'aidtrace_expenses',
  REPORTS: 'aidtrace_reports',
  TXS: 'aidtrace_txs',
  CURRENT_USER: 'aidtrace_current_user',
};

const isBrowser = typeof window !== 'undefined';

// Initialise Database in localStorage if empty (fallback mode)
export const initDb = () => {
  if (!isBrowser) return;

  if (!localStorage.getItem(KEYS.PROFILES)) {
    localStorage.setItem(KEYS.PROFILES, JSON.stringify(SEED_PROFILES));
  }
  if (!localStorage.getItem(KEYS.ORGANIZATIONS)) {
    localStorage.setItem(KEYS.ORGANIZATIONS, JSON.stringify(SEED_ORGANIZATIONS));
  }
  if (!localStorage.getItem(KEYS.CAMPAIGNS)) {
    localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(SEED_CAMPAIGNS));
  }
  if (!localStorage.getItem(KEYS.DONATIONS)) {
    localStorage.setItem(KEYS.DONATIONS, JSON.stringify(SEED_DONATIONS));
  }
  if (!localStorage.getItem(KEYS.ALLOCATIONS)) {
    localStorage.setItem(KEYS.ALLOCATIONS, JSON.stringify(SEED_ALLOCATIONS));
  }
  if (!localStorage.getItem(KEYS.EXPENSES)) {
    localStorage.setItem(KEYS.EXPENSES, JSON.stringify(SEED_EXPENSES));
  }
  if (!localStorage.getItem(KEYS.REPORTS)) {
    localStorage.setItem(KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
  }
  if (!localStorage.getItem(KEYS.TXS)) {
    localStorage.setItem(KEYS.TXS, JSON.stringify(SEED_TXS));
  }
  if (!localStorage.getItem(KEYS.CURRENT_USER)) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(SEED_PROFILES[0])); // Default login Vidya Vahini
  }
};

// LocalStorage helpers
const getLocal = <T>(key: string): T[] => {
  if (!isBrowser) return [];
  const val = localStorage.getItem(key);
  return val ? JSON.parse(val) : [];
};

const setLocal = <T>(key: string, data: T[]): void => {
  if (!isBrowser) return;
  localStorage.setItem(key, JSON.stringify(data));
};

// Case Conversion Maps
const mapCampaignFromDb = (row: any): Campaign => ({
  id: row.id,
  title: row.title,
  description: row.description,
  targetAmount: Number(row.target_amount),
  raisedAmount: Number(row.raised_amount),
  location: row.location,
  imageUrl: row.image_url,
  category: row.category,
  beneficiaryCount: Number(row.beneficiary_count),
  status: row.status,
  ngoId: row.ngo_id,
  ngoName: row.ngo_name,
  ngoVerified: row.ngo_verified,
  createdAt: row.created_at
});

const mapCampaignToDb = (c: Partial<Campaign>) => ({
  title: c.title,
  description: c.description,
  target_amount: c.targetAmount,
  raised_amount: c.raisedAmount || 0,
  location: c.location,
  image_url: c.imageUrl,
  category: c.category,
  beneficiary_count: c.beneficiaryCount,
  status: c.status || 'active',
  ngo_id: c.ngoId,
  ngo_name: c.ngoName,
  ngo_verified: c.ngoVerified
});

const mapProfileFromDb = (row: any): Profile => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  role: row.role
});

const mapOrgFromDb = (row: any): Organization => ({
  id: row.id,
  profileId: row.profile_id,
  name: row.name,
  registrationNumber: row.registration_number,
  documentUrl: row.document_url,
  isVerified: row.is_verified
});

const mapDonationFromDb = (row: any): Donation => ({
  id: row.id,
  campaignId: row.campaign_id,
  donorName: row.donor_name,
  amount: Number(row.amount),
  txHash: row.tx_hash,
  status: row.status,
  createdAt: row.created_at
});

const mapExpenseFromDb = (row: any): Expense => ({
  id: row.id,
  campaignId: row.campaign_id,
  category: row.category,
  amount: Number(row.amount),
  vendor: row.vendor,
  date: row.date,
  description: row.description,
  invoiceUrl: row.invoice_url,
  proofHash: row.proof_hash,
  txHash: row.tx_hash,
  createdAt: row.created_at
});

const mapReportFromDb = (row: any): ImpactReport => ({
  id: row.id,
  campaignId: row.campaign_id,
  totalFunds: Number(row.total_funds),
  spentFunds: Number(row.spent_funds),
  beneficiaries: Number(row.beneficiaries),
  summary: row.summary,
  outcomes: row.outcomes || [],
  gallery: row.gallery || [],
  shareCount: Number(row.share_count || 0),
  createdAt: row.created_at
});

const mapTxFromDb = (row: any): BlockchainTransaction => ({
  txHash: row.tx_hash,
  type: row.type,
  status: row.status,
  details: row.details,
  amountInr: row.amount_inr ? Number(row.amount_inr) : undefined,
  amountAda: row.amount_ada ? Number(row.amount_ada) : undefined,
  createdAt: row.created_at
});

export const db = {
  // --- AUTH SERVICES ---
  getCurrentUser: async (): Promise<Profile | null> => {
    if (!isBrowser) return null;
    const val = localStorage.getItem(KEYS.CURRENT_USER);
    return val ? JSON.parse(val) : null;
  },

  setCurrentUser: async (profile: Profile | null): Promise<void> => {
    if (!isBrowser) return;
    if (profile) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(profile));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },

  getAllProfiles: async (): Promise<Profile[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('profiles').select('*');
      if (!error && data) return data.map(mapProfileFromDb);
    }
    return getLocal<Profile>(KEYS.PROFILES);
  },

  switchUserRole: async (role: 'donor' | 'ngo'): Promise<Profile> => {
    const profiles = await db.getAllProfiles();
    const matched = profiles.find(p => p.role === role) || profiles[0];
    await db.setCurrentUser(matched);
    return matched;
  },

  // --- CAMPAIGNS ---
  getCampaigns: async (): Promise<Campaign[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('campaigns').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapCampaignFromDb);
    }
    initDb();
    return getLocal<Campaign>(KEYS.CAMPAIGNS);
  },

  getCampaignById: async (id: string): Promise<Campaign | null> => {
    if (supabase) {
      const { data, error } = await supabase.from('campaigns').select('*').eq('id', id).single();
      if (!error && data) return mapCampaignFromDb(data);
    }
    initDb();
    const campaigns = getLocal<Campaign>(KEYS.CAMPAIGNS);
    return campaigns.find(c => c.id === id) || null;
  },

  createCampaign: async (campaign: Omit<Campaign, 'id' | 'raisedAmount' | 'status' | 'createdAt'>): Promise<Campaign> => {
    if (supabase) {
      const dbRow = mapCampaignToDb(campaign);
      const { data, error } = await supabase.from('campaigns').insert([dbRow]).select().single();
      if (!error && data) return mapCampaignFromDb(data);
      if (error) console.error('Supabase Campaign insert failed:', error);
    }

    // Fallback mode
    initDb();
    const campaigns = getLocal<Campaign>(KEYS.CAMPAIGNS);
    const newCampaign: Campaign = {
      ...campaign,
      id: 'camp-' + Math.random().toString(36).substr(2, 9),
      raisedAmount: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    campaigns.unshift(newCampaign);
    setLocal(KEYS.CAMPAIGNS, campaigns);
    return newCampaign;
  },

  // --- DONATIONS ---
  getDonations: async (): Promise<Donation[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('donations').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapDonationFromDb);
    }
    initDb();
    return getLocal<Donation>(KEYS.DONATIONS);
  },

  createDonation: async (donation: Omit<Donation, 'id' | 'status' | 'createdAt'>): Promise<Donation> => {
    if (supabase) {
      const dbRow = {
        campaign_id: donation.campaignId,
        donor_name: donation.donorName,
        amount: donation.amount,
        tx_hash: donation.txHash,
        status: 'confirmed'
      };
      
      const { data, error } = await supabase.from('donations').insert([dbRow]).select().single();
      
      if (!error && data) {
        // Increment campaign raised amount
        const camp = await db.getCampaignById(donation.campaignId);
        if (camp) {
          const newRaised = camp.raisedAmount + donation.amount;
          const newStatus = newRaised >= camp.targetAmount ? 'completed' : 'active';
          await supabase.from('campaigns').update({
            raised_amount: newRaised,
            status: newStatus
          }).eq('id', donation.campaignId);
        }

        // Record blockchain transaction
        await db.createBlockchainTx({
          txHash: donation.txHash,
          type: 'donation',
          status: 'confirmed',
          details: `Donation of ₹${donation.amount.toLocaleString('en-IN')} received from ${donation.donorName}`,
          amountInr: donation.amount,
          amountAda: Math.round(donation.amount / 47),
          createdAt: new Date().toISOString()
        });

        return mapDonationFromDb(data);
      }
      if (error) console.error('Supabase Donation insertion error:', error);
    }

    // Fallback mode
    initDb();
    const donations = getLocal<Donation>(KEYS.DONATIONS);
    const newDonation: Donation = {
      ...donation,
      id: 'don-' + Math.random().toString(36).substr(2, 9),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    donations.unshift(newDonation);
    setLocal(KEYS.DONATIONS, donations);

    const campaigns = getLocal<Campaign>(KEYS.CAMPAIGNS);
    const campIdx = campaigns.findIndex(c => c.id === donation.campaignId);
    if (campIdx !== -1) {
      campaigns[campIdx].raisedAmount += donation.amount;
      if (campaigns[campIdx].raisedAmount >= campaigns[campIdx].targetAmount) {
        campaigns[campIdx].status = 'completed';
      }
      setLocal(KEYS.CAMPAIGNS, campaigns);
    }

    await db.createBlockchainTx({
      txHash: donation.txHash,
      type: 'donation',
      status: 'confirmed',
      details: `Donation of ₹${donation.amount.toLocaleString('en-IN')} received from ${donation.donorName}`,
      amountInr: donation.amount,
      amountAda: Math.round(donation.amount / 47),
      createdAt: new Date().toISOString()
    });

    return newDonation;
  },

  // --- EXPENSES ---
  getExpenses: async (): Promise<Expense[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapExpenseFromDb);
    }
    initDb();
    return getLocal<Expense>(KEYS.EXPENSES);
  },

  createExpense: async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    if (supabase) {
      const dbRow = {
        campaign_id: expense.campaignId,
        category: expense.category,
        amount: expense.amount,
        vendor: expense.vendor,
        date: expense.date,
        description: expense.description,
        invoice_url: expense.invoiceUrl,
        proof_hash: expense.proofHash,
        tx_hash: expense.txHash
      };
      
      const { data, error } = await supabase.from('expenses').insert([dbRow]).select().single();
      
      if (!error && data) {
        // Record blockchain transaction
        await db.createBlockchainTx({
          txHash: expense.txHash,
          type: 'expense_anchor',
          status: 'confirmed',
          details: `Expense anchored for ${expense.category}: ₹${expense.amount.toLocaleString('en-IN')} paid to ${expense.vendor}. Proof Hash: ${expense.proofHash.substring(0, 10)}...`,
          amountInr: expense.amount,
          amountAda: 2,
          createdAt: new Date().toISOString()
        });

        return mapExpenseFromDb(data);
      }
      if (error) console.error('Supabase Expense insert failed:', error);
    }

    // Fallback mode
    initDb();
    const expenses = getLocal<Expense>(KEYS.EXPENSES);
    const newExpense: Expense = {
      ...expense,
      id: 'exp-' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    expenses.unshift(newExpense);
    setLocal(KEYS.EXPENSES, expenses);

    await db.createBlockchainTx({
      txHash: expense.txHash,
      type: 'expense_anchor',
      status: 'confirmed',
      details: `Expense anchored for ${expense.category}: ₹${expense.amount.toLocaleString('en-IN')} paid to ${expense.vendor}. Proof Hash: ${expense.proofHash.substring(0, 10)}...`,
      amountInr: expense.amount,
      amountAda: 2,
      createdAt: new Date().toISOString()
    });

    return newExpense;
  },

  // --- IMPACT REPORTS ---
  getImpactReports: async (): Promise<ImpactReport[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('impact_reports').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapReportFromDb);
    }
    initDb();
    return getLocal<ImpactReport>(KEYS.REPORTS);
  },

  createImpactReport: async (report: Omit<ImpactReport, 'id' | 'createdAt' | 'shareCount'>): Promise<ImpactReport> => {
    if (supabase) {
      const dbRow = {
        campaign_id: report.campaignId,
        total_funds: report.totalFunds,
        spent_funds: report.spentFunds,
        beneficiaries: report.beneficiaries,
        summary: report.summary,
        outcomes: report.outcomes,
        gallery: report.gallery,
        share_count: 0
      };
      
      const { data, error } = await supabase.from('impact_reports').insert([dbRow]).select().single();
      if (!error && data) return mapReportFromDb(data);
      if (error) console.error('Supabase ImpactReport insert failed:', error);
    }

    // Fallback mode
    initDb();
    const reports = getLocal<ImpactReport>(KEYS.REPORTS);
    const newReport: ImpactReport = {
      ...report,
      id: 'rep-' + Math.random().toString(36).substr(2, 9),
      shareCount: 0,
      createdAt: new Date().toISOString(),
    };
    reports.unshift(newReport);
    setLocal(KEYS.REPORTS, reports);
    return newReport;
  },

  // --- BLOCKCHAIN TRANSACTIONS ---
  getBlockchainTxs: async (): Promise<BlockchainTransaction[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('blockchain_transactions').select('*').order('created_at', { ascending: false });
      if (!error && data) return data.map(mapTxFromDb);
    }
    initDb();
    return getLocal<BlockchainTransaction>(KEYS.TXS);
  },

  createBlockchainTx: async (tx: BlockchainTransaction): Promise<void> => {
    if (supabase) {
      const dbRow = {
        tx_hash: tx.txHash,
        type: tx.type,
        status: tx.status,
        details: tx.details,
        amount_inr: tx.amountInr || null,
        amount_ada: tx.amountAda || null,
        created_at: tx.createdAt
      };
      
      const { error } = await supabase.from('blockchain_transactions').insert([dbRow]);
      if (!error) return;
    }

    // Fallback mode
    initDb();
    const txs = getLocal<BlockchainTransaction>(KEYS.TXS);
    if (!txs.some(t => t.txHash === tx.txHash)) {
      txs.unshift(tx);
      setLocal(KEYS.TXS, txs);
    }
  },

  // --- NGO ORGANIZATIONS & VERIFICATION ---
  getOrganizations: async (): Promise<Organization[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('organizations').select('*');
      if (!error && data) return data.map(mapOrgFromDb);
    }
    initDb();
    return getLocal<Organization>(KEYS.ORGANIZATIONS);
  },

  getOrgByProfileId: async (profileId: string): Promise<Organization | null> => {
    if (supabase) {
      const { data, error } = await supabase.from('organizations').select('*').eq('profile_id', profileId).single();
      if (!error && data) return mapOrgFromDb(data);
    }
    initDb();
    const orgs = getLocal<Organization>(KEYS.ORGANIZATIONS);
    return orgs.find(o => o.profileId === profileId) || null;
  },

  submitOrgVerification: async (org: Omit<Organization, 'id' | 'isVerified'>): Promise<Organization> => {
    if (supabase) {
      const dbRow = {
        profile_id: org.profileId,
        name: org.name,
        registration_number: org.registrationNumber,
        document_url: org.documentUrl,
        is_verified: false
      };
      
      const { data, error } = await supabase.from('organizations').upsert([dbRow], { onConflict: 'profile_id' }).select().single();
      if (!error && data) return mapOrgFromDb(data);
      if (error) console.error('Supabase Organization upsert failed:', error);
    }

    // Fallback mode
    initDb();
    const orgs = getLocal<Organization>(KEYS.ORGANIZATIONS);
    const existingIdx = orgs.findIndex(o => o.profileId === org.profileId);
    
    const newOrg: Organization = {
      ...org,
      id: existingIdx !== -1 ? orgs[existingIdx].id : 'org-' + Math.random().toString(36).substr(2, 9),
      isVerified: false,
    };

    if (existingIdx !== -1) {
      orgs[existingIdx] = newOrg;
    } else {
      orgs.unshift(newOrg);
    }
    setLocal(KEYS.ORGANIZATIONS, orgs);
    return newOrg;
  },

  verifyOrganization: async (orgId: string): Promise<void> => {
    if (supabase) {
      const { data: orgData, error: orgError } = await supabase.from('organizations').update({ is_verified: true }).eq('id', orgId).select().single();
      if (!orgError && orgData) {
        await supabase.from('campaigns').update({ ngo_verified: true }).eq('ngo_id', orgData.profile_id);
        
        const mockTx = 'f0e2' + Math.random().toString(16).substr(2, 60);
        await db.createBlockchainTx({
          txHash: mockTx,
          type: 'ngo_verification',
          status: 'confirmed',
          details: `NGO "${orgData.name}" registration credentials cryptographically verified and anchored to Cardano.`,
          createdAt: new Date().toISOString()
        });
        return;
      }
    }

    // Fallback mode
    initDb();
    const orgs = getLocal<Organization>(KEYS.ORGANIZATIONS);
    const idx = orgs.findIndex(o => o.id === orgId);
    if (idx !== -1) {
      orgs[idx].isVerified = true;
      setLocal(KEYS.ORGANIZATIONS, orgs);
      
      const campaigns = getLocal<Campaign>(KEYS.CAMPAIGNS);
      campaigns.forEach(c => {
        if (c.ngoId === orgs[idx].profileId) {
          c.ngoVerified = true;
        }
      });
      setLocal(KEYS.CAMPAIGNS, campaigns);

      const mockTx = 'f0e2' + Math.random().toString(16).substr(2, 60);
      await db.createBlockchainTx({
        txHash: mockTx,
        type: 'ngo_verification',
        status: 'confirmed',
        details: `NGO "${orgs[idx].name}" registration credentials cryptographically verified and anchored to Cardano.`,
        createdAt: new Date().toISOString()
      });
    }
  },

  // --- STATS ---
  getPublicStats: async () => {
    const campaigns = await db.getCampaigns();
    const donations = await db.getDonations();
    const expenses = await db.getExpenses();

    const totalRaised = donations.reduce((sum, d) => sum + d.amount, 0);
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const remainingBalance = totalRaised - totalSpent;
    const utilizationPercentage = totalRaised > 0 ? Math.round((totalSpent / totalRaised) * 100) : 0;

    return {
      totalRaised,
      totalSpent,
      remainingBalance,
      utilizationPercentage,
      totalDonors: donations.length,
      totalCampaigns: campaigns.length,
    };
  },

  getCampaignStats: async (campaignId: string) => {
    const donations = (await db.getDonations()).filter(d => d.campaignId === campaignId);
    const expenses = (await db.getExpenses()).filter(e => e.campaignId === campaignId);
    const campaign = await db.getCampaignById(campaignId);

    const totalRaised = donations.reduce((sum, d) => sum + d.amount, 0);
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const remainingBalance = (campaign?.raisedAmount || totalRaised) - totalSpent;
    const utilizationPercentage = (campaign?.raisedAmount || totalRaised) > 0 
      ? Math.round((totalSpent / (campaign?.raisedAmount || totalRaised)) * 105) 
      : 0;

    return {
      totalRaised: campaign?.raisedAmount || totalRaised,
      targetAmount: campaign?.targetAmount || 0,
      totalSpent,
      remainingBalance,
      utilizationPercentage: Math.min(100, utilizationPercentage),
      donorCount: donations.length,
    };
  }
};
