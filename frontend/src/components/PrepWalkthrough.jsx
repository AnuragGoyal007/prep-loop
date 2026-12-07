import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INITIAL_SAMPLE_DATA, WALKTHROUGH_STEPS } from '../data/walkthroughData';

gsap.registerPlugin(ScrollTrigger);

function AttemptStepPreview({ data }) {
  return (
    <div className="wt-preview-pane is-attempt">
      <div className="wt-pane-head">
        <div>
          <span className="eyebrow">Question Attempt Logger</span>
          <h4>Logged Question Attempt</h4>
        </div>
        <span className="wt-status-pill is-teal">✓ {data.outcome}</span>
      </div>

      <div className="wt-attempt-card">
        <div className="wt-attempt-top">
          <div className="wt-attempt-badges">
            <span className="wt-tag-chip">{data.tag}</span>
            <span className="wt-diff-chip is-easy">{data.difficulty}</span>
          </div>
          <span className="wt-mono-meta">{data.category}</span>
        </div>

        <div className="wt-attempt-title-row">
          <strong>{data.topic}</strong>
          <span className="wt-time-pill">{data.timeTaken} min</span>
        </div>

        <div className="wt-attempt-metrics">
          <div className="wt-metric-cell">
            <span>Outcome</span>
            <strong className="is-teal">Solved</strong>
          </div>
          <div className="wt-metric-cell">
            <span>Time Taken</span>
            <strong>{data.timeTaken}m</strong>
          </div>
          <div className="wt-metric-cell">
            <span>SM-2 Output</span>
            <strong>
              EF {data.easeFactor.toFixed(2)} → +{data.intervalDays}d ({data.scheduledDay})
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewQueueStepPreview({ data }) {
  const { attempt, calendarDays } = data;

  return (
    <div className="wt-preview-pane is-review">
      <div className="wt-pane-head">
        <div>
          <span className="eyebrow">SM-2 Review Calendar</span>
          <h4>Scheduled on Your Horizon</h4>
        </div>
        <span className="wt-status-pill is-amber">Due {attempt.scheduledDay}</span>
      </div>

      <div className="wt-calendar-grid" aria-label="Weekly SM-2 review calendar">
        {calendarDays.map((col) => (
          <div
            key={col.day}
            className={`wt-cal-day ${col.isTarget ? 'is-target-day' : ''}`}
          >
            <span className="wt-cal-name">{col.day}</span>
            <strong className="wt-cal-count">{col.count}</strong>
            <span className="wt-cal-tag">
              {col.isTarget ? attempt.topic : col.count > 0 ? `${col.count} due` : '—'}
            </span>
          </div>
        ))}
      </div>

      <div className="wt-queue-row">
        <div className="wt-queue-main">
          <div className="wt-queue-title-line">
            <strong>{attempt.topic}</strong>
            <span className="wt-tag-chip">{attempt.tag}</span>
            <span className="wt-diff-chip is-easy">{attempt.difficulty}</span>
          </div>
          <span className="wt-mono-meta">
            Last: {attempt.timeTaken}m · Interval: {attempt.intervalDays}d · EF{' '}
            {attempt.easeFactor.toFixed(2)}
          </span>
        </div>
        <span className="wt-queue-date-pill">{attempt.scheduledDay} (+{attempt.intervalDays}d)</span>
      </div>
    </div>
  );
}

function PeerMocksStepPreview({ data }) {
  const { scheduleSlots } = data;

  return (
    <div className="wt-preview-pane is-mocks">
      <div className="wt-pane-head">
        <div>
          <span className="eyebrow">Weekly Peer Availability</span>
          <h4>Find an Interview Slot</h4>
        </div>
        <span className="wt-status-pill is-slate">1 open slot</span>
      </div>

      <div className="wt-schedule-grid" aria-label="Sample weekly peer schedule">
        {scheduleSlots.map((slot) => (
          <div
            key={slot.id}
            className={`wt-slot-card is-${slot.status}`}
          >
            <div className="wt-slot-top">
              <span className="wt-slot-day">{slot.day}</span>
              <span className="wt-slot-dur">{slot.duration}m</span>
            </div>
            <strong className="wt-slot-time">{slot.time}</strong>
            <span className="wt-slot-topic">{slot.topic}</span>
            <div className="wt-slot-footer">
              <span className="wt-slot-host">Host: {slot.host}</span>
              <span className={`wt-slot-badge is-${slot.status}`}>
                {slot.status === 'open'
                  ? 'Available'
                  : slot.status === 'mine'
                    ? 'Your slot'
                    : 'Booked'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepPreviewContent({ stepId, data }) {
  if (stepId === 'log-attempt') {
    return <AttemptStepPreview data={data.attempt} />;
  }
  if (stepId === 'review-queue') {
    return <ReviewQueueStepPreview data={data} />;
  }
  return <PeerMocksStepPreview data={data} />;
}

export default function PrepWalkthrough() {
  const sectionRef = useRef(null);
  const navRefs = useRef([]);
  const stepRefs = useRef([]);
  const previewBodyRef = useRef(null);
  const programmaticUntilRef = useRef(0);

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // GSAP ScrollTrigger orchestration: normal page scroll updates active step on desktop
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.walkthrough-header', {
          y: 24,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#how-it-works',
            start: 'top 84%',
            once: true
          }
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        stepRefs.current.forEach((stepEl, index) => {
          if (!stepEl) return;
          ScrollTrigger.create({
            trigger: stepEl,
            start: 'top 52%',
            end: 'bottom 52%',
            invalidateOnRefresh: true,
            onEnter: () => {
              if (performance.now() < programmaticUntilRef.current) return;
              setActiveStepIndex(index);
            },
            onEnterBack: () => {
              if (performance.now() < programmaticUntilRef.current) return;
              setActiveStepIndex(index);
            }
          });
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Subtle non-blocking transition when sticky preview swaps steps
  useEffect(() => {
    if (reducedMotion || !previewBodyRef.current) return;
    if (typeof window !== 'undefined' && window.innerWidth <= 960) return;

    const tween = gsap.fromTo(
      previewBodyRef.current,
      { y: 10, opacity: 0.72 },
      {
        y: 0,
        opacity: 1,
        duration: 0.28,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }
    );

    return () => tween.kill();
  }, [activeStepIndex, reducedMotion]);

  const selectStep = (index, { focusTarget = null, scrollStep = false } = {}) => {
    const clamped = Math.max(0, Math.min(WALKTHROUGH_STEPS.length - 1, index));

    const stepContainer = stepRefs.current[clamped];
    if (scrollStep && stepContainer) {
      programmaticUntilRef.current = performance.now() + (reducedMotion ? 50 : 750);
    }
    setActiveStepIndex(clamped);

    if (focusTarget === 'pill') {
      navRefs.current[clamped]?.focus({ preventScroll: scrollStep });
    } else if (focusTarget === 'step' && stepContainer) {
      const btn = stepContainer.querySelector('.walkthrough-step-trigger');
      btn?.focus({ preventScroll: scrollStep });
    }
    if (scrollStep && stepContainer) {
      stepContainer.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  };

  const handleStepKeyDown = (event, index, focusTarget) => {
    let nextIndex = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % WALKTHROUGH_STEPS.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + WALKTHROUGH_STEPS.length) % WALKTHROUGH_STEPS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = WALKTHROUGH_STEPS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectStep(nextIndex, { focusTarget, scrollStep: true });
    }
  };

  const activeStep = WALKTHROUGH_STEPS[activeStepIndex] || WALKTHROUGH_STEPS[0];

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="landing-section alt-bg walkthrough-section"
      aria-labelledby="walkthrough-heading"
    >
      <div className="section-header-center walkthrough-header">
        <p className="eyebrow">Workflow</p>
        <h2 id="walkthrough-heading">How Prep Loop Powers Your Prep</h2>
        <p className="section-lead">
          Scroll through the loop or use the step controls to follow one problem from capture to peer mock practice.
        </p>
      </div>

      {/* Keyboard-accessible step bar for quick jumping */}
      <div
        className="walkthrough-step-nav"
        role="group"
        aria-label="Walkthrough step controls"
      >
        {WALKTHROUGH_STEPS.map((step, index) => {
          const isActive = activeStepIndex === index;
          return (
            <button
              key={step.id}
              ref={(el) => {
                navRefs.current[index] = el;
              }}
              type="button"
              className={`walkthrough-nav-pill is-${step.accent} ${
                isActive ? 'is-active' : ''
              }`}
              aria-pressed={isActive}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => selectStep(index, { scrollStep: true })}
              onKeyDown={(e) => handleStepKeyDown(e, index, 'pill')}
            >
              <span className="pill-num">{step.number}</span>
              <span>{step.title}</span>
            </button>
          );
        })}
      </div>

      <div className="walkthrough-layout">
        {/* Left Column: Three Steps */}
        <ol className="walkthrough-steps-col" aria-label="Prep Loop workflow steps">
          {WALKTHROUGH_STEPS.map((step, index) => {
            const isActive = activeStepIndex === index;
            return (
              <li
                key={step.id}
                ref={(el) => {
                  stepRefs.current[index] = el;
                }}
                data-step-id={step.id}
                data-step-active={String(isActive)}
                className={`walkthrough-step-item is-${step.accent} ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <button
                  type="button"
                  className="walkthrough-step-trigger"
                  aria-pressed={isActive}
                  aria-current={isActive ? 'step' : undefined}
                  aria-controls={`walkthrough-preview-${step.id}`}
                  onClick={() => selectStep(index)}
                  onKeyDown={(e) => handleStepKeyDown(e, index, 'step')}
                >
                  <div className="walkthrough-step-top">
                    <span className="step-number">{step.number}</span>
                    <span className="walkthrough-step-eyebrow">{step.eyebrow}</span>
                    <span className="walkthrough-active-tag">
                      {isActive ? 'Active step' : 'Jump to step'}
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <div className="walkthrough-step-summary">{step.summary}</div>
                </button>

                {/* Mobile & Narrow Screens: preview sits directly beneath its step */}
                <div
                  id={`walkthrough-inline-${step.id}`}
                  className="walkthrough-inline-preview"
                >
                  <StepPreviewContent stepId={step.id} data={INITIAL_SAMPLE_DATA} />
                </div>
              </li>
            );
          })}
        </ol>

        {/* Right Column (Desktop): Sticky Preview */}
        <div className="walkthrough-preview-col">
          <div className="walkthrough-sticky-preview">
            <div className="walkthrough-preview-chrome">
              <div className="showcase-dots" aria-hidden="true">
                <span className="dot red" />
                <span className="dot yellow" />
                <span className="dot green" />
              </div>
              <span className="showcase-title-bar">
                walkthrough · step {activeStep.number}/03
              </span>
              <span
                className={`showcase-status-badge is-${activeStep.accent}`}
                aria-live="polite"
              >
                ● {activeStep.title}
              </span>
            </div>

            {reducedMotion ? (
              /* Reduced motion: keep all 3 step states immediately readable */
              <div
                className="walkthrough-reduced-stack"
                aria-label="All walkthrough preview states"
              >
                {WALKTHROUGH_STEPS.map((step, idx) => (
                  <div
                    key={step.id}
                    id={`walkthrough-preview-${step.id}`}
                    className={`walkthrough-reduced-panel ${
                      activeStepIndex === idx ? 'is-active' : ''
                    }`}
                  >
                    <StepPreviewContent stepId={step.id} data={INITIAL_SAMPLE_DATA} />
                  </div>
                ))}
              </div>
            ) : (
              <div
                ref={previewBodyRef}
                id={`walkthrough-preview-${activeStep.id}`}
                className="walkthrough-preview-body"
              >
                <StepPreviewContent stepId={activeStep.id} data={INITIAL_SAMPLE_DATA} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
