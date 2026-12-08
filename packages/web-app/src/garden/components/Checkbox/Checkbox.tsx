import styled from '@emotion/styled'
import { Check } from '../../icons'
import type { FunctionComponent, ReactNode } from 'react'
import { LoadingSpinner } from '../LoadingSpinner'
import { SvgIcon } from '../SvgIcon'
import { Text } from '../Text'

const StyledCheckboxLabel = styled.label<Pick<CheckboxProps, 'disabled'>>((props) => ({
  alignItems: 'flex-start',
  cursor: props.disabled ? 'default' : 'auto',
  display: 'inline-flex',
  opacity: props.disabled ? 0.5 : 1,
}))

const StyledInput = styled.input({
  cursor: 'inherit',
  margin: 0,
  opacity: 0,
  padding: 0,
  display: 'none',
})

const StyledCheckbox = styled.span<Pick<CheckboxProps, 'checked' | 'disabled'>>((props) => ({
  background: props.checked ? props.theme.colors.darkBlue : 'transparent',
  border: `solid 1px ${props.theme.colors.darkBlue}`,
  borderRadius: 2,
  cursor: props.disabled ? 'default' : 'pointer',
  display: 'block',
  height: 20,
  minWidth: 20,
  minHeight: 20,
  position: 'relative',
  width: 20,
}))

const StyledIconContainer = styled.div({
  position: 'absolute',
  left: 0,
  top: 0,
})

const StyledLoadingSpinnerContainer = styled.div({
  marginTop: 1.5,
  height: 20,
  minWidth: 20,
  minHeight: 20,
  width: 22,
})

const StyledLabel = styled.span<Pick<CheckboxProps, 'disabled'>>((props) => ({
  color: props.theme.colors.darkBlue,
  marginLeft: 8,
  cursor: props.disabled ? 'default' : 'pointer',
  a: {
    color: props.theme.colors.darkBlue,
  },
}))

export interface CheckboxProps {
  checked?: boolean
  disabled?: boolean
  label?: string
  loading?: boolean
  children?: ReactNode
  onChange: (checked: boolean) => void
}

export const Checkbox: FunctionComponent<CheckboxProps> = ({
  checked,
  children,
  disabled,
  onChange,
  label,
  loading,
}) => {
  return (
    <StyledCheckboxLabel disabled={disabled}>
      {loading ? (
        <StyledLoadingSpinnerContainer>
          <LoadingSpinner size={12} variant="dark" />
        </StyledLoadingSpinnerContainer>
      ) : (
        <StyledCheckbox checked={checked} disabled={disabled}>
          <StyledInput type="checkbox" disabled={disabled} onChange={() => onChange(!checked)} />
          {checked && (
            <StyledIconContainer>
              <SvgIcon size={'large'} stroke="light">
                <Check />
              </SvgIcon>
            </StyledIconContainer>
          )}
        </StyledCheckbox>
      )}
      {label && (
        <StyledLabel disabled={loading || disabled}>
          <Text variant="baseM">{label}</Text>
        </StyledLabel>
      )}
      {children && <StyledLabel disabled={loading || disabled}>{children}</StyledLabel>}
    </StyledCheckboxLabel>
  )
}
