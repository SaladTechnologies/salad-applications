import type { FunctionComponent, SVGProps } from 'react'
const AlertEllipse: FunctionComponent<SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 12 12" fill="none" {...props}>
    <circle cx="6" cy="6" r="4" fill="#92C52D" />
    <circle cx="6" cy="6" r="5.5" stroke="#B2D530" />
  </svg>
)
export default AlertEllipse
