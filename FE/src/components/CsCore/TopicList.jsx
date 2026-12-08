import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { questions } from '../../utils/api';
import { newQuestion } from '../../utils/sm2';

export default function TopicList({ filteredTopics, totalTopicsCount }) {
  const {
    csProgress,
    toggleCompleteTopic,
    toggleBookmarkTopic,
    saveTopicNotes,
    linkTopicToSm2,
    questionsList,
    setQuestionsList,
    switchTab
  } = useApp();

  const { showToast } = useToast();

  const [openNotesDrawerId, setOpenNotesDrawerId] = useState(null);
  const [notesDrafts, setNotesDrafts] = useState({});

  // Group topics by category
  const categoriesMap = useMemo(() => {
    const map = new Map();
    filteredTopics.forEach((topic) => {
      const groupKey = `${topic.subject.toUpperCase()} • ${topic.category}`;
      if (!map.has(groupKey)) {
        map.set(groupKey, []);
      }
      map.get(groupKey).push(topic);
    });
    return map;
  }, [filteredTopics]);

  const handleToggle = (topic) => {
    toggleCompleteTopic(topic.id);
    const wasCompleted = Boolean(csProgress[topic.id]?.completed);
    showToast(wasCompleted ? `Unmarked “${topic.title}”` : `Completed “${topic.title}” ✓`);
  };

  const handleBookmark = (topic) => {
    toggleBookmarkTopic(topic.id);
    const wasBookmarked = Boolean(csProgress[topic.id]?.bookmarked);
    showToast(wasBookmarked ? `Removed bookmark from “${topic.title}”` : `★ Bookmarked “${topic.title}”`);
  };

  const toggleNotesDrawer = (topicId, initialNotes) => {
    if (openNotesDrawerId === topicId) {
      setOpenNotesDrawerId(null);
    } else {
      setOpenNotesDrawerId(topicId);
      if (notesDrafts[topicId] === undefined) {
        setNotesDrafts((prev) => ({ ...prev, [topicId]: initialNotes || '' }));
      }
    }
  };

  const handleSaveNotes = (topicId) => {
    const text = notesDrafts[topicId] !== undefined ? notesDrafts[topicId] : (csProgress[topicId]?.notes || '');
    saveTopicNotes(topicId, text);
    showToast('Revision notes saved.');
    setOpenNotesDrawerId(null);
  };

  const handleAddSm2 = async (topic) => {
    const existing = questionsList.find(
      (q) => q.topic.toLowerCase().trim() === topic.title.toLowerCase().trim()
    );

    if (existing) {
      linkTopicToSm2(topic.id, existing.id || existing._id);
      showToast(`“${topic.title}” synced with Spaced Repetition review loop!`);
      return;
    }

    const payload = {
      topic: topic.title,
      tag: topic.subject ? topic.subject.toUpperCase() : 'DSA',
      difficulty: topic.difficulty,
      timeTaken: 15,
      outcome: 'solved'
    };

    try {
      const res = await questions.create(payload);
      if (res.success && res.data) {
        const createdQ = {
          ...res.data,
          id: String(res.data._id || res.data.id),
          _id: String(res.data._id || res.data.id)
        };
        setQuestionsList((prev) => [createdQ, ...prev]);
        linkTopicToSm2(topic.id, createdQ.id);
        showToast(`“${topic.title}” synced with Spaced Repetition review loop!`);
      } else {
        // Local fallback if offline
        const localQ = newQuestion({
          id: 'q_' + Date.now(),
          topic: topic.title,
          tag: topic.subject ? topic.subject.toUpperCase() : 'DSA',
          difficulty: topic.difficulty,
          correct: true,
          timeTaken: 15
        });
        setQuestionsList((prev) => [localQ, ...prev]);
        linkTopicToSm2(topic.id, localQ.id);
        showToast(`“${topic.title}” synced with Spaced Repetition review loop!`);
      }
    } catch {
      showToast('Could not sync to cloud, added locally.');
    }
  };

  return (
    <section className="cs-topics-section" aria-labelledby="cs-topics-heading">
      <div className="cs-topics-heading-row">
        <h2 id="cs-topics-heading" className="cs-section-title">Topic Checklist</h2>
        <span id="cs-results-count" className="data-note">
          Showing {filteredTopics.length} of {totalTopicsCount} topics
        </span>
      </div>

      <div id="cs-topics-container" className="cs-topics-container" aria-live="polite">
        {filteredTopics.length === 0 ? (
          <div className="empty-state">
            No matching CS topics found for your filters. Try clearing filters or search keywords.
          </div>
        ) : (
          Array.from(categoriesMap.entries()).map(([groupName, topicsInCat]) => {
            const catCompleted = topicsInCat.filter((t) => csProgress[t.id]?.completed).length;
            const catTotal = topicsInCat.length;

            return (
              <div key={groupName} className="cs-category-group">
                <div className="cs-category-header">
                  <h3>{groupName}</h3>
                  <span className="cs-category-progress">
                    {catCompleted}/{catTotal} completed
                  </span>
                </div>

                <div className="cs-topics-list">
                  {topicsInCat.map((topic) => {
                    const p = csProgress[topic.id] || {};
                    const isCompleted = Boolean(p.completed);
                    const isBookmarked = Boolean(p.bookmarked);
                    const notes = p.notes || '';
                    const hasNotes = Boolean(notes.trim());
                    const isOpenNotes = openNotesDrawerId === topic.id;

                    const sm2Q = questionsList.find((q) => {
                      return (p.sm2Id && (q.id === p.sm2Id || q._id === p.sm2Id)) ||
                        (q.topic?.toLowerCase().trim() === topic.title.toLowerCase().trim());
                    });

                    const currentDraft = notesDrafts[topic.id] !== undefined
                      ? notesDrafts[topic.id]
                      : notes;

                    return (
                      <div
                        key={topic.id}
                        className={`cs-topic-card ${isCompleted ? 'is-completed' : ''}`}
                        id={`topic-card-${topic.id}`}
                      >
                        <div className="cs-topic-main">
                          <label className="cs-checkbox-wrap" title="Mark as completed">
                            <input
                              type="checkbox"
                              className="cs-topic-checkbox"
                              checked={isCompleted}
                              onChange={() => handleToggle(topic)}
                            />
                            <span className="cs-checkbox-custom"></span>
                          </label>

                          <div className="cs-topic-content">
                            <div className="cs-topic-title-row">
                              <h4 className={`cs-topic-title ${isCompleted ? 'is-crossed' : ''}`}>
                                {topic.title}
                                {topic.link && (
                                  <a
                                    href={topic.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      marginLeft: '8px',
                                      fontSize: '12px',
                                      color: 'var(--teal)',
                                      textDecoration: 'none'
                                    }}
                                    title="Open TakeUforward guide"
                                  >
                                    ↗
                                  </a>
                                )}
                              </h4>
                              <div className="cs-topic-tags">
                                <span className={`cs-subject-pill-tag ${topic.subject}`}>
                                  {topic.subject.toUpperCase()}
                                </span>
                                <span className={`pill ${topic.difficulty}`}>
                                  {topic.difficulty}
                                </span>
                                {topic.isHighFrequency && (
                                  <span className="cs-hot-badge" title="High Frequency Interview Question">
                                    🔥 Top Asked
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="cs-topic-desc">
                              <p>{topic.description}</p>
                              <div className="cs-takeaway">
                                <strong>Key Concept:</strong> {topic.keyTakeaways}
                              </div>
                            </div>
                          </div>

                          <div className="cs-topic-actions">
                            <button
                              type="button"
                              className={`cs-icon-btn bookmark-btn ${isBookmarked ? 'is-active' : ''}`}
                              onClick={() => handleBookmark(topic)}
                              title={isBookmarked ? 'Remove bookmark' : 'Bookmark this topic'}
                            >
                              {isBookmarked ? '★' : '☆'}
                            </button>
                            <button
                              type="button"
                              className={`cs-icon-btn notes-btn ${hasNotes ? 'has-notes' : ''} ${isOpenNotes ? 'is-active' : ''}`}
                              onClick={() => toggleNotesDrawer(topic.id, notes)}
                              title="Open revision notes"
                            >
                              📝{hasNotes && <span className="notes-dot"></span>}
                            </button>
                            {sm2Q ? (
                              <button
                                className="cs-sm2-badge in-queue"
                                type="button"
                                onClick={() => switchTab('questions')}
                                title={`Synced in Spaced Repetition (Interval: ${sm2Q.interval}d, Next: ${sm2Q.nextReviewDate})`}
                              >
                                🧠 In Loop ({sm2Q.interval || 1}d)
                              </button>
                            ) : (
                              <button
                                className="cs-sm2-badge add-queue"
                                type="button"
                                onClick={() => handleAddSm2(topic)}
                                title="Add to Spaced Repetition queue for adaptive review"
                              >
                                + Add to Loop
                              </button>
                            )}
                          </div>
                        </div>

                        <div
                          className={`cs-notes-drawer ${isOpenNotes ? 'is-open' : ''}`}
                          id={`cs-notes-${topic.id}`}
                          hidden={!isOpenNotes}
                        >
                          <div className="cs-notes-inner">
                            <label htmlFor={`notes-input-${topic.id}`}>
                              <strong>Revision Notes</strong> for <em>{topic.title}</em>:
                            </label>
                            <textarea
                              id={`notes-input-${topic.id}`}
                              value={currentDraft}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNotesDrafts((prev) => ({ ...prev, [topic.id]: val }));
                              }}
                              placeholder="Write key formulas, interview traps, or memory mnemonics..."
                            />
                            <div className="cs-notes-actions">
                              <button
                                type="button"
                                className="button slate-button cs-save-notes-btn"
                                onClick={() => handleSaveNotes(topic.id)}
                              >
                                Save Notes
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
