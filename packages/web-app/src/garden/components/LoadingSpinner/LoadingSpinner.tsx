import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'

const rotate = keyframes({
  '0%': {
    transform: 'rotate(0deg)',
  },
  '100%': {
    transform: 'rotate(360deg)',
  },
})

const StyledLoadingSpinner = styled.div<LoadingSpinnerProps>((props) => ({
  animation: `${rotate} 0.75s infinite`,
  animationTimingFunction: 'linear',
  border: `4px solid ${props.variant === 'dark' ? props.theme.colors.darkBlue : props.theme.colors.lightGreen}`,
  borderRightColor: 'transparent',
  borderRadius: '50%',
  color: 'transparent',
  display: 'inline-block',
  height: props.size ? props.size : 15,
  width: props.size ? props.size : 15,
}))

export interface LoadingSpinnerProps {
  variant?: 'dark' | 'light'
  size?: number
}

export const LoadingSpinner: FunctionComponent<LoadingSpinnerProps> = ({ size, variant }) => {
  return <StyledLoadingSpinner size={size} variant={variant} />
}
