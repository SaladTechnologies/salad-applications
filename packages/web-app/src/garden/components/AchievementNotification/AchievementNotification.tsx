import styled from '@emotion/styled'
import { useState, type FunctionComponent } from 'react'
import { getTimeAgoText } from '../../utils/getTimeAgo'
import { Button } from '../Button'
import type { Notification } from '../NavigationBar/interfaces'

const StyledAchievementNotificationWrapper = styled.div({
  width: '100%',
  height: 96,
  position: 'relative',
})

const StyledAchievementNotificationImage = styled.img({
  position: 'relative',
  width: 90,
  height: 90,
})

const StyledAchievementNotificationTitle = styled.span(({ theme }) => ({
  ...theme.typography.variants.baseXS,
  fontWeight: 700,
  color: theme.colors.green,
}))

const StyledAchievementNotificationDescription = styled.span(({ theme }) => ({
  ...theme.typography.variants.baseXS,
  color: theme.colors.white,
}))

const StyledAchievementNotificationContent = styled.div({
  position: 'absolute',
  top: 8,
  left: 43,
  width: 'fill-available',
  minHeight: 75,
  paddingTop: 8,
  paddingRight: 8,
  paddingLeft: 54,
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  flexShrink: 0,
  borderRadius: 4,
  border: '1px solid rgba(234, 236, 239, 0.5) ',
  background:
    'linear-gradient(187deg, rgba(252, 252, 252, 0.06) -32.65%, rgba(252, 252, 252, 0.01) 33.12%, rgba(252, 252, 252, 0.06) 56.13%, rgba(252, 252, 252, 0.12) 99.63%)',
  boxShadow:
    '16px 8px 73px 0px rgba(252, 252, 252, 0.05), 34px 34px 50px 0px rgba(0, 0, 0, 0.10), -8px -6px 80px 0px rgba(252, 252, 252, 0.05) inset',
  backdropFilter: 'blur(17.5px)',
})

const StyledAchievementNotificationDate = styled.span(({ theme }) => ({
  ...theme.typography.variants.baseXS,
  color: '#C1C7CC',
  opacity: '0.8',
  textAlign: 'right',
}))

const StyledAchievementNotificationTitleWrapper = styled.div({
  display: 'flex',
  width: '100%',
  justifyContent: 'space-between',
})

const StyledActionButtonsWrapper = styled.div(({ theme }) => ({
  position: 'absolute',
  right: 8,
  bottom: -16,
  height: 32,
  display: 'flex',
  gap: 8,
  backgroundColor: theme.colors.darkBlue,
}))

export type AchievementNotificationProps = Notification

export const AchievementNotification: FunctionComponent<AchievementNotificationProps> = ({
  action1,
  action2,
  message,
  badgeUrl,
  title,
  createdDate,
}: AchievementNotificationProps) => {
  const [loadingActions, setLoadingActions] = useState<Record<string, boolean>>({})

  const handleActionClick = (action: Notification['action1']) => {
    setLoadingActions((prevLoadingActions) => ({ ...prevLoadingActions, [action.label]: true }))
    action?.onClick()
    setTimeout(() => {
      setLoadingActions((prevLoadingActions) => ({ ...prevLoadingActions, [action.label]: false }))
    }, 2000)
  }

  const createdTimeAgo = getTimeAgoText(createdDate)
  return (
    <StyledAchievementNotificationWrapper aria-label={title}>
      <StyledAchievementNotificationContent>
        <StyledAchievementNotificationTitleWrapper>
          <StyledAchievementNotificationTitle>{title}</StyledAchievementNotificationTitle>
          <StyledAchievementNotificationDate aria-label={createdTimeAgo}>
            {createdTimeAgo}
          </StyledAchievementNotificationDate>
        </StyledAchievementNotificationTitleWrapper>
        <StyledAchievementNotificationDescription>{message}</StyledAchievementNotificationDescription>
        <StyledActionButtonsWrapper>
          {action2 && (
            <Button
              size="small"
              outlineColor="#DBF1C1"
              variant="outlined"
              label={action2.label}
              onClick={() => handleActionClick(action2)}
              isLoading={loadingActions[action2.label]}
              loadingSpinnerVariant="light"
            />
          )}
          <Button
            size="small"
            outlineColor="#DBF1C1"
            variant="outlined"
            label={action1.label}
            onClick={() => handleActionClick(action1)}
            isLoading={loadingActions[action1.label]}
            loadingSpinnerVariant="light"
          />
        </StyledActionButtonsWrapper>
      </StyledAchievementNotificationContent>
      <StyledAchievementNotificationImage src={badgeUrl} alt={`${title} image`} />
    </StyledAchievementNotificationWrapper>
  )
}
