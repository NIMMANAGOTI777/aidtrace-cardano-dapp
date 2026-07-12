-- Supabase Database Schema for AidTrace
-- Tagline: Every donation, traceable (हर दान का हिसाब)

-- 1. Create Roles enum
CREATE TYPE user_role AS ENUM ('donor', 'ngo', 'admin');
CREATE TYPE campaign_status AS ENUM ('active', 'completed', 'paused');
CREATE TYPE donation_status AS ENUM ('pending', 'confirmed', 'failed');

-- 2. Profiles Table (linked to Supabase Auth)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role DEFAULT 'donor' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Organizations Table (for NGOs)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    registration_number TEXT NOT NULL UNIQUE,
    document_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Campaigns Table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ngo_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, -- NGO profile id
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    target_amount NUMERIC NOT NULL CHECK (target_amount > 0),
    raised_amount NUMERIC DEFAULT 0 NOT NULL CHECK (raised_amount >= 0),
    location TEXT NOT NULL,
    image_url TEXT,
    category TEXT NOT NULL,
    beneficiary_count INTEGER DEFAULT 0 NOT NULL,
    status campaign_status DEFAULT 'active' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Donations Table
CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    donor_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- Can be null for guest/anonymous donations
    donor_name TEXT NOT NULL DEFAULT 'Anonymous Donor',
    amount NUMERIC NOT NULL CHECK (amount > 0),
    tx_hash TEXT NOT NULL, -- Cardano transaction hash
    status donation_status DEFAULT 'confirmed' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Fund Allocations Table (Budget allocation by NGO)
CREATE TABLE fund_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    purpose TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. Expenses Table (Actual expenses recorded with receipts)
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    vendor TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT NOT NULL,
    invoice_url TEXT,
    proof_hash TEXT NOT NULL, -- Cryptographic hash of the receipt/invoice (anchored to IPFS/Cardano)
    tx_hash TEXT, -- Cardano tx hash anchoring this expense proof
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. Proofs Table (Specific receipts/assets)
CREATE TABLE proofs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
    ipfs_hash TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. Impact Reports Table (Final outcome summaries)
CREATE TABLE impact_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    total_funds NUMERIC NOT NULL,
    spent_funds NUMERIC NOT NULL,
    beneficiaries INTEGER NOT NULL DEFAULT 0,
    summary TEXT NOT NULL,
    share_count INTEGER DEFAULT 0 NOT NULL,
    outcomes TEXT[] DEFAULT '{}'::TEXT[],
    gallery TEXT[] DEFAULT '{}'::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. Blockchain Transactions Table (Log of on-chain operations)
CREATE TABLE blockchain_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tx_hash TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL, -- 'donation', 'expense_anchor', 'ngo_verification'
    status TEXT DEFAULT 'confirmed' NOT NULL,
    details TEXT NOT NULL,
    amount_inr NUMERIC,
    amount_ada NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 11. Enable Row Level Security (RLS) on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE fund_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE impact_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;

-- 12. Define Policies

-- Profiles Policies
CREATE POLICY "Allow public read access to profiles" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Allow users to insert their own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow users to update their own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Organizations Policies
CREATE POLICY "Allow public read access to organizations" ON organizations
    FOR SELECT USING (true);

CREATE POLICY "Allow users to register organization" ON organizations
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Allow users to update their own organization" ON organizations
    FOR UPDATE USING (auth.uid() = profile_id);

-- Campaigns Policies
CREATE POLICY "Allow public read access to campaigns" ON campaigns
    FOR SELECT USING (true);

CREATE POLICY "Allow NGOs and admins to create campaigns" ON campaigns
    FOR INSERT WITH CHECK (
        auth.uid() = ngo_id AND
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND (role = 'ngo' OR role = 'admin')
        )
    );

CREATE POLICY "Allow NGOs and admins to update campaigns" ON campaigns
    FOR UPDATE USING (
        auth.uid() = ngo_id OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Donations Policies
CREATE POLICY "Allow public read access to donations" ON donations
    FOR SELECT USING (true);

CREATE POLICY "Allow anyone to record a donation" ON donations
    FOR INSERT WITH CHECK (
        donor_id IS NULL OR auth.uid() = donor_id
    );

-- Fund Allocations Policies
CREATE POLICY "Allow public read access to fund allocations" ON fund_allocations
    FOR SELECT USING (true);

CREATE POLICY "Allow NGOs to insert fund allocations" ON fund_allocations
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

CREATE POLICY "Allow NGOs to update fund allocations" ON fund_allocations
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

-- Expenses Policies
CREATE POLICY "Allow public read access to expenses" ON expenses
    FOR SELECT USING (true);

CREATE POLICY "Allow NGOs to record expenses" ON expenses
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

CREATE POLICY "Allow NGOs to update expenses" ON expenses
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

-- Proofs Policies
CREATE POLICY "Allow public read access to proofs" ON proofs
    FOR SELECT USING (true);

CREATE POLICY "Allow NGOs to insert proofs" ON proofs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM expenses 
            JOIN campaigns ON expenses.campaign_id = campaigns.id 
            WHERE expenses.id = expense_id AND campaigns.ngo_id = auth.uid()
        )
    );

-- Impact Reports Policies
CREATE POLICY "Allow public read access to impact reports" ON impact_reports
    FOR SELECT USING (true);

CREATE POLICY "Allow NGOs to insert impact reports" ON impact_reports
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

CREATE POLICY "Allow NGOs to update impact reports" ON impact_reports
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM campaigns 
            WHERE id = campaign_id AND ngo_id = auth.uid()
        )
    );

-- Blockchain Transactions Policies
CREATE POLICY "Allow public read access to blockchain transactions" ON blockchain_transactions
    FOR SELECT USING (true);

CREATE POLICY "Allow anyone to record a blockchain transaction" ON blockchain_transactions
    FOR INSERT WITH CHECK (true);
