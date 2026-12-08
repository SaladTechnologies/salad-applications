import type { FunctionComponent, ReactElement } from 'react'
import { Desktop, Mobile, Tablet } from '../Breakpoints'
import { DesktopNavigationBar } from './components/DesktopNavigationBar'
import type { AccountNavigationMenuItem } from './components/DesktopNavigationBar/AccountNavigationMenu'
import type { TargetRewardInfo } from './components/DesktopNavigationBar/TargetRewardStatus'
import { MobileNavigationBar } from './components/MobileNavigationBar'
import { TabletNavigationBar } from './components/TabletNavigationBar'
import type { NavigationBarNotifications } from './interfaces'

export interface NavigationBarProps {
  avatar?: ReactElement
  balance?: number
  bonusCard?: ReactElement
  headerBannerContent?: ReactElement
  bonusEarningRate?: number
  notifications: NavigationBarNotifications
  onClickAvatar?: () => void
  onClickUsername?: () => void
  onClickViewAllBonuses?: () => void
  onInternalRoute: (path: string) => void
  onLogin?: () => void
  onLogOut?: () => void
  rightSideButtonLabel?: string
  rightSideButtonClick?: () => void
  startButtonClick?: () => void
  startButtonErrorClick?: () => void
  onRemoveTargetRewardClick: () => void
  onSelectTargetRewardClick: () => void
  onOpenTargetRewardClick: () => void
  startButtonHoverLabel?: string
  startButtonLabel?: string
  startButtonProgress?: number
  startButtonRunningTime?: { value: number; unit: 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second' }
  startButtonToolTip?: string
  startButtonToolTipError?: boolean
  username?: string
  targetReward: TargetRewardInfo | null
  accountNavigationMenuitems: AccountNavigationMenuItem[]
}

export const NavigationBar: FunctionComponent<NavigationBarProps> = ({
  avatar,
  balance,
  bonusCard,
  headerBannerContent,
  bonusEarningRate,
  notifications,
  onClickViewAllBonuses,
  onInternalRoute,
  onLogin,
  onLogOut,
  rightSideButtonClick,
  rightSideButtonLabel,
  startButtonClick,
  startButtonErrorClick,
  onRemoveTargetRewardClick,
  onSelectTargetRewardClick,
  onOpenTargetRewardClick,
  startButtonLabel,
  startButtonHoverLabel,
  startButtonProgress,
  startButtonRunningTime,
  startButtonToolTip,
  startButtonToolTipError,
  username,
  targetReward,
  accountNavigationMenuitems,
}) => {
  return (
    <>
      <Desktop>
        <DesktopNavigationBar
          avatar={avatar}
          balance={balance}
          bonusCard={bonusCard}
          headerBannerContent={headerBannerContent}
          bonusEarningRate={bonusEarningRate}
          notifications={notifications}
          onClickViewAllBonuses={onClickViewAllBonuses}
          onRemoveTargetRewardClick={onRemoveTargetRewardClick}
          onSelectTargetRewardClick={onSelectTargetRewardClick}
          onLogOut={onLogOut}
          onInternalRoute={onInternalRoute}
          username={username}
          rightSideButtonClick={rightSideButtonClick}
          rightSideButtonLabel={rightSideButtonLabel}
          startButtonClick={startButtonClick}
          startButtonLabel={startButtonLabel}
          startButtonHoverLabel={startButtonHoverLabel}
          startButtonErrorClick={startButtonErrorClick}
          startButtonProgress={startButtonProgress}
          startButtonRunningTime={startButtonRunningTime}
          startButtonToolTip={startButtonToolTip}
          startButtonToolTipError={startButtonToolTipError}
          targetReward={targetReward}
          onOpenTargetRewardClick={onOpenTargetRewardClick}
          accountNavigationMenuitems={accountNavigationMenuitems}
        />
      </Desktop>
      <Tablet>
        <TabletNavigationBar
          avatar={avatar}
          balance={balance}
          bonusEarningRate={bonusEarningRate}
          notifications={notifications}
          onLogOut={onLogOut}
          onInternalRoute={onInternalRoute}
          username={username}
          rightSideButtonClick={rightSideButtonClick}
          rightSideButtonLabel={rightSideButtonLabel}
          startButtonClick={startButtonClick}
          startButtonLabel={startButtonLabel}
          startButtonHoverLabel={startButtonHoverLabel}
          startButtonErrorClick={startButtonErrorClick}
          startButtonProgress={startButtonProgress}
          startButtonRunningTime={startButtonRunningTime}
        />
      </Tablet>
      <Mobile>
        <MobileNavigationBar
          avatar={avatar}
          balance={balance}
          onLogin={onLogin}
          onLogOut={onLogOut}
          onInternalRoute={onInternalRoute}
          username={username}
        />
      </Mobile>
    </>
  )
}
