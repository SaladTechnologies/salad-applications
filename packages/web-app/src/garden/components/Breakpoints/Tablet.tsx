import type { FunctionComponent, ReactElement } from 'react'
import { useMediaQuery } from 'react-responsive'

export interface TabletProps {
  children: ReactElement
}

export const Tablet: FunctionComponent<TabletProps> = ({ children }) => {
  const isTablet = useMediaQuery({
    minWidth: 768,
    maxWidth: 991,
  })

  return isTablet ? children : null
}
