import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../Button'
import { StartButton } from '../../../StartButton'
import type { NavigationBarNotifications } from '../../interfaces'
import SvgNavMenuActive from '../../logos/SvgNavMenuActive'
import SvgPrimaryLogoLockup from '../../logos/SvgPrimaryLogoLockup'
import { getNavigationMenuItems } from '../../menu/MenuItems'
import { AuthenticatedPanel } from '../AuthenticatedPanel'
import type { AccountNavigationMenuItem } from './AccountNavigationMenu'
import { AccountNavigationMenu } from './AccountNavigationMenu'
import { HeaderBanner } from './HeaderBanner'
import { SubNavigationMenu } from './SubnavigationMenu'
import { TargetRewardDetails } from './TargetRewardDetails'
import type { TargetRewardInfo } from './TargetRewardStatus'
import { TargetRewardStatus } from './TargetRewardStatus'

const StyledNavBarWrapper = styled.div({
  height: 60,
  position: 'fixed',
  left: 0,
  top: 0,
  width: '100%',
  zIndex: 10,
})

const StyledNavBar = styled.div(({ theme }) => ({
  background: theme.colors.darkBlue,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.5)',
  height: '100%',
  width: '100%',
  position: 'relative',
  borderBottom: `solid 1px ${theme.colors.lightGreen}`,
}))

const StyledNavBarContainer = styled.div({
  alignItems: 'center',
  display: 'flex',
  height: 'inherit',
  justifyContent: 'space-between',
  margin: '0 auto',
  maxWidth: 1280,
})

const StyledButtonContainer = styled.div({
  height: '100%',
})

const StyledStartButton = styled.div({
  marginRight: 20,
  marginTop: 32,
})

const StyledStartButtonSpacer = styled.div(() => ({
  width: 150,
}))

const StyledLogo = styled.a(() => ({
  alignItems: 'center',
  cursor: 'pointer',
  display: 'flex',
  height: 'inherit',
}))

const StyledLinksContainer = styled.div({
  alignItems: 'center',
  display: 'flex',
  height: 'inherit',
})

const StyledLinkContainer = styled.div({
  height: '100%',
})

interface StyledLinkLabelContainerProps {
  isActive: boolean
}

const StyledLinkLabelContainer = styled.a<StyledLinkLabelContainerProps>((props) => ({
  color: props.isActive ? props.theme.colors.green : props.theme.colors.lightGreen,
  cursor: 'pointer',
  marginRight: 25,
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  position: 'relative',
  justifyContent: 'center',
  textDecoration: 'none',
  textShadow: props.isActive ? '0px 0px 24px rgba(178, 213, 48, 0.7)' : 'none',
  '&:hover': {
    textDecoration: 'none',
    color: props.theme.colors.green,
    textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  },
}))

const StyledLinkLabel = styled.span((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontWeight: 'bold',
  fontSize: '12px',
  lineHeight: '150%',
  letterSpacing: '1px',
  marginTop: 12,
  textTransform: 'uppercase',
}))

const StyledActiveMenuIcon = styled.div({
  position: 'absolute',
  bottom: -2,
})

const StyledNavItemsLeft = styled.div({
  alignItems: 'center',
  display: 'flex',
  height: '100%',
  marginLeft: 15,
})

const StyledNavItemsRight = styled.div({
  position: 'relative',
  alignItems: 'center',
  display: 'flex',
  height: '100%',
  marginRight: 15,
})

interface StyledAccountContainerProps {
  animationType?: AnimationType
  isBonusEarningRateShown: boolean
}

const StyledAccountContainer = styled.div<StyledAccountContainerProps>(
  ({ animationType, isBonusEarningRateShown }) => ({
    position: 'absolute',
    left: isBonusEarningRateShown ? 263 : 125,
    top: 60,
    width: 387,
    minHeight: 184,
    background: 'linear-gradient(124.34deg, rgba(10, 33, 51, 0.8) 29.71%, rgba(84, 100, 112, 0.8) 88.74%)',
    border: '1px solid #B2D530',
    borderRadius: '0px 0px 6px 6px',
    borderTop: 0,
    opacity: animationType === AnimationType.appearing ? 1 : 0,
    transition: '.4s ease',
    display: 'flex',
    gap: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: '30px 16px 11px',
    boxSizing: 'border-box',
  }),
)

export enum AnimationType {
  appearing,
  disappearing,
}

