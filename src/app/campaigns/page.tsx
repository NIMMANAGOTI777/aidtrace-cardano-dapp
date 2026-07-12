'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import { useApp } from '../../context/AppContext';
import DonationModal from '../../components/DonationModal';

export default function ExploreCampaigns() {
  const { campaigns } = useApp();
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; title: string; ngoName: string } | null>(null);

  // Filter and Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Causes');
  const [sortOption, setSortOption] = useState('Most Urgent');

  const categories = ['All Causes', 'Education', 'Health', 'Relief', 'Environment'];

  // Handle Filtering & Sorting
  const filteredCampaigns = campaigns
    .filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.ngoName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory =
        selectedCategory === 'All Causes' ||
        c.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOption === 'Fundraising Goal') {
        return b.targetAmount - a.targetAmount;
      }
      if (sortOption === 'Newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      // Most Urgent (default) - based on percent funded ascending (closer to 100% or furthest, or lower raised ratio)
      const aPercent = a.raisedAmount / a.targetAmount;
      const bPercent = b.raisedAmount / b.targetAmount;
      return aPercent - bPercent; // prioritize campaigns that are closer to completion or need urgent push
    });

  return (
    <>
      <Navbar />

      <main className="bg-background text-on-surface font-body-base pt-12 pb-20 px-margin-mobile md:px-margin-desktop max-w-[1280px] mx-auto min-h-screen">
        {/* Hero Search Section */}
        <div className="mb-12">
          <h1 className="font-display-lg text-display-lg-mobile md:text-5xl text-on-surface font-black mb-4">
            Empower Change with <span className="text-primary">Blockchain Transparency</span>
          </h1>
          <p className="text-on-surface-variant max-w-2xl mb-8">
            Direct, on-chain donations to verified causes across India. Track every rupee from your wallet to the beneficiary.
          </p>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                search
              </span>
              <input
                className="w-full h-14 pl-12 pr-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                placeholder="Search by NGO name, cause, or location..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="h-14 px-8 bg-secondary-container text-on-secondary-container font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-secondary transition-all active:scale-95 duration-150 cursor-pointer">
              <span className="material-symbols-outlined">filter_list</span>
              Refine Search
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-10 overflow-x-auto pb-2 custom-scrollbar">
          <div className="flex items-center gap-2">
            <span className="text-xs font-label-mono font-bold uppercase text-outline">Category:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-label-mono whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {cat === 'Relief' ? 'Disaster Relief' : cat === 'All Causes' ? 'All Causes' : cat}
              </button>
            ))}
          </div>
          
          <div className="h-6 w-px bg-outline-variant hidden md:block"></div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs font-label-mono font-bold uppercase text-outline">Sort:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-transparent border-none text-xs font-label-mono focus:ring-0 cursor-pointer text-primary font-bold p-0 outline-none"
            >
              <option value="Most Urgent">Most Urgent</option>
              <option value="Newest">Newest</option>
              <option value="Fundraising Goal">Fundraising Goal</option>
            </select>
          </div>
          
          <div className="ml-auto flex items-center gap-2 bg-primary-fixed/30 px-3 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            <span className="text-xs font-label-mono text-on-primary-fixed-variant font-semibold">Verified NGOs Only</span>
          </div>
        </div>

        {/* Campaign Cards Grid */}
        {filteredCampaigns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {filteredCampaigns.map((c) => {
              const percent = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100)) || 0;
              return (
                <article key={c.id} className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      src={c.imageUrl}
                      alt={c.title}
                    />
                    <div className="absolute top-4 left-4 bg-primary/90 text-white px-3 py-1 rounded-full text-xs font-bold font-label-mono flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">category</span> {c.category}
                    </div>
                    {c.status === 'completed' && (
                      <div className="absolute top-4 right-4 bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full text-[10px] font-bold font-label-mono">
                        COMPLETED
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-label-mono text-on-surface-variant font-semibold">{c.ngoName}</span>
                      {c.ngoVerified && (
                        <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          verified
                        </span>
                      )}
                    </div>
                    
                    <Link href={`/campaigns/${c.id}`} className="hover:text-primary transition-colors">
                      <h3 className="font-headline-md text-lg font-bold text-on-surface mb-4 leading-snug group-hover:text-primary">
                        {c.title}
                      </h3>
                    </Link>
                    
                    <div className="mt-auto space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-end">
                          <span className="text-data-metric font-data-metric text-primary text-base font-bold">
                            ₹{c.raisedAmount.toLocaleString('en-IN')}{' '}
                            <span className="text-xs font-label-mono text-on-surface-variant font-normal">raised</span>
                          </span>
                          <span className="text-xs font-bold text-primary font-label-mono">{percent}%</span>
                        </div>
                        <div className="h-2.5 w-full bg-primary-fixed/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[11px] font-label-mono text-on-surface-variant/85">
                          <span>Goal: ₹{c.targetAmount.toLocaleString('en-IN')}</span>
                          <span>Target: {c.beneficiaryCount} Beneficiaries</span>
                        </div>
                      </div>

                      <div className="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
                        <span className="material-symbols-outlined text-secondary text-[20px]">location_on</span>
                        <div>
                          <p className="text-[10px] text-on-surface-variant uppercase font-bold font-label-mono leading-none">
                            Location
                          </p>
                          <p className="text-xs font-semibold text-on-surface mt-0.5">{c.location}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedCampaign({ id: c.id, title: c.title, ngoName: c.ngoName })}
                        className="w-full py-3 bg-secondary-container text-on-secondary-container font-bold rounded-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                      >
                        Donate Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-surface-container-low/20 rounded-2xl border border-outline-variant/30">
            <span className="material-symbols-outlined text-outline text-5xl mb-4">search_off</span>
            <h3 className="font-headline-md text-on-surface font-bold text-lg mb-2">No campaigns found</h3>
            <p className="text-on-surface-variant text-sm">
              We couldn't find any campaigns matching your filters. Try adjusting your search query.
            </p>
          </div>
        )}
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
