import type { NotificationVariant } from '../NotificationBanner/NotificationBanner'

export interface Notification {
  title: string
  variant: NotificationVariant
  createdDate: Date
  action1: {
    label: string
    onClick: () => void
  }
  action2?: {
    label: string
    onClick: () => void
  }
  message?: string
  badgeUrl?: string
  onClose?: () => void
}

export interface NavigationBarNotifications {
  news: Notification[]
  warnings: Notification[]
  achievements: Notification[]
  isNotificationsDrawerOpened: boolean
  hasUnseenNotifications: boolean
  onOpenNotificationsDrawer: () => void
  onCloseNotificationsDrawer: () => void
  handleDismissAllNews: () => void
  handleDismissAllWarnings: () => void
}
