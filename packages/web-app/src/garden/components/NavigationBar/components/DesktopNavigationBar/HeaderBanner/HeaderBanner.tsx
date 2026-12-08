import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'

const StyledHeaderBannerWrapper = styled.div({
  width: '100%',
  height: 55,
  background: 'var(--gradients-green-gradient, linear-gradient(124deg, #53A626 29.71%, #B2D530 88.74%))',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'row',
})

interface HeaderBannerProps {
  children: ReactElement
}

export const HeaderBanner: FunctionComponent<HeaderBannerProps> = ({ children }) => {
  return <StyledHeaderBannerWrapper>{children}</StyledHeaderBannerWrapper>
}
