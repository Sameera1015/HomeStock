export function formatActivityMessage(entry) {
  const actor = entry.actorName?.trim()

  switch (entry.type) {
    case 'item-added':
      return actor
        ? `${actor} added ${entry.itemName} to the household stock`
        : `${entry.itemName} was added to the household stock`
    case 'item-updated':
      return actor
        ? `${actor} updated ${entry.itemName}`
        : `${entry.itemName} was updated`
    case 'item-deleted':
      return actor
        ? `${actor} removed ${entry.itemName} from the household stock`
        : `${entry.itemName} was removed from the household stock`
    case 'quantity-increased':
      return actor
        ? `${actor} increased ${entry.itemName} quantity to ${entry.quantity}${entry.unit ? ` ${entry.unit}` : ''}`
        : `${entry.itemName} quantity increased to ${entry.quantity}${entry.unit ? ` ${entry.unit}` : ''}`
    case 'quantity-decreased':
      return actor
        ? `${actor} decreased ${entry.itemName} quantity to ${entry.quantity}${entry.unit ? ` ${entry.unit}` : ''}`
        : `${entry.itemName} quantity decreased to ${entry.quantity}${entry.unit ? ` ${entry.unit}` : ''}`
    case 'member-added':
      return actor
        ? `${actor} added ${entry.memberName} to the household`
        : `${entry.memberName} joined the household`
    case 'member-removed':
      return actor
        ? `${actor} removed ${entry.memberName} from the household`
        : `${entry.memberName} was removed from the household`
    case 'admin-promoted':
      return actor
        ? `${actor} made ${entry.memberName} an admin`
        : `${entry.memberName} became an admin`
    default:
      return ''
  }
}

export function formatActivityTime(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
