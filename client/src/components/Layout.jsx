import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import BridgeLogo from './BridgeLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import siteConfig from '../config/siteConfig';

const ROLE_MENUS = {
  donor: [
    { to: '/donor/dashboard', label: 'Dashboard' },
    { to: '/donor/add-donation', label: 'Add Donation' },
    { to: '/donor/donations', label: 'My Donations' },
    { to: '/donor/tracking', label: 'Tracking' },
    { to: '/donor/profile', label: 'Profile' },
    { to: '/faq', label: 'Help' },
  ],
  ngo: [
    { to: '/ngo/dashboard', label: 'Dashboard' },
    { to: '/ngo/donations', label: 'Available Donations' },
    { to: '/ngo/pickups', label: 'My Pickups' },
    { to: '/ngo/requests', label: 'Recipient Requests' },
    { to: '/track', label: 'Tracking' },
    { to: '/ngo/profile', label: 'Profile' },
    { to: '/faq', label: 'Help' },
  ],
  recipient: [
    { to: '/recipient/dashboard', label: 'Dashboard' },
    { to: '/recipient/request', label: 'Request Food' },
    { to: '/recipient/requests', label: 'My Requests' },
    { to: '/recipient/nearby-help', label: 'Nearby Help' },
    { to: '/recipient/profile', label: 'Profile' },
    { to: '/faq', label: 'Help' },
  ],
  admin: [
    { to: '/admin/overview', label: 'Overview' },
    { to: '/admin/ngo-verification', label: 'NGO Verification' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/donations', label: 'Donations' },
    { to: '/admin/requests', label: 'Recipient Requests' },
    { to: '/admin/reports', label: 'Reports' },
    { to: '/admin/messages', label: 'Messages' },
    { to: '/admin/settings', label: 'Settings' },
  ],
};

const PUBLIC_MENU = [
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/composting', label: 'Composting' },
  { to: '/track', label: 'Track Donation' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    apiRequest('/api/notifications')
      .then((d) => setNotifications(d.notifications || []))
      .catch(() => {});
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleOpenNotif = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      try {
        await apiRequest('/api/notifications/read-all', { method: 'POST' });
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      } catch {
        // ignore
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user ? ROLE_MENUS[user.role] || PUBLIC_MENU : PUBLIC_MENU;

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BridgeLogo className="h-9 w-9" />
            <span className="font-display text-xl font-bold text-stone-900">FoodBridge</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-800 font-semibold'
                      : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            {user ? (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleOpenNotif}
                    aria-label="Notifications"
                    className="relative p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <Bell className="h-5 w-5" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 rounded-full bg-warm-500 text-white text-[11px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 max-w-[90vw] card-surface p-3 shadow-lg z-50">
                      <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                        <span className="text-sm font-bold text-stone-900">Notifications</span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-stone-500 hover:text-stone-800"
                        >
                          Close
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-stone-100 mt-1">
                        {notifications.length === 0 ? (
                          <p className="py-6 text-center text-sm text-stone-500">
                            You are all caught up.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className="py-2.5 text-sm">
                              <p className="font-semibold text-stone-900">{n.title}</p>
                              <p className="text-stone-600 text-xs mt-0.5">{n.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 min-h-[44px]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log Out
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-secondary py-2 px-4">
                  Log In
                </Link>
                <Link to="/register/donor" className="btn-primary py-2 px-4">
                  Donate Food
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-800 font-semibold' : 'text-stone-700 hover:bg-stone-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Log Out
              </button>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                  Log In
                </Link>
                <Link to="/register/donor" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Donate Food
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-stone-900 text-stone-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BridgeLogo className="h-8 w-8" />
              <span className="font-display text-lg font-bold text-white">FoodBridge</span>
            </div>
            <p className="mt-3 text-sm text-stone-400 max-w-md leading-relaxed">
              FoodBridge is an online platform that connects food donors, verified NGOs and people in need. It makes it simple to donate surplus food safely, collect it quickly and track it from pickup to delivery.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Donation</Link></li>
              <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Legal & Contact</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-white">Privacy Notice</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms and Conditions</Link></li>
              <li className="text-stone-400">Email: {siteConfig.supportEmail}</li>
              <li className="text-stone-400">Phone: {siteConfig.phoneNumber}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-400 px-4">
          Bridging surplus food with people who need it.
        </div>
      </footer>
    </div>
  );
}
