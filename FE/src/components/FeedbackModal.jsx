import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { scheduler } from '../utils/api';

export default function FeedbackModal() {
  const { feedbackModalOpen, closeFeedback, feedbackBookingId, loadScheduler } = useApp();
  const { showToast } = useToast();

  const [communication, setCommunication] = useState(3);
  const [problemSolving, setProblemSolving] = useState(3);
  const [codeQuality, setCodeQuality] = useState(3);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!feedbackModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackBookingId) return;

    setIsSubmitting(true);
    try {
      const res = await scheduler.submitFeedback(feedbackBookingId, {
        communication: Number(communication),
        problemSolving: Number(problemSolving),
        codeQuality: Number(codeQuality),
        comment: comment.trim()
      });

      if (res.success) {
        showToast('Feedback saved successfully.');
        closeFeedback();
        loadScheduler();
      } else {
        showToast(res.error || 'Failed to submit feedback.');
      }
    } catch {
      showToast('Error saving feedback.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      id="feedback-dialog"
      open
      style={{
        position: 'fixed',
        inset: 0,
        margin: 'auto',
        zIndex: 9999,
        border: 'none',
        background: 'transparent',
        padding: 0
      }}
    >
      <div className="modal-backdrop" onClick={closeFeedback}></div>
      <form id="feedback-form" className="dialog-content" onSubmit={handleSubmit} style={{ position: 'relative', zIndex: 1 }}>
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">Session reflection</p>
            <h2 id="feedback-title">Add feedback</h2>
          </div>
          <button className="icon-button" type="button" onClick={closeFeedback} aria-label="Close feedback dialog">
            &times;
          </button>
        </div>

        <div className="sliders">
          <label>
            Communication <output>{communication}</output>
            <input
              name="communication"
              type="range"
              min="1"
              max="5"
              value={communication}
              onChange={(e) => setCommunication(Number(e.target.value))}
            />
          </label>
          <label>
            Problem-solving <output>{problemSolving}</output>
            <input
              name="problemSolving"
              type="range"
              min="1"
              max="5"
              value={problemSolving}
              onChange={(e) => setProblemSolving(Number(e.target.value))}
            />
          </label>
          <label>
            Code quality <output>{codeQuality}</output>
            <input
              name="codeQuality"
              type="range"
              min="1"
              max="5"
              value={codeQuality}
              onChange={(e) => setCodeQuality(Number(e.target.value))}
            />
          </label>
        </div>

        <label>
          Comment <span className="optional">optional</span>
          <textarea
            name="comment"
            maxLength="500"
            placeholder="What went well? What could improve?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          ></textarea>
        </label>

        <div className="dialog-actions">
          <button type="button" className="button secondary-button" onClick={closeFeedback}>
            Cancel
          </button>
          <button type="submit" className="button slate-button" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save feedback'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
