export default function CsToolbar({
  subject,
  setSubject,
  status,
  setStatus,
  difficulty,
  setDifficulty,
  searchQuery,
  setSearchQuery,
  counts
}) {
  return (
    <section className="card cs-toolbar-card">
      <div className="cs-toolbar-top">
        <div className="cs-subject-pills" role="tablist" aria-label="Subject filter tabs">
          <button
            type="button"
            className={`cs-tab ${subject === 'all' ? 'is-active' : ''}`}
            onClick={() => setSubject('all')}
          >
            All Sheets <span className="cs-tab-count" id="count-all">{counts.all}</span>
          </button>
          <button
            type="button"
            className={`cs-tab ${subject === 'os' ? 'is-active' : ''}`}
            onClick={() => setSubject('os')}
          >
            Operating Systems <span className="cs-tab-count" id="count-os">{counts.os}</span>
          </button>
          <button
            type="button"
            className={`cs-tab ${subject === 'dbms' ? 'is-active' : ''}`}
            onClick={() => setSubject('dbms')}
          >
            DBMS <span className="cs-tab-count" id="count-dbms">{counts.dbms}</span>
          </button>
          <button
            type="button"
            className={`cs-tab ${subject === 'cn' ? 'is-active' : ''}`}
            onClick={() => setSubject('cn')}
          >
            Computer Networks <span className="cs-tab-count" id="count-cn">{counts.cn}</span>
          </button>
        </div>

        <div className="cs-search-box">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            id="cs-search-input"
            type="search"
            placeholder="Search concepts, algorithms, questions..."
            aria-label="Search CS topics"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="cs-toolbar-bottom">
        <div className="cs-status-filters" role="group" aria-label="Status filter chips">
          <span className="filter-label">Filter:</span>
          <button
            type="button"
            className={`filter-chip ${status === 'all' ? 'is-active' : ''}`}
            onClick={() => setStatus('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`filter-chip ${status === 'pending' ? 'is-active' : ''}`}
            onClick={() => setStatus('pending')}
          >
            Pending
          </button>
          <button
            type="button"
            className={`filter-chip ${status === 'completed' ? 'is-active' : ''}`}
            onClick={() => setStatus('completed')}
          >
            Completed
          </button>
          <button
            type="button"
            className={`filter-chip ${status === 'bookmarked' ? 'is-active' : ''}`}
            onClick={() => setStatus('bookmarked')}
          >
            ★ Bookmarked
          </button>
          <button
            type="button"
            className={`filter-chip hot-chip ${status === 'top-asked' ? 'is-active' : ''}`}
            onClick={() => setStatus('top-asked')}
          >
            🔥 Top Asked
          </button>
        </div>

        <div className="cs-difficulty-filters">
          <label htmlFor="cs-difficulty-select">
            Difficulty:
            <select
              id="cs-difficulty-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="all">All levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
