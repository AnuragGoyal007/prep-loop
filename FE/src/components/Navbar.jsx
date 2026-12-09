import { useApp } from '../context/AppContext';
import BrandMark from './BrandMark';

export default function Navbar() {
  const {
    activeTab,
    switchTab,
    currentUser,
    logout,
    theme,
    toggleTheme,
    backendOnline,
    setProfileModalOpen,
    setScreen
  } = useApp();

  return (
    <header className="topbar">
      <a
        className="brand"
        href="#dashboard"
        aria-label="Prep Loop home"
        onClick={(e) => {
          e.preventDefault();
          switchTab('dashboard');
        }}
      >
        <BrandMark />Prep Loop
      </a>

      <nav className="tabs" aria-label="Main navigation" role="tablist">
        <button
          className={`tab ${activeTab === 'dashboard' ? 'is-active' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeTab === 'dashboard'}
          onClick={() => switchTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`tab ${activeTab === 'questions' ? 'is-active' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeTab === 'questions'}
          onClick={() => switchTab('questions')}
        >
          Questions
        </button>
        <button
          className={`tab ${activeTab === 'cs-core' ? 'is-active' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeTab === 'cs-core'}
          onClick={() => switchTab('cs-core')}
        >
          CS Core
        </button>
        <button
          className={`tab ${activeTab === 'schedule' ? 'is-active' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeTab === 'schedule'}
          onClick={() => switchTab('schedule')}
        >
          Schedule
        </button>
      </nav>

      <div className="utility-actions">
        <div
          id="backend-status-pill"
          className={`backend-status-badge ${backendOnline ? 'online' : 'offline'}`}
          title={backendOnline ? 'Connected to Express.js REST API & MongoDB Atlas' : 'Backend Server Offline'}
        >
          <span className="status-dot"></span>
          <span className="status-text">{backendOnline ? 'MongoDB Atlas Live' : 'Atlas Offline'}</span>
        </div>

        <label
          className="identity"
          htmlFor="identity-input"
          style={{ cursor: 'pointer' }}
          onClick={() => setProfileModalOpen(true)}
          title="Click to edit profile"
        >
          <span>You are</span>
          <input
            id="identity-input"
            type="text"
            maxLength="60"
            placeholder="your name"
            value={currentUser ? (currentUser.name || currentUser.email) : ''}
            readOnly
            style={{ cursor: 'pointer' }}
          />
        </label>

        <button
          id="theme-toggle"
          className="theme-toggle"
          type="button"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        >
          <span id="theme-icon" aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
        </button>

        {currentUser ? (
          <button id="logout-button" className="logout-button" type="button" onClick={logout}>
            Log out
          </button>
        ) : (
          <button
            className="button landing-btn landing-primary-btn"
            style={{ padding: '6px 14px', fontSize: '13px' }}
            type="button"
            onClick={() => setScreen('landing')}
          >
            Home
          </button>
        )}
      </div>
    </header>
  );
}
