import styled from '@emotion/styled'
import type { FunctionComponent, RefObject } from 'react'
import { Balance } from '../../../../Balance'
import { ProgressBar } from '../../../../ProgressBar'
import NoTargetRewardAlter from './assets/NoTargetRewardAlter.png'

interface StyledThumbnailButtonWrapperProps {
  isTargetRewardThumbnailMinimized: boolean
  isTargetRewardSelected: boolean
  isBonusEarningRateShown: boolean
}

const StyledThumbnailButtonWrapperSpace = styled.div({
  fontFamily: 'SharpGrotesk-Light09',
  width: 42,
  height: 56,
})

const StyledThumbnailButtonWrapper = styled.button<StyledThumbnailButtonWrapperProps>(
  ({ isBonusEarningRateShown, isTargetRewardThumbnailMinimized, isTargetRewardSelected }) => ({
    fontFamily: 'SharpGrotesk-Book25',
    position: 'absolute',
    left: isBonusEarningRateShown ? 223 : 85,
    top: 16,
    padding: 0,
    background: 'none',
    cursor: isTargetRewardThumbnailMinimized || isTargetRewardSelected ? 'pointer' : 'default',
    width: 40,
    height: 56,
    transition: '.6s ease',
    border: 'none',
    transform: isTargetRewardThumbnailMinimized ? 'none' : 'scale(2.4) translate(35.5px, 60px)',
    zIndex: 2,
  }),
)

interface StyledTargetRewardThumbnailProps {
  isTargetRewardThumbnailMinimized: boolean
}

const StyledTargetRewardThumbnail = styled.img<StyledTargetRewardThumbnailProps>(
  ({ theme, isTargetRewardThumbnailMinimized }) => ({
    width: '100%',
    height: '100%',
    boxShadow: isTargetRewardThumbnailMinimized
      ? `2px -2px 0px ${theme.colors.green}`
      : `1px -1px 0px ${theme.colors.green}`,
  }),
)

const StyledRewardContainer = styled.div({
  marginTop: 20,
  width: 250,
  cursor: 'pointer',
  display: 'inline-block',
  marginLeft: 16,
  zIndex: 1,
})

const StyledBalanceContainer = styled.div({
  marginRight: 16,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
})

const StyledProgressBarContainer = styled.div({
  marginRight: -12,
})

const StyledRewardLabel = styled.p(({ theme }) => ({
  ...theme.typography.variants.baseXS,
  color: theme.colors.lightGreen,
  letterSpacing: '1px',
  textTransform: 'uppercase',
  fontWeight: 700,
}))

export interface TargetRewardInfo {
  id: string
  label: string
  imageSrc: string
  price: number
  canBeRedeemed: boolean
}

interface TargetRewardStatusProps {
  balance: number
  isBonusEarningRateShown: boolean
  onClickBalance: () => void
  onClickTargetReward: () => void
  targetReward: TargetRewardInfo | null
  targetRewardThumbnailWrapperRef: RefObject<HTMLButtonElement | null>
  isTargetRewardThumbnailMinimized: boolean
}

export const TargetRewardStatus: FunctionComponent<TargetRewardStatusProps> = ({
  balance,
  targetReward,
  isBonusEarningRateShown,
  onClickBalance,
  onClickTargetReward,
  targetRewardThumbnailWrapperRef,
  isTargetRewardThumbnailMinimized,
}) => {
  const isTargetRewardSelected = !!targetReward

  const handleOpenTargetRewardClick = () => {
    const isTargetRewardUnselectedAndBigThumbnailImage = !isTargetRewardSelected && !isTargetRewardThumbnailMinimized

    if (isTargetRewardUnselectedAndBigThumbnailImage) {
      return
    }

    if (isTargetRewardThumbnailMinimized) {
      return onClickBalance()
    }

    onClickTargetReward()
  }

  return (
    <>
      <StyledThumbnailButtonWrapperSpace />
      <StyledThumbnailButtonWrapper
        onClick={handleOpenTargetRewardClick}
        ref={targetRewardThumbnailWrapperRef}
        isBonusEarningRateShown={isBonusEarningRateShown}
        isTargetRewardSelected={isTargetRewardSelected}
        isTargetRewardThumbnailMinimized={isTargetRewardThumbnailMinimized}
      >
        <StyledTargetRewardThumbnail
          src={isTargetRewardSelected ? targetReward?.imageSrc : NoTargetRewardAlter}
          alt={`${targetReward?.label || 'blank'} target reward thumbnail`}
          isTargetRewardThumbnailMinimized={isTargetRewardThumbnailMinimized}
        />
      </StyledThumbnailButtonWrapper>
      <StyledRewardContainer onClick={onClickBalance}>
        <StyledBalanceContainer>
          <StyledRewardLabel>{isTargetRewardSelected ? 'Reward' : 'Select a reward'}</StyledRewardLabel>
          <Balance balance={balance} targetRewardPrice={targetReward?.price} />
        </StyledBalanceContainer>
        <StyledProgressBarContainer>
          <ProgressBar
            current={balance}
            totalRequired={targetReward?.price}
            barColor={
              isTargetRewardSelected
                ? 'linear-gradient(124.34deg, #53A626 29.71%, #B2D530 88.74%)'
                : 'linear-gradient(124.34deg, #1F4F22 29.71%, #53A626 88.74%)'
            }
            isProgressIconShown={isTargetRewardSelected}
            isProgressLabelShown={false}
          />
        </StyledProgressBarContainer>
      </StyledRewardContainer>
    </>
  )
}
