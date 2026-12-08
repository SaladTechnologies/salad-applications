import styled from '@emotion/styled'
import { X } from '../../icons'
import type { FunctionComponent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { LoadingSpinner, type LoadingSpinnerProps } from '../LoadingSpinner'
import { SvgIcon } from '../SvgIcon'

interface ButtonStyleProps extends ButtonProps {
  hasLinkStyles?: boolean
}

export const StyledButton = styled.button<
  Pick<
    ButtonStyleProps,
    | 'variant'
    | 'fill'
    | 'size'
    | 'hasLinkStyles'
    | 'isLoading'
    | 'outlineColor'
    | 'disabled'
    | 'errorMessage'
    | 'leadingIcon'
    | 'leadingImage'
    | 'contentAlignment'
  >
>((props) => ({
  alignItems: 'center',
  background:
    props.variant === 'secondary'
      ? props.theme.colors.green
      : props.variant === 'outlined'
        ? 'transparent'
        : props.variant === 'text'
          ? 'none'
          : props.fill
            ? props.fill
            : props.theme.colors.darkBlue,
  border:
    props.fill !== undefined
      ? `1px solid ${props.fill}`
      : (props.variant === 'outlined' && props.outlineColor === undefined) ||
          props.variant === 'primary' ||
          props.variant === 'primary-basic'
        ? `1px solid ${props.theme.colors.darkBlue}`
        : props.variant === 'outlined' && props.outlineColor !== undefined
          ? `1px solid ${props.outlineColor}`
          : props.variant === 'secondary'
            ? `1px solid ${props.theme.colors.green}`
            : '1px solid transparent',
  borderRadius: '2px',
  boxShadow: props.errorMessage
    ? props.theme.boxShadow.error
    : props.variant === 'outlined' || props.variant === 'text' || props.variant === 'primary-basic'
      ? 'none'
      : props.theme.boxShadow.primary,
  cursor: props.isLoading || props.disabled ? 'not-allowed' : 'pointer',
  display: 'flex',
  color:
    (props.variant === 'outlined' && props.outlineColor === undefined) ||
    props.variant === 'text' ||
    props.variant === 'secondary'
      ? props.theme.colors.darkBlue
      : props.variant === 'outlined' && props.outlineColor !== undefined
        ? props.outlineColor
        : props.theme.colors.lightGreen,
  fontWeight: 400,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 16,
  padding: props.size === 'large' ? '0px 16px' : '0px 12px',
  height: props.variant === 'text' ? 40 : props.size === 'large' ? 48 : props.size === 'small' ? 32 : 40,
  justifyContent: props.contentAlignment ? props.contentAlignment : 'center',
  textDecoration: props.hasLinkStyles ? 'none' : 'inherited',
  textTransform: 'capitalize',
  width: props.hasLinkStyles ? 'max-content' : 'inherit',
}))

const StyledLabel = styled.span<Pick<ButtonStyleProps, 'isLoading'>>((props) => ({
  visibility: props.isLoading ? 'hidden' : 'visible',
}))

export const LeadingIcon = styled.span<Pick<ButtonStyleProps, 'isLoading'>>((props) => ({
  marginRight: 5,
  svg: {
    verticalAlign: 'bottom',
  },
  visibility: props.isLoading ? 'hidden' : 'visible',
}))

export const LeadingImage = styled.span<Pick<ButtonStyleProps, 'isLoading'>>((props) => ({
  visibility: props.isLoading ? 'hidden' : 'visible',
}))

export const TrailingIcon = styled(LeadingIcon)({
  marginLeft: 5,
  marginRight: 0,
})

export const TrailingImage = styled.span<Pick<ButtonStyleProps, 'isLoading'>>((props) => ({
  visibility: props.isLoading ? 'hidden' : 'visible',
}))

const StyledLoadingSpinnerContainer = styled.span({
  marginTop: 2,
  position: 'absolute',
})

const ButtonContainer = styled.span<Pick<ButtonStyleProps, 'width'>>((props) => ({
  position: 'relative',
  display: 'inline-flex',
  width: props.width ? props.width : 'inherit',
}))

const ErrorMessagePopup = styled.div((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: '14px',
  color: props.theme.colors.white,
  padding: '12px',
  background: props.theme.colors.red,
  position: 'absolute',
  display: 'inline-flex',
  width: '200px',
  justifyContent: 'space-between',
  boxShadow: `0 0 30px ${props.theme.colors.red}`,
}))

