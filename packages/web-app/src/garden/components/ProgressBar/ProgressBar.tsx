import type { CSSObject } from '@emotion/styled'
import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { useIntl } from 'react-intl'

const ProgressBarContainer = styled.div<Pick<ProgressBarProps, 'borderColor'>>((props) => ({
  height: '10px',
  position: 'relative',
  border: props.borderColor ? `1px solid ${props.borderColor}` : '1px solid #DBF1C1',
  borderRadius: 1,
  backgroundColor: props.theme.colors.darkBlue,
}))

interface BarProps {
  barColor?: string
  progressLineWidth: number
}

const Bar = styled.div<BarProps>(({ theme, progressLineWidth, barColor }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  bottom: 0,
  width: `${progressLineWidth}%`,
  background: barColor || theme.colors.green,
  transition: '.3s ease',
}))

const LabelContainer = styled.div(() => ({
  marginBottom: '4px',
  display: 'flow-root',
}))

const Experience = styled.span((props): CSSObject => {
  const styles: CSSObject = props.theme.typography.variants.baseXS
  return {
    ...styles,
    float: 'right',
    color: props.theme.colors.darkBlue,
  }
})
const Label = styled.span((props): CSSObject => {
  const styles: CSSObject = props.theme.typography.variants.baseXS
  return {
    ...styles,
    float: 'left',
  }
})

const ProgressBarIconWrapper = styled.div({
  width: '85%',
  height: '100%',
  position: 'relative',
  margin: '0 auto',
})

const ProgressBarIcon = styled.div<BarProps>(({ theme, progressLineWidth }) => ({
  ...theme.typography.variants.baseXS,
  boxSizing: 'border-box',
  display: 'flex',
  justifyContent: 'center',
  width: 50,
  background: theme.colors.green,
  border: `1px solid ${theme.colors.black}`,
  boxShadow: `0px 0px 10px ${theme.colors.lightGreen}`,
  borderRadius: '24px',
  padding: '4px',
  left: `calc(${progressLineWidth}% - 25px)`,
  position: 'absolute',
  bottom: '-8px',
  fontWeight: 500,
  zIndex: 1,
  transition: '.3s ease',
}))
export interface ProgressBarProps {
  barColor?: string
  borderColor?: string
  label?: string
  current: number
  totalRequired: number | undefined
  currentLabel?: number
  totalRequiredLabel?: number
  isProgressIconShown?: boolean
  isProgressLabelShown?: boolean
}

const getProgressLineWidth = (current: number, totalRequired: number | undefined): number => {
  if (!totalRequired) {
    return 100
  }

  const balanceToPriceRatio = (current / totalRequired) * 100

  return balanceToPriceRatio >= 100 ? 100 : Math.floor(balanceToPriceRatio)
}

export const ProgressBar: FunctionComponent<ProgressBarProps> = ({
  label,
  totalRequired,
  current,
  barColor,
  borderColor,
  currentLabel,
  totalRequiredLabel,
  isProgressIconShown = false,
  isProgressLabelShown = true,
}: ProgressBarProps) => {
  const intl = useIntl()

  const progressLineWidth = getProgressLineWidth(current, totalRequired)

  return (
    <>
      <LabelContainer>
        {label && <Label> {label} </Label>}
        {isProgressLabelShown && totalRequired && (
          <Experience>
            {currentLabel && totalRequiredLabel ? (
              <span>
                {intl.formatNumber(currentLabel)} / {intl.formatNumber(totalRequiredLabel)}
              </span>
            ) : (
              <span>
                {intl.formatNumber(current)} / {intl.formatNumber(totalRequired)}
              </span>
            )}
          </Experience>
        )}
      </LabelContainer>
      <ProgressBarContainer borderColor={borderColor}>
        {isProgressIconShown && (
          <ProgressBarIconWrapper>
            <ProgressBarIcon progressLineWidth={progressLineWidth}>{progressLineWidth}%</ProgressBarIcon>
          </ProgressBarIconWrapper>
        )}
        <Bar progressLineWidth={progressLineWidth} barColor={barColor} />
      </ProgressBarContainer>
    </>
  )
}
