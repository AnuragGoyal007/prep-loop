import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../context/AppContext';
import ReviewCalendar from './ReviewCalendar';
import PrepWalkthrough from './PrepWalkthrough';

gsap.registerPlugin(ScrollTrigger);

const RUBRIC_PREVIEW_METRICS = [
  { id: 'communication', label: 'Communication', score: 4, max: 5 },
  { id: 'problem-solving', label: 'Problem Solving', score: 5, max: 5 },
  { id: 'code-quality', label: 'Code Quality', score: 4, max: 5 }
];

const PRACTICE_WEEK = [
  { platform: 'LeetCode', counts: [0, 1, 2, 0, 1, 3, 2] },
  { platform: 'GFG', counts: [1, 0, 1, 2, 0, 1, 2] }
];
const recallCurve = 'M8 12 Q14 48 40 57 V12 Q93 42 232 52 V12';

function illustrationTimeline(trigger) {
  return gsap.timeline({
    defaults: { ease: 'power1.out' },
    scrollTrigger: { trigger, start: 'top 95%', end: 'center 43%', scrub: 0.45 }
  });
}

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
  const featuresRef = useRef(null);
  const [diagramsPaused, setDiagramsPaused] = useState(false);
  useEffect(() => {
    const diagrams = featuresRef.current.querySelectorAll('.feature-illustration');
    const visible = new Set();
    const sync = () => {
      for (const diagram of diagrams) {
        diagram.classList.toggle('in-view', visible.has(diagram) && !document.hidden);
      }
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      sync();
    });
    diagrams.forEach(diagram => observer.observe(diagram));
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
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

        gsap.fromTo('.landing-reading-progress', { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: landingRef.current, start: 'top top', end: 'bottom bottom', scrub: true }
        });

        gsap.utils.toArray('.walkthrough-step-top').forEach(el => {
          illustrationTimeline(el).from(el, { x: -12, opacity: 0.65 });
        });
        gsap.from('.cta-banner-inner', {
          y: 20, opacity: 0.75,
          scrollTrigger: { trigger: '.landing-cta-banner', start: 'top 95%', end: 'clamp(center 70%)', scrub: 0.4 }
        });
        gsap.from('.footer-brand, .footer-col', {
          y: 12, stagger: 0.12,
          scrollTrigger: { trigger: '.landing-footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.35 }
        });
      }, landingRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      id="landing-screen"
      className={`landing-screen ${theme === 'light' ? 'is-light' : ''}`}
      ref={landingRef}
    >
      {/* Landing Navigation */}
      <header className="landing-nav">
        <div className="landing-reading-progress" aria-hidden="true" />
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

      {/* Hero Section with Dark Glassmorphic Dashboard Preview & Compact 3D Loop Emblem */}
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
              <div className="metric-pill"><span className="pill-icon">🔒</span> <strong>Cloud + Local</strong> <span>Atlas Synced</span></div>
            </div>
          </div>

          <ReviewCalendar />
        </section>
      </div>

      {/* Key Features Section */}
      <section id="features" className="landing-section" ref={featuresRef} data-paused={diagramsPaused}>
        <div className="section-header-center features-header">
          <p className="eyebrow">Core Capabilities</p>
          <h2>Engineered for High-Stakes Technical Interviews</h2>
          <p className="section-lead">Everything you need to systematically retain algorithmic patterns and practice with engineering peers.</p>
          <button type="button" className="feature-motion-control" onClick={() => setDiagramsPaused(value => !value)}>
            {diagramsPaused ? 'Play animations' : 'Pause animations'}
          </button>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-bubble teal">🧠</div>
            <h3>SM-2 Spaced Repetition Queue</h3>
            <p>Conquer the forgetting curve. Questions adaptively adjust Ease Factors (EF &ge; 1.3) and review intervals (1d &rarr; 6d &rarr; expanded) based on solving speed and accuracy.</p>
            <div className="feature-illustration is-retention">
              <div className="illustration-head"><span className="illustration-eyebrow">Recall between reviews</span></div>
              <svg viewBox="0 0 240 74" role="img" aria-label="Illustrative recall curve rising after reviews on days 1 and 7">
                <path className="retention-grid" d="M8 12H232 M8 36H232 M8 60H232" />
                <path className="retention-trace" d={recallCurve} />
                {[8, 40, 232].map(x => <circle key={x} className="retention-point" cx={x} cy="12" r="3.7" />)}
                <path className="recall-cursor" d={recallCurve} pathLength="1" aria-hidden="true" />
              </svg>
              <div className="retention-intervals"><span>1st gap · 1d</span><span>2nd gap · 6d</span></div>
            </div>
            <div className="feature-tag">Adaptive Algorithm</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble slate">🤝</div>
            <h3>Conflict-Free Peer Mocks</h3>
            <p>Coordinate 1-on-1 mock interviews on a weekly 7-day availability grid. Mathematical interval checking prevents double-bookings, self-bookings, and schedule collisions.</p>

            <div
              className="feature-illustration is-conflict"
              aria-label="Schedule collision example: 6:00–7:00 PM and 6:30–7:30 PM share a 30 min overlap"
            >
              <div className="illustration-head">
                <span className="illustration-eyebrow">Interval Check</span>
                <span className="conflict-status-badge">
                  <span aria-hidden="true">⚠</span> Conflict
                </span>
              </div>

              <div className="conflict-timeline">
                <div className="conflict-ruler" aria-hidden="true">
                  <span className="ruler-tick is-start">6:00</span>
                  <span className="ruler-tick is-t33">6:30</span>
                  <span className="ruler-tick is-t66">7:00</span>
                  <span className="ruler-tick is-end">7:30</span>
                </div>

                <div className="conflict-tracks">
                  <div className="conflict-overlap-zone" aria-hidden="true" />
                  <div className="conflict-slot-bar is-slot-a">
                    <span className="slot-marker is-solid" aria-hidden="true" />
                    <span className="conflict-slot-time">6:00–7:00 PM</span>
                  </div>
                  <div className="conflict-slot-bar is-slot-b">
                    <span className="conflict-slot-time">6:30–7:30 PM</span>
                    <span className="slot-marker is-hollow" aria-hidden="true" />
                  </div>
                </div>

                <div className="conflict-bracket-grid" aria-hidden="true">
                  <div className="conflict-bracket" />
                </div>

                <div className="conflict-overlap-callout">
                  <span className="conflict-overlap-pill">
                    <span aria-hidden="true">⊘</span> 30 min overlap
                  </span>
                </div>
              </div>
            </div>

            <div className="feature-tag">Interval Overlap Protection</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble amber">⚡</div>
            <h3>Live LeetCode & GFG Progress</h3>
            <p>Connect your public handles to display live accepted problem breakdowns and active 52-week contribution calendar heatmaps directly on your dashboard.</p>
            <div className="feature-illustration is-practice">
              <div className="illustration-head"><span className="illustration-eyebrow">Sample practice week</span></div>
              <div className="practice-week">
                <span aria-hidden="true" />
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => <span key={i} className="practice-heading">{day}</span>)}
                {PRACTICE_WEEK.map(({ platform, counts }) => (
                  <div className="practice-row" key={platform}>
                    <strong>{platform}</strong>
                    {counts.map((count, i) => (
                      <span className="practice-day" style={{ '--weekday': i }} data-count={count} key={i}>{count}</span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="feature-tag">Live REST Integration</div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-bubble purple">📝</div>
            <h3>Structured Evaluation Rubrics</h3>
            <p>Post-session peer feedback across Communication, Problem Solving, and Code Quality metrics with reflections to track interviewing growth over time.</p>

            <div
              className="feature-illustration is-rubric"
              aria-label="Sample peer assessment: Communication 4 out of 5, Problem Solving 5 out of 5, Code Quality 4 out of 5"
            >
              <div className="illustration-head">
                <span className="illustration-eyebrow">Peer Assessment</span>
                <span className="rubric-avg-badge">Avg 4.3/5</span>
              </div>

              <div className="rubric-rows">
                {RUBRIC_PREVIEW_METRICS.map((metric) => (
                  <div key={metric.id} className="rubric-row">
                    <span className="rubric-label">{metric.label}</span>
                    <div className="rubric-meter-wrap">
                      <div className="rubric-meter-track" aria-hidden="true">
                        <div
                          className="rubric-meter-fill"
                          style={{ width: `${(metric.score / metric.max) * 100}%` }}
                        />
                        <div className="rubric-meter-ticks">
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                      <span className="rubric-score">
                        {metric.score}/{metric.max}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="feature-tag">Peer Feedback System</div>
          </div>
        </div>
      </section>

      {/* Interactive 3-Step Prep Walkthrough (#how-it-works) */}
      <PrepWalkthrough />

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
