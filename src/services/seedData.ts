// Seed data for AidTrace transparent Web3 platform
// All amounts are in Indian Rupees (₹)

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: 'donor' | 'ngo' | 'admin';
}

export interface Organization {
  id: string;
  profileId: string;
  name: string;
  registrationNumber: string;
  documentUrl: string;
  isVerified: boolean;
}

export interface Campaign {
  id: string;
  ngoId: string;
  title: string;
  description: string;
  targetAmount: number;
  raisedAmount: number;
  location: string;
  imageUrl: string;
  category: string;
  beneficiaryCount: number;
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
  ngoName: string;
  ngoVerified: boolean;
}

export interface Donation {
  id: string;
  campaignId: string;
  donorName: string;
  amount: number;
  txHash: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: string;
}

export interface FundAllocation {
  id: string;
  campaignId: string;
  amount: number;
  purpose: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  campaignId: string;
  category: string;
  amount: number;
  vendor: string;
  date: string;
  description: string;
  invoiceUrl: string;
  proofHash: string;
  txHash: string;
  createdAt: string;
}

export interface ImpactReport {
  id: string;
  campaignId: string;
  totalFunds: number;
  spentFunds: number;
  beneficiaries: number;
  summary: string;
  shareCount: number;
  createdAt: string;
  outcomes: string[];
  gallery: string[];
}

export interface BlockchainTransaction {
  txHash: string;
  type: 'donation' | 'expense_anchor' | 'ngo_verification';
  status: 'pending' | 'confirmed' | 'failed';
  details: string;
  createdAt: string;
  amountAda?: number;
  amountInr?: number;
}

// Seed data constants
export const SEED_PROFILES: Profile[] = [
  { id: 'u-ngo-1', email: 'contact@vidyavahini.org', fullName: 'Vidya Vahini Foundation', role: 'ngo' },
  { id: 'u-ngo-2', email: 'help@greenearth.org', fullName: 'Green Earth Trust', role: 'ngo' },
  { id: 'u-donor-1', email: 'rohit.sharma@example.com', fullName: 'Rohit Sharma', role: 'donor' },
  { id: 'u-donor-2', email: 'priya.patel@example.com', fullName: 'Priya Patel', role: 'donor' },
];

export const SEED_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-1',
    profileId: 'u-ngo-1',
    name: 'Vidya Vahini Foundation',
    registrationNumber: 'NGO/TEL/2022/89456',
    documentUrl: 'https://ipfs.io/ipfs/QmZtG5x7J6h.../reg_doc.pdf',
    isVerified: true,
  },
  {
    id: 'org-2',
    profileId: 'u-ngo-2',
    name: 'Green Earth Trust',
    registrationNumber: 'NGO/KAR/2021/11029',
    documentUrl: 'https://ipfs.io/ipfs/QmP9J2y3X1k.../trust_deed.pdf',
    isVerified: false,
  },
];

export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-school-kits',
    ngoId: 'u-ngo-1',
    title: 'School Kits for 100 Government School Students',
    description: 'Providing comprehensive education kits including textbook sets, customized stationery boxes, ergonomic school bags, and transportation support for underprivileged children in government schools of rural Telangana. This project helps bridge the resource gap, ensuring every child starts their school year with confidence.',
    targetAmount: 50000,
    raisedAmount: 50000,
    location: 'Telangana, India',
    imageUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=800',
    category: 'Education',
    beneficiaryCount: 100,
    status: 'completed',
    createdAt: '2026-05-10T09:00:00Z',
    ngoName: 'Vidya Vahini Foundation',
    ngoVerified: true,
  },
  {
    id: 'camp-reforestation',
    ngoId: 'u-ngo-2',
    title: 'Plant 1000 Native Saplings in Urban Bangalore',
    description: 'Restoring local green cover by planting native fruit-bearing and shade-providing trees in designated public zones across Bangalore. This community-driven campaign ensures carbon sequestration and creates micro-habitats for urban bird populations.',
    targetAmount: 75000,
    raisedAmount: 34500,
    location: 'Karnataka, India',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    category: 'Environment',
    beneficiaryCount: 250,
    status: 'active',
    createdAt: '2026-06-01T10:30:00Z',
    ngoName: 'Green Earth Trust',
    ngoVerified: false,
  },
  {
    id: 'camp-midday-meals',
    ngoId: 'u-ngo-1',
    title: 'Nutritious Mid-day Meals for Slum Children',
    description: 'Funding wholesome, hygienic hot lunch meals packed with essential proteins and vitamins for 150 children in the bastis of Hyderabad for one full month, ensuring they stay in school and receive proper nourishment.',
    targetAmount: 90000,
    raisedAmount: 52000,
    location: 'Telangana, India',
    imageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800',
    category: 'Nutrition',
    beneficiaryCount: 150,
    status: 'active',
    createdAt: '2026-06-15T08:15:00Z',
    ngoName: 'Vidya Vahini Foundation',
    ngoVerified: true,
  },
];

