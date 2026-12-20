import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DemoUserSwitcher from './components/DemoUserSwitcher';
import HomePage from './pages/HomePage';
import BrowseListingsPage from './pages/BrowseListingsPage';
import DonatePage from './pages/DonatePage';
import NgoDashboardPage from './pages/NgoDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import RecipientPortalPage from './pages/RecipientPortalPage';
import TrackDonationPage from './pages/TrackDonationPage';
import { DEMO_USERS, INITIAL_DONATIONS, INITIAL_NGOS } from './data/initialData';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('fb_current_user');
    return saved ? JSON.parse(saved) : DEMO_USERS[1]; // Meera R. (Donor)
  });

  const [donations, setDonations] = useState(() => {
    const saved = localStorage.getItem('fb_donations');
    return saved ? JSON.parse(saved) : INITIAL_DONATIONS;
  });

  const [ngos, setNgos] = useState(() => {
    const saved = localStorage.getItem('fb_ngos');
    return saved ? JSON.parse(saved) : INITIAL_NGOS;
  });

  const [switcherOpen, setSwitcherOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('fb_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('fb_donations', JSON.stringify(donations));
  }, [donations]);

  useEffect(() => {
    localStorage.setItem('fb_ngos', JSON.stringify(ngos));
  }, [ngos]);

  const handleClaim = (donationId) => {
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId
          ? {
              ...item,
              status: 'Claimed',
              claimedBy: currentUser.role === 'ngo' ? currentUser.organization : 'Sample Meals Trust',
            }
          : item
      )
    );
  };

  const handleRequestMeal = (donationId) => {
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId
          ? {
              ...item,
              status: 'In Transit',
              claimedBy: `Community Courier for ${currentUser.name || 'Recipient'}`,
            }
          : item
      )
    );
  };

  const handleUpdateStatus = (donationId, newStatus) => {
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId ? { ...item, status: newStatus } : item
      )
    );
  };

  const handleAddDonation = (newDonation) => {
    setDonations((prev) => [newDonation, ...prev]);
  };

  const handleUpdateNgoStatus = (ngoId, newStatus) => {
    setNgos((prev) =>
      prev.map((n) => (n.id === ngoId ? { ...n, status: newStatus } : n))
    );
  };

  const handleWipeDemoData = () => {
    setDonations([]);
    setNgos((prev) => prev.map((n) => ({ ...n, totalMealsRescued: 0 })));
    localStorage.removeItem('fb_donations');
  };

  const handleResetDemoData = () => {
    setDonations(INITIAL_DONATIONS);
    setNgos(INITIAL_NGOS);
    localStorage.setItem('fb_donations', JSON.stringify(INITIAL_DONATIONS));
    localStorage.setItem('fb_ngos', JSON.stringify(INITIAL_NGOS));
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-stone-50">
        <Navbar
          currentUser={currentUser}
          onOpenSwitcher={() => setSwitcherOpen(true)}
        />

        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  donations={donations}
                  currentUser={currentUser}
                  onClaim={handleClaim}
                  onRequestMeal={handleRequestMeal}
                />
              }
            />
            <Route
              path="/listings"
              element={
                <BrowseListingsPage
                  donations={donations}
                  currentUser={currentUser}
                  onClaim={handleClaim}
                  onRequestMeal={handleRequestMeal}
                />
              }
            />
            <Route
              path="/donate"
              element={
                <DonatePage
                  onAddDonation={handleAddDonation}
                  currentUser={currentUser}
                />
              }
            />
            <Route
              path="/ngo"
              element={
                <NgoDashboardPage
                  donations={donations}
                  currentUser={currentUser}
                  onUpdateStatus={handleUpdateStatus}
                  onClaim={handleClaim}
                />
              }
            />
            <Route
              path="/admin"
              element={
                <AdminDashboardPage
                  ngos={ngos}
                  onUpdateNgoStatus={handleUpdateNgoStatus}
                  onWipeDemoData={handleWipeDemoData}
                  onResetDemoData={handleResetDemoData}
                  donations={donations}
                />
              }
            />
            <Route
              path="/recipients"
              element={
                <RecipientPortalPage
                  donations={donations}
                  currentUser={currentUser}
                  onRequestMeal={handleRequestMeal}
                />
              }
            />
            <Route
              path="/track"
              element={<TrackDonationPage donations={donations} />}
            />
            <Route
              path="*"
              element={
                <HomePage
                  donations={donations}
                  currentUser={currentUser}
                  onClaim={handleClaim}
                  onRequestMeal={handleRequestMeal}
                />
              }
            />
          </Routes>
        </main>

        <Footer />

        <DemoUserSwitcher
          isOpen={switcherOpen}
          onClose={() => setSwitcherOpen(false)}
          currentUser={currentUser}
          onSelectUser={(user) => setCurrentUser(user)}
        />
      </div>
    </Router>
  );
}
