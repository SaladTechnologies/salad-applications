import styled from '@emotion/styled'
import { Check, Circle } from '../../icons'
import type { FunctionComponent, ReactNode } from 'react'
import { SvgIcon } from '../SvgIcon'
import { Text } from '../Text'

export interface SwitchProps {
  checked?: boolean
  disabled?: boolean
  label?: string
  variant?: 'light' | 'dark'
  children?: ReactNode
  onChange: (checked: boolean) => void
}

const StyledSwitchLabel = styled.label<Pick<SwitchProps, 'disabled'>>((props) => ({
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

const StyledSwitch = styled.span<Pick<SwitchProps, 'disabled' | 'variant'>>((props) => ({
  border: `solid 1px ${props.variant === 'light' ? props.theme.colors.lightGreen : props.theme.colors.darkBlue}`,
  borderRadius: 2,
  cursor: props.disabled ? 'default' : 'pointer',
  display: 'block',
  height: 18,
  minWidth: 41,
  minHeight: 18,
  position: 'relative',
  width: 41,
}))

const StyledSlider = styled.span<Pick<SwitchProps, 'checked'>>((props) => ({
  background: props.theme.colors.darkBlue,
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: props.checked ? '100%' : '0%',
  transition: 'width .3s ease',
}))

const StyledCheckIconContainer = styled.div({
  position: 'absolute',
  left: 3,
  top: 1,
  transition: '.4s',
})

const StyledCircleIconContainer = styled.div<Pick<SwitchProps, 'checked'>>((props) => ({
  position: 'absolute',
  left: props.checked ? 25 : 3,
  top: 3,
  transition: '.4s',
}))

const StyledLabel = styled.span<Pick<SwitchProps, 'disabled' | 'variant'>>((props) => ({
  color: props.variant === 'light' ? props.theme.colors.lightGreen : props.theme.colors.darkBlue,
  marginLeft: 8,
  cursor: props.disabled ? 'default' : 'pointer',
  a: {
    color: props.variant === 'light' ? props.theme.colors.lightGreen : props.theme.colors.darkBlue,
  },
}))

export const Switch: FunctionComponent<SwitchProps> = ({ checked, children, disabled, onChange, label, variant }) => {
  const isVariantLight = variant === 'light'
  return (
    <StyledSwitchLabel disabled={disabled}>
      <StyledSwitch disabled={disabled} variant={variant}>
        <StyledInput type="checkbox" disabled={disabled} onChange={() => onChange(!checked)} />
        <StyledSlider checked={checked}>
          {checked && (
            <StyledCheckIconContainer>
              <SvgIcon size={'medium'} stroke={isVariantLight ? 'green' : 'light'}>
                <Check />
              </SvgIcon>
            </StyledCheckIconContainer>
          )}
          <StyledCircleIconContainer checked={checked}>
            <SvgIcon
              size={'small'}
              stroke={checked ? (isVariantLight ? 'green' : 'light') : isVariantLight ? 'light' : 'dark'}
              fill={true}
            >
              <Circle />
            </SvgIcon>
          </StyledCircleIconContainer>
        </StyledSlider>
      </StyledSwitch>
      {label && (
        <StyledLabel disabled={disabled} variant={variant}>
          <Text variant="baseM">{label}</Text>
        </StyledLabel>
      )}
      {children && <StyledLabel disabled={disabled}>{children}</StyledLabel>}
    </StyledSwitchLabel>
  )
}
