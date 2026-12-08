import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import { Menu, X } from '../../../icons'
import type { FunctionComponent, ReactElement } from 'react'
import { useState } from 'react'
import { Button } from '../../Button'
import { SvgIcon } from '../../SvgIcon'
import SvgNavMenuActive from '../logos/SvgNavMenuActive'
import SvgPrimaryLogoLockup from '../logos/SvgPrimaryLogoLockup'
import { accountMenuItem, getNavigationMenuItems } from '../menu/MenuItems'
import { MobileAuthenticatedPanel } from './AuthenticatedPanel'
import { MobileSubNavigationMenu } from './MobileSubNavigationMenu'

const StyledNavBar = styled.div((props) => ({
  background: props.theme.colors.darkBlue,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.5)',
  height: 60,
  position: 'fixed',
  left: 0,
  top: 0,
  width: '100%',
  zIndex: 10,
}))

const StyledNavBarContainer = styled.div({
  alignItems: 'center',
  display: 'flex',
  height: 'inherit',
  justifyContent: 'space-between',
  margin: '0 15px',
})

const StyledLogo = styled.div({
  alignItems: 'center',
  cursor: 'pointer',
  display: 'flex',
  height: 'inherit',
})

const StyledIcon = styled.span({
  cursor: 'pointer',
})

const showDropdownAnimation = keyframes({
  '0%': {
    height: 0,
    opacity: 0,
  },
  '100%': {
    opacity: 1,
    transform: 'translateY(0)',
  },
})

interface StyledDropdownProps {
  showDropdown: boolean
}

const StyledDropdown = styled.div<StyledDropdownProps>((props) => ({
  animation: props.showDropdown ? `${showDropdownAnimation} .4s ease-in` : '',
  background: props.theme.colors.darkBlue,
  height: '100vh',
  overflow: 'hidden',
  position: 'absolute',
  width: '100%',
  zIndex: 9,
}))

interface StyledMenuProps {
  subnavShowing: boolean
}

const StyledMenu = styled.div<StyledMenuProps>((props) => {
  const rightPosition = '60%'
  return {
    display: 'flex',
    flexDirection: 'column',
    marginTop: 80,
    position: 'absolute',
    right: props.subnavShowing ? rightPosition : 0,
    transition: '1s',
    '& > div:not(:last-of-type)': {
      marginBottom: 24,
    },
  }
})

interface StyledMenuItemProps extends MobileNavigationBarProps {
  active?: boolean
}

const StyledMenuItem = styled.a<Pick<StyledMenuItemProps, 'active'>>((props) => ({
  color: props.active ? props.theme.colors.green : props.theme.colors.lightGreen,
  cursor: 'pointer',
  height: '100%',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  justifyContent: 'flex-end',
  textDecoration: 'none',
  '&:hover': {
    textDecoration: 'none',
    color: props.theme.colors.green,
    textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  },
}))

const StyledLinkLabel = styled.span((props) => ({
  display: 'inline-block',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontWeight: 'bold',
  fontSize: '12px',
  lineHeight: '150%',
  letterSpacing: '1px',
  marginRight: 20,
  textTransform: 'uppercase',
}))

const StyledActiveMenuIcon = styled.div({
  position: 'absolute',
  right: -17.5,
  transform: 'rotate(270deg)',
})

const StyledBox = styled.div((props) => ({
  background: props.theme.colors.darkBlue,
  bottom: 0,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.8)',
  color: props.theme.colors.lightGreen,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontsize: 14,
  position: 'fixed',
  width: '100%',
  zIndex: 10,
}))

const StyledBoxContent = styled.div({
  padding: '20px 40px',
})

const StyledDownloadLinkForm = styled.form({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  height: '100%',
})

const StyledDownloadLinkLabel = styled.label({
  marginBottom: 15,
})

const StyledLoginButtonContainer = styled.div({
  paddingTop: '20px',
  width: '100%',
})

const StyledDownloadLinkInput = styled.input((props) => ({
  border: `1px solid ${props.theme.colors.darkBlue}`,
  boxSizing: 'border-box',
  borderRadius: 2,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 16,
  height: 40,
  marginBottom: 15,
  padding: '7px 14px',
}))

const StyledAuthenticatedBox = styled.div((props) => ({
  background: props.theme.colors.darkBlue,
  bottom: 0,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.5)',
  color: props.theme.colors.lightGreen,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontsize: 14,
  height: 60,
  position: 'fixed',
  width: '100%',
  zIndex: 10,
}))

export interface MobileNavigationBarProps {
  avatar?: ReactElement
  balance?: number
  onInternalRoute: (path: string) => void
  onLogin?: () => void
  onLogOut?: () => void
  username?: string
}