export const SEED_DONATIONS: Donation[] = [
  {
    id: 'don-1',
    campaignId: 'camp-school-kits',
    donorName: 'Aarav Mehta',
    amount: 15000,
    txHash: 'cb4708ff39bd63c8a9e0481232e9f8f411b0e008a0d268d8102bdc9c10ba981d',
    status: 'confirmed',
    createdAt: '2026-05-12T14:22:00Z',
  },
  {
    id: 'don-2',
    campaignId: 'camp-school-kits',
    donorName: 'Ananya Rao',
    amount: 10000,
    txHash: 'd2ea89104fa28cf9dbbc21008a0df8d1c9ef007b819fbc7bdcc9418ac023de91',
    status: 'confirmed',
    createdAt: '2026-05-13T09:11:00Z',
  },
  {
    id: 'don-3',
    campaignId: 'camp-school-kits',
    donorName: 'Vikram Malhotra',
    amount: 8000,
    txHash: '8eef491aa2cbe82e1c9e89fb2b0cfc1c8aefd8f1e29ad276da0bc8f192b0cde2',
    status: 'confirmed',
    createdAt: '2026-05-14T11:45:00Z',
  },
  {
    id: 'don-4',
    campaignId: 'camp-school-kits',
    donorName: 'Sneha Reddy',
    amount: 5000,
    txHash: 'fe48d9010aa1bc2c8eef48bde9010cfa0982d83fefc07b19280cdb9e02319ef4',
    status: 'confirmed',
    createdAt: '2026-05-15T16:03:00Z',
  },
  // We mock the remaining 121 donors by aggregating in stats, but here are some specific ones
  {
    id: 'don-5',
    campaignId: 'camp-school-kits',
    donorName: 'Cardano Stake Pool #405',
    amount: 12000,
    txHash: '4a0f8b1c8ef28ab3cde7982f18ef23cb098e9182fbcd34870fbcde129a08e12f',
    status: 'confirmed',
    createdAt: '2026-05-16T18:30:00Z',
  },
  // Reforestation donations
  {
    id: 'don-6',
    campaignId: 'camp-reforestation',
    donorName: 'Karan Johar',
    amount: 15000,
    txHash: 'ea7b89f02cdebc89d8ef929cba8eef001c9fae8bc0289ab3cd928ac00d2bfef2',
    status: 'confirmed',
    createdAt: '2026-06-03T10:00:00Z',
  },
  {
    id: 'don-7',
    campaignId: 'camp-reforestation',
    donorName: 'Meera Deshmukh',
    amount: 9500,
    txHash: 'c7d8fe9bc0df2abcb8efd1123490efa09e8bfd7c089201ba8e7dcf200dbe82bf',
    status: 'confirmed',
    createdAt: '2026-06-05T15:20:00Z',
  },
  {
    id: 'don-8',
    campaignId: 'camp-reforestation',
    donorName: 'Aditya Sen',
    amount: 10000,
    txHash: '1a9debfcb80cfd218efda019cb07bcef82bcef7c2901db8e7fcbe09d2bfeb89c',
    status: 'confirmed',
    createdAt: '2026-06-06T09:40:00Z',
  },
  // Midday meals donations
  {
    id: 'don-9',
    campaignId: 'camp-midday-meals',
    donorName: 'Divya Teja',
    amount: 32000,
    txHash: 'fb89cde8290fdbcae8efdf098abcef89d028cebc0192ad7c89fbe029cdbe891f',
    status: 'confirmed',
    createdAt: '2026-06-18T14:10:00Z',
  },
  {
    id: 'don-10',
    campaignId: 'camp-midday-meals',
    donorName: 'Ravi Kumar',
    amount: 20000,
    txHash: '2b89fdebc89ab7ce8d9f1092a0bcef89d80efcbd29cdbc78ef2bcf10a8d29bcf',
    status: 'confirmed',
    createdAt: '2026-06-20T11:55:00Z',
  },
];

export const SEED_ALLOCATIONS: FundAllocation[] = [
  {
    id: 'alloc-1',
    campaignId: 'camp-school-kits',
    amount: 30000,
    purpose: 'Books and stationery sets purchasing',
    createdAt: '2026-05-18T08:00:00Z',
  },
  {
    id: 'alloc-2',
    campaignId: 'camp-school-kits',
    amount: 15000,
    purpose: 'School bags purchasing',
    createdAt: '2026-05-18T08:05:00Z',
  },
  {
    id: 'alloc-3',
    campaignId: 'camp-school-kits',
    amount: 30000,
    purpose: 'Transportation arrangement for remote school locations',
    createdAt: '2026-05-18T08:10:00Z',
  },
];

