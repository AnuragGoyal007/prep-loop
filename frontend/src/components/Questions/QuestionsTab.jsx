import { useCallback, useEffect, useRef, useState } from 'react';
import AttemptForm from './AttemptForm';
import QuestionsTable from './QuestionsTable';

export default function QuestionsTab() {
  const [highlightedQuestion, setHighlightedQuestion] = useState(null);
  const highlightTimerRef = useRef(null);
  const seqRef = useRef(0);

  const handleQuestionConfirmed = useCallback((questionId, kind = 'saved') => {
    if (!questionId) return;
    const stableId = String(questionId);
    seqRef.current += 1;
    setHighlightedQuestion({
      id: stableId,
      kind,
      seq: seqRef.current
    });

    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedQuestion((prev) => (prev?.id === stableId ? null : prev));
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  return (
    <section id="questions" className="panel" role="tabpanel">
      <div className="section-intro">
        <p className="eyebrow">Spaced repetition tracker</p>
        <h1>Log the work. Let the interval grow.</h1>
        <p>Each attempt recalculates the next review using a simplified SM-2 schedule.</p>
      </div>

      <AttemptForm onQuestionConfirmed={handleQuestionConfirmed} />
      <QuestionsTable
        highlightedQuestion={highlightedQuestion}
        onQuestionConfirmed={handleQuestionConfirmed}
      />
    </section>
  );
}
