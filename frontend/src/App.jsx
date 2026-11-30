import { ToastProvider } from './context/ToastContext';
import { AppProvider, useApp } from './context/AppContext';

import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import EditProfileModal from './components/EditProfileModal';
import FeedbackModal from './components/FeedbackModal';
import GoogleAuthModal from './components/GoogleAuthModal';

import DashboardTab from './components/Dashboard/DashboardTab';
import QuestionsTab from './components/Questions/QuestionsTab';
import CsCoreTab from './components/CsCore/CsCoreTab';
import ScheduleTab from './components/Schedule/ScheduleTab';

function AppContent() {
  const { screen, activeTab } = useApp();

  return (
    <>
      {screen === 'landing' ? (
        <LandingPage />
      ) : (
        <div id="app-page" className="app-page">
          <Navbar />
          <main className="app-shell">
            {activeTab === 'dashboard' && <DashboardTab />}
            {activeTab === 'questions' && <QuestionsTab />}
            {activeTab === 'cs-core' && <CsCoreTab />}
            {activeTab === 'schedule' && <ScheduleTab />}
          </main>
        </div>
      )}

      {/* Global Modals & Dialogs */}
      <AuthModal />
      <EditProfileModal />
      <FeedbackModal />
      <GoogleAuthModal />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ToastProvider>
  );
}