export interface DesktopNavigationBarProps {
  avatar?: ReactElement
  balance?: number
  bonusCard?: ReactElement
  bonusEarningRate?: number
  onClickViewAllBonuses?: () => void
  notifications: NavigationBarNotifications
  onInternalRoute: (path: string) => void
  onLogOut?: () => void
  rightSideButtonLabel?: string
  rightSideButtonClick?: () => void
  startButtonClick?: () => void
  startButtonErrorClick?: () => void
  onRemoveTargetRewardClick: () => void
  onOpenTargetRewardClick: () => void
  onSelectTargetRewardClick: () => void
  startButtonHoverLabel?: string
  startButtonLabel?: string
  startButtonProgress?: number
  headerBannerContent?: ReactElement
  startButtonRunningTime?: { value: number; unit: 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second' }
  startButtonToolTip?: string
  startButtonToolTipError?: boolean
  username?: string
  targetReward: TargetRewardInfo | null
  accountNavigationMenuitems: AccountNavigationMenuItem[]
}

export const DesktopNavigationBar: FunctionComponent<DesktopNavigationBarProps> = ({
  avatar,
  balance,
  bonusCard,
  bonusEarningRate,
  onClickViewAllBonuses,
  notifications,
  onInternalRoute,
  onLogOut,
  rightSideButtonClick,
  rightSideButtonLabel,
  startButtonClick,
  startButtonErrorClick,
  onRemoveTargetRewardClick,
  onOpenTargetRewardClick,
  onSelectTargetRewardClick,
  startButtonLabel,
  startButtonHoverLabel,
  startButtonProgress,
  startButtonRunningTime,
  startButtonToolTip,
  startButtonToolTipError,
  username,
  targetReward,
  accountNavigationMenuitems,
  headerBannerContent,
}) => {
  const [activeMenuItemId, setActiveMenuItemId] = useState<number | undefined>(undefined)
  const [internalRouteClicked, toggleInteralRouteClicked] = useState<boolean>(false)
  const [isAccountContainerShown, setIsAccountContainerShown] = useState<boolean>(false)
  const accountContainerRef = useRef<HTMLDivElement>(null)
  const targetRewardThumbnailWrapperRef = useRef<HTMLButtonElement>(null)
  const [animationType, setAnimationType] = useState(AnimationType.disappearing)

  const handleShowSubNav = (id: number) => {
    if (isAccountContainerShown) {
      setIsAccountContainerShown(false)
    }

    setActiveMenuItemId(id)
  }

  const resetSubnav = () => {
    setActiveMenuItemId(undefined)
    toggleInteralRouteClicked(false)
  }

  const closeAccountContainer = () => {
    if (isAccountContainerShown) {
      setIsAccountContainerShown(false)
    }
  }

  const handleAuthenticatedPanelItemClick = () => {
    setIsAccountContainerShown(!isAccountContainerShown)
  }

  const handleInternalRoute = (path: string) => {
    onInternalRoute(path)
    closeAccountContainer()
    resetSubnav()
    toggleInteralRouteClicked(true)
  }

  const handleOpenTargetRewardClick = () => {
    closeAccountContainer()
    resetSubnav()
    onOpenTargetRewardClick()
  }

  const handleSelectTargetRewardClick = () => {
    closeAccountContainer()
    resetSubnav()
    onSelectTargetRewardClick()
  }

  const handleLogOut = () => {
    if (onLogOut) {
      onLogOut()
      resetSubnav()
      closeAccountContainer()
    }
  }

  useEffect(() => {
    const handleClickOutsideAccountContainer = (event: MouseEvent) => {
      if (!isAccountContainerShown) {
        return
      }

      const shouldHideAccountContainer =
        [accountContainerRef, targetRewardThumbnailWrapperRef]
          .map((elementRef) => {
            return event.target !== elementRef.current && !elementRef.current?.contains(event.target as Node)
          })
          .filter((result) => result === false).length === 0

      if (shouldHideAccountContainer) {
        setAnimationType(AnimationType.disappearing)
      }
    }

    document.addEventListener('mousedown', handleClickOutsideAccountContainer)
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideAccountContainer)
    }
  }, [isAccountContainerShown])

  const onAnimationEnd = () => {
    if (animationType === AnimationType.disappearing) {
      setIsAccountContainerShown(false)
    }
  }

  useEffect(() => {
    setAnimationType(isAccountContainerShown ? AnimationType.appearing : AnimationType.disappearing)
  }, [isAccountContainerShown])

  const isUserAuthenticated = username !== undefined
  const navigationMenuItems = getNavigationMenuItems(isUserAuthenticated, true)
  const activeNavigationMenuItem = navigationMenuItems.find((menu) => menu.id === activeMenuItemId)
  const activeSubNavCategories = activeNavigationMenuItem?.subNavigationGroups ?? []

  return (
    <StyledNavBarWrapper>
      {headerBannerContent && <HeaderBanner>{headerBannerContent}</HeaderBanner>}
      <StyledNavBar onMouseLeave={resetSubnav}>
        <StyledNavBarContainer>
          <StyledNavItemsLeft>
            <StyledLogo href="https://salad.com/download" title="Salad Download">
              <SvgPrimaryLogoLockup alt="Salad logo" width={100} height={50} />
            </StyledLogo>
            <StyledButtonContainer onMouseEnter={resetSubnav}>
              <StyledStartButton>
                {startButtonLabel && startButtonClick ? (
                  <StartButton
                    hoverLabel={startButtonHoverLabel}
                    label={startButtonLabel}
                    onClick={startButtonClick}
                    onClickError={startButtonErrorClick}
                    progress={startButtonProgress}
                    runningTime={startButtonRunningTime}
                    toolTip={startButtonToolTip}
                    toolTipError={startButtonToolTipError}
                  />
                ) : (
                  <StyledStartButtonSpacer />
                )}
              </StyledStartButton>
            </StyledButtonContainer>
            <StyledLinksContainer>
              {navigationMenuItems.map((menuItem) => (
                <StyledLinkContainer key={menuItem.id}>
                  {menuItem.url.startsWith('https') || menuItem.url.startsWith('http') ? (
                    <StyledLinkLabelContainer
                      href={menuItem.url}
                      rel="noopener noreferrer"
                      onMouseOver={
                        menuItem.subNavigationGroups.length <= 0 || internalRouteClicked
                          ? resetSubnav
                          : () => handleShowSubNav(menuItem.id)
                      }
                      onMouseEnter={activeMenuItemId === menuItem.id ? undefined : resetSubnav}
                      isActive={menuItem.id === activeMenuItemId}
                    >
                      <StyledLinkLabel>{menuItem.title}</StyledLinkLabel>
                      {menuItem.id === activeMenuItemId && (
                        <StyledActiveMenuIcon>
                          <SvgNavMenuActive />
                        </StyledActiveMenuIcon>
                      )}
                    </StyledLinkLabelContainer>
                  ) : (
                    <StyledLinkLabelContainer
                      as="div"
                      onMouseOver={
                        menuItem.subNavigationGroups.length <= 0 || internalRouteClicked
                          ? resetSubnav
                          : () => handleShowSubNav(menuItem.id)
                      }
                      onMouseLeave={activeMenuItemId === menuItem.id ? undefined : resetSubnav}
                      onClick={() => handleInternalRoute(menuItem.url)}
                      isActive={menuItem.id === activeMenuItemId}
                    >
                      <StyledLinkLabel>{menuItem.title}</StyledLinkLabel>
                      {menuItem.id === activeMenuItemId && (
                        <StyledActiveMenuIcon>
                          <SvgNavMenuActive />
                        </StyledActiveMenuIcon>
                      )}
                    </StyledLinkLabelContainer>
                  )}
                </StyledLinkContainer>
              ))}
            </StyledLinksContainer>
          </StyledNavItemsLeft>
          <StyledNavItemsRight>
            {!isUserAuthenticated && rightSideButtonLabel !== undefined && rightSideButtonClick !== undefined ? (
              <Button label={rightSideButtonLabel} variant="secondary" onClick={rightSideButtonClick} />
            ) : (
              <>
                {avatar !== undefined && balance !== undefined && isUserAuthenticated ? (
                  <>
                    {isAccountContainerShown && (
                      <StyledAccountContainer
                        animationType={animationType}
                        isBonusEarningRateShown={!!bonusEarningRate}
                        onTransitionEnd={onAnimationEnd}
                        ref={accountContainerRef}
                      >
                        <TargetRewardDetails
                          targetReward={targetReward}
                          onOpenRewardClick={handleOpenTargetRewardClick}
                          onSelectRewardClick={handleSelectTargetRewardClick}
                          onRemoveRewardClick={onRemoveTargetRewardClick}
                          onRedeemRewardClick={handleOpenTargetRewardClick}
                        />
                        <AccountNavigationMenu
                          onInternalRouteClick={handleInternalRoute}
                          onLogOutClick={handleLogOut}
                          menuItems={accountNavigationMenuitems}
                        />
                      </StyledAccountContainer>
                    )}
                    <AuthenticatedPanel
                      avatar={avatar}
                      username={username}
                      notifications={notifications}
                      bonusEarningRate={bonusEarningRate}
                      balanceJSX={
                        <TargetRewardStatus
                          balance={balance}
                          targetReward={targetReward}
                          isBonusEarningRateShown={!!bonusEarningRate}
                          targetRewardThumbnailWrapperRef={targetRewardThumbnailWrapperRef}
                          isTargetRewardThumbnailMinimized={animationType === AnimationType.disappearing}
                          onClickBalance={handleAuthenticatedPanelItemClick}
                          onClickTargetReward={handleOpenTargetRewardClick}
                        />
                      }
                      onClickAvatar={handleAuthenticatedPanelItemClick}
                      onClickUsername={handleAuthenticatedPanelItemClick}
                    />
                  </>
                ) : null}
              </>
            )}
          </StyledNavItemsRight>
        </StyledNavBarContainer>
        {activeMenuItemId !== undefined && (
          <SubNavigationMenu
            bonusCard={activeMenuItemId === 5 ? bonusCard : undefined}
            onClickViewAllBonuses={onClickViewAllBonuses}
            onInternalRoute={handleInternalRoute}
            onMouseLeave={resetSubnav}
            subNavCategories={activeSubNavCategories}
          />
        )}
      </StyledNavBar>
    </StyledNavBarWrapper>
  )
}
