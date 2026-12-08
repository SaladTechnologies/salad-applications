import styled from '@emotion/styled'
import type { FunctionComponent, ReactNode } from 'react'

const StyledContainer = styled.div({
  margin: '0 auto',
  maxWidth: 1280,
  width: '100%',
})

export interface ContainerProps {
  children: ReactNode
}

export const Container: FunctionComponent<ContainerProps> = ({ children }) => {
  return <StyledContainer>{children}</StyledContainer>
}