export const MobileNavigationBar: FunctionComponent<MobileNavigationBarProps> = ({
  avatar,
  balance,
  onInternalRoute,
  onLogin,
  onLogOut,
  username,
}) => {
  const [showDropdown, toggleDropdown] = useState(false)
  const [activeMenuItemId, setActiveMenuItemId] = useState<number | undefined>(undefined)
  const [email, setEmail] = useState('')

  const handleShowSubNav = (id: number) => {
    id === activeMenuItemId ? setActiveMenuItemId(undefined) : setActiveMenuItemId(id)
  }

  const handleToggleDropdown = () => {
    toggleDropdown(!showDropdown)
    setActiveMenuItemId(undefined)
  }

  const handlePanelItemClick = () => {
    toggleDropdown(true)
    setActiveMenuItemId(accountMenuItem.id)
  }

  const handleInternalRoute = (path: string) => {
    onInternalRoute(path)
    handleToggleDropdown()
  }

  const handleLogOut = () => {
    if (onLogOut) {
      onLogOut()
      handleToggleDropdown()
    }
  }

  const handleLogin = () => {
    if (onLogin) {
      onLogin()
      handleToggleDropdown()
    }
  }

  const isUserAuthenticated = username !== undefined
  const navigationMenuItems = getNavigationMenuItems(isUserAuthenticated, false)

  const activeNavigationMenuItem = navigationMenuItems.find((menu) => menu.id === activeMenuItemId)
  const activeSubNavCategories = activeNavigationMenuItem?.subNavigationGroups ?? []

  return (
    <div>
      <StyledNavBar>
        <StyledNavBarContainer>
          <StyledLogo onClick={() => onInternalRoute('/')}>
            <SvgPrimaryLogoLockup alt="Salad logo" width={75} height={50} />
          </StyledLogo>
          <StyledIcon onClick={handleToggleDropdown}>
            {showDropdown ? (
              <SvgIcon size={'large'} stroke="light">
                <X />
              </SvgIcon>
            ) : (
              <SvgIcon size={'large'} stroke="light">
                <Menu />
              </SvgIcon>
            )}
          </StyledIcon>
        </StyledNavBarContainer>
      </StyledNavBar>
      {showDropdown && (
        <StyledDropdown showDropdown={showDropdown}>
          <StyledMenu subnavShowing={activeMenuItemId !== undefined}>
            {navigationMenuItems.map((menuItem) => (
              <div key={menuItem.id}>
                {menuItem.subNavigationGroups.length > 0 ? (
                  <StyledMenuItem
                    as="div"
                    active={menuItem.id === activeMenuItemId}
                    onClick={() => handleShowSubNav(menuItem.id)}
                  >
                    <StyledLinkLabel>{menuItem.title}</StyledLinkLabel>
                    {menuItem.id === activeMenuItemId && (
                      <StyledActiveMenuIcon>
                        <SvgNavMenuActive />
                      </StyledActiveMenuIcon>
                    )}
                  </StyledMenuItem>
                ) : menuItem.url.startsWith('https') || menuItem.url.startsWith('http') ? (
                  <StyledMenuItem href={menuItem.url} rel="noopener noreferrer">
                    <StyledLinkLabel>{menuItem.title}</StyledLinkLabel>
                  </StyledMenuItem>
                ) : (
                  <StyledMenuItem onClick={() => handleInternalRoute(menuItem.url)} as="div">
                    <StyledLinkLabel>{menuItem.title}</StyledLinkLabel>
                  </StyledMenuItem>
                )}
              </div>
            ))}
          </StyledMenu>
          <MobileSubNavigationMenu
            onInternalRoute={handleInternalRoute}
            onLogOut={handleLogOut}
            showSubNav={activeMenuItemId !== undefined}
            subNavCategories={activeSubNavCategories}
          />
          {!isUserAuthenticated && (
            <StyledBox>
              <StyledBoxContent>
                <StyledDownloadLinkForm
                  action="https://salad.us19.list-manage.com/subscribe/post?u=dee959e4ca8934a51c2b00168&amp;id=7be7f96426"
                  method="post"
                  id="mc-embedded-subscribe-form"
                  name="mc-embedded-subscribe-form"
                  noValidate
                >
                  <StyledDownloadLinkLabel htmlFor="email">Email</StyledDownloadLinkLabel>
                  <StyledDownloadLinkInput
                    name="EMAIL"
                    id="mce-EMAIL"
                    type="email"
                    placeholder="email@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button label="Send Me A Download Link" variant="secondary" type="submit" />
                </StyledDownloadLinkForm>
                {onLogin && (
                  <StyledLoginButtonContainer>
                    <Button label="Login" variant="secondary" onClick={handleLogin} />
                  </StyledLoginButtonContainer>
                )}
              </StyledBoxContent>
            </StyledBox>
          )}
        </StyledDropdown>
      )}
      {isUserAuthenticated && (
        <StyledAuthenticatedBox>
          {avatar !== undefined && balance !== undefined ? (
            <MobileAuthenticatedPanel
              avatar={avatar}
              balance={balance}
              username={username}
              onClickPanelItem={handlePanelItemClick}
            />
          ) : null}
        </StyledAuthenticatedBox>
      )}
    </div>
  )
}
