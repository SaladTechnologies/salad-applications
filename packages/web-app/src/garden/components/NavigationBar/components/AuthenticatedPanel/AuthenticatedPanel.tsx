import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'
import { StatusPill } from '../../../StatusPill'
import type { NavigationBarNotifications } from '../../interfaces'
import { Notifications } from './Notifications'

const StyledAuthenticatedPanel = styled.div({
  display: 'flex',
  alignItems: 'center',
  height: '100%',
})

const StyledAvatar = styled.div({
  zIndex: 1,
  marginTop: 30,
})

const StyledUsername = styled.div(({ theme }) => ({
  color: theme.colors.lightGreen,
  cursor: 'pointer',
  fontFamily: theme.typography.fontFamily.primary,
  fontSize: 16,
  marginLeft: 15,
  marginTop: 3,
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
}))

const StyledEarningRateContainer = styled.div({
  marginRight: 15,
})

export interface AuthenticatedPanelProps {
  avatar: ReactElement
  username: string
  notifications: NavigationBarNotifications
  bonusEarningRate?: number
  onClickAvatar: () => void
  onClickUsername: () => void
  balanceJSX: ReactElement
  isTablet?: boolean
}

export const AuthenticatedPanel: FunctionComponent<AuthenticatedPanelProps> = ({
  avatar,
  username,
  notifications,
  bonusEarningRate,
  balanceJSX,
  isTablet,
  onClickAvatar,
  onClickUsername,
}) => (
  <StyledAuthenticatedPanel>
    {bonusEarningRate && (
      <StyledEarningRateContainer>
        <StatusPill status={`${bonusEarningRate}x Bonus Active`} backgroundColor="#33CCCC" />
      </StyledEarningRateContainer>
    )}
    <Notifications notifications={notifications} isTablet={isTablet} />
    {balanceJSX}
    <StyledAvatar onClick={onClickAvatar}>{avatar}</StyledAvatar>
    <StyledUsername onClick={onClickUsername}>{username}</StyledUsername>
  </StyledAuthenticatedPanel>
)
