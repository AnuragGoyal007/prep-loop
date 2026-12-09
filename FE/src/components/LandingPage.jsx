import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { animate, stagger } from 'animejs';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../context/AppContext';
import ReviewCalendar from './ReviewCalendar';
import PrepWalkthrough from './PrepWalkthrough';
import BrandMark from './BrandMark';
import './landing-editorial.css';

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
      const entrance = animate(landingRef.current.querySelectorAll('.hero-title-line, .hero-subtitle, .hero-cta-group'), {
        translateY: [16, 0], opacity: [0, 1], duration: 520, delay: stagger(70), ease: 'outCubic'
      });
      const ctx = gsap.context(() => {
        for (const row of featuresRef.current.querySelectorAll('.feature-card')) {
          illustrationTimeline(row).from(row.querySelector('.feature-illustration'), {
            rotationX: -14, y: 22, transformOrigin: 'center bottom', ease: 'none'
          });
        }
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

      return () => {
        entrance.revert();
        ctx.revert();
      };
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
              window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            }}
          >
            <BrandMark />Prep Loop
          </a>

          <nav className="landing-menu" aria-label="Landing navigation">
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#how-it-works" className="landing-nav-link">How It Works</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              id="landing-theme-toggle"
              className="theme-toggle"
              type="button"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
            >
              <span className="landing-theme-icon" aria-hidden="true">{theme === 'dark' ? '☼' : '◐'}</span>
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
                  Dashboard &rarr;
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
                  Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="landing-hero-band">
        <section className="landing-hero" aria-labelledby="prep-headline">
          <div className="landing-hero-content">
            <h1 className="hero-title" id="prep-headline">
              <span className="hero-title-line">Practice.</span>{' '}
              <em className="hero-title-line">Revisit.</em>
            </h1>
            <p className="hero-subtitle">Log an interview question today. Prep Loop schedules your next review and helps you find a peer to practise with.</p>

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
                    Start my prep &rarr;
                  </button>
                  <button
                    type="button"
                    className="button hero-cta-btn hero-secondary"
                    onClick={() => openAuth('login')}
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>

          </div>

          <ReviewCalendar />
        </section>
      </div>

      {/* Key Features Section */}
      <section id="features" className="landing-section" ref={featuresRef} data-paused={diagramsPaused}>
        <div className="section-header-center features-header">
          <h2>Inside a <br />prep week.</h2>
          <p className="section-lead">Four ways to keep track of what you remember and where you need practice.</p>
          <button type="button" className="feature-motion-control" onClick={() => setDiagramsPaused(value => !value)}>
            {diagramsPaused ? 'Play animations' : 'Pause animations'}
          </button>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <h3>When to review</h3>
            <p>Miss a question and it comes back sooner. Solve it again and SM-2 stretches the interval.</p>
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
          </div>

          <div className="feature-card">
            <h3>When to meet</h3>
            <p>Compare weekly availability with a peer. Overlapping slots are flagged before you book.</p>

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

          </div>

          <div className="feature-card">
            <h3>Where you practised</h3>
            <p>Connect your LeetCode and GeeksforGeeks handles to see solved problems and practice history together.</p>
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
          </div>

          <div className="feature-card">
            <h3>What to work on</h3>
            <p>After a mock, compare peer feedback on communication, problem solving, and code quality.</p>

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

          </div>
        </div>
      </section>

      {/* Interactive 3-Step Prep Walkthrough (#how-it-works) */}
      <PrepWalkthrough />

      {/* Bottom Call to Action Banner */}
      <section className="landing-cta-banner">
        <div className="cta-banner-inner">
          <h2>Start with one question.</h2>
          <p>Record your first attempt and give it a review date.</p>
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
                  Start my prep &rarr;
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
                window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
              }}
            >
              <BrandMark />Prep Loop
            </a>
            <p>Interview preparation tracker and mock interview scheduler.</p>
            <div
              id="landing-backend-pill"
              className={`backend-status-badge ${backendOnline ? 'online' : 'offline'}`}
              title="Backend Server Status"
            >
              <span className="status-dot"></span>
              <span className="status-text">{backendOnline ? 'MongoDB Atlas Live' : 'Atlas Offline'}</span>
            </div>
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
