import { Component } from 'react';
import { MotionConfig, motion } from 'framer-motion';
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

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
            background: 'var(--bg, #EEF1EE)',
            color: 'var(--ink, #16211D)'
          }}
        >
          <div className="card" style={{ maxWidth: '460px', width: '100%', textAlign: 'center' }}>
            <p className="eyebrow">Session Recovery</p>
            <h2 style={{ margin: '0 0 10px' }}>Something went wrong rendering this view.</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: '14px', marginBottom: '18px' }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              className="button"
              onClick={() => window.location.reload()}
            >
              Reload Prep Loop
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  const { screen, activeTab, authLoading } = useApp();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--bg, #EEF1EE)',
          color: 'var(--ink-soft, #4B5750)',
          fontFamily: '"IBM Plex Mono", monospace',
          fontSize: '13px'
        }}
      >
        <div>
          <span className="loading-spinner" aria-hidden="true"></span>
          Restoring your Prep Loop workspace...
        </div>
      </div>
    );
  }

  return (
    <>
      {screen === 'landing' ? (
        <LandingPage />
      ) : (
        <div id="app-page" className="app-page">
          <Navbar />
          <main className="app-shell">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0.94, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'dashboard' && <DashboardTab />}
              {activeTab === 'questions' && <QuestionsTab />}
              {activeTab === 'cs-core' && <CsCoreTab />}
              {activeTab === 'schedule' && <ScheduleTab />}
            </motion.div>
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
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AppProvider>
            <AppContent />
          </AppProvider>
        </ToastProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
