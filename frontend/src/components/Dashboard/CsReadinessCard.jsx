import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SUBJECTS, getTopicsBySubject } from '../../data/csSheetsData';

export default function CsReadinessCard() {
  const { csProgress, switchTab } = useApp();

  const stats = useMemo(() => {
    return SUBJECTS.map((sub) => {
      const topics = getTopicsBySubject(sub.id);
      const total = topics.length;
      const completed = topics.filter((t) => csProgress[t.id]?.completed).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...sub,
        total,
        completed,
        pct
      };
    });
  }, [csProgress]);

  const overall = useMemo(() => {
    const totalAll = stats.reduce((acc, s) => acc + s.total, 0);
    const completedAll = stats.reduce((acc, s) => acc + s.completed, 0);
    const overallPct = totalAll > 0 ? Math.round((completedAll / totalAll) * 100) : 0;
    return { totalAll, completedAll, overallPct };
  }, [stats]);

  return (
    <section className="card cs-readiness-card" aria-labelledby="cs-readiness-title">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Striver's CS Sheets</p>
          <h2 id="cs-readiness-title">Core Fundamentals Readiness ({overall.overallPct}%)</h2>
        </div>
        <button
          type="button"
          className="text-action"
          onClick={() => switchTab('cs-core')}
        >
          Open Sheets &rarr;
        </button>
      </div>

      <div className="dashboard-cs-progress" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '14px' }}>
        {stats.map((s) => (
          <div
            key={s.id}
            className={`cs-readiness-item is-${s.id}`}
            style={{
              padding: '14px 16px',
              border: '1px solid var(--line)',
              borderRadius: '12px',
              background: 'var(--surface)',
              cursor: 'pointer'
            }}
            onClick={() => switchTab('cs-core')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span className={`cs-subject-badge ${s.id}`}>{s.shortName}</span>
              <strong style={{ fontSize: '15px' }}>{s.pct}%</strong>
            </div>
            <h4 style={{ margin: '0 0 6px', fontSize: '14px' }}>{s.name}</h4>
            <div className="cs-progress-bar-bg" style={{ height: '6px', background: 'var(--line)', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                className={`cs-progress-bar-fill ${s.id}`}
                style={{ width: `${s.pct}%`, height: '100%', transition: 'width 0.4s ease' }}
              ></div>
            </div>
            <div style={{ marginTop: '6px', fontSize: '12px', color: 'var(--ink-soft)' }}>
              {s.completed} / {s.total} completed
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
