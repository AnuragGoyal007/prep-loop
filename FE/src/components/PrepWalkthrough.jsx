import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  DEMO_SCHEDULE_SLOTS,
  DEMO_STARTING_QUESTION,
  INITIAL_SAMPLE_DATA,
  WALKTHROUGH_STEPS
} from '../data/walkthroughData';
import { addDays, recalculate, today } from '../utils/sm2';
import {
  formatDisplayTime,
  getEndTimeDisplay,
  slotBooking,
  weekdayShort
} from '../utils/scheduler';

gsap.registerPlugin(ScrollTrigger);

function AttemptStepPreview({ data, demoAttemptDate }) {
  const tomorrowDate = addDays(demoAttemptDate, data.intervalDays);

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
            <span className="tag-pill tag-dsa">{data.tag}</span>
            <span className={`pill ${data.difficulty}`}>{data.difficulty}</span>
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
              Rep {data.repetition} · +{data.intervalDays}d ({tomorrowDate})
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewQueueStepPreview({
  demoAttemptDate,
  sm2Outcome,
  sm2Result,
  solvedPreview,
  missedPreview,
  onSelectOutcome,
  onReset
}) {
  const activeQuestion = sm2Result || DEMO_STARTING_QUESTION;
  const activeInterval = activeQuestion.interval;
  const activeDate = sm2Result
    ? sm2Result.nextReviewDate
    : addDays(demoAttemptDate, DEMO_STARTING_QUESTION.interval);

  const calendarDays = useMemo(() => {
    const baseCounts = [0, 1, 2, 1, 2, 1, 0];
    return Array.from({ length: 7 }, (_, offset) => {
      const dateStr = addDays(demoAttemptDate, offset);
      const dayObj = new Date(`${dateStr}T00:00:00`);
      const label = offset === 0 ? 'Today' : weekdayShort(dayObj);
      const isTarget = offset === activeInterval;
      return {
        offset,
        dateStr,
        label,
        count: baseCounts[offset] + (isTarget ? 1 : 0),
        isTarget
      };
    });
  }, [demoAttemptDate, activeInterval]);

  return (
    <div className="wt-preview-pane is-review" data-demo="sm2-review">
      <div className="wt-pane-head">
        <div>
          <span className="eyebrow">Interactive SM-2 Queue Demo</span>
          <h4>Try the Next Review Attempt</h4>
        </div>
        <div className="wt-head-actions">
          <span
            className={`wt-status-pill ${
              sm2Outcome === 'missed'
                ? 'is-amber'
                : sm2Outcome === 'solved'
                  ? 'is-teal'
                  : 'is-slate'
            }`}
          >
            {sm2Outcome === 'solved'
              ? `Next: ${activeInterval} days`
              : sm2Outcome === 'missed'
                ? `Reset: ${activeInterval} day`
                : 'Rep 1 · Interval 1d'}
          </span>
          <button
            type="button"
            className="button secondary-button wt-reset-btn"
            onClick={onReset}
            disabled={!sm2Outcome}
            aria-label="Reset Smart Review Queue demo"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Starting question state + interactive Solved / Missed actions */}
      <div className="wt-queue-row is-interactive">
        <div className="wt-queue-main">
          <div className="wt-queue-title-line">
            <strong>{DEMO_STARTING_QUESTION.topic}</strong>
            <span className="tag-pill tag-dsa">{DEMO_STARTING_QUESTION.tag}</span>
            <span className={`pill ${DEMO_STARTING_QUESTION.difficulty}`}>
              {DEMO_STARTING_QUESTION.difficulty}
            </span>
          </div>
          <span className="wt-mono-meta">
            Start: Rep {DEMO_STARTING_QUESTION.repetition} · Interval{' '}
            {DEMO_STARTING_QUESTION.interval}d · EF{' '}
            {DEMO_STARTING_QUESTION.easeFactor.toFixed(2)} · Attempt {demoAttemptDate}
          </span>
        </div>

        <div className="wt-demo-actions" role="group" aria-label="Simulate review outcome">
          <button
            type="button"
            className={`button secondary-button wt-outcome-btn is-solved ${
              sm2Outcome === 'solved' ? 'is-selected' : ''
            }`}
            aria-pressed={sm2Outcome === 'solved'}
            onClick={() => onSelectOutcome('solved')}
          >
            ✓ Solved
          </button>
          <button
            type="button"
            className={`button secondary-button wt-outcome-btn is-missed ${
              sm2Outcome === 'missed' ? 'is-selected' : ''
            }`}
            aria-pressed={sm2Outcome === 'missed'}
            onClick={() => onSelectOutcome('missed')}
          >
            ✗ Missed
          </button>
        </div>
      </div>

      {/* Resulting Next Review Date & Interval Comparison */}
      <div className="wt-sm2-result-card" aria-live="polite">
        <div className="wt-sm2-result-main">
          <div>
            <span className="wt-result-label">Resulting Schedule</span>
            <strong className="wt-result-value" data-testid="sm2-interval-output">
              {activeInterval} {activeInterval === 1 ? 'day' : 'days'}
            </strong>
          </div>
          <div>
            <span className="wt-result-label">Next Review Date</span>
            <strong className="wt-result-date" data-testid="sm2-date-output">
              {activeDate}
            </strong>
          </div>
          <div>
            <span className="wt-result-label">SM-2 State</span>
            <strong className="wt-result-meta">
              Rep {activeQuestion.repetition} · EF{' '}
              {Number(activeQuestion.easeFactor).toFixed(2)}
            </strong>
          </div>
        </div>

        <div className="wt-sm2-compare-row">
          <div
            className={`wt-compare-chip ${sm2Outcome === 'solved' ? 'is-active is-teal' : ''}`}
          >
            <span>Solved path</span>
            <strong>
              {solvedPreview.interval} days ({solvedPreview.nextReviewDate})
            </strong>
          </div>
          <div
            className={`wt-compare-chip ${sm2Outcome === 'missed' ? 'is-active is-amber' : ''}`}
          >
            <span>Missed path</span>
            <strong>
              {missedPreview.interval} day ({missedPreview.nextReviewDate})
            </strong>
          </div>
        </div>
      </div>

      {/* Live 7-Day Review Calendar reflecting recalculate() */}
      <div className="wt-calendar-grid" aria-label="Weekly SM-2 review calendar">
        {calendarDays.map((col) => (
          <div
            key={col.dateStr}
            className={`wt-cal-day ${col.isTarget ? 'is-target-day' : ''}`}
          >
            <span className="wt-cal-name">{col.label}</span>
            <strong className="wt-cal-count">{col.count}</strong>
            <span className="wt-cal-tag">
              {col.isTarget
                ? `${DEMO_STARTING_QUESTION.topic} (${activeInterval}d)`
                : col.count > 0
                  ? `${col.count} due`
                  : '—'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PeerMocksStepPreview({
  slots,
  selectedSlotId,
  demoBookings,
  onSelectSlot,
  onConfirmBooking,
  onReset
}) {
  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || null;
  const selectedSlotBooking = selectedSlot
    ? slotBooking(demoBookings, selectedSlot.id)
    : null;
  const activeDemoBookings = demoBookings.filter((b) => b.status !== 'cancelled');
  const latestBookedSlot =
    activeDemoBookings.length > 0
      ? slots.find((s) => s.id === activeDemoBookings[activeDemoBookings.length - 1].slotId)
      : null;

  return (
    <div className="wt-preview-pane is-mocks" data-demo="peer-mocks">
      <div className="wt-pane-head">
        <div>
          <span className="eyebrow">Interactive Weekly Schedule Demo</span>
          <h4>Select & Confirm a Peer Slot</h4>
        </div>
        <div className="wt-head-actions">
          <span className="wt-status-pill is-slate">
            {activeDemoBookings.length > 0
              ? `${activeDemoBookings.length} Booked (Demo)`
              : 'Sample Grid'}
          </span>
          <button
            type="button"
            className="button secondary-button wt-reset-btn"
            onClick={onReset}
            disabled={!selectedSlotId && activeDemoBookings.length === 0}
            aria-label="Reset Peer Mock Sessions demo"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="wt-schedule-grid" aria-label="Sample weekly peer schedule">
        {slots.map((slot) => {
          const booking = slotBooking(demoBookings, slot.id);
          const isBooked = Boolean(slot.isBooked || booking);
          const isBookedByVisitor = Boolean(booking);
          const isOpen = !slot.isMine && !isBooked;
          const isSelected = selectedSlotId === slot.id && isOpen;
          const displayTime = formatDisplayTime(slot.time);

          if (isOpen) {
            return (
              <button
                key={slot.id}
                type="button"
                className={`wt-slot-card is-open is-selectable ${
                  isSelected ? 'is-selected' : ''
                }`}
                aria-pressed={isSelected}
                onClick={() => onSelectSlot(slot.id)}
              >
                <div className="wt-slot-top">
                  <span className="wt-slot-day">{slot.day}</span>
                  <span className="slot-duration-pill">{slot.duration}m</span>
                </div>
                <strong className="wt-slot-time">{displayTime}</strong>
                <span className="wt-slot-topic">{slot.topic}</span>
                <div className="wt-slot-footer">
                  <span className="wt-slot-host">Host: {slot.hostName}</span>
                  <span className={`wt-slot-badge ${isSelected ? 'is-selected' : 'is-open'}`}>
                    {isSelected ? 'Selected' : 'Available'}
                  </span>
                </div>
              </button>
            );
          }

          return (
            <div
              key={slot.id}
              className={`wt-slot-card ${
                slot.isMine
                  ? 'is-mine'
                  : isBookedByVisitor
                    ? 'is-booked-mine'
                    : 'is-booked'
              }`}
            >
              <div className="wt-slot-top">
                <span className="wt-slot-day">{slot.day}</span>
                <span className="slot-duration-pill">{slot.duration}m</span>
              </div>
              <strong className="wt-slot-time">{displayTime}</strong>
              <span className="wt-slot-topic">{slot.topic}</span>
              <div className="wt-slot-footer">
                <span className="wt-slot-host">
                  {slot.isMine
                    ? 'Your offer'
                    : `w/ ${slot.hostName}`}
                </span>
                <span
                  className={
                    slot.isMine
                      ? 'slot-badge-mine'
                      : isBookedByVisitor
                        ? 'slot-badge-booked'
                        : 'wt-slot-badge is-booked'
                  }
                >
                  {slot.isMine ? 'Your slot' : 'Booked'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Local-only confirmation & booked summary bar */}
      <div className="wt-booking-confirm-bar" aria-live="polite">
        <div className="wt-booking-status-text">
          {selectedSlot && !selectedSlotBooking ? (
            <>
              <span className="wt-result-label">Ready to Confirm (Local Demo)</span>
              <strong>
                {selectedSlot.day} · {formatDisplayTime(selectedSlot.time)}–
                {getEndTimeDisplay(selectedSlot.time, selectedSlot.duration)} with{' '}
                {selectedSlot.hostName}
              </strong>
            </>
          ) : latestBookedSlot ? (
            <>
              <span className="wt-result-label">Demo Booking Confirmed</span>
              <strong data-testid="mock-booked-summary">
                {latestBookedSlot.day} · {formatDisplayTime(latestBookedSlot.time)} · Booked
              </strong>
            </>
          ) : (
            <>
              <span className="wt-result-label">No API or account writes</span>
              <span>Select an available slot above, then confirm your practice booking.</span>
            </>
          )}
        </div>

        <button
          type="button"
          className="button wt-confirm-btn"
          disabled={!selectedSlot || Boolean(selectedSlotBooking)}
          onClick={onConfirmBooking}
        >
          {selectedSlotBooking ? 'Booked' : 'Confirm booking'}
        </button>
      </div>
    </div>
  );
}

function StepPreviewContent({
  stepId,
  demoAttemptDate,
  sm2Outcome,
  sm2Result,
  solvedPreview,
  missedPreview,
  onSelectSm2Outcome,
  onResetSm2,
  scheduleSlots,
  selectedSlotId,
  demoBookings,
  onSelectSlot,
  onConfirmBooking,
  onResetMocks
}) {
  if (stepId === 'log-attempt') {
    return (
      <AttemptStepPreview
        data={INITIAL_SAMPLE_DATA.attempt}
        demoAttemptDate={demoAttemptDate}
      />
    );
  }
  if (stepId === 'review-queue') {
    return (
      <ReviewQueueStepPreview
        demoAttemptDate={demoAttemptDate}
        sm2Outcome={sm2Outcome}
        sm2Result={sm2Result}
        solvedPreview={solvedPreview}
        missedPreview={missedPreview}
        onSelectOutcome={onSelectSm2Outcome}
        onReset={onResetSm2}
      />
    );
  }
  return (
    <PeerMocksStepPreview
      slots={scheduleSlots}
      selectedSlotId={selectedSlotId}
      demoBookings={demoBookings}
      onSelectSlot={onSelectSlot}
      onConfirmBooking={onConfirmBooking}
      onReset={onResetMocks}
    />
  );
}

export default function PrepWalkthrough() {
  const sectionRef = useRef(null);
  const navRefs = useRef([]);
  const stepRefs = useRef([]);
  const previewBodyRef = useRef(null);
  const programmaticUntilRef = useRef(0);
  const programmaticTargetRef = useRef(null);

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Local-only interactive demo state (never calls backend or writes to user account)
  const demoAttemptDate = useMemo(() => today(), []);
  const [sm2Outcome, setSm2Outcome] = useState(null); // null | 'solved' | 'missed'

  const solvedPreview = useMemo(
    () =>
      recalculate(
        DEMO_STARTING_QUESTION,
        true,
        DEMO_STARTING_QUESTION.timeTaken,
        demoAttemptDate
      ),
    [demoAttemptDate]
  );

  const missedPreview = useMemo(
    () =>
      recalculate(
        DEMO_STARTING_QUESTION,
        false,
        DEMO_STARTING_QUESTION.timeTaken,
        demoAttemptDate
      ),
    [demoAttemptDate]
  );

  const [sm2Result, setSm2Result] = useState(null);

  const handleSelectSm2Outcome = (outcome) => {
    const isCorrect = outcome === 'solved';
    const next = recalculate(
      DEMO_STARTING_QUESTION,
      isCorrect,
      DEMO_STARTING_QUESTION.timeTaken,
      demoAttemptDate
    );
    setSm2Outcome(outcome);
    setSm2Result(next);
  };

  const handleResetSm2 = () => {
    setSm2Outcome(null);
    setSm2Result(null);
  };

  // Peer Mock Sessions local-only demo state
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [demoBookings, setDemoBookings] = useState([]);

  const handleSelectSlot = (slotId) => {
    const alreadyBooked = slotBooking(demoBookings, slotId);
    if (alreadyBooked) return;
    setSelectedSlotId((prev) => (prev === slotId ? null : slotId));
  };

  const handleConfirmBooking = () => {
    if (!selectedSlotId) return;
    const slot = DEMO_SCHEDULE_SLOTS.find((s) => s.id === selectedSlotId);
    if (!slot || slot.isMine || slot.isBooked || slotBooking(demoBookings, slot.id)) {
      return;
    }

    const newDemoBooking = {
      id: `demo-booking-${slot.id}`,
      slotId: slot.id,
      requesterName: 'You (Demo)',
      status: 'confirmed'
    };

    setDemoBookings((prev) => [...prev, newDemoBooking]);
    setSelectedSlotId(null);
  };

  const handleResetMocks = () => {
    setSelectedSlotId(null);
    setDemoBookings([]);
  };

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
              if (performance.now() < programmaticUntilRef.current) {
                if (programmaticTargetRef.current !== index) return;
                programmaticUntilRef.current = 0;
                programmaticTargetRef.current = null;
              }
              setActiveStepIndex(index);
            },
            onEnterBack: () => {
              if (performance.now() < programmaticUntilRef.current) {
                if (programmaticTargetRef.current !== index) return;
                programmaticUntilRef.current = 0;
                programmaticTargetRef.current = null;
              }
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

  useEffect(() => {
    const cancelLock = () => {
      programmaticUntilRef.current = 0;
      programmaticTargetRef.current = null;
    };
    window.addEventListener('wheel', cancelLock, { passive: true });
    window.addEventListener('touchmove', cancelLock, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelLock);
      window.removeEventListener('touchmove', cancelLock);
    };
  }, []);

  const selectStep = (index, { focusTarget = null, scrollStep = false } = {}) => {
    const clamped = Math.max(0, Math.min(WALKTHROUGH_STEPS.length - 1, index));

    const stepContainer = stepRefs.current[clamped];
    if (scrollStep && stepContainer) {
      programmaticTargetRef.current = clamped;
      programmaticUntilRef.current = performance.now() + (reducedMotion ? 80 : 1400);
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

  const sharedDemoProps = {
    demoAttemptDate,
    sm2Outcome,
    sm2Result,
    solvedPreview,
    missedPreview,
    onSelectSm2Outcome: handleSelectSm2Outcome,
    onResetSm2: handleResetSm2,
    scheduleSlots: DEMO_SCHEDULE_SLOTS,
    selectedSlotId,
    demoBookings,
    onSelectSlot: handleSelectSlot,
    onConfirmBooking: handleConfirmBooking,
    onResetMocks: handleResetMocks
  };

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
          Scroll through the loop or try the interactive SM-2 review and peer booking demos directly below.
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
                  <StepPreviewContent stepId={step.id} {...sharedDemoProps} />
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
                    <StepPreviewContent stepId={step.id} {...sharedDemoProps} />
                  </div>
                ))}
              </div>
            ) : (
              <div
                ref={previewBodyRef}
                id={`walkthrough-preview-${activeStep.id}`}
                className="walkthrough-preview-body"
              >
                <StepPreviewContent stepId={activeStep.id} {...sharedDemoProps} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
