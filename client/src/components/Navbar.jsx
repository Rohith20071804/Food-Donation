import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, PlusCircle, Building2, ShieldCheck, Users, Search, Truck, Menu, X, ArrowRightLeft } from 'lucide-react';

export default function Navbar({ currentUser, onOpenSwitcher }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Browse Surplus', path: '/listings', icon: Search },
    { name: 'Donate Food', path: '/donate', icon: PlusCircle },
    { name: 'NGO Portal', path: '/ngo', icon: Building2 },
    { name: 'Recipient Hub', path: '/recipients', icon: Users },
    { name: 'Live Tracking', path: '/track', icon: Truck },
    { name: 'Admin Ops', path: '/admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 fill-white/20 stroke-[2.5]" />
            </div>
            <div>
              <div className="font-display font-extrabold text-xl tracking-tight text-stone-900 flex items-center gap-1.5">
                Food<span className="text-emerald-600">Bridge</span>
              </div>
              <p className="text-[10px] text-stone-500 tracking-wide font-medium -mt-1 hidden sm:block">
                Zero Waste · Zero Hunger
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-stone-400'}`} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* User Session & Role Switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSwitcher}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-200 transition-colors text-left"
              title="Click to switch between Demo Roles"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center uppercase">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block text-xs">
                <span className="font-bold text-stone-800 block leading-tight">{currentUser?.name}</span>
                <span className="text-emerald-600 font-medium capitalize text-[10px] block leading-tight">
                  {currentUser?.role === 'admin' ? 'Administrator' : currentUser?.role}
                </span>
              </div>
              <ArrowRightLeft className="w-3.5 h-3.5 text-stone-400 ml-1" />
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-stone-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-5 h-5 text-emerald-600" />
                {link.name}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
