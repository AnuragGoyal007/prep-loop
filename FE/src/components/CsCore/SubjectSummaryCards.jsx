import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { getTopicsBySubject } from '../../data/csSheetsData';
import useVanillaTilt from '../../hooks/useVanillaTilt';

const SUBJECT_CONFIG = [
  {
    id: 'os',
    badge: 'OS',
    title: 'Operating Systems',
    description: 'Processes, CPU Scheduling, Mutex & Semaphores, Deadlocks, Memory Paging.',
    defaultTotal: 12,
    ariaLabel: 'Filter Operating Systems topics'
  },
  {
    id: 'dbms',
    badge: 'DBMS',
    title: 'Database Systems',
    description: 'ACID Properties, Normalization (1NF–BCNF), Indexing, 2PL, Joins & NoSQL.',
    defaultTotal: 10,
    ariaLabel: 'Filter DBMS topics'
  },
  {
    id: 'cn',
    badge: 'CN',
    title: 'Computer Networks',
    description: 'OSI & TCP/IP, TCP 3-Way Handshake, Congestion, Subnetting, DNS, HTTP/TLS.',
    defaultTotal: 10,
    ariaLabel: 'Filter Computer Networks topics'
  }
];

function SubjectTiltCard({ subject, stat, index, isDark, onSelectSubject }) {
  const cardRef = useRef(null);

  useVanillaTilt(cardRef, {
    max: 7,
    speed: 450,
    scale: 1.015,
    glare: true,
    maxGlare: isDark ? 0.14 : 0.09
  });

  const pct = stat?.pct || 0;
  const completed = stat?.completed || 0;
  const total = stat?.total || subject.defaultTotal;

  return (
    <motion.div
      ref={cardRef}
      className={`cs-subject-summary-card is-${subject.id} tilt-surface`}
      data-filter-subject={subject.id}
      role="button"
      tabIndex={0}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1]
      }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelectSubject(subject.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectSubject(subject.id);
        }
      }}
      aria-label={subject.ariaLabel}
    >
      <div className="cs-subject-header">
        <span className={`cs-subject-badge ${subject.id}`}>{subject.badge}</span>
        <span className="cs-subject-pct">{pct}%</span>
      </div>
      <h3>{subject.title}</h3>
      <p className="cs-subject-desc">{subject.description}</p>
      <div className="cs-progress-bar-bg">
        <motion.div
          className={`cs-progress-bar-fill ${subject.id}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, delay: 0.08 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="cs-subject-footer">
        <span>{completed} / {total} completed</span>
        <span className="cs-view-link">View topics &rarr;</span>
      </div>
    </motion.div>
  );
}

export default function SubjectSummaryCards({ onSelectSubject }) {
  const { csProgress, theme } = useApp();
  const isDark = theme === 'dark';

  const stats = useMemo(() => {
    const result = {};

    SUBJECT_CONFIG.forEach(({ id }) => {
      const topics = getTopicsBySubject(id);
      const completedCount = topics.filter((t) => csProgress[t.id]?.completed).length;
      const total = topics.length;
      const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
      result[id] = { completed: completedCount, total, pct };
    });

    return result;
  }, [csProgress]);

  return (
    <div className="cs-overview-grid">
      {SUBJECT_CONFIG.map((subject, index) => (
        <SubjectTiltCard
          key={subject.id}
          subject={subject}
          stat={stats[subject.id]}
          index={index}
          isDark={isDark}
          onSelectSubject={onSelectSubject}
        />
      ))}
    </div>
  );
}
