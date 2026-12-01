import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { today, addDays } from '../../utils/sm2';
import { DAYS } from '../../utils/scheduler';

export default function ProfileHorizonCard() {
  const { currentUser, questionsList, switchTab, setProfileModalOpen } = useApp();

  const todayStr = today();

  // Calculate 7-day review horizon
  const horizon = useMemo(() => {
    const daysData = [];
    const todayDate = new Date();

    for (let i = 0; i < 7; i++) {
      const dateStr = addDays(todayStr, i);
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() + i);
      const dayName = DAYS[(d.getDay() + 6) % 7]; // Mon = 0, Sun = 6

      const count = questionsList.filter((q) => {
        if (!q.nextReviewDate) return false;
        const qDate = String(q.nextReviewDate).split('T')[0];
        if (i === 0) {
          // Today includes overdue
          return qDate <= dateStr;
        }
        return qDate === dateStr;
      }).length;

      daysData.push({
        dayName,
        dateStr,
        count,
        isToday: i === 0
      });
    }

    const maxCount = Math.max(1, ...daysData.map((d) => d.count));
    return { daysData, maxCount };
  }, [questionsList, todayStr]);

  const dueTodayCount = questionsList.filter((q) => {
    if (!q.nextReviewDate) return false;
    const qDate = String(q.nextReviewDate).split('T')[0];
    return qDate <= todayStr;
  }).length;

  const totalTimeMinutes = useMemo(() => {
    return questionsList.reduce((acc, q) => acc + (Number(q.timeTaken) || 0), 0);
  }, [questionsList]);

  const avgEase = useMemo(() => {
    if (questionsList.length === 0) return '2.50';
    const sum = questionsList.reduce((acc, q) => acc + (Number(q.easeFactor) || 2.5), 0);
    return (sum / questionsList.length).toFixed(2);
  }, [questionsList]);

  const userInitial = currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="profile-container">
      <div className="profile-top">
        <div className="profile-identity-col">
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="profile-avatar profile-avatar-large"
            style={{
              backgroundImage: currentUser?.avatar ? `url(${currentUser.avatar})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              cursor: 'pointer'
            }}
            onClick={() => setProfileModalOpen(true)}
            title="Click to edit profile"
          >
            {!currentUser?.avatar && userInitial}
          </motion.div>
          <div className="profile-titles">
            <div className="profile-name-row">
              <h3 id="profile-title">{currentUser?.name || 'Fellow Engineer'}</h3>
              <motion.button
                type="button"
                className="edit-profile-btn"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setProfileModalOpen(true)}
                title="Edit profile information"
              >
                ✎ Edit profile
              </motion.button>
            </div>
            <p className="profile-role">
              {[currentUser?.university, currentUser?.course, currentUser?.year].filter(Boolean).join(' • ') || 'Computer Science • Interview Prep'}
            </p>
          </div>
        </div>

        <div className="profile-metrics-group">
          <motion.div
            className="profile-stat-box"
            whileHover={{ y: -2 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <span className="profile-stat-value">{questionsList.length}</span>
            <span className="profile-stat-label">Logged</span>
          </motion.div>
          <motion.div
            className="profile-stat-box"
            whileHover={{ y: -2 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <span className="profile-stat-value">{totalTimeMinutes}m</span>
            <span className="profile-stat-label">Time Spent</span>
          </motion.div>
          <motion.div
            className="profile-stat-box"
            whileHover={{ y: -2 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            <span className="profile-stat-value">{avgEase}</span>
            <span className="profile-stat-label">Avg Ease</span>
          </motion.div>
        </div>
      </div>

      <div className="profile-bottom-horizon">
        <div className="horizon-heading-row">
          <div>
            <p className="eyebrow">SM-2 Spaced Repetition</p>
            <h4>7-Day Review Horizon</h4>
          </div>
          <div className="horizon-action-col">
            <span className="due-tag-pill">
              {dueTodayCount} {dueTodayCount === 1 ? 'question' : 'questions'} due today
            </span>
            {dueTodayCount > 0 && (
              <motion.button
                type="button"
                className="button slate-button"
                style={{ padding: '6px 14px', fontSize: '13px' }}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => switchTab('questions')}
              >
                Review Now &rarr;
              </motion.button>
            )}
          </div>
        </div>

        <div className="horizon-bars-wrapper">
          {horizon.daysData.map((d, index) => {
            const heightPct = Math.max(12, Math.round((d.count / horizon.maxCount) * 100));
            return (
              <div key={d.dateStr || index} className={`horizon-bar-col ${d.isToday ? 'is-today' : ''}`}>
                <span className="bar-count-label">{d.count > 0 ? d.count : ''}</span>
                <div className="horizon-bar-track">
                  <motion.div
                    className={`horizon-bar-fill ${d.isToday ? 'fill-today' : ''} ${d.count === 0 ? 'is-zero' : ''}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 24,
                      delay: index * 0.04
                    }}
                    style={{ height: `${heightPct}%`, transformOrigin: 'bottom' }}
                    title={`${d.dayName} (${d.dateStr}): ${d.count} questions`}
                  />
                </div>
                <span className="bar-day-label">{d.dayName}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
