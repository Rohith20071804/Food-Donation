import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Truck, CheckCircle2, Clock, MapPin, ShieldCheck, User, Building } from 'lucide-react';

export default function TrackDonationPage({ donations }) {
  const [searchParams] = useSearchParams();
  const urlId = searchParams.get('id');

  const [searchId, setSearchId] = useState(urlId || (donations[0]?.id || 'DON-101'));
  const [currentDonation, setCurrentDonation] = useState(null);

  useEffect(() => {
    const target = donations.find((d) => d.id.toLowerCase() === searchId.toLowerCase());
    setCurrentDonation(target || donations[0]);
  }, [searchId, donations]);

  const steps = [
    {
      title: 'Surplus Broadcasted',
      desc: 'Donor logged meal specs, temperature & quantity',
      time: 'T - 2h 15m',
      completed: true
    },
    {
      title: 'NGO Match & Claimed',
      desc: currentDonation?.claimedBy ? `Assigned to ${currentDonation.claimedBy}` : 'Awaiting claim by certified partner',
      time: currentDonation?.claimedBy ? 'T - 1h 20m' : 'Pending',
      completed: !!currentDonation?.claimedBy
    },
    {
      title: 'Volunteer Driver En Route',
      desc: currentDonation?.status === 'In Transit' || currentDonation?.status === 'Delivered' ? 'Refrigerated vehicle dispatched to kitchen' : 'Pending dispatch',
      time: currentDonation?.status === 'In Transit' || currentDonation?.status === 'Delivered' ? 'T - 40m' : 'Pending',
      completed: currentDonation?.status === 'In Transit' || currentDonation?.status === 'Delivered'
    },
    {
      title: 'Pickup Code Verification',
      desc: `Code: ${currentDonation?.pickupCode || 'FB-PK-***'} verified at kitchen loading bay`,
      time: currentDonation?.status === 'Delivered' ? 'T - 15m' : 'Pending',
      completed: currentDonation?.status === 'Delivered'
    },
    {
      title: 'Community Distribution',
      desc: 'Portions safely handed over at shelter dining hall',
      time: currentDonation?.status === 'Delivered' ? 'Completed' : 'Pending',
      completed: currentDonation?.status === 'Delivered'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-xl bg-sky-100 text-sky-800">
            <Truck className="w-5 h-5" />
          </span>
          <h1 className="font-display font-extrabold text-3xl text-stone-900 tracking-tight">
            Live Food Rescue Tracker
          </h1>
        </div>
        <p className="text-sm text-stone-500 mt-1">
          Monitor the real-time cold-chain handover and distribution of surplus food batches.
        </p>
      </div>

      {/* Search Tracker Input */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center gap-2">
        <Search className="w-4 h-4 text-stone-400 shrink-0 ml-1" />
        <input
          type="text"
          placeholder="Enter Tracking ID (e.g. DON-101, DON-102...)"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="flex-1 text-sm font-mono text-stone-800 focus:outline-none"
        />
        <div className="flex items-center gap-1.5 text-xs text-stone-400 font-mono hidden sm:flex">
          Available: {donations.slice(0, 3).map((d) => (
            <button
              key={d.id}
              onClick={() => setSearchId(d.id)}
              className="hover:underline text-emerald-700 font-bold"
            >
              {d.id}
            </button>
          ))}
        </div>
      </div>

      {currentDonation ? (
        <div className="space-y-6">
          {/* Main Info Card */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-stone-400">
                  RESCUE BATCH #{currentDonation.id}
                </span>
                <h2 className="font-display font-bold text-xl text-stone-900">
                  {currentDonation.title}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 self-start sm:self-auto">
                Status: {currentDonation.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Servings</span>
                <span className="font-bold text-stone-800 text-sm">{currentDonation.servings} {currentDonation.quantityUnit}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Dietary</span>
                <span className="font-bold text-stone-800 text-sm">{currentDonation.foodType} ({currentDonation.category})</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Donor Kitchen</span>
                <span className="font-semibold text-stone-700 truncate block">{currentDonation.donorName}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Claiming NGO</span>
                <span className="font-semibold text-stone-700 truncate block">{currentDonation.claimedBy || 'Searching NGO...'}</span>
              </div>
            </div>
          </div>

          {/* Stepper Pipeline */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm">
            <h3 className="font-display font-bold text-base text-stone-900 mb-6">
              Verified Handover Milestone Trail
            </h3>

            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-stone-200">
              {steps.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-4">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 ${
                      step.completed
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-400 border border-stone-300'
                    }`}
                  >
                    {step.completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>

                  <div className="flex-1 bg-stone-50 rounded-xl p-3.5 border border-stone-100">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display font-bold text-sm text-stone-900">
                        {step.title}
                      </h4>
                      <span className="text-[11px] font-mono text-stone-400">{step.time}</span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 text-center border border-stone-200 text-xs text-stone-500">
          Tracking ID not found. Enter a valid ID such as DON-101.
        </div>
      )}
    </div>
  );
}
