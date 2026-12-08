import styled from '@emotion/styled'
import { X } from '../../icons'
import type { FunctionComponent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { LoadingSpinner } from '../LoadingSpinner'
import { SvgIcon } from '../SvgIcon'

export interface SvgIconButtonProps {
  fill?: string
  size?: 'small' | 'medium' | 'large'
  icon: ReactNode
  variant?: 'primary' | 'primary-basic' | 'secondary' | 'outlined'
  onClick: () => void
  isLoading?: boolean
  errorMessage?: string
}

const ButtonContainer = styled.span({
  position: 'relative',
  display: 'inline-flex',
})

const StyledLoadingSpinnerContainer = styled.span({
  padding: '2px 10px 0px 10px',
  position: 'absolute',
})

const IconContainer = styled.span<Pick<SvgIconButtonProps, 'isLoading'>>((props) => ({
  visibility: props.isLoading ? 'hidden' : 'visible',
  paddingTop: 3,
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

export const StyledButton = styled.button<
  Pick<SvgIconButtonProps, 'variant' | 'fill' | 'size' | 'isLoading' | 'errorMessage'>
>((props) => ({
  alignItems: 'center',
  background:
    props.variant === 'secondary'
      ? props.theme.colors.green
      : props.variant === 'outlined'
        ? 'transparent'
        : props.fill
          ? props.fill
          : props.theme.colors.darkBlue,
  border:
    props.fill !== undefined
      ? `1px solid ${props.fill}`
      : props.variant === 'outlined' || props.variant === 'primary' || props.variant === 'primary-basic'
        ? `1px solid ${props.theme.colors.darkBlue}`
        : props.variant === 'secondary'
          ? `1px solid ${props.theme.colors.green}`
          : '1px solid transparent',
  borderRadius: '2px',
  boxShadow: props.errorMessage
    ? props.theme.boxShadow.error
    : props.variant === 'outlined' || props.variant === 'primary-basic'
      ? 'none'
      : props.theme.boxShadow.primary,
  cursor: props.isLoading || props.disabled ? 'not-allowed' : 'pointer',
  display: 'flex',
  color:
    props.variant === 'outlined' || props.variant === 'secondary'
      ? props.theme.colors.darkBlue
      : props.theme.colors.lightGreen,
  padding: props.size === 'large' ? '0px 16px' : '0px 12px',
  height: props.size === 'large' ? 48 : props.size === 'small' ? 32 : 40,
  justifyContent: 'center',
  textTransform: 'capitalize',
  width: 'inherit',
}))

export const SvgIconButton: FunctionComponent<SvgIconButtonProps> = ({
  fill,
  size = 'medium',
  icon,
  variant = 'primary',
  onClick,
  errorMessage,
  isLoading,
}) => {
  const [showErrorMessage, setShowErrorMessage] = useState(errorMessage !== undefined)

  useEffect(() => {
    if (errorMessage) {
      setShowErrorMessage(true)
    }
  }, [errorMessage])

  const loadingSpinnerSize = size === 'small' ? 10 : undefined
  const loadingSpinnerColor = variant === 'primary' || variant === 'primary-basic' ? 'light' : 'dark'

  return (
    <ButtonContainer>
      <StyledButton
        errorMessage={errorMessage}
        onClick={onClick}
        fill={fill}
        size={size}
        variant={variant}
        isLoading={isLoading}
      >
        {isLoading && (
          <StyledLoadingSpinnerContainer>
            <LoadingSpinner size={loadingSpinnerSize} variant={loadingSpinnerColor} />
          </StyledLoadingSpinnerContainer>
        )}
        <IconContainer isLoading={isLoading}>{icon}</IconContainer>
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
