import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'
import { Balance } from '../../../Balance'

const StyledAvatar = styled.div({
  marginBottom: 20,
})

const StyledBalance = styled.div({
  cursor: 'pointer',
  display: 'inline-block',
})

const StyledUsername = styled.div((props) => ({
  color: props.theme.colors.lightGreen,
  cursor: 'pointer',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 16,
  marginLeft: 15,
  marginTop: 3,
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
}))

const StyledAuthenticatedPanelMobile = styled.div({
  alignItems: 'center',
  bottom: 5,
  display: 'flex',
  justifyContent: 'space-between',
  padding: '0 23px',
  position: 'absolute',
  left: 0,
  right: 0,
  margin: 'auto',
})

export interface MobileAuthenticatedPanelProps {
  avatar: ReactElement
  balance: number
  username: string
  onClickPanelItem: () => void
}

export const MobileAuthenticatedPanel: FunctionComponent<MobileAuthenticatedPanelProps> = ({
  avatar,
  balance,
  username,
  onClickPanelItem,
}) => (
  <StyledAuthenticatedPanelMobile>
    <StyledBalance onClick={onClickPanelItem}>
      <Balance balance={balance} />
    </StyledBalance>
    <StyledAvatar onClick={onClickPanelItem}>{avatar}</StyledAvatar>
    <StyledUsername onClick={onClickPanelItem}>{username}</StyledUsername>
  </StyledAuthenticatedPanelMobile>
)
