import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getTopicsBySubject } from '../../data/csSheetsData';

export default function SubjectSummaryCards({ onSelectSubject }) {
  const { csProgress } = useApp();

  const stats = useMemo(() => {
    const subjects = ['os', 'dbms', 'cn'];
    const result = {};

    subjects.forEach((subj) => {
      const topics = getTopicsBySubject(subj);
      const completedCount = topics.filter((t) => csProgress[t.id]?.completed).length;
      const total = topics.length;
      const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
      result[subj] = { completed: completedCount, total, pct };
    });

    return result;
  }, [csProgress]);

  return (
    <div className="cs-overview-grid">
      {/* Operating Systems */}
      <div
        className="cs-subject-summary-card is-os"
        data-filter-subject="os"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSubject('os')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectSubject('os')}
        aria-label="Filter Operating Systems topics"
      >
        <div className="cs-subject-header">
          <span className="cs-subject-badge os">OS</span>
          <span className="cs-subject-pct">{stats.os?.pct || 0}%</span>
        </div>
        <h3>Operating Systems</h3>
        <p className="cs-subject-desc">Processes, CPU Scheduling, Mutex & Semaphores, Deadlocks, Memory Paging.</p>
        <div className="cs-progress-bar-bg">
          <div className="cs-progress-bar-fill os" style={{ width: `${stats.os?.pct || 0}%` }}></div>
        </div>
        <div className="cs-subject-footer">
          <span>{stats.os?.completed || 0} / {stats.os?.total || 12} completed</span>
          <span className="cs-view-link">View topics &rarr;</span>
        </div>
      </div>

      {/* Database Systems */}
      <div
        className="cs-subject-summary-card is-dbms"
        data-filter-subject="dbms"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSubject('dbms')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectSubject('dbms')}
        aria-label="Filter DBMS topics"
      >
        <div className="cs-subject-header">
          <span className="cs-subject-badge dbms">DBMS</span>
          <span className="cs-subject-pct">{stats.dbms?.pct || 0}%</span>
        </div>
        <h3>Database Systems</h3>
        <p className="cs-subject-desc">ACID Properties, Normalization (1NF–BCNF), Indexing, 2PL, Joins & NoSQL.</p>
        <div className="cs-progress-bar-bg">
          <div className="cs-progress-bar-fill dbms" style={{ width: `${stats.dbms?.pct || 0}%` }}></div>
        </div>
        <div className="cs-subject-footer">
          <span>{stats.dbms?.completed || 0} / {stats.dbms?.total || 10} completed</span>
          <span className="cs-view-link">View topics &rarr;</span>
        </div>
      </div>

      {/* Computer Networks */}
      <div
        className="cs-subject-summary-card is-cn"
        data-filter-subject="cn"
        role="button"
        tabIndex={0}
        onClick={() => onSelectSubject('cn')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectSubject('cn')}
        aria-label="Filter Computer Networks topics"
      >
        <div className="cs-subject-header">
          <span className="cs-subject-badge cn">CN</span>
          <span className="cs-subject-pct">{stats.cn?.pct || 0}%</span>
        </div>
        <h3>Computer Networks</h3>
        <p className="cs-subject-desc">OSI & TCP/IP, TCP 3-Way Handshake, Congestion, Subnetting, DNS, HTTP/TLS.</p>
        <div className="cs-progress-bar-bg">
          <div className="cs-progress-bar-fill cn" style={{ width: `${stats.cn?.pct || 0}%` }}></div>
        </div>
        <div className="cs-subject-footer">
          <span>{stats.cn?.completed || 0} / {stats.cn?.total || 10} completed</span>
          <span className="cs-view-link">View topics &rarr;</span>
        </div>
      </div>
    </div>
  );
}
