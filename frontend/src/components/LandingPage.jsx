import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useApp } from '../context/AppContext';
import PrepWalkthrough from './PrepWalkthrough';

gsap.registerPlugin(ScrollTrigger);

const HeroScene3D = lazy(() => import('./Three/HeroScene3D'));

const HERO_TELEMETRY_NODES = [
  { id: 'dsa', label: 'DSA Sheets', meta: 'Striver Patterns', accent: 'teal' },
  { id: 'sm2', label: 'SM-2 Loop', meta: 'EF ≥ 1.3 Intervals', accent: 'amber' },
  { id: 'csCore', label: 'CS Core', meta: 'OS · DBMS · CN', accent: 'slate' },
  { id: 'mocks', label: 'Peer Mocks', meta: 'Conflict-Free Grid', accent: 'teal' }
];

const HORIZON_PREVIEW_BARS = [
  { day: 'Today', count: 4, height: '72%', isToday: true },
  { day: 'Tue', count: 2, height: '40%', isToday: false },
  { day: 'Wed', count: 6, height: '94%', isToday: false },
  { day: 'Thu', count: 3, height: '56%', isToday: false },
  { day: 'Fri', count: 2, height: '38%', isToday: false },
  { day: 'Sat', count: 5, height: '80%', isToday: false },
  { day: 'Sun', count: 3, height: '52%', isToday: false }
];

const GFG_HEATMAP_LEVELS = [1, 2, 1, 3, 2, 4, 3];

