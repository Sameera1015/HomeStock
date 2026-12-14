import { useEffect, useRef, useState } from 'react'
import { formatActivityMessage, formatActivityTime } from '../utils/activity.js'
import { ApiError, getHistoryApi } from '../utils/api.js'
import { useToast } from '../context/ToastContext.js'

function normalizeHistoryEntry(entry) {
  const types = {
    Added: 'item-added',
    Updated: 'item-updated',
    Deleted: 'item-deleted',
  }

  return {
    id: entry._id || entry.id,
    type: types[entry.action] || '',
    itemName: entry.itemName,
    actorName: entry.user?.name || '',
    createdAt: new Date(entry.createdAt).getTime(),
  }
}

function History() {
  const { showToast } = useToast()
  const showToastRef = useRef(showToast)
  const [activity, setActivity] = useState([])
  const [visibleCount, setVisibleCount] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadHistory() {
      try {
        const response = await getHistoryApi()
        if (ignore) return
        setActivity((response?.history || []).map(normalizeHistoryEntry))
      } catch (requestError) {
        if (ignore) return
        if (requestError instanceof ApiError && requestError.status === 404) {
          setActivity([])
        } else {
          const message = requestError?.message || 'Could not load household history.'
          setError(message)
          showToastRef.current(message, 'error')
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadHistory()
    return () => {
      ignore = true
    }
  }, [])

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
          {loading && <p className="empty-state">Loading household history...</p>}
          {error && <p className="field-error" role="alert">{error}</p>}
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
          {!loading && !error && recentActivity.length === 0 && (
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
