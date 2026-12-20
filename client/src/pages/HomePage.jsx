import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, PlusCircle, Building2, ShieldCheck, ArrowRight, Clock, Award, Sparkles, CheckCircle2, ChevronRight, Truck } from 'lucide-react';
import DonationCard from '../components/DonationCard';

export default function HomePage({ donations, currentUser, onClaim, onRequestMeal }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Cooked Meals', 'Bakery', 'Produce', 'Perishables'];

  const filteredDonations = selectedCategory === 'All'
    ? donations
    : donations.filter((d) => d.category === selectedCategory);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-mesh text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-4 shadow-2xl border border-emerald-800">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-24 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Food Waste Reduction & Zero Hunger Initiative</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1]">
              Turn Surplus Food into <span className="text-emerald-300 underline decoration-amber-400 decoration-wavy decoration-2">Community Meals</span>.
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed font-normal max-w-2xl">
              FoodBridge connects commercial kitchens, event caterers, bakeries, and households directly with verified NGOs to safely rescue edible food before it spoils.
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/donate"
                className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm shadow-lg shadow-amber-400/20 transition-all flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                Donate Surplus Food
              </Link>

              <Link
                to="/listings"
                className="px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition-all flex items-center gap-2"
              >
                Browse Active Donations
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Micro proof badges */}
            <div className="pt-6 flex flex-wrap items-center gap-6 text-xs text-emerald-200/90 border-t border-white/10">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>Verified Non-Profits Only</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>Temperature & Safety Checkpoints</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-300" />
                <span>Avg. 38 min rescue turnaround</span>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle decorative grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40"></div>
      </section>

      {/* Impact Stats Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
              Meals Rescued
            </span>
            <div className="font-display font-black text-3xl sm:text-4xl text-emerald-700">
              49,180+
            </div>
            <p className="text-[11px] text-stone-400 mt-1">Directly served to shelters</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
              CO₂ Diverted
            </span>
            <div className="font-display font-black text-3xl sm:text-4xl text-amber-600">
              18.2 Tons
            </div>
            <p className="text-[11px] text-stone-400 mt-1">Organic landfill waste prevented</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
              Verified NGOs
            </span>
            <div className="font-display font-black text-3xl sm:text-4xl text-sky-700">
              34 Active
            </div>
            <p className="text-[11px] text-stone-400 mt-1">Certified distribution partners</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider block mb-1">
              Response Time
            </span>
            <div className="font-display font-black text-3xl sm:text-4xl text-stone-800">
              24 Mins
            </div>
            <p className="text-[11px] text-stone-400 mt-1">From post to volunteer pickup</p>
          </div>
        </div>
      </section>

      {/* Real-time Surplus Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <h2 className="font-display font-bold text-2xl text-stone-900">
                Live Surplus Feed
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Urgent listings ready for collection across urban partner kitchens
            </p>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonations.slice(0, 6).map((donation) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              currentUser={currentUser}
              onClaim={onClaim}
              onRequestMeal={onRequestMeal}
            />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/listings"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
          >
            View All Surplus Listings <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How FoodBridge Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-100 rounded-3xl p-8 sm:p-12 border border-stone-200/80">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Verified Pipeline
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-stone-900 mt-1">
              How Food Rescues Work in 3 Steps
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-2">
              Automated logistics ensure safety protocols and fast distribution to vulnerable communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-display font-extrabold flex items-center justify-center mb-4 text-base">
                1
              </div>
              <h3 className="font-display font-bold text-base text-stone-900 mb-2">
                Donors Post Surplus
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Kitchens specify quantity, meal type (Veg/Non-Veg), preparation time, allergen info, and temperature storage instructions.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-display font-extrabold flex items-center justify-center mb-4 text-base">
                2
              </div>
              <h3 className="font-display font-bold text-base text-stone-900 mb-2">
                Verified NGOs Claim
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Only FSSAI-compliant NGOs with valid trust registrations receive instant alerts and can claim batches within their radius.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-display font-extrabold flex items-center justify-center mb-4 text-base">
                3
              </div>
              <h3 className="font-display font-bold text-base text-stone-900 mb-2">
                Pickup & Track Delivery
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Secure QR / pickup codes verify safe handover, and the recipient distribution status is tracked in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
