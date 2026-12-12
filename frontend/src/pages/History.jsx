import { useState } from 'react'
import { useStock } from '../context/StockStoreContext.js'
import { formatActivityMessage, formatActivityTime } from '../utils/activity.js'

function History() {
  const { activity } = useStock()
  const [visibleCount, setVisibleCount] = useState(10)
  const recentActivity = activity
    .filter((entry) => formatActivityMessage(entry))
    .sort((first, second) => second.createdAt - first.createdAt)
  const visibleActivity = recentActivity.slice(0, visibleCount)

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="page-overline">HOUSEHOLD ACTIVITY</p>
          <h1>History</h1>
          <p className="page-subtitle">A record of important household changes.</p>
        </div>
      </section>

      <section className="content-card history-card" aria-label="Stock activity">
        <div className="section-heading">
          <div>
            <h2>Recent activity</h2>
            <p>Recent changes made in your household.</p>
          </div>
        </div>
        <div className="history-list">
          {visibleActivity.map((entry) => (
            <article className="history-entry" key={entry.id}>
              <span className="history-entry-mark" aria-hidden="true">
                {entry.type === 'item-added' || entry.type === 'member-added' ? '+' :
                  entry.type === 'item-updated' || entry.type === 'admin-promoted' ? '↻' : '−'}
              </span>
              <div className="history-entry-copy">
                <p>{formatActivityMessage(entry)}</p>
                {entry.actorName && <span>By {entry.actorName}</span>}
              </div>
              <time className="history-entry-date" dateTime={new Date(entry.createdAt).toISOString()}>
                {formatActivityTime(entry.createdAt)}
              </time>
            </article>
          ))}
          {recentActivity.length === 0 && (
            <p className="empty-state">No household changes have been recorded yet.</p>
          )}
          {visibleCount < recentActivity.length && (
            <div className="history-load-more">
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setVisibleCount((count) => count + 10)}
              >
                Load More
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default History
