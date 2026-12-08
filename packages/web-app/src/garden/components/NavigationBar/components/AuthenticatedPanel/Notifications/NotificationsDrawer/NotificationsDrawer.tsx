import styled from '@emotion/styled'
import { forwardRef } from 'react'
import { Scrollbars } from 'react-custom-scrollbars-2'
import { AchievementNotification } from '../../../../../AchievementNotification'
import { Button } from '../../../../../Button'
import { NotificationBanner } from '../../../../../NotificationBanner'
import { Text } from '../../../../../Text'
import type { Notification } from '../../../../interfaces'

const StyledDrawer = styled.div<Pick<NotificationsDrawerProps, 'isTablet'>>(({ isTablet, theme }) => ({
  backgroundColor: theme.colors.darkBlue,
  color: theme.colors.white,
  height: isTablet ? 'calc(100vh - 60px)' : 'calc(75vh - 60px)',
  width: isTablet ? 426 : 481,
  position: 'absolute',
  top: 60,
  left: isTablet ? 'unset' : -16,
  zIndex: 1,
  right: isTablet ? -12 : 'unset',
  boxShadow: `2px 5px 5px 0px black`,
  border: `1px solid ${theme.colors.green}`,
  borderTop: 0,
  fontWeight: 400,
}))

const StyledContent = styled.div<Pick<NotificationsDrawerProps, 'isTablet'>>(({ isTablet }) => ({
  padding: isTablet ? '46px 42px 24px 24px' : '46px 24px 24px',
}))

const StyledHeader = styled.div({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 23,
  textTransform: 'uppercase',
})

interface StyledNotificationsListProps {
  marginBottom?: boolean
}

const StyledNotificationsList = styled.div<StyledNotificationsListProps>(({ marginBottom }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  marginBottom: marginBottom ? 32 : 0,
}))

const StyledSubHeaderText = styled.div(({ theme }) => ({
  color: theme.colors.white,
  letterSpacing: 1,
  textTransform: 'uppercase',
  fontWeight: 350,
  marginBottom: 8,
}))

const StyledButtonWrapper = styled.div({
  width: 62,
})

const DismissButtonWrapper = styled.div({
  width: 115,
})

const StyledScrollThumb = styled.div({
  backgroundColor: 'rgba(152, 140, 140, 0.3)',
  borderRadius: 11,
  position: 'fixed',
  right: 0,
  width: 4,
})

const StyledScrollVertical = styled.div({
  backgroundColor: 'transparent',
  height: '100%',
  right: 0,
  top: 0,
  width: '1px',
})

const StyledEmptyNotificationsLabel = styled.p(({ theme }) => ({
  fontFamily: theme.typography.fontFamily.primary,
  color: 'rgba(219, 241, 193, 0.5)',
  textAlign: 'center',
}))

export interface NotificationsDrawerProps {
  newsNotifications: Notification[]
  warningNotifications: Notification[]
  achievementsNotifications: Notification[]
  isTablet?: boolean
  onCloseNotificationsDrawer: () => void
  handleDismissAllNews: () => void
  handleDismissAllWarnings: () => void
}

export const NotificationsDrawer = forwardRef<HTMLDivElement, NotificationsDrawerProps>(
  (
    {
      newsNotifications,
      warningNotifications,
      achievementsNotifications,
      onCloseNotificationsDrawer,
      isTablet,
      handleDismissAllNews,
      handleDismissAllWarnings,
    }: NotificationsDrawerProps,
    ref,
  ) => {
    const sortNotifications = (notifications: Notification[]) => {
      return notifications.sort((notificationA, notificationB) => {
        return notificationB.createdDate.getTime() - notificationA.createdDate.getTime()
      })
    }

    const sortedNewsAndAchievementNotifications = sortNotifications([
      ...newsNotifications,
      ...achievementsNotifications,
    ])

    const sortedWarningNotifications = sortNotifications(warningNotifications)

    const hasNewsOrAchievementsNotifications = sortedNewsAndAchievementNotifications.length > 0
    const hasWarningNotifications = warningNotifications.length > 0

    return (
      <StyledDrawer ref={ref} isTablet={isTablet}>
        <Scrollbars
          renderThumbVertical={(props) => <StyledScrollThumb {...props} />}
          renderTrackVertical={(props) => <StyledScrollVertical {...props} />}
        >
          <StyledContent isTablet={isTablet}>
            <StyledHeader>
              <Text variant="baseL">Alerts</Text>
              {isTablet && (
                <StyledButtonWrapper>
                  <Button label="Close" onClick={onCloseNotificationsDrawer} />
                </StyledButtonWrapper>
              )}
            </StyledHeader>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '12px' }}>
              <Text variant="baseS">
                <StyledSubHeaderText>Warnings</StyledSubHeaderText>
              </Text>
              {hasWarningNotifications && (
                <DismissButtonWrapper style={{ marginLeft: 'auto' }}>
                  <Button
                    label="Dismiss All"
                    onClick={handleDismissAllWarnings}
                    size="small"
                    outlineColor="#DBF1C1"
                    variant="outlined"
                  />
                </DismissButtonWrapper>
              )}
            </div>
            {hasWarningNotifications ? (
              <StyledNotificationsList marginBottom>
                {sortedWarningNotifications.map((notification) => {
                  const key = notification.createdDate.getTime()
                  return <NotificationBanner key={key} {...notification} />
                })}
              </StyledNotificationsList>
            ) : (
              <StyledEmptyNotificationsLabel>No errors detected</StyledEmptyNotificationsLabel>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '12px' }}>
              <Text variant="baseS">
                <StyledSubHeaderText>Tips and News</StyledSubHeaderText>
              </Text>
              {hasNewsOrAchievementsNotifications && (
                <DismissButtonWrapper style={{ marginLeft: 'auto' }}>
                  <Button
                    label="Dismiss All"
                    onClick={handleDismissAllNews}
                    size="small"
                    outlineColor="#DBF1C1"
                    variant="outlined"
                  />
                </DismissButtonWrapper>
              )}
            </div>
            {hasNewsOrAchievementsNotifications ? (
              <StyledNotificationsList>
                {sortedNewsAndAchievementNotifications.map((notification) => {
                  const key = notification.createdDate.getTime()
                  if (notification.variant === 'news') {
                    return <NotificationBanner key={key} {...notification} />
                  }
                  return <AchievementNotification key={key} {...notification} />
                })}
              </StyledNotificationsList>
            ) : (
              <StyledEmptyNotificationsLabel>No news available</StyledEmptyNotificationsLabel>
            )}
          </StyledContent>
        </Scrollbars>
      </StyledDrawer>
    )
  },
)

NotificationsDrawer.displayName = 'NotificationsDrawer'