export const SEED_EXPENSES: Expense[] = [
  {
    id: 'exp-books',
    campaignId: 'camp-school-kits',
    category: 'Books and stationery',
    amount: 30000,
    vendor: 'Sri Lakshmi Book Depot, Hyderabad',
    date: '2026-05-22',
    description: 'Purchased 100 sets of English, Science, Mathematics text books and notebook bundles with customized pen/pencil boxes.',
    invoiceUrl: 'https://ipfs.io/ipfs/QmZtG5x7J6h.../invoice_books.jpg',
    proofHash: 'e69a03b578c7c9a6efbd87e7428f57f4955b9e02319ef47bc8e1bc7c8eefd209',
    txHash: '7efc9028abfbcde890fabc2a9d8efcd892cbe01a9adbc8e10d29bc810a9bcde8',
    createdAt: '2026-05-22T17:00:00Z',
  },
  {
    id: 'exp-bags',
    campaignId: 'camp-school-kits',
    category: 'School bags',
    amount: 15000,
    vendor: 'Vardhaman Luggage Works, Secunderabad',
    date: '2026-05-24',
    description: 'Procured 100 ergonomic, waterproof school backpacks printed with the Vidya Vahini logo.',
    invoiceUrl: 'https://ipfs.io/ipfs/QmQ8B2y3X1k.../invoice_bags.jpg',
    proofHash: '4ef01aa8bdc8901ebc9012a9bc7efcb028efcd9e0b8e7dc89be7cdb08a9bc7f0',
    txHash: '3ef41ab820b9cd89efab2cd908efa10928cbef7c19ad89bc7e029cba8d19bc2a',
    createdAt: '2026-05-24T12:30:00Z',
  },
  {
    id: 'exp-transport',
    campaignId: 'camp-school-kits',
    category: 'Transportation',
    amount: 3000,
    vendor: 'Balaji Logistics Services',
    date: '2026-05-27',
    description: 'Mini-truck hiring charges for shipping 100 school kits to 3 government schools in Warangal and Mahabubnagar districts.',
    invoiceUrl: 'https://ipfs.io/ipfs/QmP9J2y3X1k.../invoice_transport.jpg',
    proofHash: '89a0bc7c9defd02bc19e8fdc829baefcd891823ebcf82ad7c89fbe029cdbe8a1c',
    txHash: '9abce8dfbc029ac81ebce709281aefd89cef7c892ba7cb8eefd20d9e8bcfe123',
    createdAt: '2026-05-27T16:45:00Z',
  },
];

export const SEED_REPORTS: ImpactReport[] = [
  {
    id: 'rep-school-kits',
    campaignId: 'camp-school-kits',
    totalFunds: 50000,
    spentFunds: 48000,
    beneficiaries: 100,
    summary: 'Successfully delivered 100 educational kits containing textbooks, notebooks, school bags, and primary stationery sets to students in Warangal and Mahabubnagar rural government schools. The remaining balance of ₹2,000 is retained in the campaign treasury for emergency tutoring support.',
    shareCount: 42,
    createdAt: '2026-06-05T12:00:00Z',
    outcomes: [
      '100% attendance rate in the first month of the new school term.',
      'Reduced economic burden on 100 rural farming households.',
      'Increased motivation among students to continue secondary schooling.'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800'
    ]
  }
];

export const SEED_TXS: BlockchainTransaction[] = [
  // School kits donations
  {
    txHash: 'cb4708ff39bd63c8a9e0481232e9f8f411b0e008a0d268d8102bdc9c10ba981d',
    type: 'donation',
    status: 'confirmed',
    details: 'Donation of ₹15,000 from Aarav Mehta to "School Kits for 100 Students"',
    createdAt: '2026-05-12T14:22:00Z',
    amountAda: 320,
    amountInr: 15000
  },
  {
    txHash: 'd2ea89104fa28cf9dbbc21008a0df8d1c9ef007b819fbc7bdcc9418ac023de91',
    type: 'donation',
    status: 'confirmed',
    details: 'Donation of ₹10,000 from Ananya Rao to "School Kits for 100 Students"',
    createdAt: '2026-05-13T09:11:00Z',
    amountAda: 215,
    amountInr: 10000
  },
  // Expenses Anchors
  {
    txHash: '7efc9028abfbcde890fabc2a9d8efcd892cbe01a9adbc8e10d29bc810a9bcde8',
    type: 'expense_anchor',
    status: 'confirmed',
    details: 'Expense hash (e69a03b5...) anchored for books & stationery (₹30,000)',
    createdAt: '2026-05-22T17:00:00Z',
    amountAda: 2
  },
  {
    txHash: '3ef41ab820b9cd89efab2cd908efa10928cbef7c19ad89bc7e029cba8d19bc2a',
    type: 'expense_anchor',
    status: 'confirmed',
    details: 'Expense hash (4ef01aa8...) anchored for school bags (₹15,000)',
    createdAt: '2026-05-24T12:30:00Z',
    amountAda: 2
  },
  {
    txHash: '9abce8dfbc029ac81ebce709281aefd89cef7c892ba7cb8eefd20d9e8bcfe123',
    type: 'expense_anchor',
    status: 'confirmed',
    details: 'Expense hash (89a0bc7c...) anchored for transportation (₹3,000)',
    createdAt: '2026-05-27T16:45:00Z',
    amountAda: 2
  }
];
