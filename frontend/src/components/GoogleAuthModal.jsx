import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { auth } from '../utils/api';

export default function GoogleAuthModal() {
  const { googleModalOpen, closeGoogleModal, googleModalMsg, setGooglePendingAuth, setAuthMode, setAuthModalOpen, completeAuthSession } = useApp();
  const { showToast } = useToast();
  const [clientIdInput, setClientIdInput] = useState('');

  if (!googleModalOpen) return null;

  const handleSaveClientId = (e) => {
    e.preventDefault();
    if (!clientIdInput.trim()) return;
    try {
      localStorage.setItem('prepLoop.googleClientId', clientIdInput.trim());
      showToast('Google Client ID saved. Refreshing Google Sign-In...');
      closeGoogleModal();
    } catch {
      showToast('Failed to save Client ID.');
    }
  };

  const handleDemoAuth = async () => {
    closeGoogleModal();
    showToast('Connecting with Demo Verified account...');
    try {
      const apiRes = await auth.googleAuth({
        name: 'Anurag Goyal',
        email: 'anurag.goyal.prep@gmail.com',
        avatar: 'https://lh3.googleusercontent.com/a/ACg8ocL-demo-avatar',
        googleId: 'google-demo-849201'
      });

      if (apiRes.success && apiRes.data && !apiRes.data.isNew && apiRes.data._id) {
        await completeAuthSession(apiRes.data, {}, `Welcome back, ${apiRes.data.name || 'there'}!`);
        return;
      }

      setGooglePendingAuth({
        name: 'Anurag Goyal',
        email: 'anurag.goyal.prep@gmail.com',
        avatar: 'https://lh3.googleusercontent.com/a/ACg8ocL-demo-avatar',
        googleId: 'google-demo-849201'
      });
      setAuthMode('signup');
      setAuthModalOpen(true);
      showToast('Demo account connected. Please choose a password to complete registration.');
    } catch (err) {
      showToast('Demo login error: ' + err.message);
    }
  };

  return (
    <dialog
      id="google-auth-dialog"
      open
      style={{
        position: 'fixed',
        inset: 0,
        margin: 'auto',
        zIndex: 10000,
        border: 'none',
        background: 'transparent',
        padding: 0
      }}
    >
      <div className="modal-backdrop" onClick={closeGoogleModal}></div>
      <div className="google-modal-inner" style={{ position: 'relative', zIndex: 1 }}>
        <div className="google-modal-header">
          <svg className="google-svg" viewBox="0 0 24 24" width="26" height="26" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
          </svg>
          <div className="google-modal-titles">
            <h3 id="google-auth-title">Google Authentication Setup</h3>
            <p className="google-modal-sub">{googleModalMsg || "Connect PrepLoop to Google's official Sign-In popup"}</p>
          </div>
          <button type="button" className="icon-button" onClick={closeGoogleModal} aria-label="Close dialog">
            &times;
          </button>
        </div>

        <div className="google-setup-card">
          <p className="google-setup-info">
            Google Cloud requires an official <strong>OAuth 2.0 Client ID</strong> to open the live Google Sign-In popup for your domain.
          </p>

          <form className="google-setup-form" onSubmit={handleSaveClientId}>
            <label htmlFor="google-client-id-input" className="google-input-label">
              Enter your Google Cloud Web Client ID:
            </label>
            <div className="google-config-row">
              <input
                type="text"
                id="google-client-id-input"
                placeholder="e.g. 123456789-xyz.apps.googleusercontent.com"
                required
                spellCheck="false"
                value={clientIdInput}
                onChange={(e) => setClientIdInput(e.target.value)}
              />
              <button type="submit" className="button slate-button">
                Save &amp; Launch
              </button>
            </div>
          </form>

          <div className="google-steps-box">
            <p className="google-steps-title"><strong>How to get your Client ID in 2 minutes:</strong></p>
            <ol className="google-steps-list">
              <li>Open <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer">Google Cloud Console &rarr; Credentials</a></li>
              <li>Click <strong>+ Create Credentials</strong> &rarr; <strong>OAuth client ID</strong> &rarr; Application type: <strong>Web application</strong></li>
              <li>Add your current URL (e.g. <code>http://localhost:5173</code>) to <strong>Authorized JavaScript origins</strong></li>
              <li>Copy the generated <strong>Client ID</strong> and paste it above!</li>
            </ol>
          </div>
        </div>

        <div className="google-custom-divider">
          <span>offline / evaluation demo fallback</span>
        </div>

        <div className="google-demo-fallback-box">
          <p className="google-demo-note">Testing offline or presenting without Google Cloud credentials? Use this one-click verified test account:</p>
          <button type="button" className="google-account-item" onClick={handleDemoAuth}>
            <div className="google-avatar-circle" style={{ background: '#2563eb' }}>A</div>
            <div className="google-account-meta">
              <strong>Anurag Goyal</strong>
              <span>anurag.goyal.prep@gmail.com</span>
            </div>
            <span className="google-verify-tag">Demo Verified</span>
          </button>
        </div>

        <p className="google-security-notice">
          When connected, Google will share your verified name, email address, and profile picture with PrepLoop.
        </p>
      </div>
    </dialog>
  );
}
