import type { FunctionComponent, ReactNode } from 'react'
import { LeadingIcon, StyledButton, TrailingIcon } from './Button'

const StyledLink = StyledButton.withComponent('a')

export interface ButtonLinkProps {
  fill?: string
  label: string
  leadingIcon?: ReactNode
  outlineColor?: string
  size?: 'small' | 'medium' | 'large'
  target?: '_self' | '_blank' | '_parent' | '_top'
  rel?: string
  to: string
  trailingIcon?: ReactNode
  variant?: 'primary' | 'primary-basic' | 'secondary' | 'outlined' | 'text'
}

export const ButtonLink: FunctionComponent<ButtonLinkProps> = ({
  label,
  outlineColor,
  fill,
  to,
  target,
  rel,
  leadingIcon,
  size = 'medium',
  trailingIcon,
  variant = 'primary',
}) => {
  return (
    <StyledLink
      href={to}
      target={target ? target : '_self'}
      rel={rel}
      fill={fill}
      outlineColor={outlineColor}
      size={size}
      variant={variant}
      hasLinkStyles={true}
    >
      {leadingIcon && <LeadingIcon>{leadingIcon}</LeadingIcon>}
      {label}
      {trailingIcon && <TrailingIcon>{trailingIcon}</TrailingIcon>}
    </StyledLink>
  )
}
