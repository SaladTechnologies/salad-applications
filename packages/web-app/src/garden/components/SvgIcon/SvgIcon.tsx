import { useTheme } from '@emotion/react'
import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement, SVGProps } from 'react'
import { Children, cloneElement } from 'react'
import type { Theme } from '../../theme'

export interface SvgIconProps {
  children: ReactElement<SVGProps<SVGSVGElement>>
  dropShadow?: string
  fill?: boolean
  size?: 'small' | 'medium' | 'large'
  stroke?: 'dark' | 'light' | 'white' | 'gray' | 'mediumGreen' | 'green' | 'red'
}

const StyledSvgWrapper = styled.div<SvgIconProps>(({ color, dropShadow }) => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  color: color,
  svg: {
    filter: dropShadow ? dropShadow : 'none',
  },
}))

export const SvgIcon: FunctionComponent<SvgIconProps> = ({
  children,
  dropShadow,
  fill,
  size = 'medium',
  stroke = 'dark',
}) => {
  const theme: Theme = useTheme()
  let svgStroke: string
  switch (stroke) {
    case 'dark':
      svgStroke = theme.colors.darkBlue
      break
    case 'light':
      svgStroke = theme.colors.lightGreen
      break
    case 'white':
      svgStroke = theme.colors.white
      break
    case 'gray':
      svgStroke = theme.colors.gray
      break
    case 'red':
      svgStroke = theme.colors.red
      break
    case 'mediumGreen':
      svgStroke = theme.colors.mediumGreen
      break
    case 'green':
      svgStroke = theme.colors.green
      break
    default:
      svgStroke = theme.colors.darkBlue
      break
  }

  let svgSize: number
  switch (size) {
    case 'small':
      svgSize = 12
      break
    case 'medium':
      svgSize = 16
      break
    case 'large':
      svgSize = 20
      break
    default:
      svgSize = 16
  }

  return (
    <StyledSvgWrapper color={svgStroke} dropShadow={dropShadow}>
      <SvgIconClone size={svgSize} fill={fill ? svgStroke : undefined}>
        {children}
      </SvgIconClone>
    </StyledSvgWrapper>
  )
}

interface SvgIconCloneProps {
  fill?: string
  children: ReactElement<SVGProps<SVGSVGElement>>
  size?: number
}

const SvgIconClone: FunctionComponent<SvgIconCloneProps> = ({ fill, size, children }) => {
  return fill
    ? cloneElement(Children.only(children), {
        fill: fill,
        width: size,
        height: size,
      })
    : cloneElement(Children.only(children), {
        width: size,
        height: size,
      })
}
