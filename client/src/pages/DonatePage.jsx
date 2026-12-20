import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, CheckCircle2, ShieldCheck, Clock, MapPin, AlertCircle, Sparkles } from 'lucide-react';

export default function DonatePage({ onAddDonation, currentUser }) {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [createdId, setCreatedId] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    category: 'Cooked Meals',
    servings: 30,
    quantityUnit: 'servings',
    foodType: 'Veg',
    preparedAt: 'Just now (Freshly packed)',
    expiryHoursRemaining: 4,
    pickupAddress: currentUser?.address || '12 Palm Grove Avenue, South Dining District',
    temperature: 'Hot insulated packaging (Keep ≥ 60°C)',
    allergens: '',
    notes: ''
  });

  const handlePreset = (presetType) => {
    switch (presetType) {
      case 'event':
        setFormData({
          title: 'Wedding Reception Buffet Surplus (Paneer & Mixed Pulao)',
          category: 'Cooked Meals',
          servings: 75,
          quantityUnit: 'servings',
          foodType: 'Veg',
          preparedAt: '1 hour ago',
          expiryHoursRemaining: 3.5,
          pickupAddress: 'Grand Orchid Banquet Hall, North Wing Service Gate',
          temperature: 'Insulated hot thermal chafing carriers',
          allergens: 'Dairy (Paneer), Cashews',
          notes: 'Untouched buffet surplus kept in food warmers. Disposable containers provided.'
        });
        break;
      case 'bakery':
        setFormData({
          title: 'Evening Bake Pastries & Whole Wheat Breads',
          category: 'Bakery',
          servings: 40,
          quantityUnit: 'items',
          foodType: 'Veg',
          preparedAt: 'Baked today at 2:00 PM',
          expiryHoursRemaining: 24,
          pickupAddress: 'Crust & Crumb Bakery, 18 High Street Plaza',
          temperature: 'Dry ambient temperature',
          allergens: 'Gluten, Milk',
          notes: 'Sealed paper sacks, fresh and ready for breakfast distribution.'
        });
        break;
      case 'produce':
        setFormData({
          title: 'Wholesale Market Surplus (Tomatoes, Bell Peppers, Greens)',
          category: 'Produce',
          servings: 50,
          quantityUnit: 'kg',
          foodType: 'Veg',
          preparedAt: 'Received this morning',
          expiryHoursRemaining: 48,
          pickupAddress: 'Vegetable Market Stall 44, Central Yard',
          temperature: 'Shaded cool area',
          allergens: 'None',
          notes: 'Clean fresh surplus vegetables, grade A, excellent for large community kitchen cauldrons.'
        });
        break;
      default:
        break;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newId = `DON-${Math.floor(100 + Math.random() * 900)}`;
    const pickupCode = `FB-PK-${Math.floor(100 + Math.random() * 900)}`;

    const newDonation = {
      id: newId,
      title: formData.title || 'Community Meal Surplus',
      category: formData.category,
      servings: Number(formData.servings) || 20,
      quantityUnit: formData.quantityUnit,
      foodType: formData.foodType,
      donorName: currentUser?.name ? `${currentUser.name} (${currentUser.organization || 'Donor'})` : 'Registered Community Donor',
      donorEmail: currentUser?.email || 'donor@foodbridge.demo',
      donorPhone: currentUser?.phone || '+1 (555) 012-3456',
      pickupAddress: formData.pickupAddress,
      preparedAt: formData.preparedAt,
      expiryHoursRemaining: Number(formData.expiryHoursRemaining) || 4,
      status: 'Available',
      temperature: formData.temperature,
      allergens: formData.allergens ? formData.allergens.split(',').map((s) => s.trim()) : [],
      claimedBy: null,
      pickupCode: pickupCode,
      notes: formData.notes
    };

    onAddDonation(newDonation);
    setCreatedId(newId);
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {submitted ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Listing Broadcasted
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-stone-900 mt-2">
              Food Donation #{createdId} is Live!
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto mt-2">
              Nearby certified NGOs have received automated notifications. Your rescue coordinator will arrive once claimed.
            </p>
          </div>

          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 max-w-md mx-auto text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Pickup Tracking ID:</span>
              <span className="font-mono font-bold text-stone-900">{createdId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Security Handover Code:</span>
              <span className="font-mono font-bold text-emerald-700">FB-PK-***</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Declared Expiry Window:</span>
              <span className="font-semibold text-stone-800">{formData.expiryHoursRemaining} Hours</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate(`/track?id=${createdId}`)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              Track Pickup Status
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  title: '',
                  category: 'Cooked Meals',
                  servings: 30,
                  quantityUnit: 'servings',
                  foodType: 'Veg',
                  preparedAt: 'Just now',
                  expiryHoursRemaining: 4,
                  pickupAddress: currentUser?.address || '',
                  temperature: 'Hot insulated',
                  allergens: '',
                  notes: ''
                });
              }}
              className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
            >
              Post Another Donation
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-stone-900 tracking-tight">
              Post Surplus Food Donation
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              List surplus prepared meals, bakery items, or raw produce for rapid rescue by accredited NGOs.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Auto-Fill With Typical Donation Scenarios:</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => handlePreset('event')}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/80 text-emerald-800 font-semibold transition-colors shadow-2xs"
              >
                宴 Banquet / Wedding Surplus (75 Servings)
              </button>
              <button
                type="button"
                onClick={() => handlePreset('bakery')}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/80 text-emerald-800 font-semibold transition-colors shadow-2xs"
              >
                🥖 Bakery End-of-Day (40 Loaves)
              </button>
              <button
                type="button"
                onClick={() => handlePreset('produce')}
                className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100/80 text-emerald-800 font-semibold transition-colors shadow-2xs"
              >
                🥦 Wholesale Produce Crates (50 kg)
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
            {/* Meal Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Food Item / Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Hyderabadi Veg Biryani with Mirchi Salan"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Category & Food Type */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Cooked Meals">Cooked Meals</option>
                  <option value="Bakery">Bakery & Breads</option>
                  <option value="Produce">Raw Produce / Veg</option>
                  <option value="Perishables">Dairy & Perishables</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Dietary Classification *
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, foodType: 'Veg' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      formData.foodType === 'Veg'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                        : 'bg-stone-50 text-stone-600 border-stone-200'
                    }`}
                  >
                    ● Vegetarian
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, foodType: 'Non-Veg' })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      formData.foodType === 'Non-Veg'
                        ? 'bg-red-100 text-red-800 border-red-400'
                        : 'bg-stone-50 text-stone-600 border-stone-200'
                    }`}
                  >
                    ● Non-Veg
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Portion Quantity *
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.servings}
                    onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                    className="w-24 px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <select
                    value={formData.quantityUnit}
                    onChange={(e) => setFormData({ ...formData, quantityUnit: e.target.value })}
                    className="flex-1 px-2.5 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                  >
                    <option value="servings">servings</option>
                    <option value="kg">kg</option>
                    <option value="packets">packets</option>
                    <option value="loaves">loaves</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Preparation time & Expiry Window */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Prepared Time / Batch Age *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prepared 1.5 hours ago"
                  value={formData.preparedAt}
                  onChange={(e) => setFormData({ ...formData, preparedAt: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Safe Expiry Window (Hours) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="72"
                  value={formData.expiryHoursRemaining}
                  onChange={(e) => setFormData({ ...formData, expiryHoursRemaining: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Pickup Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Precise Pickup Location & Dispatch Point *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Banquet Hall Service Bay, 104 Riverside Road"
                value={formData.pickupAddress}
                onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Temperature & Allergens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Packaging & Temperature State
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hot container (≥ 60°C) or Refrigerated"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Declared Allergens
                </label>
                <input
                  type="text"
                  placeholder="e.g. Peanuts, Dairy, Gluten (optional)"
                  value={formData.allergens}
                  onChange={(e) => setFormData({ ...formData, allergens: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                />
              </div>
            </div>

            {/* Additional notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Special Handling Instructions / Notes
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Please bring insulated transport bags; security pass is registered under FoodBridge."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            {/* Submit */}
            <div className="pt-2 flex items-center justify-between border-t border-stone-200">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Good Samaritan food safety protection applies</span>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                Broadcast Surplus Donation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
