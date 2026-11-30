import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { questions } from '../../utils/api';
import { today, recalculate } from '../../utils/sm2';

export default function QuestionsTable() {
  const { questionsList, setQuestionsList } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'due' | 'solved' | 'missed'
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const todayStr = today();

  const filteredQuestions = useMemo(() => {
    return questionsList.filter((q) => {
      // Search text filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTopic = q.topic?.toLowerCase().includes(query);
        const matchesTag = q.tag?.toLowerCase().includes(query);
        if (!matchesTopic && !matchesTag) return false;
      }

      // Status filter
      if (statusFilter === 'due') {
        const qDate = String(q.nextReviewDate || '').split('T')[0];
        if (!qDate || qDate > todayStr) return false;
      } else if (statusFilter === 'solved') {
        if (q.outcome !== 'solved') return false;
      } else if (statusFilter === 'missed') {
        if (q.outcome !== 'missed') return false;
      }

      // Difficulty filter
      if (difficultyFilter !== 'all') {
        if (q.difficulty !== difficultyFilter) return false;
      }

      return true;
    });
  }, [questionsList, searchQuery, statusFilter, difficultyFilter, todayStr]);

  const handleReviewAttempt = async (q, isCorrect) => {
    const updated = recalculate(q, isCorrect, q.timeTaken || 15, today());
    try {
      const qId = q.id || q._id;
      const res = await questions.update(qId, {
        repetition: updated.repetition,
        interval: updated.interval,
        easeFactor: updated.easeFactor,
        timeTaken: q.timeTaken || 15,
        outcome: isCorrect ? 'solved' : 'missed',
        nextReviewDate: updated.nextReviewDate
      });

      if (res.success && res.data) {
        setQuestionsList((prev) =>
          prev.map((item) => ((item.id || item._id) === qId ? { ...item, ...res.data } : item))
        );
        showToast(`Reviewed "${q.topic}"! Next review in ${updated.interval}d.`);
      } else {
        showToast(res.error || 'Failed to update review.');
      }
    } catch {
      showToast('Error reviewing question.');
    }
  };

  const handleDelete = async (qId, topicName) => {
    if (!window.confirm(`Delete question "${topicName}" from your review queue?`)) return;

    try {
      const res = await questions.delete(qId);
      if (res.success) {
        setQuestionsList((prev) => prev.filter((item) => (item.id || item._id) !== qId));
        showToast(`Removed "${topicName}".`);
      } else {
        showToast(res.error || 'Failed to delete question.');
      }
    } catch {
      showToast('Error deleting question.');
    }
  };

  return (
    <section className="card table-card" aria-labelledby="questions-title">
      <div className="card-heading">
        <div>
          <p className="eyebrow">All questions</p>
          <h2 id="questions-title">Your review queue</h2>
        </div>
        <span id="question-total" className="data-note">
          {filteredQuestions.length} of {questionsList.length} saved
        </span>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ flex: '1 1 240px' }}>
          <input
            type="search"
            placeholder="Search by topic, keyword, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--surface)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'due' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('due')}
          >
            Due for review
          </button>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'solved' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('solved')}
          >
            Solved
          </button>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'missed' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('missed')}
          >
            Missed
          </button>
        </div>

        <div>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--surface)' }}
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Table Wrap */}
      <div id="questions-table-wrap">
        {filteredQuestions.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Tag</th>
                  <th>Difficulty</th>
                  <th>Interval</th>
                  <th>Ease Factor</th>
                  <th>Next Review</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map((q) => {
                  const qId = q.id || q._id;
                  const qDate = String(q.nextReviewDate || '').split('T')[0];
                  const isDue = qDate && qDate <= todayStr;

                  return (
                    <tr key={qId} className={isDue ? 'is-due-row' : ''}>
                      <td>
                        <strong>{q.topic}</strong>
                        {isDue && <span className="due-tag" style={{ marginLeft: '8px' }}>Due</span>}
                      </td>
                      <td>
                        <span className={`tag-pill tag-${(q.tag || 'dsa').toLowerCase()}`}>
                          {q.tag || 'DSA'}
                        </span>
                      </td>
                      <td>
                        <span className={`pill ${q.difficulty}`}>{q.difficulty}</span>
                      </td>
                      <td>{q.interval || 1}d</td>
                      <td>{Number(q.easeFactor || 2.5).toFixed(2)}</td>
                      <td>{qDate || 'Today'}</td>
                      <td>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="button secondary-button"
                            style={{ padding: '4px 8px', fontSize: '11.5px', color: 'var(--teal)' }}
                            title="Mark solved (+interval)"
                            onClick={() => handleReviewAttempt(q, true)}
                          >
                            ✓ Solve
                          </button>
                          <button
                            type="button"
                            className="button secondary-button"
                            style={{ padding: '4px 8px', fontSize: '11.5px', color: 'var(--amber)' }}
                            title="Mark missed (reset to 1d)"
                            onClick={() => handleReviewAttempt(q, false)}
                          >
                            ✗ Miss
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            style={{ width: '26px', height: '26px', fontSize: '14px', color: 'var(--red)' }}
                            title="Delete question"
                            onClick={() => handleDelete(qId, q.topic)}
                          >
                            &times;
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            {questionsList.length === 0
              ? 'No questions logged yet. Add your first problem or question attempt above!'
              : 'No questions match your current search and filter criteria.'}
          </div>
        )}
      </div>
    </section>
  );
}
