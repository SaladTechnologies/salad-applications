import type { FunctionComponent, SVGProps } from 'react'
const SvgCheck: FunctionComponent<SVGProps<SVGSVGElement>> = (props) => (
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
    className="feather feather-check"
    {...props}
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
export default SvgCheck
