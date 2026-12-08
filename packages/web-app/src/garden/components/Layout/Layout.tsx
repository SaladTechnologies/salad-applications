import styled from '@emotion/styled'
import type { FunctionComponent, ReactNode } from 'react'
import { Text } from '../Text'

export interface LayoutProps {
  children: ReactNode
  background?: string
  title?: string
  titleColor?: string
}

const StyledLayout = styled.div<LayoutProps>((props) => ({
  background: props.background ? props.background : props.theme.gradient.primary,
  padding: '25px 36px 25px',
  '@media (min-width:600px)': {
    padding: '50px 62px 50px',
  },
  '@media (min-width:1200px)': {
    padding: '74px 104px 74px',
  },
}))

const StyledTitle = styled.div<LayoutProps>((props) => ({
  color: props.titleColor ? props.titleColor : props.theme.colors.lightGreen,
}))

export const Layout: FunctionComponent<LayoutProps> = ({ children, title, background }: LayoutProps) => {
  return (
    <StyledLayout background={background}>
      {title && (
        <StyledTitle>
          <Text as="h1" variant="headline">
            {title}
          </Text>
        </StyledTitle>
      )}
      {children}
    </StyledLayout>
  )
}
