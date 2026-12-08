import type { FunctionComponent, ReactElement } from 'react'
import { useMediaQuery } from 'react-responsive'

export interface MobileProps {
  children: ReactElement
}

export const Mobile: FunctionComponent<MobileProps> = ({ children }) => {
  const isMobile = useMediaQuery({ maxWidth: 767 })
  return isMobile ? children : null
}
