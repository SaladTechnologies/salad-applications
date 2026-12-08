import type { FunctionComponent, SVGProps } from 'react'
const SvgArrowUp: FunctionComponent<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="feather feather-arrow-up"
    {...props}
  >
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
)
export default SvgArrowUp
