import type { ReactElement, SVGProps as ReactSVGProps } from 'react'

interface SVGProps extends ReactSVGProps<SVGSVGElement> {
  alt?: string
}

function SvgNavMenuActive(props: SVGProps): ReactElement {
  return (
    <svg width={66} height={34} viewBox="0 0 66 34" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path transform="rotate(180 66 34)" fill="url(#prefix__paint0_diamond)" d="M66 34h66v15H66z" />
      <path transform="rotate(180 66 34)" fill="url(#prefix__paint1_diamond)" d="M66 34h66v15H66z" />
      <g filter="url(#prefix__filter0_d)">
        <path d="M33 24l5.196 9H27.804L33 24z" fill="#B2D530" />
      </g>
      <defs>
        <radialGradient
          id="prefix__paint0_diamond"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 11.25 -28.0656 0 99 35.406)"
        >
          <stop stopColor="#B2D530" />
          <stop offset={1} stopColor="#0A2133" stopOpacity={0} />
        </radialGradient>
        <radialGradient
          id="prefix__paint1_diamond"
          cx={0}
          cy={0}
          r={1}
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(0 3.75 -25.8343 0 99 34)"
        >
          <stop stopColor="#DBF1C1" />
          <stop offset={1} stopColor="#B2D530" stopOpacity={0} />
        </radialGradient>
        <filter
          id="prefix__filter0_d"
          x={3.804}
          y={0}
          width={58.392}
          height={57}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity={0} result="BackgroundImageFix" />
          <feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
          <feOffset />
          <feGaussianBlur stdDeviation={12} />
          <feColorMatrix values="0 0 0 0 0.698039 0 0 0 0 0.835294 0 0 0 0 0.188235 0 0 0 0.7 0" />
          <feBlend in2="BackgroundImageFix" result="effect1_dropShadow" />
          <feBlend in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
        </filter>
      </defs>
    </svg>
  )
}

export default SvgNavMenuActive
