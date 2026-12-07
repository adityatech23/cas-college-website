import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext.tsx';
import { PortalProvider, usePortal } from './context/PortalContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { FloatingActions } from './components/FloatingActions.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { CallbackModal } from './components/CallbackModal.tsx';
import { OfflineIndicator } from './components/PWAInstallButton.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CoursesPage } from './pages/CoursesPage.tsx';
import { CourseDetailPage } from './pages/CourseDetailPage.tsx';
import { AdmissionEnquiryPage } from './pages/AdmissionEnquiryPage.tsx';
import {
  AboutPage,
  AdmissionsOverviewPage,
  CampusPage,
  ContactPage,
  FacultyPage,
  GalleryPage,
  InstitutionalProfilePage,
  LegalPage,
  PlacementsPage,
  ScholarshipsPage,
  StudentCornerPage,
  VisionMissionPage,
} from './pages/InstitutionalPages.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

const AppContent: React.FC = () => {
  const { currentPath, loading, error, refreshData } = usePortal();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const normalized = currentPath.split('?')[0].split('#')[0] || '/';
  const isAdmin = normalized === '/admin' || normalized.startsWith('/admin/');

  const renderPage = () => {
    if (isAdmin) return <AdminDashboardPage />;
    if (normalized === '/') return <HomePage />;
    if (normalized === '/about') return <AboutPage />;
    if (normalized === '/vision-mission') return <VisionMissionPage />;
    if (normalized === '/institutional-profile') return <InstitutionalProfilePage />;
    if (normalized === '/courses') return <CoursesPage />;
    if (normalized.startsWith('/courses/')) {
      return <CourseDetailPage slug={normalized.replace('/courses/', '')} />;
    }
    if (normalized === '/admissions') return <AdmissionsOverviewPage />;
    if (normalized === '/admission-enquiry') return <AdmissionEnquiryPage />;
    if (normalized === '/faculty') return <FacultyPage />;
    if (normalized === '/campus') return <CampusPage />;
    if (normalized === '/placements') return <PlacementsPage />;
    if (normalized === '/scholarships') return <ScholarshipsPage />;
    if (normalized === '/student-corner') return <StudentCornerPage />;
    if (normalized === '/gallery') return <GalleryPage />;
    if (normalized === '/contact') return <ContactPage />;
    if (normalized === '/privacy-policy') return <LegalPage mode="privacy" />;
    if (normalized === '/terms-and-conditions') return <LegalPage mode="terms" />;
    return <HomePage />;
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-white text-[#263238]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!isAdmin && <Navbar />}

      {!isAdmin && error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-xs text-red-800 flex items-center justify-center gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshData}
            className="font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <main className="flex-1">
        {loading && !isAdmin ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6">
            <div className="h-72 rounded-xl bg-slate-100 animate-pulse" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          renderPage()
        )}
      </main>

      {!isAdmin && <Footer />}
      {!isAdmin && <FloatingActions />}
      <OfflineIndicator />
      <SearchModal />
      <CallbackModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <PortalProvider>
        <AppContent />
      </PortalProvider>
    </AuthProvider>
  );
}
