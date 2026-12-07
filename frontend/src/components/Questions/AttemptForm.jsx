import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { questions } from '../../utils/api';
import { STRIVER_SDE_SHEET } from '../../data/striverSdeSheet';
import { getTopicsBySubject } from '../../data/csSheetsData';
import { newQuestion, recalculate, today } from '../../utils/sm2';

export default function AttemptForm({ onQuestionConfirmed }) {
  const { questionsList, setQuestionsList } = useApp();
  const { showToast } = useToast();

  const [tag, setTag] = useState('');
  const [manualTopic, setManualTopic] = useState('');
  const [dsaTopic, setDsaTopic] = useState('');
  const [dsaProblem, setDsaProblem] = useState('');
  const [coreTopic, setCoreTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [timeTaken, setTimeTaken] = useState('');
  const [outcome, setOutcome] = useState('solved');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDsa = tag === 'DSA';
  const isCore = ['DBMS', 'CN', 'OS'].includes(tag);

  // Available problems for selected SDE Sheet topic
  const availableDsaProblems = useMemo(() => {
    if (!dsaTopic) return [];
    const found = STRIVER_SDE_SHEET.find((t) => t.topic === dsaTopic);
    return found ? found.problems : [];
  }, [dsaTopic]);

  // Available Core CS topics for selected tag
  const availableCoreTopics = useMemo(() => {
    if (!isCore) return [];
    return getTopicsBySubject(tag.toLowerCase());
  }, [tag, isCore]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let resolvedTopic = '';
    if (isDsa) {
      if (!dsaProblem) {
        showToast('Please select a problem from the SDE sheet.');
        return;
      }
      resolvedTopic = dsaProblem;
    } else if (isCore) {
      if (!coreTopic) {
        showToast('Please select a Core CS question.');
        return;
      }
      resolvedTopic = coreTopic;
    } else {
      if (!manualTopic.trim()) {
        showToast('Please enter a topic name.');
        return;
      }
      resolvedTopic = manualTopic.trim();
    }

    if (!timeTaken || Number(timeTaken) < 0) {
      showToast('Please enter a valid time in minutes.');
      return;
    }

    setIsSubmitting(true);
    const isCorrect = outcome === 'solved';
    const parsedTime = Number(timeTaken) || 0;

    // Check if this topic already exists in questions list for updates
    const existing = questionsList.find(
      (q) => q.topic.toLowerCase() === resolvedTopic.toLowerCase()
    );

    let payload;
    if (existing) {
      payload = recalculate(existing, isCorrect, parsedTime, today());
    } else {
      payload = newQuestion({
        topic: resolvedTopic,
        tag: tag || 'DSA',
        difficulty,
        correct: isCorrect,
        timeTaken: parsedTime
      });
    }

    try {
      const attempt = {
        topic: payload.topic,
        tag: payload.tag,
        difficulty: payload.difficulty,
        outcome,
        timeTaken: parsedTime,
        repetition: payload.repetition,
        interval: payload.interval,
        easeFactor: payload.easeFactor,
        nextReviewDate: payload.nextReviewDate
      };
      const res = existing
        ? await questions.update(existing._id || existing.id, attempt)
        : await questions.add(attempt);

      if (res.success && res.data) {
        const savedQ = {
          ...res.data,
          id: String(res.data._id || res.data.id),
          _id: String(res.data._id || res.data.id)
        };

        setQuestionsList((prev) => {
          const index = prev.findIndex((q) => String(q.id || q._id) === savedQ.id);
          if (index >= 0) {
            const next = [...prev];
            next[index] = savedQ;
            return next;
          }
          return [savedQ, ...prev];
        });

        onQuestionConfirmed?.(savedQ.id, existing ? 'reviewed' : 'saved');
        showToast(`Saved attempt for "${resolvedTopic}"! Next review in ${payload.interval}d.`);

        // Reset form inputs
        setManualTopic('');
        setDsaTopic('');
        setDsaProblem('');
        setCoreTopic('');
        setTimeTaken('');
      } else {
        showToast(res.error || 'Failed to save question attempt.');
      }
    } catch {
      showToast('Error saving attempt.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card form-card" aria-labelledby="attempt-title">
      <div className="card-heading">
        <h2 id="attempt-title">Log a question attempt</h2>
        <span className="data-note">updates matching topics in-place</span>
      </div>

      <form id="question-form" className="form-grid" onSubmit={handleSubmit}>
        <label>
          Subject tag
          <select
            name="tag"
            value={tag}
            onChange={(e) => {
              setTag(e.target.value);
              setDsaTopic('');
              setDsaProblem('');
              setCoreTopic('');
            }}
          >
            <option value="">Custom topic (no tag)</option>
            <option value="DSA">DSA (Striver SDE Sheet)</option>
            <option value="DBMS">DBMS (Core CS)</option>
            <option value="CN">CN (Computer Networks)</option>
            <option value="OS">OS (Operating Systems)</option>
          </select>
        </label>

        {!tag && (
          <label>
            Topic
            <input
              name="topic"
              type="text"
              maxLength="120"
              placeholder="e.g. ACID properties, Dijkstra's algorithm"
              value={manualTopic}
              onChange={(e) => setManualTopic(e.target.value)}
              required={!tag}
            />
          </label>
        )}

        {isDsa && (
          <>
            <label>
              SDE Sheet topic
              <select
                name="dsaTopic"
                value={dsaTopic}
                onChange={(e) => {
                  setDsaTopic(e.target.value);
                  setDsaProblem('');
                }}
                required={isDsa}
              >
                <option value="">Choose a topic</option>
                {STRIVER_SDE_SHEET.map((item) => (
                  <option key={item.topic} value={item.topic}>
                    {item.topic}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Problem
              <select
                name="dsaProblem"
                value={dsaProblem}
                onChange={(e) => setDsaProblem(e.target.value)}
                disabled={!dsaTopic}
                required={isDsa}
              >
                <option value="">{dsaTopic ? 'Choose a problem' : 'Choose a topic first'}</option>
                {availableDsaProblems.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {isCore && (
          <label>
            Core CS question
            <select
              name="coreTopic"
              value={coreTopic}
              onChange={(e) => setCoreTopic(e.target.value)}
              required={isCore}
            >
              <option value="">Choose a {tag} topic</option>
              {availableCoreTopics.map((t) => (
                <option key={t.id} value={t.title}>
                  {t.title} ({t.difficulty})
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Difficulty
          <select
            name="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <label>
          Time taken <span className="unit">minutes</span>
          <input
            name="timeTaken"
            type="number"
            min="0"
            max="9999"
            required
            placeholder="25"
            value={timeTaken}
            onChange={(e) => setTimeTaken(e.target.value)}
          />
        </label>

        <fieldset>
          <legend>Outcome</legend>
          <label className="radio-label">
            <input
              type="radio"
              name="outcome"
              value="solved"
              checked={outcome === 'solved'}
              onChange={() => setOutcome('solved')}
            />{' '}
            Solved
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="outcome"
              value="missed"
              checked={outcome === 'missed'}
              onChange={() => setOutcome('missed')}
            />{' '}
            Missed
          </label>
        </fieldset>

        <div className="form-submit">
          <button className="button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save attempt'}
          </button>
        </div>
      </form>
    </section>
  );
}
