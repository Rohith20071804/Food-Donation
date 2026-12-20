import React, { useState } from 'react';
import { Search, Filter, AlertCircle } from 'lucide-react';
import DonationCard from '../components/DonationCard';

export default function BrowseListingsPage({ donations, currentUser, onClaim, onRequestMeal }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [foodTypeFilter, setFoodTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const categories = ['All', 'Cooked Meals', 'Bakery', 'Produce', 'Perishables'];

  const filtered = donations.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.donorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.pickupAddress.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || d.category === categoryFilter;
    const matchesFoodType = foodTypeFilter === 'All' || d.foodType === foodTypeFilter;
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;

    return matchesSearch && matchesCategory && matchesFoodType && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl text-stone-900 tracking-tight">
          Surplus Food Marketplace
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Explore real-time surplus batches available for immediate rescue and community distribution.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by meal name, donor kitchen, or pickup area..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-stone-500 font-semibold mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          {/* Category */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-stone-50 border border-stone-200 text-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          {/* Food Type */}
          <select
            value={foodTypeFilter}
            onChange={(e) => setFoodTypeFilter(e.target.value)}
            className="bg-stone-50 border border-stone-200 text-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">Type: All (Veg & Non-Veg)</option>
            <option value="Veg">Type: Vegetarian Only</option>
            <option value="Non-Veg">Type: Non-Veg Included</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-stone-50 border border-stone-200 text-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">Status: All</option>
            <option value="Available">Status: Available Now</option>
            <option value="Claimed">Status: Claimed</option>
            <option value="In Transit">Status: In Transit</option>
          </select>

          {(searchTerm || categoryFilter !== 'All' || foodTypeFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('All');
                setFoodTypeFilter('All');
                setStatusFilter('All');
              }}
              className="text-xs text-rose-600 hover:underline font-medium ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-stone-500 px-1">
        <span>Showing {filtered.length} surplus food listings</span>
        <span>Sorted by: Urgency & Expiry window</span>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              currentUser={currentUser}
              onClaim={onClaim}
              onRequestMeal={onRequestMeal}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 space-y-3">
          <AlertCircle className="w-8 h-8 text-stone-400 mx-auto" />
          <h3 className="font-display font-bold text-stone-800 text-base">No matching surplus listings</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search terms or filters, or post a new food donation if you have excess edible food.
          </p>
        </div>
      )}
    </div>
  );
}
