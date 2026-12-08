import styled from '@emotion/styled'
import type { FunctionComponent, ReactNode } from 'react'
import { Scrollbars } from 'react-custom-scrollbars-2'

const StyledScrollThumb = styled.div<MobileScrollbarProps>((props) => ({
  backgroundColor: props.theme.colors.darkBlue,
  borderRadius: 2,
  position: 'fixed',
  right: 0,
  width: 4,
}))

const StyledScrollVertical = styled.div({
  backgroundColor: 'rgba(10, 33, 51, 0.3)',
  height: '100%',
  right: '45%',
  top: 0,
  width: '1px',
})

const StyledScrollVerticalTablet = styled.div({
  display: 'none',
})

interface MobileScrollbarProps {
  children: ReactNode
  isTablet?: boolean
}

export const MobileScrollbar: FunctionComponent<MobileScrollbarProps> = ({ children, isTablet }) => {
  const renderThumb = (props: MobileScrollbarProps) => <StyledScrollThumb {...props} />
  const renderTrackVertical = (props: Record<string, unknown>) =>
    isTablet ? <StyledScrollVerticalTablet {...props} /> : <StyledScrollVertical {...props} />

  return (
    <Scrollbars renderThumbVertical={renderThumb} renderTrackVertical={renderTrackVertical}>
      {children}
    </Scrollbars>
  )
}
