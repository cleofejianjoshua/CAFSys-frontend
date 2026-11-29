export const STATUS_LABELS = {
  Pending: 'Pending',
  Ongoing: 'Ongoing',
  Resolved: 'Resolved',
  Overdue: 'Overdue',
}

export const statusLabel = (status) => STATUS_LABELS[status] || status || 'Unknown'
