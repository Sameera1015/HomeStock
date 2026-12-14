
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { demoCategories } from '../data/demoInventory.js'
import { useStock } from '../context/StockStoreContext.js'
import { useToast } from '../context/ToastContext.js'

function getStockStatus(item) {
  return item.quantity <= (Number(item.minimumQuantity) || 0)
    ? 'Low Stock'
    : 'In Stock'
}

function getExpiryStatus(expiryDate) {
  if (!expiryDate) return 'Not specified'

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expiry = new Date(expiryDate)
  expiry.setHours(0, 0, 0, 0)

  if (Number.isNaN(expiry.getTime())) return 'Not specified'
  if (expiry < today) return 'Expired'

  const nextSevenDays = new Date(today)
  nextSevenDays.setDate(today.getDate() + 7)

  if (expiry <= nextSevenDays) return 'Expiring Soon'

  return 'Not specified'
}

function formatExpiryDate(expiryDate) {
  if (!expiryDate) return 'Not specified'

  const date = new Date(expiryDate)
  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function Stock() {
  const { items, removeItem, adjustQuantity } = useStock()
  const { showToast } = useToast()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')

  const categories = [...new Set([
    ...demoCategories,
    ...items.map((item) => item.category),
  ])]

  const visibleItems = useMemo(() => {
    const searchTerm = search.trim().toLowerCase()

    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm)

      const matchesCategory =
        category === 'All categories' || item.category === category

      return matchesSearch && matchesCategory
    })
  }, [items, search, category])

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="page-overline">HOUSEHOLD STOCK</p>
          <h1>Stock</h1>
          <p className="page-subtitle">
            Everything your household has on hand.
          </p>
        </div>

        <Link className="button button-primary" to="/add-item">
          <span aria-hidden="true">+</span> Add item
        </Link>
      </section>

      <section className="content-card inventory-card" aria-label="Stock items">
        <div className="inventory-toolbar">
          <label className="search-field">
            <span className="visually-hidden">Search stock</span>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search items"
            />
          </label>

          <label className="filter-field">
            <span className="visually-hidden">Filter by category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>All categories</option>
              {categories.map((itemCategory) => (
                <option key={itemCategory}>{itemCategory}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-scroll">
          <table className="data-table inventory-table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Category</th>
                <th scope="col">Quantity</th>
                <th scope="col">Minimum</th>
                <th scope="col">Expiry Date</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleItems.map((item) => {
                const stockStatus = getStockStatus(item)
                const expiryStatus = getExpiryStatus(item.expiryDate)

                return (
                  <tr key={item.id}>
                    <td data-label="Item">
                      <div className="stock-item-details">
                        <strong>{item.name}</strong>
                        {item.description?.trim() && (
                          <span
                            className="stock-item-description"
                            title={item.description}
                          >
                            {item.description.trim()}
                          </span>
                        )}
                      </div>
                    </td>

                    <td data-label="Category">
                      <span className="category-chip">{item.category}</span>
                    </td>

                    <td data-label="Quantity">
                      <div className="quantity-control">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          disabled={item.quantity <= 0}
                          onClick={async () => {
                            const adjusted = await adjustQuantity(item.id, -1)
                            if (!adjusted) showToast('Quantity could not be updated.', 'error')
                          }}
                        >
                          −
                        </button>
                        <strong>{item.quantity}</strong>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={async () => {
                            const adjusted = await adjustQuantity(item.id, 1)
                            if (!adjusted) showToast('Quantity could not be updated.', 'error')
                          }}
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td data-label="Minimum">
                      {item.minimumQuantity ?? 1} {item.unit}
                    </td>

                    <td data-label="Expiry Date">
                      <div className="stock-expiry-details">
                        <span>{formatExpiryDate(item.expiryDate)}</span>
                        {expiryStatus !== 'Not specified' && (
                          <span className={`stock-status stock-status-${expiryStatus === 'Expired' ? 'expired' : 'expiring'}`}>
                            {expiryStatus}
                          </span>
                        )}
                      </div>
                    </td>

                    <td data-label="Status">
                      <span className={`stock-status ${stockStatus === 'Low Stock' ? 'stock-status-low' : 'stock-status-good'}`}>
                        {stockStatus}
                      </span>
                    </td>

                    <td className="table-actions">
                      <Link
                        className="row-action"
                        to={`/edit-item/${item.id}`}
                        aria-label={`Edit ${item.name}`}
                      >
                        Edit
                      </Link>

                      <button
                        className="row-action row-action-danger"
                        type="button"
                        onClick={async () => {
                          const removedItem = await removeItem(item.id)

                          if (removedItem) {
                            showToast(
                              `${removedItem.name} was removed from stock.`,
                              'success',
                            )
                          } else {
                            showToast(
                              'This stock item could not be removed.',
                              'error',
                            )
                          }
                        }}
                        aria-label={`Delete ${item.name}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}

              {visibleItems.length === 0 && (
                <tr>
                  <td className="inventory-empty" colSpan="7">
                    No stock items match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="inventory-count">
          Showing {visibleItems.length} of {items.length} items
        </p>
      </section>
    </div>
  )
}

export default Stock
