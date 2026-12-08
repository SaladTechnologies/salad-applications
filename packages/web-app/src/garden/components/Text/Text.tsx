import type { CSSObject } from '@emotion/react'
import styled from '@emotion/styled'
import type { FunctionComponent, ReactNode } from 'react'

const StyledText = styled.span<TextProps>((props): CSSObject => {
  let styles: CSSObject
  switch (props.variant) {
    case 'headline':
      styles = props.theme.typography.variants.headline
      break
    case 'base4XL':
      styles = props.theme.typography.variants.base4XL
      break
    case 'base3XL':
      styles = props.theme.typography.variants.base3XL
      break
    case 'baseXXL':
      styles = props.theme.typography.variants.baseXXL
      break
    case 'baseXL':
      styles = props.theme.typography.variants.baseXL
      break
    case 'baseL':
      styles = props.theme.typography.variants.baseL
      break
    case 'baseM':
      styles = props.theme.typography.variants.baseM
      break
    case 'baseS':
      styles = props.theme.typography.variants.baseS
      break
    case 'baseXS':
      styles = props.theme.typography.variants.baseXS
      break
    case 'baseXXS':
      styles = props.theme.typography.variants.baseXXS
      break
    default:
      styles = props.theme.typography.variants.baseL
      break
  }
  return {
    ...styles,
    paddingBottom: props.as === 'span' || !props.as ? '0px' : '36px',
  }
})

export interface TextProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span'
  ariaLabel?: string
  children: ReactNode
  className?: string
  variant?:
    'headline' | 'base4XL' | 'base3XL' | 'baseXXL' | 'baseXL' | 'baseL' | 'baseM' | 'baseS' | 'baseXS' | 'baseXXS'
}

export const Text: FunctionComponent<TextProps> = ({ as, ariaLabel, children, variant, className }: TextProps) => {
  return (
    <StyledText
      className={className}
      aria-label={ariaLabel ? ariaLabel : undefined}
      as={as ? as : 'span'}
      variant={variant}
    >
      {children}
    </StyledText>
  )
}
