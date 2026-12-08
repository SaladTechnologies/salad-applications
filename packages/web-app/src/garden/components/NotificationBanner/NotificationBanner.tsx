import styled from '@emotion/styled'
import { X } from '../../icons'
import { useState, type FunctionComponent } from 'react'
import { getTimeAgoText } from '../../utils/getTimeAgo'
import { LoadingSpinner } from '../LoadingSpinner'
import type { Notification } from '../NavigationBar/interfaces'
import { SvgIcon } from '../SvgIcon'
import { Text } from '../Text'

interface StyledBannerProps {
  hasMessage: boolean
  variant: NotificationVariant
}

const StyledBanner = styled.div<StyledBannerProps>(({ hasMessage, theme, variant }) => ({
  display: 'flex',
  flexDirection: 'column',
  background: variant === 'error' ? theme.colors.orange : theme.colors.lightGreen,
  height: hasMessage ? 155 : 92,
  width: '100%',
  padding: '16px 16px 6px',
  boxSizing: 'border-box',
}))

const StyledHeader = styled.div(({ theme }) => ({
  color: theme.colors.darkBlue,
  display: 'flex',
  flexDirection: 'column',
}))

const StyledCloseIcon = styled.div({
  cursor: 'pointer',
  display: 'inline-flex',
  position: 'absolute',
  right: 12,
  top: 12,
})

interface StyledTitleProps {
  closeIconShowing: boolean
}

const StyledTitle = styled.div<StyledTitleProps>(({ closeIconShowing }) => ({
  overflow: 'hidden',
  maxWidth: closeIconShowing ? '38ch' : '42ch',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontWeight: 700,
}))

const StyledMessageContainer = styled.div({
  margin: '8px 0',
})

const StyledMessage = styled.div(({ theme }) => ({
  color: theme.colors.darkBlue,
  display: '-webkit-box',
  maxWidth: '110ch',
  overflow: 'hidden',
  WebkitLineClamp: '3',
  WebkitBoxOrient: 'vertical',
}))

const StyledActions = styled.div({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: 'auto',
})

interface StyledActionWrapperProps {
  hasMarginRight?: boolean
}

const StyledActionWrapper = styled.div<StyledActionWrapperProps>(({ theme, hasMarginRight }) => ({
  fontFamily: theme.typography.fontFamily.medium,
  marginRight: hasMarginRight ? 8 : 0,
  padding: 8,
}))

const StyledActionButton = styled.button(({ theme }) => ({
  color: theme.colors.darkBlue,
  fontWeight: 500,
  position: 'relative',
  textTransform: 'uppercase',
  minWidth: 50,
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  '&:hover': {
    textUnderlineOffset: 3,
    textDecoration: 'underline',
  },
}))

const StyledLoaderWrapper = styled.div({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'row',
  minWidth: 50,
  height: '100%',
})

export type NotificationVariant = 'error' | 'news' | 'achievement'

export type NotificationBannerProps = Notification

export const NotificationBanner: FunctionComponent<NotificationBannerProps> = ({
  action1,
  action2,
  onClose,
  message,
  createdDate,
  title,
  variant,
}) => {
  const [loadingActions, setLoadingActions] = useState<Record<string, boolean>>({})

  const handleActionClick = (action: Notification['action1']) => {
    setLoadingActions((prevLoadingActions) => ({ ...prevLoadingActions, [action.label]: true }))
    action?.onClick()
    setTimeout(() => {
      setLoadingActions((prevLoadingActions) => ({ ...prevLoadingActions, [action.label]: false }))
    }, 2000)
  }

  const getActionButton = (action: Notification['action1']) => {
    return (
      <StyledActionWrapper hasMarginRight={true}>
        {loadingActions[action.label] ? (
          <StyledLoaderWrapper>
            <LoadingSpinner size={6} variant="dark" />
          </StyledLoaderWrapper>
        ) : (
          <StyledActionButton onClick={() => handleActionClick(action)}>
            <Text variant="baseS" ariaLabel={action.label}>
              {action.label}
            </Text>
          </StyledActionButton>
        )}
      </StyledActionWrapper>
    )
  }

  const createdTimeAgo = getTimeAgoText(createdDate)

  return (
    <StyledBanner hasMessage={message !== undefined} variant={variant}>
      <StyledHeader>
        <StyledTitle closeIconShowing={onClose !== undefined}>
          <Text variant="baseXS" ariaLabel={title}>
            {title}
          </Text>
        </StyledTitle>
        <Text ariaLabel={createdTimeAgo} variant="baseXS">
          {createdTimeAgo}
        </Text>
        {onClose !== undefined && (
          <StyledCloseIcon onClick={onClose}>
            <SvgIcon size="large" stroke="dark">
              <X />
            </SvgIcon>
          </StyledCloseIcon>
        )}
      </StyledHeader>
      {message && (
        <StyledMessageContainer>
          <StyledMessage>
            <Text ariaLabel={message} variant="baseXS">
              {message}
            </Text>
          </StyledMessage>
        </StyledMessageContainer>
      )}
      <StyledActions>
        {action2 && getActionButton(action2)}
        {action1 && getActionButton(action1)}
      </StyledActions>
    </StyledBanner>
  )
}
