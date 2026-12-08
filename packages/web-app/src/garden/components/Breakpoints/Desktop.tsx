import type { FunctionComponent, ReactElement } from 'react'
import { useMediaQuery } from 'react-responsive'

export interface DesktopProps {
  children: ReactElement
}

export const Desktop: FunctionComponent<DesktopProps> = ({ children }) => {
  const isDesktop = useMediaQuery({
    minWidth: 992,
  })
  return isDesktop ? children : null
}
