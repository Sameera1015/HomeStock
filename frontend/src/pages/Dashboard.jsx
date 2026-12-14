
import { Link } from 'react-router-dom'
import { useStock } from '../context/StockStoreContext.js'
import {
  formatActivityMessage,
  formatActivityTime,
} from '../utils/activity.js'
import { useCurrentUserProfile } from '../utils/userProfile.js'

function getExpiryStatus(expiryDate) {
  if (!expiryDate) return ''

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)

  if (Number.isNaN(expiry.getTime())) return ''
  if (expiry < today) return 'Expired'

  const nextSevenDays = new Date(today)
  nextSevenDays.setDate(today.getDate() + 7)

  if (expiry <= nextSevenDays) return 'Expiring Soon'

  return ''
}

function Dashboard() {
  const { items, activity, members } = useStock()
  const userProfile = useCurrentUserProfile()
  const userName = userProfile?.name || 'Household member'

  const categories = [...new Set(items.map((item) => item.category))]

  const categorySummary = categories
    .map((category) => ({
      name: category,
      count: items.filter((item) => item.category === category).length,
    }))
    .sort(
      (first, second) =>
        second.count - first.count ||
        first.name.localeCompare(second.name),
    )

  const recentItems = [...items].slice(0, 5)
  const recentActivity = activity.slice(0, 5)

  const maxCategoryCount = Math.max(
    1,
    ...categorySummary.map((category) => category.count),
  )

  const lowStockItems = items.filter(
    (item) => item.quantity <= (Number(item.minimumQuantity) || 0),
  )

  const expiredItems = items.filter(
    (item) => getExpiryStatus(item.expiryDate) === 'Expired',
  )

  const expiringSoonItems = items.filter(
    (item) => getExpiryStatus(item.expiryDate) === 'Expiring Soon',
  )

  const hasAlerts =
    lowStockItems.length > 0 ||
    expiredItems.length > 0 ||
    expiringSoonItems.length > 0

  return (
    <div className="page-stack dashboard-view">
      <section className="page-heading overview-heading">
        <div>
          <h1>Welcome, {userName}</h1>
          <p className="page-subtitle">
            A clear view of what your household has on hand.
          </p>
        </div>
      </section>

      <section className="summary-grid" aria-label="Household overview">
        <article className="summary-card">
          <span className="summary-icon summary-icon-green" aria-hidden="true">▪</span>
          <span className="summary-label">Stock items</span>
          <strong>{items.length}</strong>
          <span className="summary-note">items across your home</span>
        </article>

        <article className="summary-card">
          <span className="summary-icon summary-icon-amber" aria-hidden="true">♧</span>
          <span className="summary-label">Household members</span>
          <strong>{members.length}</strong>
          <span className="summary-note">people sharing your space</span>
        </article>

        <article className="summary-card">
          <span className="summary-icon summary-icon-blue" aria-hidden="true">◷</span>
          <span className="summary-label">Categories</span>
          <strong>{categories.length}</strong>
          <span className="summary-note">groups in your stock</span>
        </article>
      </section>

      <section className="content-card stock-alerts-card" aria-labelledby="stock-alerts-title">
        <div className="section-heading">
          <div>
            <h2 id="stock-alerts-title">Stock Alerts</h2>
            <p>Items that may need your attention.</p>
          </div>
          <Link className="text-link" to="/inventory">View stock</Link>
        </div>

        {hasAlerts ? (
          <div className="stock-alerts-list">
            {lowStockItems.map((item) => (
              <article className="stock-alert-row" key={`low-${item.id}`}>
                <div className="stock-alert-copy">
                  <strong>{item.name}</strong>
                  <span>
                    Current: {item.quantity} {item.unit} · Minimum: {item.minimumQuantity ?? 1} {item.unit}
                  </span>
                </div>
                <span className="stock-status stock-status-low">Low Stock</span>
              </article>
            ))}

            {expiredItems.map((item) => (
              <article className="stock-alert-row" key={`expired-${item.id}`}>
                <div className="stock-alert-copy">
                  <strong>{item.name}</strong>
                  <span>Expiry date: {new Date(item.expiryDate).toLocaleDateString('en-IN')}</span>
                </div>
                <span className="stock-status stock-status-expired">Expired</span>
              </article>
            ))}

            {expiringSoonItems.map((item) => (
              <article className="stock-alert-row" key={`soon-${item.id}`}>
                <div className="stock-alert-copy">
                  <strong>{item.name}</strong>
                  <span>Expiry date: {new Date(item.expiryDate).toLocaleDateString('en-IN')}</span>
                </div>
                <span className="stock-status stock-status-expiring">Expiring Soon</span>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            Everything looks good! No stock or expiry alerts right now.
          </p>
        )}
      </section>

      <section className="panel-section" aria-labelledby="quick-actions-title">
        <div className="section-heading">
          <div>
            <h2 id="quick-actions-title">Quick Actions</h2>
          </div>
        </div>

        <div className="quick-actions-grid">
          <Link className="quick-action-card" to="/add-item">
            <span className="quick-action-icon" aria-hidden="true">+</span>
            <span>Add Item</span>
          </Link>

          <Link className="quick-action-card" to="/inventory">
            <span className="quick-action-icon" aria-hidden="true">▪</span>
            <span>Manage Stock</span>
          </Link>

          <Link className="quick-action-card" to="/household">
            <span className="quick-action-icon" aria-hidden="true">♧</span>
            <span>Household</span>
          </Link>

          <Link className="quick-action-card" to="/history">
            <span className="quick-action-icon" aria-hidden="true">◷</span>
            <span>History</span>
          </Link>
        </div>
      </section>

      <section className="panel-section" aria-labelledby="recent-items-title">
        <div className="section-heading">
          <div>
            <h2 id="recent-items-title">Recently added items</h2>
            <p>Latest additions to your household stock.</p>
          </div>
          <Link className="text-link" to="/inventory">
            View stock <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="dashboard-item-grid">
          {recentItems.map((item) => (
            <article className="dashboard-item-card" key={item.id}>
              <span className="item-mark" aria-hidden="true">
                {item.name.slice(0, 1).toUpperCase()}
              </span>

              <div className="dashboard-item-copy">
                <strong>{item.name}</strong>
                <span>{item.category}</span>
                {item.description?.trim() && (
                  <span
                    className="dashboard-item-description"
                    title={item.description}
                  >
                    {item.description.trim()}
                  </span>
                )}
              </div>

              <span className="dashboard-item-quantity">
                {item.quantity} {item.unit}
              </span>
            </article>
          ))}

          {recentItems.length === 0 && (
            <p className="empty-state">
              Your stock is empty. Add your first item to get started.
            </p>
          )}
        </div>
      </section>

      <div className="dashboard-bottom-grid">
        <section className="content-card" aria-labelledby="category-summary-title">
          <div className="section-heading section-heading-compact">
            <div>
              <h2 id="category-summary-title">Stock by category</h2>
              <p>How your items are organized.</p>
            </div>
          </div>

          <div className="category-summary-list">
            {categorySummary.map((category) => (
              <div className="category-summary-row" key={category.name}>
                <div className="category-summary-label">
                  <span>{category.name}</span>
                  <strong>{category.count}</strong>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${category.name} items`}
                  aria-valuemin={0}
                  aria-valuemax={maxCategoryCount}
                  aria-valuenow={category.count}
                >
                  <span
                    style={{
                      width: `${(category.count / maxCategoryCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}

            {categorySummary.length === 0 && (
              <p className="empty-state">
                Categories will appear when you add items.
              </p>
            )}
          </div>
        </section>

        <section className="content-card" aria-labelledby="recent-activity-title">
          <div className="section-heading section-heading-compact">
            <div>
              <h2 id="recent-activity-title">Recent activity</h2>
              <p>Updates from your household.</p>
            </div>
            <Link className="icon-link" to="/history" aria-label="View history">
              →
            </Link>
          </div>

          <div className="activity-list">
            {recentActivity.map((entry) => (
              <article className="activity-entry" key={entry.id}>
                <span className="activity-indicator" aria-hidden="true" />
                <div className="activity-copy">
                  <p>{formatActivityMessage(entry)}</p>
                  <span>
                    {entry.actorName ? `By ${entry.actorName} · ` : ''}
                    {formatActivityTime(entry.createdAt)}
                  </span>
                </div>
              </article>
            ))}

            {recentActivity.length === 0 && (
              <p className="empty-state">No recent activity.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
