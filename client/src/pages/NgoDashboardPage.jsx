import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, Truck, ShieldAlert, ArrowRight, PackageCheck, MapPin, Phone } from 'lucide-react';
import DonationCard from '../components/DonationCard';

export default function NgoDashboardPage({ donations, currentUser, onUpdateStatus, onClaim }) {
  const [activeTab, setActiveTab] = useState('claimed');

  // NGO verification banner
  const isApproved = currentUser?.status === 'Approved' || currentUser?.role === 'admin';
  const isPending = currentUser?.status === 'Pending';
  const isMoreInfo = currentUser?.status === 'More Info';

  const claimedDonations = donations.filter(
    (d) => d.status === 'Claimed' || d.status === 'In Transit' || d.status === 'Delivered'
  );

  const availableDonations = donations.filter((d) => d.status === 'Available');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Verification Status Banner */}
      <div
        className={`rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isApproved
            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
            : isPending
            ? 'bg-amber-50/80 border-amber-200 text-amber-900'
            : 'bg-purple-50/80 border-purple-200 text-purple-900'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isApproved
                ? 'bg-emerald-200 text-emerald-800'
                : isPending
                ? 'bg-amber-200 text-amber-800'
                : 'bg-purple-200 text-purple-800'
            }`}
          >
            {isApproved ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <ShieldAlert className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-base text-stone-900">
                {currentUser?.organization || 'NGO Partner Organization'}
              </h2>
              <span
                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                  isApproved
                    ? 'bg-emerald-200 text-emerald-900'
                    : isPending
                    ? 'bg-amber-200 text-amber-900'
                    : 'bg-purple-200 text-purple-900'
                }`}
              >
                {currentUser?.status || 'Active Partner'}
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1">
              {isApproved
                ? `FSSAI Registered License: ${currentUser?.licenseNumber || 'NGO-DEL-2024-8821'} · Authorized for bulk cooked food rescues & distribution.`
                : isPending
                ? 'Your trust credentials are under review by the FoodBridge Admin board. You can preview listings but claiming is restricted.'
                : 'Action Required: Please update your vehicle cold-chain compliance report in Admin Ops.'}
            </p>
          </div>
        </div>

        <div className="text-xs text-stone-600 font-medium sm:text-right shrink-0">
          <div>Primary Contact: <span className="text-stone-900 font-semibold">{currentUser?.name}</span></div>
          <div className="text-stone-500 font-mono">{currentUser?.phone}</div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
        <button
          onClick={() => setActiveTab('claimed')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'claimed'
              ? 'bg-stone-900 text-white shadow-sm'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Truck className="w-4 h-4" />
          Active Pickups & Distributions ({claimedDonations.length})
        </button>

        <button
          onClick={() => setActiveTab('available')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'available'
              ? 'bg-stone-900 text-white shadow-sm'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          Available To Claim ({availableDonations.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'claimed' ? (
        <div className="space-y-4">
          <div className="text-xs text-stone-500">
            Dispatch volunteers to donor kitchens, verify pickup codes, and complete meal delivery reports.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {claimedDonations.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-stone-400">
                      TRACKING ID: {item.id}
                    </span>
                    <h3 className="font-display font-bold text-base text-stone-900">
                      {item.title}
                    </h3>
                  </div>

                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                      item.status === 'Claimed'
                        ? 'bg-sky-100 text-sky-800'
                        : item.status === 'In Transit'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-stone-50 rounded-xl p-3 border border-stone-100">
                  <div>
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">
                      Servings
                    </span>
                    <span className="font-bold text-stone-800 text-sm">
                      {item.servings} {item.quantityUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">
                      Security Pickup Code
                    </span>
                    <span className="font-mono font-bold text-emerald-700 text-sm">
                      {item.pickupCode}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">
                      Pickup Address
                    </span>
                    <span className="text-stone-700 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      {item.pickupAddress}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">
                      Donor Contact
                    </span>
                    <span className="text-stone-700 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      {item.donorName} · {item.donorPhone}
                    </span>
                  </div>
                </div>

                {/* Status Transition Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <span className="text-[11px] text-stone-500">Update Logistics State:</span>

                  <div className="flex items-center gap-2">
                    {item.status === 'Claimed' && (
                      <button
                        onClick={() => onUpdateStatus(item.id, 'In Transit')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs transition-colors"
                      >
                        Mark Out For Pickup →
                      </button>
                    )}

                    {item.status === 'In Transit' && (
                      <button
                        onClick={() => onUpdateStatus(item.id, 'Delivered')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
                      >
                        Confirm Distributed to Shelter ✓
                      </button>
                    )}

                    {item.status === 'Delivered' && (
                      <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Delivered & Documented
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableDonations.map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              currentUser={currentUser}
              onClaim={onClaim}
            />
          ))}
        </div>
      )}
    </div>
  );
}
