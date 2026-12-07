import { useState, useMemo, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { questions } from '../../utils/api';
import { today, recalculate } from '../../utils/sm2';

export default function QuestionsTable({ highlightedQuestion, onQuestionConfirmed }) {
  const { questionsList, setQuestionsList, theme } = useApp();
  const { showToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'due' | 'solved' | 'missed'
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [pendingReviewIds, setPendingReviewIds] = useState(() => new Set());
  const reviewInFlightRef = useRef(new Set());
  const tableWrapRef = useRef(null);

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

  const clearPendingReview = (qId) => {
    reviewInFlightRef.current.delete(qId);
    setPendingReviewIds((prev) => {
      if (!prev.has(qId)) return prev;
      const next = new Set(prev);
      next.delete(qId);
      return next;
    });
  };

  const handleReviewAttempt = async (q, isCorrect) => {
    const qId = String(q.id || q._id);
    if (reviewInFlightRef.current.has(qId)) return;

    reviewInFlightRef.current.add(qId);
    setPendingReviewIds((prev) => new Set(prev).add(qId));

    const updated = recalculate(q, isCorrect, q.timeTaken || 15, today());
    try {
      const res = await questions.update(qId, {
        repetition: updated.repetition,
        interval: updated.interval,
        easeFactor: updated.easeFactor,
        timeTaken: q.timeTaken || 15,
        outcome: isCorrect ? 'solved' : 'missed',
        nextReviewDate: updated.nextReviewDate
      });

      if (res.success && res.data) {
        const confirmedId = String(res.data._id || res.data.id || qId);
        const prevRows = Array.from(tableWrapRef.current?.querySelectorAll('tbody tr') || []);
        const prevRowIndex = prevRows.findIndex(
          (row) => row.getAttribute('data-question-id') === qId
        );
        const prevRowEl = prevRowIndex >= 0 ? prevRows[prevRowIndex] : null;
        const wasRowFocused = Boolean(
          prevRowEl &&
          document.activeElement &&
          prevRowEl.contains(document.activeElement)
        );

        setQuestionsList((prev) =>
          prev.map((item) =>
            String(item.id || item._id) === confirmedId
              ? { ...item, ...res.data, id: confirmedId, _id: confirmedId }
              : item
          )
        );
        onQuestionConfirmed?.(confirmedId, 'reviewed');
        showToast(`Reviewed "${q.topic}"! Next review in ${updated.interval}d.`);

        if (wasRowFocused) {
          requestAnimationFrame(() => {
            const container = tableWrapRef.current;
            if (!container) return;
            const stillPresent = container.querySelector(
              `tr[data-question-id="${CSS.escape(confirmedId)}"]`
            );
            if (stillPresent) return;

            const remainingRows = Array.from(container.querySelectorAll('tbody tr'));
            if (remainingRows.length > 0) {
              const targetRow =
                remainingRows[Math.min(prevRowIndex, remainingRows.length - 1)];
              const focusTarget = targetRow?.querySelector('button') || targetRow;
              focusTarget?.focus({ preventScroll: true });
            } else {
              container.focus({ preventScroll: true });
            }
          });
        }
      } else {
        showToast(res.error || 'Failed to update review.');
      }
    } catch {
      showToast('Error reviewing question.');
    } finally {
      clearPendingReview(qId);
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
      <div id="questions-table-wrap" ref={tableWrapRef} tabIndex={-1}>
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
                  const qId = String(q.id || q._id);
                  const qDate = String(q.nextReviewDate || '').split('T')[0];
                  const isDue = qDate && qDate <= todayStr;
                  const isHighlighted = highlightedQuestion?.id === qId;
                  const isRowPending = pendingReviewIds.has(qId);
                  const highlightBg =
                    theme === 'dark'
                      ? 'rgba(104, 196, 154, 0.16)'
                      : 'rgba(47, 111, 94, 0.11)';

                  return (
                    <motion.tr
                      key={qId}
                      data-question-id={qId}
                      className={`${isDue ? 'is-due-row' : ''} ${
                        isHighlighted ? 'is-confirmed-row' : ''
                      }`.trim()}
                      animate={{
                        backgroundColor: isHighlighted ? highlightBg : 'rgba(0, 0, 0, 0)'
                      }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                    >
                      <td>
                        <strong>{q.topic}</strong>
                        {isDue && <span className="due-tag" style={{ marginLeft: '8px' }}>Due</span>}
                        <AnimatePresence>
                          {isHighlighted && (
                            <motion.span
                              key={`confirmed-${highlightedQuestion.seq}`}
                              className="question-confirmed-badge"
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : { opacity: 0, scale: 0.92, x: -4 }
                              }
                              animate={{ opacity: 1, scale: 1, x: 0 }}
                              exit={{ opacity: 0 }}
                              transition={
                                shouldReduceMotion
                                  ? { duration: 0 }
                                  : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                              }
                            >
                              {highlightedQuestion.kind === 'reviewed' ? 'Updated' : 'Saved'}
                            </motion.span>
                          )}
                        </AnimatePresence>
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
                            aria-disabled={isRowPending}
                            onClick={() => handleReviewAttempt(q, true)}
                          >
                            {isRowPending ? 'Saving…' : '✓ Solve'}
                          </button>
                          <button
                            type="button"
                            className="button secondary-button"
                            style={{ padding: '4px 8px', fontSize: '11.5px', color: 'var(--amber)' }}
                            title="Mark missed (reset to 1d)"
                            aria-disabled={isRowPending}
                            onClick={() => handleReviewAttempt(q, false)}
                          >
                            ✗ Miss
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            style={{ width: '26px', height: '26px', fontSize: '14px', color: 'var(--red)' }}
                            title="Delete question"
                            aria-disabled={isRowPending}
                            onClick={() => {
                              if (!isRowPending) handleDelete(qId, q.topic);
                            }}
                          >
                            &times;
                          </button>
                        </div>
                      </td>
                    </motion.tr>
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
