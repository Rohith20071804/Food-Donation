import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import CompostingPage from './pages/public/CompostingPage';
import ContactPage from './pages/public/ContactPage';
import FaqPage from './pages/public/FaqPage';
import PrivacyPage from './pages/public/PrivacyPage';
import TermsPage from './pages/public/TermsPage';
import LoginPage from './pages/public/LoginPage';
import DonorRegisterPage from './pages/public/DonorRegisterPage';
import NgoRegisterPage from './pages/public/NgoRegisterPage';
import RecipientRegisterPage from './pages/public/RecipientRegisterPage';
import TrackPage from './pages/public/TrackPage';
import NotFoundPage from './pages/public/NotFoundPage';

import DonationDetailsPage from './pages/shared/DonationDetailsPage';

import DonorDashboardPage from './pages/donor/DonorDashboardPage';
import AddDonationPage from './pages/donor/AddDonationPage';
import MyDonationsPage from './pages/donor/MyDonationsPage';
import DonorTrackingPage from './pages/donor/DonorTrackingPage';
import DonorProfilePage from './pages/donor/DonorProfilePage';

import NgoDashboardPage from './pages/ngo/NgoDashboardPage';
import AvailableDonationsPage from './pages/ngo/AvailableDonationsPage';
import MyPickupsPage from './pages/ngo/MyPickupsPage';
import NgoRequestsPage from './pages/ngo/NgoRequestsPage';
import NgoVerificationPage from './pages/ngo/NgoVerificationPage';
import NgoProfilePage from './pages/ngo/NgoProfilePage';

import RecipientDashboardPage from './pages/recipient/RecipientDashboardPage';
import RequestFoodPage from './pages/recipient/RequestFoodPage';
import MyRequestsPage from './pages/recipient/MyRequestsPage';
import NearbyHelpPage from './pages/recipient/NearbyHelpPage';
import RecipientProfilePage from './pages/recipient/RecipientProfilePage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminNgoListPage from './pages/admin/AdminNgoListPage';
import AdminNgoReviewPage from './pages/admin/AdminNgoReviewPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminDonationsPage from './pages/admin/AdminDonationsPage';
import AdminRequestsPage from './pages/admin/AdminRequestsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
        <LanguageProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/composting" element={<CompostingPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/donor" element={<DonorRegisterPage />} />
            <Route path="/register/ngo" element={<NgoRegisterPage />} />
            <Route path="/register/recipient" element={<RecipientRegisterPage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/track/:donationId" element={<TrackPage />} />

            <Route path="/donor/dashboard" element={<ProtectedRoute role="donor"><DonorDashboardPage /></ProtectedRoute>} />
            <Route path="/donor/add-donation" element={<ProtectedRoute role="donor"><AddDonationPage /></ProtectedRoute>} />
            <Route path="/donor/donations" element={<ProtectedRoute role="donor"><MyDonationsPage /></ProtectedRoute>} />
            <Route path="/donor/donations/:id" element={<ProtectedRoute role="donor"><DonationDetailsPage /></ProtectedRoute>} />
            <Route path="/donor/tracking" element={<ProtectedRoute role="donor"><DonorTrackingPage /></ProtectedRoute>} />
            <Route path="/donor/profile" element={<ProtectedRoute role="donor"><DonorProfilePage /></ProtectedRoute>} />

            <Route path="/ngo/dashboard" element={<ProtectedRoute role="ngo"><NgoDashboardPage /></ProtectedRoute>} />
            <Route path="/ngo/donations" element={<ProtectedRoute role="ngo"><AvailableDonationsPage /></ProtectedRoute>} />
            <Route path="/ngo/donations/:id" element={<ProtectedRoute role="ngo"><DonationDetailsPage /></ProtectedRoute>} />
            <Route path="/ngo/pickups" element={<ProtectedRoute role="ngo"><MyPickupsPage /></ProtectedRoute>} />
            <Route path="/ngo/requests" element={<ProtectedRoute role="ngo"><NgoRequestsPage /></ProtectedRoute>} />
            <Route path="/ngo/verification" element={<ProtectedRoute role="ngo"><NgoVerificationPage /></ProtectedRoute>} />
            <Route path="/ngo/profile" element={<ProtectedRoute role="ngo"><NgoProfilePage /></ProtectedRoute>} />

            <Route path="/recipient/dashboard" element={<ProtectedRoute role="recipient"><RecipientDashboardPage /></ProtectedRoute>} />
            <Route path="/recipient/request" element={<ProtectedRoute role="recipient"><RequestFoodPage /></ProtectedRoute>} />
            <Route path="/recipient/requests" element={<ProtectedRoute role="recipient"><MyRequestsPage /></ProtectedRoute>} />
            <Route path="/recipient/nearby-help" element={<ProtectedRoute role="recipient"><NearbyHelpPage /></ProtectedRoute>} />
            <Route path="/recipient/profile" element={<ProtectedRoute role="recipient"><RecipientProfilePage /></ProtectedRoute>} />

            <Route path="/admin/overview" element={<ProtectedRoute role="admin"><AdminOverviewPage /></ProtectedRoute>} />
            <Route path="/admin/ngo-verification" element={<ProtectedRoute role="admin"><AdminNgoListPage /></ProtectedRoute>} />
            <Route path="/admin/ngo-verification/:id" element={<ProtectedRoute role="admin"><AdminNgoReviewPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/donations" element={<ProtectedRoute role="admin"><AdminDonationsPage /></ProtectedRoute>} />
            <Route path="/admin/donations/:id" element={<ProtectedRoute role="admin"><DonationDetailsPage /></ProtectedRoute>} />
            <Route path="/admin/requests" element={<ProtectedRoute role="admin"><AdminRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute role="admin"><AdminReportsPage /></ProtectedRoute>} />
            <Route path="/admin/messages" element={<ProtectedRoute role="admin"><AdminMessagesPage /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute role="admin"><AdminSettingsPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
        </LanguageProvider>
      </BrowserRouter>
    </AuthProvider>
    </MotionConfig>
  );
}
