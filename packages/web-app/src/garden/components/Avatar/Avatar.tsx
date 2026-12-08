import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'

type VariantTypes = 'highlighted' | 'pulse' | 'error' | 'outlined'

interface StyledContainerIconProps {
  avatarSize: number
}

const StyledContainerIcon = styled.div<StyledContainerIconProps>(({ avatarSize }) => ({
  height: avatarSize,
  position: 'relative',
  width: avatarSize,
}))

const pulseAnimation = keyframes({
  '0%': {
    boxShadow: '0px 0px 24px #B2D530',
  },
  '25%': {
    filter: 'drop-shadow(0px 0px 14px rgba(219, 241, 193, 0.8)), drop-shadow(0px 0px 34px rgba(83, 166, 38, 0.7))',
  },
  '75%': {
    boxShadow: '0px 0px 24px #B2D530',
  },
  '100%': {
    filter: 'drop-shadow(0px 0px 14px rgba(219, 241, 193, 0.8)), drop-shadow(0px 0px 34px rgba(83, 166, 38, 0.7))',
  },
})

interface StyledIconProps {
  variant?: VariantTypes
}

const StyledIcon = styled.div<StyledIconProps>(({ theme, variant }) => {
  return {
    alignItems: 'center',
    animation: variant === 'pulse' ? `${pulseAnimation} 1s infinite` : '',
    background: theme.colors.darkBlue,
    /* This boxShadow property is used to create a border without adding width/height to icon */
    boxShadow:
      variant === 'highlighted'
        ? `0px 0px 0px 4px ${theme.colors.green}`
        : variant === 'error'
          ? `0px 0px 0px 4px ${theme.colors.red}`
          : variant === 'outlined'
            ? `0px 0px 0px 2px ${theme.colors.lightGreen}`
            : 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    height: 'inherit',
    justifyContent: 'center',
    position: 'absolute',
    width: 'inherit',
  }
})

interface StyledBoxShadowProps {
  avatarSize: number
  variant?: VariantTypes
}

const StyledBoxShadow = styled.div<StyledBoxShadowProps>(({ avatarSize, theme, variant }) => ({
  alignItems: 'center',
  animation: variant === 'pulse' ? `${pulseAnimation} 3s infinite` : '',
  /* This boxShadow property is used to apply the desired box-shadow effect for the icon */
  boxShadow:
    variant === 'highlighted'
      ? `0px 0px 24px ${theme.colors.green}`
      : variant === 'error'
        ? `0px 0px 24px ${theme.colors.red}`
        : 'none',
  borderRadius: '50%',
  display: 'flex',
  height: avatarSize,
  justifyContent: 'center',
  position: 'absolute',
  width: avatarSize,
}))

export interface AvatarProps {
  alt: string
  avatarSize?: number
  onClick?: () => void
  src: string
  variant?: VariantTypes
  children?: ReactElement
}

export const Avatar: FunctionComponent<AvatarProps> = ({ alt, avatarSize, onClick, src, variant, children }) => {
  const size = avatarSize ? avatarSize : 48

  return (
    <StyledContainerIcon avatarSize={size}>
      <StyledIcon variant={variant} onClick={onClick}>
        <StyledBoxShadow avatarSize={size} variant={variant}>
          <img alt={alt} src={src} height={size} width={size} />
          {children}
        </StyledBoxShadow>
      </StyledIcon>
    </StyledContainerIcon>
  )
}