const RUBRIC_PREVIEW_METRICS = [
  { id: 'communication', label: 'Communication', score: 4, max: 5 },
  { id: 'problem-solving', label: 'Problem Solving', score: 5, max: 5 },
  { id: 'code-quality', label: 'Code Quality', score: 4, max: 5 }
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
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const activeSkillNode =
    HERO_TELEMETRY_NODES.find((item) => item.id === selectedSkillId) || null;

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

        const conflictIllus = landingRef.current?.querySelector('.feature-illustration.is-conflict');
        if (conflictIllus) {
          const conflictTl = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: conflictIllus,
              start: 'top 88%',
              once: true
            }
          });

          conflictTl
            .from(conflictIllus.querySelectorAll('.conflict-slot-bar'), {
              scaleX: 0.25,
              opacity: 0,
              transformOrigin: 'left center',
              duration: 0.36,
              stagger: 0.1,
              clearProps: 'transform,opacity'
            })
            .from(
              conflictIllus.querySelector('.conflict-overlap-zone'),
              {
                opacity: 0,
                duration: 0.26,
                clearProps: 'opacity'
              },
              '-=0.12'
            )
            .from(
              conflictIllus.querySelectorAll('.conflict-bracket-grid, .conflict-overlap-callout'),
              {
                y: 5,
                opacity: 0,
                duration: 0.26,
                stagger: 0.05,
                clearProps: 'transform,opacity'
              },
              '-=0.18'
            );
        }

        const rubricIllus = landingRef.current?.querySelector('.feature-illustration.is-rubric');
        if (rubricIllus) {
          const rubricTl = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: rubricIllus,
              start: 'top 88%',
              once: true
            }
          });

          rubricTl
            .from(rubricIllus.querySelectorAll('.rubric-meter-fill'), {
              scaleX: 0,
              transformOrigin: 'left center',
              duration: 0.42,
              stagger: 0.09,
              clearProps: 'transform'
            })
            .from(
              rubricIllus.querySelectorAll('.rubric-score'),
              {
                opacity: 0,
                x: -4,
                duration: 0.25,
                stagger: 0.09,
                clearProps: 'transform,opacity'
              },
              0.1
            );
        }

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

    // Desktop-only scroll-driven perspective settle on dedicated inner wrapper
    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.hero-showcase-perspective',
          {
            rotateY: -8,
            rotateX: 4.5,
            rotateZ: 0.6,
            scale: 0.98,
            y: 0,
            transformPerspective: 1200,
            transformOrigin: 'center center'
          },
          {
            rotateY: 0,
            rotateX: 0,
            rotateZ: 0,
            scale: 1,
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: '.landing-screen',
              start: 'top top',
              end: '+=320',
              scrub: 0.75,
              invalidateOnRefresh: true
            }
          }
        );
      }, landingRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handlePillClick = (node) => {
    setSelectedSkillId((prev) => (prev === node.id ? null : node.id));
  };

  return (
    <div
      id="landing-screen"
      className={`landing-screen ${theme === 'light' ? 'is-light' : ''}`}
      ref={landingRef}
    >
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

          {/* Dark Glassmorphic Dashboard Preview Card with Compact Ambient 3D Emblem */}
          <div className="hero-showcase-wrapper">
            <div className="hero-showcase-perspective">
              <div className="showcase-card">
              <div className="showcase-header">
                <div className="showcase-dots">
                  <span className="dot red"></span>
                  <span className="dot yellow"></span>
                  <span className="dot green"></span>
                </div>
                <div className="showcase-title-bar">preploop.app/dashboard</div>
                <span className="showcase-status-badge">
                  {activeSkillNode ? `● ${activeSkillNode.label}` : '● SM-2 Active'}
                </span>
              </div>

              {/* Blended Loop Emblem + Retention Telemetry Band */}
              <div className="showcase-loop-band">
                <div className="showcase-loop-summary">
                  <span className="eyebrow">Retention Engine</span>
                  <h3>Active Prep Loop</h3>
                  <div className="loop-kpi-row">
                    <div className="loop-kpi">
                      <strong>2.68</strong>
                      <span>Avg EF</span>
                    </div>
                    <div className="loop-kpi">
                      <strong>94%</strong>
                      <span>Recall</span>
                    </div>
                    <div className="loop-kpi">
                      <strong>14d</strong>
                      <span>Streak</span>
                    </div>
                  </div>
                  <div className="loop-focus-pills" role="group" aria-label="Loop modules">
                    {HERO_TELEMETRY_NODES.map((item) => {
                      const isSelected = selectedSkillId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handlePillClick(item)}
                          className={`loop-focus-pill is-${item.accent} ${
                            isSelected ? 'is-active' : ''
                          }`}
                          title={item.meta}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="hero-3d-emblem" aria-label="Compact 3D Prep Loop emblem">
                  <div className="hero-3d-emblem-glow" aria-hidden="true" />
                  <Suspense
                    fallback={
                      <div
                        className="hero-3d-skeleton"
                        role="status"
                        aria-live="polite"
                        aria-label="Loading 3D Prep Loop emblem"
                      >
                        <span className="hero-3d-skeleton-mark" aria-hidden="true">∞</span>
                        <strong>{activeSkillNode ? activeSkillNode.label : 'Prep Loop'}</strong>
                        <span>Loading 3D loop...</span>
                      </div>
                    }
                  >
                    <HeroScene3D
                      selectedSkillId={selectedSkillId}
                      onSkillSelect={setSelectedSkillId}
                    />
                  </Suspense>
                </div>
              </div>

              {/* Dashboard Preview Widgets */}
              <div className="showcase-grid">
                {/* 7-Day Review Horizon Preview */}
                <div
                  className={`showcase-widget ${
                    activeSkillNode?.id === 'sm2' ? 'is-focused-widget' : ''
                  }`}
                >
                  <div className="widget-head">
                    <div>
                      <span className="eyebrow">Spaced Repetition</span>
                      <h4>7-Day Review Horizon</h4>
                    </div>
                    <span className="widget-pill">4 due today</span>
                  </div>
                  <div className="mock-bars" aria-label="7-day SM-2 review forecast">
                    {HORIZON_PREVIEW_BARS.map((bar) => (
                      <div
                        key={bar.day}
                        className={`mock-bar-col ${bar.isToday ? 'is-today' : ''}`}
                      >
                        <em className="mock-bar-count">{bar.count}</em>
                        <div className="mock-bar-track">
                          <div
                            className={`mock-bar ${bar.isToday ? 'is-today' : ''}`}
                            style={{ height: bar.height }}
                          />
                        </div>
                        <span>{bar.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live LeetCode & GFG Mini-Widgets */}
                <div
                  className={`mock-platform-row ${
                    activeSkillNode?.id === 'dsa' ? 'is-focused-row' : ''
                  }`}
                >
                  <div className="mock-platform-item">
                    <div className="platform-logo leet">LC</div>
                    <div className="platform-meta">
                      <div className="platform-meta-top">
                        <strong>348 Solved</strong>
                        <span className="platform-pill-badge">Top 8.4%</span>
                      </div>
                      <span>E 112 · M 184 · H 52</span>
                      <div className="mini-difficulty-bar" aria-hidden="true">
                        <span style={{ width: '32%', background: 'var(--teal)' }} />
                        <span style={{ width: '53%', background: 'var(--amber)' }} />
                        <span style={{ width: '15%', background: 'var(--red)' }} />
                      </div>
                    </div>
                  </div>

                  <div className="mock-platform-item">
                    <div className="platform-logo gfg">GFG</div>
                    <div className="platform-meta">
                      <div className="platform-meta-top">
                        <strong>1,420 Score</strong>
                        <span className="platform-pill-badge gfg">Live Sync</span>
                      </div>
                      <span>14d Streak · 52-Wk Grid</span>
                      <div className="mini-heatmap-strip" aria-hidden="true">
                        {GFG_HEATMAP_LEVELS.map((lvl, idx) => (
                          <span key={idx} className={`heat-cell lvl-${lvl}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CS Core & Next Peer Mock Micro-Footer */}
                <div className="showcase-mini-footer">
                  <div
                    className={`mini-footer-chip is-cs-core ${
                      activeSkillNode?.id === 'csCore' ? 'is-active' : ''
                    }`}
                  >
                    <span className="chip-dot slate" />
                    <span>CS Core: <strong>OS 83%</strong> · DBMS 70%</span>
                  </div>
                  <div
                    className={`mini-footer-chip is-mocks ${
                      activeSkillNode?.id === 'mocks' ? 'is-active' : ''
                    }`}
                  >
                    <span className="chip-dot teal" />
                    <span>Mock Slot: <strong>Wed 7:00 PM</strong></span>
                  </div>
                </div>
              </div>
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
