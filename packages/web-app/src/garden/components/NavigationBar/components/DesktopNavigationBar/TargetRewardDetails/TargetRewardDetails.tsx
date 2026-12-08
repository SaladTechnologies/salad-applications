import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'

const StyledWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 0',
})

const StyledTitle = styled.div(({ theme }) => ({
  lineHeight: '150%',
  textTransform: 'uppercase',
  fontSize: 14,
  fontFamily: theme.typography.fontFamily.primary,
  fontWeight: 350,
  color: theme.colors.white,
  letterSpacing: '1px',
  marginBottom: 5,
}))

interface StyledDetailsProps {
  fixedWidth: boolean
}

const StyledDetails = styled.div<StyledDetailsProps>(({ fixedWidth }) => ({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 0',
  marginLeft: 111,
  width: fixedWidth ? 110 : 'fit-content',
}))

const StyledRewardButtonLabelText = styled.span(({ theme }) => ({
  fontFamily: 'SharpGrotesk-Light09',
  color: theme.colors.green,
  fontWeight: 300,
  fontSize: '36px',
  lineHeight: '36px',
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  maxHeight: 72,
  maxWidth: 145,
  overflow: 'hidden',
  display: '-webkit-box',
  WebkitLineClamp: '2',
  WebkitBoxOrient: 'vertical',
  textOverflow: 'ellipsis',
  whiteSpace: 'pre-wrap',
}))

const StyledRewardButtonLabel = styled.button({
  textAlign: 'start',
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  padding: 0,
})

const StyledRewardLabel = styled.p(({ theme }) => ({
  fontFamily: 'SharpGrotesk-Light09',
  color: theme.colors.green,
  fontWeight: 300,
  fontSize: '36px',
  textAlign: 'start',
  lineHeight: '36px',
  maxHeight: 72,
  width: 'fit-content',
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  overflow: 'hidden',
  margin: '0 0 18px',
}))

const StyledPriceTag = styled.div(({ theme }) => ({
  fontFamily: 'SharpGrotesk-Book25',
  color: theme.colors.green,
  fontSize: 12,
  lineHeight: '18px',
  margin: '8px 0 35px',
}))

const StyledButton = styled.button(({ theme }) => ({
  ...theme.typography.variants.baseS,
  marginTop: 'auto',
  color: theme.colors.lightGreen,
  backgroundColor: 'transparent',
  border: 'none',
  padding: 0,
  width: 'fit-content',
  fontWeight: 400,
  cursor: 'pointer',
  textTransform: 'capitalize',
}))

interface TargetReward {
  label: string
  price: number
  canBeRedeemed: boolean
}
export interface TargetRewardDetailsProps {
  targetReward: TargetReward | null
  onOpenRewardClick: () => void
  onRedeemRewardClick: () => void
  onSelectRewardClick: () => void
  onRemoveRewardClick: () => void
}

export const TargetRewardDetails: FunctionComponent<TargetRewardDetailsProps> = ({
  targetReward,
  onOpenRewardClick,
  onRedeemRewardClick,
  onSelectRewardClick,
  onRemoveRewardClick,
}) => {
  const isTargetRewardSelected = !!targetReward

  const rewardButtonVariant = (() => {
    if (targetReward?.canBeRedeemed) {
      return {
        label: 'Redeem Reward',
        onClick: onRedeemRewardClick,
      }
    }

    if (isTargetRewardSelected) {
      return {
        label: 'Remove Reward',
        onClick: onRemoveRewardClick,
      }
    }

    return {
      label: 'Get Inspired',
      onClick: onSelectRewardClick,
    }
  })()

  return (
    <StyledWrapper>
      <StyledTitle>Target Reward</StyledTitle>
      <StyledDetails fixedWidth={!isTargetRewardSelected}>
        {isTargetRewardSelected ? (
          <StyledRewardButtonLabel onClick={onOpenRewardClick}>
            <StyledRewardButtonLabelText>{targetReward.label}</StyledRewardButtonLabelText>
          </StyledRewardButtonLabel>
        ) : (
          <StyledRewardLabel>No Reward Selected</StyledRewardLabel>
        )}
        {isTargetRewardSelected && <StyledPriceTag>${targetReward.price.toFixed(2)}</StyledPriceTag>}
        <StyledButton onClick={rewardButtonVariant.onClick} type="button">
          {rewardButtonVariant.label}
        </StyledButton>
      </StyledDetails>
    </StyledWrapper>
  )
}
