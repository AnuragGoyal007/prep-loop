import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { DEMO_STARTING_QUESTION } from '../data/walkthroughData';
import { recalculate, today } from '../utils/sm2';
import WebGLErrorBoundary from './Three/WebGLErrorBoundary';
import './review-calendar.css';

const CalendarScene = lazy(() => import('./Three/CalendarScene'));
const motionPreference = '(prefers-reduced-motion: reduce)';
const outcomes = [null, false, true];
const beatMs = 1650;

export default function ReviewCalendar() {
  const calendarRef = useRef(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(motionPreference).matches);
  const [attemptDate] = useState(today);
  const solved = outcomes[step];
  const result = solved === null ? null : recalculate(DEMO_STARTING_QUESTION, solved, 18, attemptDate);
  const day = result?.interval ?? 0;

  useEffect(() => {
    const preference = window.matchMedia(motionPreference);
    const respectPreference = () => {
      if (preference.matches) setPaused(true);
    };
    preference.addEventListener('change', respectPreference);
    return () => preference.removeEventListener('change', respectPreference);
  }, []);

  useEffect(() => {
    if (paused) return;
    let inView = false;
    let timer;
    const syncPlayback = () => {
      window.clearInterval(timer);
      if (inView && !document.hidden) {
        timer = window.setInterval(() => setStep(current => (current + 1) % outcomes.length), beatMs);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(calendarRef.current);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [paused]);
  const fallback = (
    <div className="review-calendar-paper">
      <strong>Two Sum</strong>
      <div>{Array.from({ length: 7 }, (_, i) => (
        <span key={i} className={day === i ? 'selected' : ''}>{i === 0 ? 'Today' : '+' + i}</span>
      ))}</div>
    </div>
  );

  return (
    <section ref={calendarRef} className="hero-showcase-wrapper review-calendar" aria-label="Two Sum review calendar">
      <header className="review-calendar-title">
        <h2>The review calendar</h2>
        <span>SM-2</span>
      </header>
      <div className="review-calendar-stage" aria-hidden="true">
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <CalendarScene day={day} paused={paused} fallback={fallback} />
          </Suspense>
        </WebGLErrorBoundary>
      </div>
      <div className="review-calendar-controls">
        <div>
          <span>{result ? (solved ? 'Solved · next review' : 'Missed · next review') : 'Two Sum · practice today'}</span>
          <strong>{result ? (day === 1 ? 'Tomorrow' : 'In ' + day + ' days') : 'Review due today'}</strong>
        </div>
        <button type="button" onClick={() => setPaused(current => !current)}
          aria-label={paused ? 'Play calendar animation' : 'Pause calendar animation'}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </section>
  );
}