const StyledErrorBox = styled.div((props) => ({
  background: props.theme.colors.red,
  borderRadius: '0px 2px 2px 2px',
  boxShadow: '0px 0px 24px #F13834',
  marginTop: 10,
  minWidth: 230,
  position: 'absolute',
  zIndex: 1,
  left: '100%',
  bottom: '100%',
}))

const StyledErrorCloseIcon = styled.div({
  cursor: 'pointer',
  display: 'inline-flex',
})

const StyledImg = styled.img({
  verticalAlign: 'bottom',
})

export interface ButtonProps {
  disabled?: boolean
  fill?: string
  isLoading?: boolean
  loadingSpinnerVariant?: LoadingSpinnerProps['variant']
  label: string
  leadingIcon?: ReactNode
  onClick?: () => void
  outlineColor?: string
  size?: 'small' | 'medium' | 'large'
  trailingIcon?: ReactNode
  type?: 'button' | 'submit' | 'reset' | undefined
  variant?: 'primary' | 'primary-basic' | 'secondary' | 'outlined' | 'text'
  errorMessage?: string
  width?: number
  leadingImage?: string
  leadingImageAlt?: string
  trailingImage?: string
  trailingImageAlt?: string
  contentAlignment?: 'center' | 'space-between'
}

export const Button: FunctionComponent<ButtonProps> = ({
  disabled,
  fill,
  isLoading,
  loadingSpinnerVariant: loadingSpinnerVariantExternal,
  label,
  leadingIcon,
  onClick,
  outlineColor,
  size = 'medium',
  trailingIcon,
  type,
  errorMessage,
  variant = 'primary',
  width,
  leadingImage,
  leadingImageAlt,
  trailingImage,
  trailingImageAlt,
  contentAlignment,
}) => {
  const [showErrorMessage, setShowErrorMessage] = useState(errorMessage !== undefined)

  useEffect(() => {
    if (errorMessage) {
      setShowErrorMessage(true)
    }
  }, [errorMessage])

  const loadingSpinnerSize = size === 'small' ? 10 : undefined
  const loadingSpinnerVariant =
    loadingSpinnerVariantExternal ?? (variant === 'primary' || variant === 'primary-basic' ? 'light' : 'dark')

  return (
    <ButtonContainer width={width}>
      <StyledButton
        type={type ? type : 'button'}
        onClick={onClick}
        fill={fill}
        size={size}
        variant={variant}
        isLoading={isLoading}
        disabled={isLoading || disabled}
        errorMessage={errorMessage}
        contentAlignment={contentAlignment}
        outlineColor={outlineColor}
      >
        {leadingIcon ? (
          <LeadingIcon isLoading={isLoading}>{leadingIcon}</LeadingIcon>
        ) : (
          leadingImage && (
            <LeadingImage isLoading={isLoading}>
              <StyledImg alt={leadingImageAlt} src={leadingImage} height={24} width={24} />
            </LeadingImage>
          )
        )}
        {<StyledLabel isLoading={isLoading}>{label}</StyledLabel>}
        {isLoading && (
          <StyledLoadingSpinnerContainer>
            <LoadingSpinner size={loadingSpinnerSize} variant={loadingSpinnerVariant} />
          </StyledLoadingSpinnerContainer>
        )}
        {trailingIcon ? (
          <TrailingIcon isLoading={isLoading}>{trailingIcon}</TrailingIcon>
        ) : (
          trailingImage && (
            <TrailingImage isLoading={isLoading}>
              <StyledImg alt={trailingImageAlt} src={trailingImage} height={24} width={24} />
            </TrailingImage>
          )
        )}
      </StyledButton>
      {errorMessage && showErrorMessage && (
        <StyledErrorBox>
          <ErrorMessagePopup>
            {errorMessage}{' '}
            <span>
              <StyledErrorCloseIcon
                onClick={() => {
                  setShowErrorMessage(false)
                }}
              >
                <SvgIcon size="large" stroke="light">
                  <X />
                </SvgIcon>
              </StyledErrorCloseIcon>
            </span>
          </ErrorMessagePopup>
        </StyledErrorBox>
      )}
    </ButtonContainer>
  )
}
