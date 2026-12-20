import React from 'react';
import { Clock, MapPin, CheckCircle, AlertTriangle, Shield, Utensils, Truck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DonationCard({ donation, currentUser, onClaim, onRequestMeal }) {
  const isExpired = donation.expiryHoursRemaining <= 0;
  const isClaimed = donation.status === 'Claimed' || donation.status === 'In Transit' || donation.status === 'Delivered';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Claimed':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'In Transit':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Delivered':
        return 'bg-stone-100 text-stone-700 border-stone-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between">
      <div>
        {/* Header badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${getStatusBadge(
              donation.status
            )}`}
          >
            {donation.status}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                donation.foodType === 'Veg'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : 'bg-red-50 text-red-700 border-red-300'
              }`}
            >
              ● {donation.foodType}
            </span>
            <span className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded border border-stone-200">
              {donation.category}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-base text-stone-900 leading-snug mb-1.5">
          {donation.title}
        </h3>

        {/* Servings */}
        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="font-display font-extrabold text-2xl text-emerald-700">
            {donation.servings}
          </span>
          <span className="text-xs font-medium text-stone-500 uppercase tracking-wide">
            {donation.quantityUnit} ready
          </span>
        </div>

        {/* Key Attributes */}
        <div className="space-y-1.5 text-xs text-stone-600 mb-4 bg-stone-50/80 rounded-xl p-3 border border-stone-100">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              Expires in{' '}
              <strong className="text-stone-900 font-semibold">
                {donation.expiryHoursRemaining} hrs
              </strong>{' '}
              ({donation.preparedAt})
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span className="truncate">{donation.pickupAddress}</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className="truncate">Donor: {donation.donorName}</span>
          </div>
        </div>

        {/* Allergens & Notes */}
        {donation.allergens && donation.allergens.length > 0 && (
          <div className="mb-3">
            <span className="text-[11px] text-stone-400">Allergens: </span>
            {donation.allergens.map((alg, i) => (
              <span
                key={i}
                className="text-[11px] bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded border border-amber-200 mr-1"
              >
                {alg}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action footer */}
      <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
        <Link
          to={`/track?id=${donation.id}`}
          className="text-xs text-stone-500 hover:text-emerald-700 font-medium flex items-center gap-1"
        >
          Track ID: <span className="font-mono text-stone-700">{donation.id}</span>
        </Link>

        {donation.status === 'Available' ? (
          currentUser.role === 'ngo' ? (
            <button
              onClick={() => onClaim(donation.id)}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1"
            >
              Claim for NGO <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : currentUser.role === 'recipient' ? (
            <button
              onClick={() => onRequestMeal(donation.id)}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1"
            >
              Request Portion <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => onClaim(donation.id)}
              className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1"
            >
              Claim Food <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )
        ) : (
          <Link
            to={`/track?id=${donation.id}`}
            className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium transition-colors flex items-center gap-1"
          >
            <Truck className="w-3.5 h-3.5 text-stone-500" /> View Status
          </Link>
        )}
      </div>
    </div>
  );
}
