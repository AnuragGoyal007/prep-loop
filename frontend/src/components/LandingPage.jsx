import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../context/AppContext';

gsap.registerPlugin(ScrollTrigger);

const HeroScene3D = lazy(() => import('./Three/HeroScene3D'));

const HERO_TELEMETRY_NODES = [
  { id: 'dsa', label: 'DSA Sheets', meta: 'Striver & Patterns' },
  { id: 'sm2', label: 'SM-2 Loop', meta: 'Adaptive Intervals' },
  { id: 'csCore', label: 'CS Core', meta: 'OS · DBMS · CN' },
  { id: 'mocks', label: 'Peer Mocks', meta: '7-Day Grid' }
];

export default function LandingPage() {
  const {
    currentUser,
    setScreen,
    openAuth,
    theme,
    toggleTheme,
    backendOnline,
    switchTab
  } = useApp();

  const landingRef = useRef(null);
  const [activeSkillNode, setActiveSkillNode] = useState(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl
          .from('.hero-badge', {
            y: 16,
            opacity: 0,
            duration: 0.45,
            clearProps: 'transform,opacity'
          })
          .from(
            '.hero-title',
            {
              y: 24,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity'
            },
            '-=0.28'
          )
          .from(
            '.hero-subtitle',
            {
              y: 18,
              opacity: 0,
              duration: 0.5,
              clearProps: 'transform,opacity'
            },
            '-=0.35'
          )
          .from(
            '.hero-cta-group',
            {
              y: 14,
              opacity: 0,
              duration: 0.45,
              clearProps: 'transform,opacity'
            },
            '-=0.32'
          )
          .from(
            '.hero-metrics-pills .metric-pill',
            {
              y: 16,
              opacity: 0,
              duration: 0.45,
              stagger: 0.06,
              clearProps: 'transform,opacity'
            },
            '-=0.28'
          )
          .from(
            '.hero-showcase-wrapper',
            {
              y: 26,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity'
            },
            0.12
          );

        gsap.to('.hero-ambient-glow', {
          y: 70,
          ease: 'none',
          scrollTrigger: {
            trigger: '.landing-hero-band',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });

        gsap.to('.hero-showcase-wrapper', {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: '.landing-hero-band',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8
          }
        });

        gsap.from('.features-header', {
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#features',
            start: 'top 82%',
            once: true
          }
        });

        gsap.from('.feature-card', {
          y: 34,
          opacity: 0,
          scale: 0.97,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.features-grid',
            start: 'top 82%',
            once: true
          }
        });

        gsap.from('.workflow-header', {
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#how-it-works',
            start: 'top 82%',
            once: true
          }
        });

        gsap.from('.workflow-steps > *', {
          y: 28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.workflow-steps',
            start: 'top 82%',
            once: true
          }
        });

        gsap.from('.landing-cta-banner', {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.landing-cta-banner',
            start: 'top 86%',
            once: true
          }
        });
      }, landingRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div id="landing-screen" className="landing-screen" ref={landingRef}>
      {/* Landing Navigation */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a
            className="brand"
            href="#landing-screen"
            aria-label="Prep Loop home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="brand-mark">P</span>Prep Loop
          </a>

          <nav className="landing-menu" aria-label="Landing navigation">
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#how-it-works" className="landing-nav-link">How It Works</a>
          </nav>

          <div className="landing-nav-actions">
            <div
              id="landing-backend-pill"
              className={`backend-status-badge ${backendOnline ? 'online' : 'offline'}`}
              title="Backend Server Status"
            >
              <span className="status-dot"></span>
              <span className="status-text">{backendOnline ? 'MongoDB Atlas Live' : 'Atlas Offline'}</span>
            </div>

            <button
              id="landing-theme-toggle"
              className="theme-toggle"
              type="button"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
            >
              <span className="landing-theme-icon" aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>

            {currentUser ? (
              <div id="landing-user-actions" className="landing-user-actions">
                <button
                  type="button"
                  className="button landing-btn landing-primary-btn"
                  id="landing-dashboard-btn"
                  onClick={() => {
                    setScreen('app');
                    switchTab('dashboard');
                  }}
                >
                  Go to Dashboard ({currentUser.name || 'My Account'}) &rarr;
                </button>
              </div>
            ) : (
              <div id="landing-guest-actions" className="landing-guest-actions">
                <button
                  type="button"
                  className="button secondary-button landing-btn"
                  onClick={() => openAuth('login')}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className="button landing-btn landing-primary-btn"
                  onClick={() => openAuth('signup')}
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section with Interactive 3D Prep Loop Showcase */}
      <div className="landing-hero-band">
        <div className="hero-ambient-glow" aria-hidden="true" />
        <section className="landing-hero">
          <div className="landing-hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot"></span>
              <span>Intelligent Interview Preparation</span>
            </div>
            <h1 className="hero-title">
              Break the forgetting loop.<br />
              <span className="hero-highlight">Master DSA & Peer Mocks.</span>
            </h1>
            <p className="hero-subtitle">
              An engineering-grade interview workspace combining the <strong>SM-2 Spaced Repetition algorithm</strong>, conflict-free <strong>peer mock scheduling</strong>, and live <strong>LeetCode & GeeksforGeeks</strong> progress tracking.
            </p>

            <div className="hero-cta-group">
              {currentUser ? (
                <button
                  type="button"
                  className="button hero-cta-btn hero-primary"
                  onClick={() => {
                    setScreen('app');
                    switchTab('dashboard');
                  }}
                >
                  Go to Workspace &rarr;
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="button hero-cta-btn hero-primary"
                    onClick={() => openAuth('signup')}
                  >
                    Get Started Free &rarr;
                  </button>
                  <button
                    type="button"
                    className="button hero-cta-btn hero-secondary"
                    onClick={() => openAuth('login')}
                  >
                    Sign In to Account
                  </button>
                </>
              )}
            </div>

            <div className="hero-metrics-pills">
              <div className="metric-pill"><span className="pill-icon">🧠</span> <strong>SM-2 Algorithm</strong> <span>Adaptive Intervals</span></div>
              <div className="metric-pill"><span className="pill-icon">🤝</span> <strong>Peer Mocks</strong> <span>Conflict-Free Grid</span></div>
              <div className="metric-pill"><span className="pill-icon">⚡</span> <strong>Live Sync</strong> <span>LeetCode & GFG</span></div>
              <div className="metric-pill"><span className="pill-icon">🔒</span> <strong>Local-First</strong> <span>0ms Fast & Private</span></div>
            </div>
          </div>

          {/* Interactive 3D Hero Showcase Card */}
          <div className="hero-showcase-wrapper">
            <div className="showcase-card">
              <div className="showcase-header">
                <div className="showcase-dots">
                  <span className="dot red"></span>
                  <span className="dot yellow"></span>
                  <span className="dot green"></span>
                </div>
                <div className="showcase-title-bar">preploop.app/prep-loop • Interactive 3D</div>
                <span className="showcase-status-badge">
                  {activeSkillNode ? `● ${activeSkillNode.label}` : '● Live 3D Loop'}
                </span>
              </div>

              <div className="hero-3d-stage">
                <Suspense
                  fallback={
                    <div className="hero-3d-skeleton">Loading 3D Prep Loop...</div>
                  }
                >
                  <HeroScene3D onSkillSelect={setActiveSkillNode} />
                </Suspense>
              </div>

              <div className="showcase-telemetry-strip">
                {HERO_TELEMETRY_NODES.map((item) => (
                  <div
                    key={item.id}
                    className={`telemetry-chip ${
                      activeSkillNode?.id === item.id ? 'is-highlighted' : ''
                    }`}
                  >
                    <span className="telemetry-chip-label">{item.label}</span>
                    <span className="telemetry-chip-meta">{item.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Key Features Section */}
      <section id="features" className="landing-section">
        <div className="section-header-center features-header">
          <p className="eyebrow">Core Capabilities</p>
          <h2>Engineered for High-Stakes Technical Interviews</h2>
          <p className="section-lead">Everything you need to systematically retain algorithmic patterns and practice with engineering peers.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-bubble teal">🧠</div>
            <h3>SM-2 Spaced Repetition Queue</h3>
            <p>Conquer the forgetting curve. Questions adaptively adjust Ease Factors (EF &ge; 1.3) and review intervals (1d &rarr; 6d &rarr; expanded) based on solving speed and accuracy.</p>
            <div className="feature-tag">Adaptive Algorithm</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble slate">🤝</div>
            <h3>Conflict-Free Peer Mocks</h3>
            <p>Coordinate 1-on-1 mock interviews on a weekly 7-day availability grid. Mathematical interval checking prevents double-bookings, self-bookings, and schedule collisions.</p>
            <div className="feature-tag">Interval Overlap Protection</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble amber">⚡</div>
            <h3>Live LeetCode & GFG Progress</h3>
            <p>Connect your public handles to display live accepted problem breakdowns and active 52-week contribution calendar heatmaps directly on your dashboard.</p>
            <div className="feature-tag">Live REST Integration</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble purple">📝</div>
            <h3>Structured Evaluation Rubrics</h3>
            <p>Post-session peer feedback across Communication, Problem Solving, and Code Quality metrics with reflections to track interviewing growth over time.</p>
            <div className="feature-tag">Peer Feedback System</div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="landing-section alt-bg">
        <div className="section-header-center workflow-header">
          <p className="eyebrow">Workflow</p>
          <h2>How Prep Loop Powers Your Prep</h2>
          <p className="section-lead">A seamless loop from learning to practice to retention.</p>
        </div>

        <div className="workflow-steps">
          <div className="workflow-step">
            <div className="step-number">01</div>
            <h4>Log Attempts</h4>
            <p>Record DSA questions with difficulty, time taken, and outcome. Topics automatically deduplicate in-place.</p>
          </div>
          <div className="workflow-connector">&rarr;</div>
          <div className="workflow-step">
            <div className="step-number">02</div>
            <h4>Smart Review Queue</h4>
            <p>Let SM-2 schedule your reviews at the exact moments your brain is about to forget the concept.</p>
          </div>
          <div className="workflow-connector">&rarr;</div>
          <div className="workflow-step">
            <div className="step-number">03</div>
            <h4>Peer Mock Sessions</h4>
            <p>Offer and book slots on the weekly grid, hold mock sessions, and exchange constructive ratings.</p>
          </div>
        </div>
      </section>

      {/* Bottom Call to Action Banner */}
      <section className="landing-cta-banner">
        <div className="cta-banner-inner">
          <h2>Ready to revolutionize your interview preparation?</h2>
          <p>Join engineering peers tracking progress, scheduling mocks, and retaining DSA concepts.</p>
          <div className="cta-banner-actions">
            {currentUser ? (
              <button
                type="button"
                className="button hero-cta-btn hero-primary"
                onClick={() => {
                  setScreen('app');
                  switchTab('dashboard');
                }}
              >
                Open Dashboard &rarr;
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="button hero-cta-btn hero-primary"
                  onClick={() => openAuth('signup')}
                >
                  Get Started Free &rarr;
                </button>
                <button
                  type="button"
                  className="button hero-cta-btn hero-secondary"
                  onClick={() => openAuth('login')}
                >
                  Already have an account? Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Landing Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <a
              className="brand"
              href="#landing-screen"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="brand-mark">P</span>Prep Loop
            </a>
            <p>Interview preparation tracker and mock interview scheduler.</p>
            <span className="footer-badge">BEE Course Project • Phase 2 React</span>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <strong>Navigation</strong>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
            </div>
            <div className="footer-col">
              <strong>Account</strong>
              {currentUser ? (
                <a
                  href="#dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    setScreen('app');
                    switchTab('dashboard');
                  }}
                >
                  Dashboard
                </a>
              ) : (
                <>
                  <a
                    href="#login"
                    onClick={(e) => {
                      e.preventDefault();
                      openAuth('login');
                    }}
                  >
                    Login
                  </a>
                  <a
                    href="#signup"
                    onClick={(e) => {
                      e.preventDefault();
                      openAuth('signup');
                    }}
                  >
                    Sign Up
                  </a>
                </>
              )}
              <a href="https://github.com/AnuragGoyal007/prep-loop" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Prep Loop. Local-First Engineering Project.</p>
        </div>
      </footer>
    </div>
  );
}
