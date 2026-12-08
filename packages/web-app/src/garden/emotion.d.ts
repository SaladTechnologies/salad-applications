// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Theme } from '@emotion/react'

declare module '@emotion/react' {
  export interface Theme {
    colors: {
      black: string
      darkBlue: string
      darkGreen: string
      gray: string
      green: string
      lightGreen: string
      mediumGreen: string
      orange: string
      cyan: string
      magenta: string
      purple: string
      red: string
      yellow: string
      white: string
    }
    gradient: {
      primary: string
    }
    typography: {
      variants: {
        headline: {
          fontFamily: string
          fontSize: string
          fontWeight: number
          lineHeight: string
        }
        base4XL: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        base3XL: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseXXL: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseXL: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseL: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseM: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseS: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseXS: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
        baseXXS: {
          fontFamily: string
          fontSize: string
          lineHeight: string
        }
      }
      fontFamily: {
        primary: string
        medium: string
      }
    }
    boxShadow: {
      primary: string
      error: string
    }
  }
}
