import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { useEffect, useRef } from 'react'
import type { NavigationBarNotifications } from '../../../interfaces'
import { NotificationsDrawer } from './NotificationsDrawer'
import { NotificationsDrawerToggler } from './NotificationsDrawerToggler'

export interface NotificationsProps {
  isTablet?: boolean
  notifications: NavigationBarNotifications
}

const StyledNotificationsDrawerOverlay = styled.div({
  position: 'fixed',
  top: 60,
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: -1,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
})

export const Notifications: FunctionComponent<NotificationsProps> = ({
  isTablet,
  notifications: {
    news,
    warnings,
    achievements,
    isNotificationsDrawerOpened,
    hasUnseenNotifications,
    onOpenNotificationsDrawer,
    onCloseNotificationsDrawer,
    handleDismissAllNews,
    handleDismissAllWarnings,
  },
}) => {
  const notificationsDrawerTogglerRef = useRef<HTMLButtonElement>(null)
  const notificationsDrawerRef = useRef<HTMLDivElement>(null)
  const isDesktop = !isTablet

  useEffect(() => {
    const handleClickOutsideNotificationsDrawer = (event: MouseEvent) => {
      const shouldHideNotificationsDrawer = [notificationsDrawerTogglerRef, notificationsDrawerRef].every(
        (elementRef) => event.target !== elementRef.current && !elementRef.current?.contains(event.target as Node),
      )

      if (shouldHideNotificationsDrawer) {
        onCloseNotificationsDrawer()
      }
    }

    document.addEventListener('mousedown', handleClickOutsideNotificationsDrawer)
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideNotificationsDrawer)
    }
  }, [onCloseNotificationsDrawer])

  return (
    <>
      {isDesktop && (
        <NotificationsDrawerToggler
          ref={notificationsDrawerTogglerRef}
          isTablet={isTablet}
          isFocused={isNotificationsDrawerOpened}
          hasUnseenNotifications={hasUnseenNotifications}
          onClickNotifications={isNotificationsDrawerOpened ? onCloseNotificationsDrawer : onOpenNotificationsDrawer}
        />
      )}
      {isNotificationsDrawerOpened && (
        <>
          <NotificationsDrawer
            ref={notificationsDrawerRef}
            isTablet={isTablet}
            onCloseNotificationsDrawer={onCloseNotificationsDrawer}
            handleDismissAllNews={handleDismissAllNews}
            handleDismissAllWarnings={handleDismissAllWarnings}
            newsNotifications={news}
            warningNotifications={warnings}
            achievementsNotifications={achievements}
          />
          {isDesktop && <StyledNotificationsDrawerOverlay />}
        </>
      )}
    </>
  )
}
