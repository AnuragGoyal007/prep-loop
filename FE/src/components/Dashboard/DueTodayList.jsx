import { useApp } from '../../context/AppContext';
import { today } from '../../utils/sm2';

export default function DueTodayList() {
  const { questionsList, switchTab } = useApp();

  const todayStr = today();
  const dueQuestions = questionsList.filter((q) => {
    if (!q.nextReviewDate) return false;
    const qDate = String(q.nextReviewDate).split('T')[0];
    return qDate <= todayStr;
  });

  return (
    <section className="card due-card" aria-labelledby="due-title">
      <div className="card-heading">
        <h2 id="due-title">
          Due for review <span id="due-count" className="count-badge">{dueQuestions.length}</span>
        </h2>
        <button type="button" className="text-action" onClick={() => switchTab('questions')}>
          Log attempt
        </button>
      </div>

      <div id="due-list" className="compact-list" style={{ marginTop: '12px' }}>
        {dueQuestions.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px' }}>
            {dueQuestions.slice(0, 5).map((q) => (
              <li
                key={q.id || q._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: '8px'
                }}
              >
                <div>
                  <strong style={{ display: 'block', fontSize: '13.5px' }}>{q.topic}</strong>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }}>
                    <span className={`pill ${q.difficulty}`}>{q.difficulty}</span>
                    <span className="data-note" style={{ fontSize: '11px' }}>Interval: {q.interval || 1}d</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="button secondary-button"
                  style={{ padding: '4px 10px', fontSize: '12px' }}
                  onClick={() => switchTab('questions')}
                >
                  Review
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state" style={{ padding: '20px 16px' }}>
            No questions due today. Great job keeping the review loop moving!
          </div>
        )}
      </div>
    </section>
  );
}
