import { DateTime } from 'luxon'

export const getTimeAgoText = (receivedDate: Date): string => {
  const createTimeLuxon = DateTime.fromJSDate(receivedDate)
  const duration = DateTime.now().diff(createTimeLuxon)

  if (duration.as('years') >= 1) {
    const years = Math.floor(duration.as('years'))
    return `${years}y ago`
  }
  if (duration.as('months') >= 1) {
    const months = Math.floor(duration.as('months'))
    return `${months}mo ago`
  }
  if (duration.as('days') >= 1) {
    const days = Math.floor(duration.as('days'))
    return `${days}d ago`
  }
  if (duration.as('hours') >= 1) {
    const hours = Math.floor(duration.as('hours'))
    return `${hours}h ago`
  }
  if (duration.as('minutes') >= 1) {
    const minutes = Math.floor(duration.as('minutes'))
    return `${minutes}m ago`
  }
  return 'Now'
}
