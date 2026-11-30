import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

export default function LeetCodeCard() {
  const { currentUser, updateProfile, theme } = useApp();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [activeHandle, setActiveHandle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (currentUser?.leetcode) {
      setUsername(currentUser.leetcode);
      setActiveHandle(currentUser.leetcode);
    }
  }, [currentUser]);

  const handleRefresh = async (e) => {
    e.preventDefault();
    const clean = username.trim();
    if (!clean) {
      showToast('Please enter a LeetCode username.');
      return;
    }

    setLoading(true);
    setError(null);
    setActiveHandle(clean);

    if (currentUser && currentUser.leetcode !== clean) {
      await updateProfile({ leetcode: clean });
    }

    setTimeout(() => {
      setLoading(false);
      showToast(`Updated LeetCode stats for ${clean}`);
    }, 600);
  };

  const cardTheme = theme === 'dark' ? 'dark' : 'light';
  const cardUrl = activeHandle
    ? `https://leetcard.jacoblin.cool/${encodeURIComponent(activeHandle)}?theme=${cardTheme}&font=IBM%20Plex%20Sans&ext=heatmap`
    : null;

  return (
    <section className="card platform-card leetcode-card" aria-labelledby="leetcode-title">
      <div className="card-heading">
        <div>
          <p className="eyebrow">LeetCode API</p>
          <h2 id="leetcode-title">LeetCode Progress</h2>
        </div>
        <span id="leetcode-updated" className="data-note">
          {activeHandle ? `@${activeHandle}` : 'not connected'}
        </span>
      </div>

      <form id="leetcode-form" className="platform-form leetcode-form" onSubmit={handleRefresh}>
        <label htmlFor="leetcode-username">
          LeetCode username
          <input
            id="leetcode-username"
            name="username"
            type="text"
            maxLength="60"
            autoComplete="off"
            placeholder="e.g. leetcode"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <button id="leetcode-refresh" className="button slate-button" type="submit" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh card'}
        </button>
      </form>

      <div id="leetcode-status" className="leetcode-status" aria-live="polite" style={{ marginTop: '14px', minHeight: '120px' }}>
        {activeHandle ? (
          <div className="leetcard-display" style={{ overflow: 'hidden', borderRadius: '12px', border: '1px solid var(--line)' }}>
            <img
              src={cardUrl}
              alt={`LeetCode stats for ${activeHandle}`}
              style={{ width: '100%', height: 'auto', display: 'block' }}
              onError={() => setError('Unable to load LeetCode card image.')}
            />
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '24px 16px' }}>
            Enter your LeetCode username above to display your verified problem breakdown and ranking.
          </div>
        )}
        {error && <div className="data-note" style={{ color: 'var(--red)', marginTop: '8px' }}>{error}</div>}
      </div>
    </section>
  );
}
