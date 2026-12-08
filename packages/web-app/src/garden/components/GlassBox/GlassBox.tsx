import styled from '@emotion/styled'
import type { FunctionComponent, ReactNode } from 'react'

export interface GlassBoxProps {
  children: ReactNode
  removeMaxWidth?: boolean
}

const StyledGlassBox = styled.div<GlassBoxProps>(({ theme, removeMaxWidth }) => ({
  border: '1px solid',
  color: theme.colors.darkBlue,
  borderImage:
    'linear-gradient(186.54deg, rgba(252, 252, 252, 0.5), rgba(252, 252, 252, 0.06), rgba(252, 252, 252, 0.7)) 1',
  background: `linear-gradient(186.54deg, rgba(252, 252, 252, 0.06) -32.65%, rgba(252, 252, 252, 0.006) 33.12%, rgba(252, 252, 252, 0.06) 56.13%, rgba(252, 252, 252, 0.12) 99.63%)`,
  boxShadow: `34px 34px 50px rgba(0, 0, 0, 0.1), 16px 8px 73px rgba(252, 252, 252, 0.05), inset -8px -6px 80px rgba(252, 252, 252, 0.05)`,
  backdropFilter: 'blur(35px)',
  maxWidth: removeMaxWidth ? 'none' : 294,
  width: '100%',
  '@media (min-width:376px)': {
    maxWidth: removeMaxWidth ? 'none' : 400,
  },
}))

const GlassBoxContainer = styled.div({
  padding: 36,
})

export const GlassBox: FunctionComponent<GlassBoxProps> = ({ children, removeMaxWidth = false }: GlassBoxProps) => {
  return (
    <StyledGlassBox removeMaxWidth={removeMaxWidth}>
      <GlassBoxContainer>{children}</GlassBoxContainer>
    </StyledGlassBox>
  )
}
