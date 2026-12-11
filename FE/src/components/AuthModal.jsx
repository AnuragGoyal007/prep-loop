import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { auth } from '../utils/api';

export default function AuthModal() {
  const {
    authModalOpen,
    closeAuth,
    authMode,
    setAuthMode,
    login,
    register,
    completeAuthSession,
    googlePendingAuth,
    setGooglePendingAuth,
    openGoogleModal,
    GOOGLE_CLIENT_ID
  } = useApp();

  const { showToast } = useToast();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const [leetcode, setLeetcode] = useState('');
  const [gfg, setGfg] = useState('');
  const [github, setGithub] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const googleBtnSlotRef = useRef(null);
  const googleCredentialHandlerRef = useRef(null);

  // Sync Google pending auth if present
  useEffect(() => {
    if (googlePendingAuth) {
      setName(googlePendingAuth.name || '');
      setEmail(googlePendingAuth.email || '');
      setPassword('');
      setAuthMode('signup');
    }
  }, [googlePendingAuth, setAuthMode]);

  // Initialize official Google Identity Services button if available
  useEffect(() => {
    if (!authModalOpen) return;
    if (typeof window === 'undefined' || !window.google || !window.google.accounts) return;

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => googleCredentialHandlerRef.current?.(response),
        auto_select: false
      });

      if (googleBtnSlotRef.current && !googlePendingAuth) {
        googleBtnSlotRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnSlotRef.current, {
          theme: document.body.classList.contains('theme-dark') ? 'filled_black' : 'outline',
          size: 'large',
          type: 'standard',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'left',
          width: 320
        });
      }
    } catch (err) {
      console.warn('Google Identity button init:', err);
    }
  }, [authModalOpen, googlePendingAuth, GOOGLE_CLIENT_ID]);

  function decodeGoogleJwt(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (err) {
      return null;
    }
  }

  async function handleGoogleCredentialResponse(response) {
    if (!response || !response.credential) return;
    const payload = decodeGoogleJwt(response.credential);
    if (!payload || !payload.email) {
      showToast('Could not verify Google identity.');
      return;
    }
    await processGoogleUser({
      name: payload.name || payload.given_name || 'Google User',
      email: payload.email,
      avatar: payload.picture || '',
      googleId: payload.sub || ''
    });
  }

  useEffect(() => {
    googleCredentialHandlerRef.current = handleGoogleCredentialResponse;
  });

  async function processGoogleUser(googleData) {
    const cleanEmail = String(googleData.email || '').trim().toLowerCase();
    const cleanName = String(googleData.name || '').trim();

    if (!cleanEmail) {
      showToast('Please provide a valid Google email.');
      return;
    }

    showToast('Connecting with Google account...');

    try {
      const apiRes = await auth.googleAuth({
        email: cleanEmail,
        name: cleanName,
        googleId: googleData.googleId || '',
        avatar: googleData.avatar || ''
      });

      // Existing verified user
      if (apiRes.success && apiRes.data && !apiRes.data.isNew && apiRes.data._id && apiRes.data.university) {
        await completeAuthSession(apiRes.data, {}, `Welcome back, ${apiRes.data.name || 'there'}!`);
        return;
      }

      // New Google user: prompt for password and academic details
      setGooglePendingAuth({
        name: cleanName,
        email: cleanEmail,
        avatar: googleData.avatar || '',
        googleId: googleData.googleId || ''
      });
      setAuthMode('signup');
      showToast('Google account connected. Please choose your password to complete signup.');
    } catch (err) {
      showToast('Google sign-in error: ' + err.message);
    }
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      showToast('Please enter both email and password.');
      return;
    }
    setIsSubmitting(true);
    await login(loginEmail.trim().toLowerCase(), loginPassword);
    setIsSubmitting(false);
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !university || !course || !year) {
      showToast('Please fill in all mandatory fields.');
      return;
    }
    if (password.length < 4) {
      showToast('Password must be at least 4 characters long.');
      return;
    }

    setIsSubmitting(true);
    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      university: university.trim(),
      course: course.trim(),
      year: year.trim(),
      leetcode: leetcode.trim(),
      gfg: gfg.trim(),
      github: github.replace(/^@/, '').trim()
    };

    if (googlePendingAuth) {
      userData.isGoogle = true;
      userData.googleId = googlePendingAuth.googleId;
      userData.avatar = googlePendingAuth.avatar;
    }

    await register(userData);
    setIsSubmitting(false);
  };

  if (!authModalOpen) return null;

  return (
    <div id="auth-screen" className="auth-screen" style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
      <div className="auth-card">
        <div className="auth-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button type="button" className="auth-back-btn" onClick={closeAuth}>
            &larr; Back to Home
          </button>
          <button type="button" className="icon-button" onClick={closeAuth} aria-label="Close dialog">
            &times;
          </button>
        </div>

        <p className="eyebrow auth-eyebrow">Prep Loop</p>
        <h1>Practice smarter.</h1>
        <p className="auth-subtitle">Track interview prep and schedule mock sessions with a simple local-first login.</p>

        <div className="auth-switch" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            className={`auth-tab ${authMode === 'login' ? 'is-active' : ''}`}
            role="tab"
            aria-selected={authMode === 'login'}
            onClick={() => {
              setAuthMode('login');
              setGooglePendingAuth(null);
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${authMode === 'signup' ? 'is-active' : ''}`}
            role="tab"
            aria-selected={authMode === 'signup'}
            onClick={() => setAuthMode('signup')}
          >
            Sign up
          </button>
        </div>

        {/* Google OAuth Section */}
        {!googlePendingAuth && (
          <>
            <div className="google-auth-section">
              <div ref={googleBtnSlotRef} className="g-signin-slot"></div>
              <button
                type="button"
                className="google-auth-btn"
                onClick={() => openGoogleModal('Connect directly to Google OAuth 2.0 or test with verified demo account')}
              >
                <svg className="google-svg" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span>{authMode === 'login' ? 'Continue with Google' : 'Sign up with Google'}</span>
              </button>
            </div>

            <div className="auth-divider">
              <span>or continue with email & password</span>
            </div>
          </>
        )}

        {googlePendingAuth && (
          <div className="google-verified-banner">
            <div className="google-verified-badge">&check;</div>
            <div className="google-verified-info">
              <strong>Google Account Connected</strong>
              <span>{googlePendingAuth.email}</span>
            </div>
            <button
              type="button"
              className="google-unlink-btn"
              onClick={() => setGooglePendingAuth(null)}
              title="Clear Google link and sign up manually"
            >
              Change
            </button>
          </div>
        )}

        {authMode === 'login' ? (
          <form id="login-form" className="auth-form" onSubmit={handleLoginSubmit} noValidate>
            <label>
              Email
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </label>
            <button type="submit" className="button auth-button" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form id="signup-form" className="auth-form" onSubmit={handleSignupSubmit} noValidate>
            <label>
              Full name
              <input
                name="name"
                type="text"
                placeholder="Your name"
                required
                maxLength="60"
                value={name}
                onChange={(e) => setName(e.target.value)}
                readOnly={Boolean(googlePendingAuth)}
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={Boolean(googlePendingAuth)}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                placeholder="Create a password (min 4 characters)"
                required
                minLength="4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <div className="auth-row-grid">
              <label>
                University
                <input
                  name="university"
                  type="text"
                  placeholder="e.g. Stanford University"
                  required
                  maxLength="120"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                />
              </label>
              <label>
                Course / Branch
                <input
                  name="course"
                  type="text"
                  placeholder="e.g. Computer Science"
                  required
                  maxLength="120"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                />
              </label>
            </div>
            <label>
              Year of study
              <input
                name="year"
                type="text"
                placeholder="e.g. 3rd Year / 2026"
                required
                maxLength="60"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </label>
            <div className="auth-row-grid auth-row-three">
              <label>
                LeetCode handle <span className="optional">opt</span>
                <input
                  name="leetcode"
                  type="text"
                  placeholder="e.g. leet_user"
                  maxLength="60"
                  value={leetcode}
                  onChange={(e) => setLeetcode(e.target.value)}
                />
              </label>
              <label>
                GFG handle <span className="optional">opt</span>
                <input
                  name="gfg"
                  type="text"
                  placeholder="e.g. gfg_user"
                  maxLength="60"
                  value={gfg}
                  onChange={(e) => setGfg(e.target.value)}
                />
              </label>
              <label>
                GitHub handle <span className="optional">opt</span>
                <input
                  name="github"
                  type="text"
                  placeholder="e.g. octocat"
                  maxLength="60"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="button auth-button" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
