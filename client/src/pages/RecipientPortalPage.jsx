import React, { useState } from 'react';
import { Users, Heart, MapPin, Clock, CheckCircle2, Phone, AlertCircle } from 'lucide-react';

export default function RecipientPortalPage({ donations, currentUser, onRequestMeal }) {
  const [requestedId, setRequestedId] = useState('');
  const [personCount, setPersonCount] = useState(2);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [success, setSuccess] = useState(false);

  const availableCooked = donations.filter(
    (d) => d.status === 'Available' && (d.category === 'Cooked Meals' || d.category === 'Bakery')
  );

  const handleRequest = (e) => {
    e.preventDefault();
    if (!requestedId) return;

    onRequestMeal(requestedId);
    setSuccess(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-xl bg-rose-100 text-rose-800">
            <Heart className="w-5 h-5 fill-rose-500/20" />
          </span>
          <h1 className="font-display font-extrabold text-3xl text-stone-900 tracking-tight">
            Community Food Assistance Hub
          </h1>
        </div>
        <p className="text-sm text-stone-500 mt-1">
          Direct, dignified food support for families, community shelters, and individuals in need.
        </p>
      </div>

      {/* Distribution Centers Overview */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-base text-stone-900">
          Permanent Community Kitchens & Drop-In Centers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-800">Sample Meals Trust Community Dining</span>
              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">Open Daily</span>
            </div>
            <p className="text-stone-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              10 Hope Shelter Lane, Central Sector
            </p>
            <p className="text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              Lunch: 12:30 PM - 2:30 PM · Dinner: 7:00 PM - 9:00 PM
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-800">Annapurna Rail Terminus Relief Point</span>
              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">24/7 Relief</span>
            </div>
            <p className="text-stone-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              South Station Platform 1 West Gate
            </p>
            <p className="text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              Continuous warm porridge and bread distribution
            </p>
          </div>
        </div>
      </div>

      {/* Direct Meal Reservation Form */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
        <div>
          <h2 className="font-display font-bold text-lg text-stone-900">
            Reserve Ready Portions from Today’s Surplus
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Select an available food batch to reserve pickup or partner courier delivery.
          </p>
        </div>

        {success ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              Meal reservation confirmed!
            </div>
            <p className="text-xs">
              A volunteer from our closest NGO partner will deliver your meal request to{' '}
              <strong>{currentUser?.address || 'your registered address'}</strong>.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-2 text-xs font-bold underline text-emerald-900"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Select Available Food Batch *
              </label>
              <select
                value={requestedId}
                onChange={(e) => setRequestedId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">-- Choose available batch --</option>
                {availableCooked.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.servings} {d.quantityUnit} available · {d.foodType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Number of Portions Required
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={personCount}
                  onChange={(e) => setPersonCount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Delivery Address / Drop Point
                </label>
                <input
                  type="text"
                  defaultValue={currentUser?.address || 'Flat 304, Sunrise Apartments'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Dietary Restrictions or Instructions
              </label>
              <input
                type="text"
                placeholder="e.g. Mild spice preference, infant food request"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!requestedId}
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-colors"
            >
              Confirm Food Assistance Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
