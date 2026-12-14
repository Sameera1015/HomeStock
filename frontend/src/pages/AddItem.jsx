
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { demoCategories } from '../data/demoInventory.js'
import { useStock } from '../context/StockStoreContext.js'
import { useToast } from '../context/ToastContext.js'

const emptyValues = {
  name: '',
  category: '',
  quantity: '',
  unit: '',
  minimumQuantity: '1',
  expiryDate: '',
  description: '',
}

const unitOptions = [
  'Pieces',
  'Kg',
  'Grams (g)',
  'Litres (L)',
  'Millilitres (ml)',
  'Bottles',
  'Boxes',
  'Bags',
  'Packs',
  'Tubes',
  'Rolls',
]

function AddItem() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const { items, addItem, updateItem } = useStock()
  const { showToast } = useToast()

  const existingItem = itemId ? items.find((item) => item.id === itemId) : null

  const categoryOptions = existingItem?.category && !demoCategories.includes(existingItem.category)
    ? [...demoCategories, existingItem.category]
    : demoCategories

  const existingUnit = existingItem?.unit

  const existingUnitHasOption = existingUnit && unitOptions.some(
    (unit) => unit.toLowerCase() === existingUnit.toLowerCase(),
  )

  const [values, setValues] = useState(() => {
    if (!itemId || !existingItem) return emptyValues

    return {
      name: existingItem.name,
      category: existingItem.category,
      quantity: String(existingItem.quantity),
      unit: existingItem.unit,
      minimumQuantity: String(existingItem.minimumQuantity ?? 1),
      expiryDate: existingItem.expiryDate
        ? new Date(existingItem.expiryDate).toISOString().slice(0, 10)
        : '',
      description: existingItem.description || '',
    }
  })

  const [errors, setErrors] = useState({})
  const [itemMissing] = useState(Boolean(itemId && !existingItem))

  function validate(formValues) {
    const nextErrors = {}

    if (!formValues.name.trim()) nextErrors.name = 'Enter an item name.'
    if (!formValues.category) nextErrors.category = 'Choose a category.'

    if (!formValues.quantity) {
      nextErrors.quantity = 'Enter a quantity.'
    } else if (
      !Number.isFinite(Number(formValues.quantity)) ||
      Number(formValues.quantity) <= 0
    ) {
      nextErrors.quantity = 'Quantity must be greater than zero.'
    }

    if (!formValues.unit.trim()) nextErrors.unit = 'Enter a unit.'

    if (
      formValues.minimumQuantity === '' ||
      !Number.isFinite(Number(formValues.minimumQuantity)) ||
      Number(formValues.minimumQuantity) < 0
    ) {
      nextErrors.minimumQuantity = 'Enter a valid minimum quantity.'
    }

    return nextErrors
  }

  function handleChange(event) {
    const { name, value } = event.target
    const updatedValues = { ...values, [name]: value }

    setValues(updatedValues)

    if (Object.keys(errors).length > 0) {
      setErrors(validate(updatedValues))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    const itemData = {
      name: values.name.trim(),
      category: values.category,
      quantity: Number(values.quantity),
      unit: values.unit.trim(),
      minimumQuantity: Number(values.minimumQuantity),
      expiryDate: values.expiryDate || null,
      description: values.description.trim(),
    }

    if (itemId) {
      const updatedItem = await updateItem(itemId, itemData)

      if (!updatedItem) {
        showToast('This stock item could not be updated.', 'error')
        return
      }

      showToast(`${updatedItem.name} was updated.`, 'success')
    } else {
      const addedItem = await addItem(itemData)
      if (!addedItem) {
        showToast('This stock item could not be added.', 'error')
        return
      }
      showToast(`${addedItem.name} was added to stock.`, 'success')
    }

    navigate('/inventory')
  }

  if (itemMissing) {
    return (
      <section className="content-card page-not-found">
        <h1>Item not found</h1>
        <p className="page-subtitle">This stock item is unavailable.</p>
        <Link className="text-link" to="/inventory">Return to stock</Link>
      </section>
    )
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="page-overline">HOUSEHOLD STOCK</p>
          <h1>{itemId ? 'Edit Item' : 'Add Item'}</h1>
          <p className="page-subtitle">
            {itemId ? 'Update the details for this item.' : 'Add something to your shared stock.'}
          </p>
        </div>
      </section>

      <section className="content-card item-form-card">
        <form className="item-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="item-name">Item name</label>
            <input
              id="item-name"
              name="name"
              value={values.name}
              onChange={handleChange}
              placeholder="e.g. Brown rice"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'item-name-error' : undefined}
            />
            {errors.name && (
              <span className="field-error" id="item-name-error">{errors.name}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="item-category">Category</label>
            <select
              id="item-category"
              name="category"
              value={values.category}
              onChange={handleChange}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'item-category-error' : undefined}
            >
              <option value="">Select a category</option>
              {categoryOptions.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            {errors.category && (
              <span className="field-error" id="item-category-error">{errors.category}</span>
            )}
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="item-quantity">Quantity</label>
              <input
                id="item-quantity"
                name="quantity"
                type="number"
                min="0.01"
                step="any"
                value={values.quantity}
                onChange={handleChange}
                placeholder="1"
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={errors.quantity ? 'item-quantity-error' : undefined}
              />
              {errors.quantity && (
                <span className="field-error" id="item-quantity-error">{errors.quantity}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="item-unit">Unit</label>
              <select
                id="item-unit"
                name="unit"
                value={values.unit}
                onChange={handleChange}
                aria-invalid={Boolean(errors.unit)}
                aria-describedby={errors.unit ? 'item-unit-error' : undefined}
              >
                <option value="">Select a unit</option>
                {unitOptions.map((unit) => (
                  <option
                    key={unit}
                    value={existingUnit?.toLowerCase() === unit.toLowerCase() ? existingUnit : unit}
                  >
                    {unit}
                  </option>
                ))}
                {existingUnit && !existingUnitHasOption && (
                  <option value={existingUnit}>{existingUnit}</option>
                )}
              </select>
              {errors.unit && (
                <span className="field-error" id="item-unit-error">{errors.unit}</span>
              )}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="item-minimum-quantity">Minimum Quantity</label>
              <input
                id="item-minimum-quantity"
                name="minimumQuantity"
                type="number"
                min="0"
                step="any"
                value={values.minimumQuantity}
                onChange={handleChange}
                placeholder="1"
                aria-invalid={Boolean(errors.minimumQuantity)}
                aria-describedby={errors.minimumQuantity ? 'item-minimum-error' : undefined}
              />
              {errors.minimumQuantity && (
                <span className="field-error" id="item-minimum-error">
                  {errors.minimumQuantity}
                </span>
              )}
              <span className="field-hint">Alert when stock reaches this quantity or below.</span>
            </div>

            <div className="form-field">
              <label htmlFor="item-expiry-date">
                Expiry Date <span className="optional-label">Optional</span>
              </label>
              <input
                id="item-expiry-date"
                name="expiryDate"
                type="date"
                value={values.expiryDate}
                onChange={handleChange}
              />
              <span className="field-hint">Leave empty if the item has no expiry date.</span>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="item-description">
              Description <span className="optional-label">Optional</span>
            </label>
            <textarea
              id="item-description"
              name="description"
              value={values.description}
              onChange={handleChange}
              placeholder="Add a note about this item"
              rows="4"
            />
          </div>

          <div className="form-actions">
            <Link className="button button-secondary" to="/inventory">Cancel</Link>
            <button className="button button-primary" type="submit">
              {itemId ? 'Save changes' : 'Add to stock'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AddItem
