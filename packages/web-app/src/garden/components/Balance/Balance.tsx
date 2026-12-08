import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { useIntl } from 'react-intl'

const StyledBalance = styled.div(({ theme }) => ({
  ...theme.typography.variants.baseL,
  color: theme.colors.green,
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
}))

const StyledThousandths = styled.span(({ theme }) => ({
  ...theme.typography.variants.baseM,
  marginRight: 2,
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  opacity: 0.6,
}))

const StyledTargetRewardPrice = styled.span(({ theme }) => ({
  ...theme.typography.variants.baseM,
  color: theme.colors.green,
  fontWeight: 500,
  opacity: 0.6,
  textShadow: '0px 0px 24px rgba(178, 213, 48, 0.7)',
  marginLeft: 2,
}))

export interface BalanceProps {
  balance: number
  targetRewardPrice?: number
}

export const Balance: FunctionComponent<BalanceProps> = ({ balance, targetRewardPrice }) => {
  const intl = useIntl()
  const label = `$${intl.formatNumber(balance, { style: 'decimal', minimumFractionDigits: 4 })}`
  const hundredths = label.substring(0, label.length - 2)
  const tenThousandths = label.substring(label.length - 2)

  return (
    <StyledBalance aria-label={label}>
      <span aria-hidden="true">{hundredths}</span>
      <StyledThousandths aria-hidden="true">{tenThousandths}</StyledThousandths>
      {targetRewardPrice && (
        <>
          <span>/</span>
          <StyledTargetRewardPrice>${targetRewardPrice}</StyledTargetRewardPrice>
        </>
      )}
    </StyledBalance>
  )
}
