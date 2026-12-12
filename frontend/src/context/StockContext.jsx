import { useCallback, useMemo, useState } from 'react'
import { StockStoreContext } from './StockStoreContext.js'
import { demoInventory } from '../data/demoInventory.js'
import { getCurrentUserProfile, getHouseholdAdminEmail } from '../utils/userProfile.js'


const initialMembers = [
  { id: 'member-admin', name: 'Household admin', email: getHouseholdAdminEmail() || '', role: 'Admin', initials: 'HA', color: 'green' },
  { id: 'member-jamie', name: 'Jamie Morgan', email: 'jamie@example.com', role: 'Member', initials: 'JM', color: 'gold' },
  { id: 'member-riley', name: 'Riley Morgan', email: 'riley@example.com', role: 'Member', initials: 'RM', color: 'blue' },
  { id: 'member-sam', name: 'Sam Morgan', email: 'sam@example.com', role: 'Member', initials: 'SM', color: 'rose' },
]

export function StockProvider({ children }) {
  const [items, setItems] = useState(demoInventory)
  const [activity, setActivity] = useState([])
  const [members, setMembers] = useState(initialMembers)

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

  const addItem = useCallback((item) => {
    const newItem = { description: '', ...item, id: `item-${Date.now()}` }
    setItems((currentItems) => [newItem, ...currentItems])
    recordActivity('item-added', { itemName: newItem.name })
    return newItem
  }, [recordActivity])

  const updateItem = useCallback((itemId, updates) => {
    const itemToUpdate = items.find((item) => item.id === itemId)
    if (!itemToUpdate) return null
    const updatedItem = { ...itemToUpdate, ...updates }
    setItems((currentItems) =>
      currentItems.map((item) => item.id === itemId ? updatedItem : item),
    )
    recordActivity('item-updated', { itemName: updatedItem.name })
    return updatedItem
  }, [items, recordActivity])

  const removeItem = useCallback((itemId) => {
    const itemToRemove = items.find((item) => item.id === itemId)
    if (!itemToRemove) return null
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemId))
    recordActivity('item-deleted', { itemName: itemToRemove.name })
    return itemToRemove
  }, [items, recordActivity])

  const adjustQuantity = useCallback((itemId, amount) => {
    const itemToAdjust = items.find((item) => item.id === itemId)
    if (!itemToAdjust || !Number.isFinite(amount) || amount === 0) return null
    if (amount < 0 && itemToAdjust.quantity <= 0) return null
    const quantity = Math.max(0, itemToAdjust.quantity + amount)
    setItems((currentItems) =>
      currentItems.map((item) => item.id === itemId ? { ...item, quantity } : item),
    )
    recordActivity(amount > 0 ? 'quantity-increased' : 'quantity-decreased', {
      itemName: itemToAdjust.name,
      quantity,
      unit: itemToAdjust.unit,
    })
    return quantity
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
      addMember,
      promoteMember,
      removeMember,
    }),
    [items, activity, members, addItem, updateItem, removeItem, adjustQuantity, addMember, promoteMember, removeMember],
  )

  return <StockStoreContext.Provider value={value}>{children}</StockStoreContext.Provider>
}
