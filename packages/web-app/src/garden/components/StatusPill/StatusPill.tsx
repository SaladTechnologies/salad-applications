import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { Text } from '../Text'

interface StyledPillProps {
  backgroundColor: string
}

const StyledPill = styled.div<StyledPillProps>(({ backgroundColor }) => ({
  background: backgroundColor,
  borderRadius: 2,
  cursor: 'default',
  width: 'max-content',
}))

interface StyledContainerProps {
  lightText?: boolean
}

const StyledContainer = styled.div<StyledContainerProps>(({ lightText, theme }) => ({
  color: lightText ? theme.colors.lightGreen : theme.colors.darkBlue,
  padding: '2px 8px',
}))

export interface StatusPillProps {
  backgroundColor: string
  lightText?: boolean
  status: string
}

export const StatusPill: FunctionComponent<StatusPillProps> = ({
  backgroundColor,
  lightText,
  status,
}: StatusPillProps) => {
  return (
    <StyledPill backgroundColor={backgroundColor}>
      <StyledContainer lightText={lightText}>
        <Text variant="baseS">{status}</Text>
      </StyledContainer>
    </StyledPill>
  )
}
