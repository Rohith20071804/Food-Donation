import React from 'react';
import { Heart, ShieldCheck, Mail, Phone, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 text-sm mt-auto border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
                <Heart className="w-4 h-4 fill-white/20" />
              </div>
              <span className="font-display font-extrabold text-lg text-white">FoodBridge</span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              FoodBridge is an automated food waste reduction and donation management network connecting registered donors, certified NGOs, and communities.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>FSSAI & Good Samaritan Certified Protocol</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">Platform Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/listings" className="hover:text-white transition-colors">Available Surplus Listings</a></li>
              <li><a href="/donate" className="hover:text-white transition-colors">Post Food Donation</a></li>
              <li><a href="/ngo" className="hover:text-white transition-colors">NGO Verification & Claiming</a></li>
              <li><a href="/recipients" className="hover:text-white transition-colors">Emergency Food Distribution</a></li>
              <li><a href="/admin" className="hover:text-white transition-colors">Administrator Operations</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">Safety & Guidelines</h4>
            <ul className="space-y-2 text-xs">
              <li>Hot Food Standards (≥ 60°C)</li>
              <li>Cold Chain Protocol (2°C - 4°C)</li>
              <li>Max 4-Hour Cooked Window</li>
              <li>Tamper-Evident Packaging Rule</li>
              <li>Allergen Declaration Checklist</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-xs tracking-wider uppercase">Emergency Hotline</h4>
            <p className="text-xs text-stone-400 mb-3">
              Need urgent food rescue for bulk catering surplus or disaster relief?
            </p>
            <div className="space-y-1.5 text-xs text-white">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span className="font-mono">1-800-FOOD-RESCUE</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>support@foodbridge.demo</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© 2026 FoodBridge System. Built for social impact and sustainability.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Netlify Edge Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
