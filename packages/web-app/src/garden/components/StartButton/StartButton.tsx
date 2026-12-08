// keyframes does exist and works, need to find a TS solution for this error
import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import { X } from '../../icons'
import type { FunctionComponent } from 'react'
import { useEffect, useState } from 'react'
import { useIntl } from 'react-intl'
import { SvgIcon } from '../SvgIcon'

const skew = 30

export interface StartButtonProps {
  height?: number
  hoverLabel?: string
  label: string
  onClick: () => void
  onClickError?: () => void
  progress?: number
  runningTime?: { value: number; unit: 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second' }
  width?: number
  toolTip?: string
  toolTipError?: boolean
}

const choppingAnimation = keyframes({
  '0%': {
    boxShadow: '0px 0px 4px #DBF1C1, 0px 0px 34px rgba(83, 166, 38, 0.9), 0px 0px 14px #B2D530',
    border: '1px solid #DBF1C1',
  },
  '50%': { boxShadow: '0px 0px 14px #B2D530', border: '1px solid #53A626' },
  '100%': {
    boxShadow: '0px 0px 24px rgba(178, 213, 48, 0.4), inset 0px 0px 30px #53A626',
    border: '1px solid #53A626',
  },
})

const moveBackground = keyframes({
  '0%': {
    backgroundPosition: '0% 0%',
  },
  '100%': {
    backgroundPosition: '100% 0%',
  },
})

const ButtonContainer = styled.div<Pick<StartButtonProps, 'height' | 'width'>>((props) => ({
  WebkitAppRegion: 'none',
  position: 'relative',
  width: props.width,
  marginRight: 30,
  height: '2rem',
}))

const Button = styled.div<Pick<StartButtonProps, 'height' | 'width' | 'progress'>>((props) => ({
  animation: props.progress === 1 ? `${choppingAnimation} 3s infinite` : '',
  background:
    props.progress === 0 || (props.progress && props.progress < 1)
      ? props.theme.colors.lightGreen
      : props.theme.colors.green,
  border:
    props.progress === 0 || (props.progress && props.progress < 1)
      ? `1px solid ${props.theme.colors.lightGreen}`
      : `1px solid ${props.theme.colors.mediumGreen}`,
  boxShadow: props.progress === 1 ? '0px 0px 24px rgba(178, 213, 48, 0.4), inset 0px 0px 30px #53A626' : 'none',
  cursor: 'pointer',
  height: props.height,
  marginLeft: props.height && (Math.tan((skew * Math.PI) / 180) * props.height) / 2,
  position: 'relative',
  transform: `skewX(-${skew}deg)`,
  width: props.width,
}))

const Progress = styled.div<Pick<StartButtonProps, 'width' | 'progress'>>((props) => ({
  width: props.progress && `${props.progress * 100}%`,
  height: 'inherit',
  overflow: 'hidden',
  position: 'relative',
  transition: props.progress === 0 || (props.progress && props.progress < 1) ? 'unset' : 'width 1s ease-in-out',
  '&:before': {
    height: 'inherit',
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: props.width,
    backgroundImage: 'linear-gradient(90deg, #B2D530, #ddf77e, #B2D530, #ddf77e)',
    backgroundSize: '300% 100%',
    backgroundRepeat: 'repeat-x',
    animation: `${moveBackground} 1.5s linear infinite`,
  },
}))

const Content = styled.div((props) => ({
  alignItems: 'center',
  bottom: 0,
  display: 'flex',
  flexDirection: 'column',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  fontWeight: 500,
  justifyContent: 'center',
  left: 0,
  letterSpacing: 1,
  position: 'absolute',
  right: 0,
  textTransform: 'uppercase',
  transform: `skewX(${skew}deg)`,
  top: 0,
}))

const FormattedRuntime = styled.span({
  fontSize: 8,
  textAlign: 'center',
})

const ErrorIconContainer = styled.div((props) => ({
  position: 'absolute',
  top: 0,
  right: -11.5,
  cursor: 'pointer',
  '&:hover': {
    opacity: 0.8,
  },
  width: 0,
  height: 0,
  borderStyle: 'solid',
  borderWidth: '19.1px 11px 0 11px',
  borderColor: `${props.theme.colors.orange} transparent transparent transparent`,
}))

const ErrorIcon = styled.div((props) => ({
  position: 'absolute',
  color: props.theme.colors.white,
  top: -22,
  left: -2.5,
  fontWeight: 'bold',
}))

const StyledToolTip = styled.div<Pick<StartButtonProps, 'toolTipError'>>((props) => ({
  alignItems: 'flex-start',
  background: props.toolTipError ? props.theme.colors.red : props.theme.colors.green,
  color: props.toolTipError ? props.theme.colors.white : props.theme.colors.darkBlue,
  display: 'flex',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  lineHeight: '18px',
  width: 294,
  justifyContent: 'space-between',
  padding: 12,
  marginTop: 22,
  marginLeft: -5,
  position: 'absolute',
  zIndex: 1,
}))

const StyledCloseIcon = styled.div({
  cursor: 'pointer',
})

export const StartButton: FunctionComponent<StartButtonProps> = ({
  height = 40,
  hoverLabel,
  label,
  onClick,
  onClickError,
  progress,
  runningTime,
  width = 120,
  toolTip,
  toolTipError,
}) => {
  const [isHovering, setHovering] = useState(false)
  const [showToolTip, setShowToolTip] = useState(toolTip !== undefined)

  useEffect(() => {
    if (toolTip) {
      setShowToolTip(true)
    }
  }, [toolTip])

  const intl = useIntl()
  const sublabel =
    runningTime !== undefined
      ? intl.formatNumber(runningTime.value, { style: 'unit', unit: runningTime.unit, unitDisplay: 'short' })
      : undefined

  return (
    <ButtonContainer height={height} width={width}>
      <Button
        progress={progress}
        height={height}
        width={width}
        onClick={onClick}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        {progress === 0 || (progress && progress < 1 && <Progress width={width} progress={progress} />)}
        <Content>
          {isHovering && hoverLabel !== undefined ? hoverLabel : label}
          {sublabel !== undefined && <FormattedRuntime>{sublabel}</FormattedRuntime>}
          {onClickError !== undefined && (
            <ErrorIconContainer onClick={onClickError}>
              <ErrorIcon>!</ErrorIcon>
            </ErrorIconContainer>
          )}
        </Content>
      </Button>
      {toolTip && showToolTip && (
        <StyledToolTip toolTipError={toolTipError}>
          {toolTip}
          <StyledCloseIcon onClick={() => setShowToolTip(false)}>
            <SvgIcon size={'large'} stroke={toolTipError ? 'white' : 'dark'}>
              <X />
            </SvgIcon>
          </StyledCloseIcon>
        </StyledToolTip>
      )}
    </ButtonContainer>
  )
}
