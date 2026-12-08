import styled from '@emotion/styled'
import { AlertEllipse } from '../../../../../../icons'
import { forwardRef } from 'react'
import { SvgNavMenuActive } from '../../../../logos'

interface StyledButtonProps {
  isTablet?: boolean
  isFocused: boolean
}

const StyledButton = styled.button<StyledButtonProps>(({ theme, isTablet }) => ({
  fontFamily: theme.typography.fontFamily.primary,
  color: theme.colors.lightGreen,
  display: 'flex',
  alignItems: 'center',
  justifyContent: isTablet ? 'end' : 'center',
  background: 'none',
  border: 'none',
  fontWeight: 'bold',
  fontSize: 12,
  height: '100%',
  textTransform: 'uppercase',
  position: 'relative',
  padding: 0,
  paddingTop: isTablet ? 0 : 12,
  marginRight: isTablet ? 20 : 32,
  cursor: 'pointer',
  lineHeight: '150%',
  letterSpacing: '1px',
  ':is(&:hover) > div': {
    display: !isTablet ? 'block' : 'none',
  },
}))

interface StyledActiveMenuIconProps {
  isTablet?: boolean
  isFocused: boolean
}

const StyledActiveMenuIcon = styled.div<StyledActiveMenuIconProps>(({ isTablet, isFocused }) => ({
  display: !isTablet && isFocused ? 'block' : 'none',
  position: 'absolute',
  bottom: -2,
}))

const StyledLabel = styled.span({
  position: 'relative',
  zIndex: 1,
})

const StyledUnseenNotificationsIcon = styled.span<StyledButtonProps>(({ isTablet }) => ({
  position: 'absolute',
  top: isTablet ? -6 : 22,
  right: isTablet ? -7 : -8,
  zIndex: 0,
}))

export interface NotificationsDrawerTogglerProps {
  isTablet?: boolean
  isFocused: boolean
  hasUnseenNotifications: boolean
  onClickNotifications: () => void
}

export const NotificationsDrawerToggler = forwardRef<HTMLButtonElement, NotificationsDrawerTogglerProps>(
  ({ isTablet, isFocused, hasUnseenNotifications, onClickNotifications }, ref) => (
    <StyledButton ref={ref} isTablet={isTablet} isFocused={isFocused} type="button" onClick={onClickNotifications}>
      <StyledLabel>Alerts</StyledLabel>
      {hasUnseenNotifications && (
        <StyledUnseenNotificationsIcon isTablet={isTablet} isFocused={isFocused}>
          <AlertEllipse />
        </StyledUnseenNotificationsIcon>
      )}
      <StyledActiveMenuIcon isTablet={isTablet} isFocused={isFocused}>
        <SvgNavMenuActive />
      </StyledActiveMenuIcon>
    </StyledButton>
  ),
)

NotificationsDrawerToggler.displayName = 'NotificationsDrawerToggler'
