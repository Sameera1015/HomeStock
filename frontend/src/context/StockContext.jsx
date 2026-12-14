import { useCallback, useEffect, useMemo, useState } from 'react'
import { StockStoreContext } from './StockStoreContext.js'
import {
  ApiError,
  addInventoryItemApi,
  getInventoryItemsApi,
  getMyHouseholdApi,
  removeInventoryItemApi,
  updateInventoryItemApi,
} from '../utils/api.js'
import { getCurrentUserProfile } from '../utils/userProfile.js'

function normalizeInventoryItem(item) {
  return {
    ...item,
    id: item._id || item.id,
  }
}

function normalizeMember(member) {
  const user = member.user || {}
  const name = user.name || 'Household member'
  const email = user.email || ''
  return {
    id: user._id || user.id || '',
    name,
    email,
    role: member.role,
    initials: name.split(/[\s._-]+/).filter(Boolean).slice(0, 2)
      .map((part) => part[0].toUpperCase()).join('') || 'HM',
    color: 'green',
  }
}

export function StockProvider({ children }) {
  const [items, setItems] = useState([])
  const [activity, setActivity] = useState([])
  const [members, setMembers] = useState([])

  const refreshStock = useCallback(async () => {
    try {
      const householdResponse = await getMyHouseholdApi()
      const household = householdResponse?.household
      setMembers((household?.members || []).map(normalizeMember))

      const inventoryResponse = await getInventoryItemsApi()
      setItems((inventoryResponse?.items || []).map(normalizeInventoryItem))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setItems([])
        setMembers([])
      } else {
        setItems([])
      }
    }
  }, [])

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => refreshStock(), 0)
    const handleRefresh = () => refreshStock()
    const pollingTimer = window.setInterval(() => refreshStock(), 3000)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshStock()
    }
    window.addEventListener('homestock:inventory-changed', handleRefresh)
    window.addEventListener('focus', handleRefresh)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.clearTimeout(initialRefresh)
      window.clearInterval(pollingTimer)
      window.removeEventListener('homestock:inventory-changed', handleRefresh)
      window.removeEventListener('focus', handleRefresh)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [refreshStock])

  const recordActivity = useCallback((type, { itemName = '', memberName = '', quantity = null, unit = '' }) => {
    const createdAt = Date.now()
    setActivity((currentActivity) => [
      {
        id: `activity-${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
        type,
        itemName,
        memberName,
        quantity,
        unit,
        actorName: getCurrentUserProfile()?.name || '',
        createdAt,
      },
      ...currentActivity,
    ])
  }, [])

  const addItem = useCallback(async (item) => {
    try {
      const response = await addInventoryItemApi(item)
      const newItem = normalizeInventoryItem(response.item)
      setItems((currentItems) => [newItem, ...currentItems])
      recordActivity('item-added', { itemName: newItem.name })
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      return newItem
    } catch {
      return null
    }
  }, [recordActivity])

  const updateItem = useCallback(async (itemId, updates) => {
    try {
      const response = await updateInventoryItemApi(itemId, updates)
      const updatedItem = normalizeInventoryItem(response.item)
      setItems((currentItems) =>
        currentItems.map((item) => item.id === itemId ? updatedItem : item),
      )
      recordActivity('item-updated', { itemName: updatedItem.name })
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      return updatedItem
    } catch {
      return null
    }
  }, [recordActivity])

  const removeItem = useCallback(async (itemId) => {
    const itemToRemove = items.find((item) => item.id === itemId)
    if (!itemToRemove) return null
    try {
      await removeInventoryItemApi(itemId)
      setItems((currentItems) => currentItems.filter((item) => item.id !== itemId))
      recordActivity('item-deleted', { itemName: itemToRemove.name })
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      return itemToRemove
    } catch {
      return null
    }
  }, [items, recordActivity])

  const adjustQuantity = useCallback(async (itemId, amount) => {
    const itemToAdjust = items.find((item) => item.id === itemId)
    if (!itemToAdjust || !Number.isFinite(amount) || amount === 0) return null
    if (amount < 0 && itemToAdjust.quantity <= 0) return null
    const quantity = Math.max(0, itemToAdjust.quantity + amount)
    try {
      const response = await updateInventoryItemApi(itemId, { quantity })
      const updatedItem = normalizeInventoryItem(response.item)
      setItems((currentItems) =>
        currentItems.map((item) => item.id === itemId ? updatedItem : item),
      )
      recordActivity(amount > 0 ? 'quantity-increased' : 'quantity-decreased', {
        itemName: itemToAdjust.name,
        quantity,
        unit: itemToAdjust.unit,
      })
      window.dispatchEvent(new Event('homestock:inventory-changed'))
      return quantity
    } catch {
      return null
    }
  }, [items, recordActivity])

  const addMember = useCallback((member) => {
    const newMember = { ...member, id: `member-${encodeURIComponent(member.email.toLowerCase())}` }
    setMembers((currentMembers) => [...currentMembers, newMember])
    recordActivity('member-added', { memberName: newMember.name })
    return newMember
  }, [recordActivity])

  const promoteMember = useCallback((memberId) => {
    const currentUser = getCurrentUserProfile()
    if (!currentUser) return null

    const householdAdminEmail = getHouseholdAdminEmail()
    const currentMember = members.find((member) =>
      member.id === 'member-admin'
        ? householdAdminEmail && householdAdminEmail.toLowerCase() === currentUser.email.toLowerCase()
        : member.email && member.email.toLowerCase() === currentUser.email.toLowerCase(),
    )
    const currentUserRole = currentMember?.role
    if (currentUserRole !== 'Admin') return null

    const memberToPromote = members.find((member) => member.id === memberId)
    if (!memberToPromote || memberToPromote.role !== 'Member') return null

    setMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.id === memberId ? { ...member, role: 'Admin' } : member,
      ),
    )
    recordActivity('admin-promoted', { memberName: memberToPromote.name })
    return memberToPromote
  }, [members, recordActivity])

  const removeMember = useCallback((memberId) => {
    const currentUser = getCurrentUserProfile()
    if (!currentUser) return null
    const householdAdminEmail = getHouseholdAdminEmail()
    const currentMember = members.find((member) =>
      member.id === 'member-admin'
        ? householdAdminEmail && householdAdminEmail.toLowerCase() === currentUser.email.toLowerCase()
        : member.email && member.email.toLowerCase() === currentUser.email.toLowerCase(),
    )
    const currentUserRole = currentMember?.role
    if (currentUserRole !== 'Admin') return null

    const memberToRemove = members.find((member) => member.id === memberId)
    if (!memberToRemove || memberToRemove.role !== 'Member') return null

    setMembers((currentMembers) =>
      currentMembers.filter((member) => member.id !== memberId),
    )
    recordActivity('member-removed', { memberName: memberToRemove.name })
    return memberToRemove
  }, [members, recordActivity])

  const value = useMemo(
    () => ({
      items,
      activity,
      members,
      addItem,
      updateItem,
      removeItem,
      adjustQuantity,
      refreshStock,
      addMember,
      promoteMember,
      removeMember,
    }),
    [items, activity, members, addItem, updateItem, removeItem, adjustQuantity, refreshStock, addMember, promoteMember, removeMember],
  )

  return <StockStoreContext.Provider value={value}>{children}</StockStoreContext.Provider>
}
