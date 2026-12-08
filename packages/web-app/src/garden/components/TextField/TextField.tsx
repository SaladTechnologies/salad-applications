import styled from '@emotion/styled'
import { Check, CornerUpLeft, Slash } from '../../icons'
import type { ForwardRefRenderFunction, FunctionComponent, ReactNode } from 'react'
import { forwardRef, useImperativeHandle, useState } from 'react'
import { useForm } from 'react-hook-form'
import { LoadingSpinner } from '../LoadingSpinner'
import { SvgIcon } from '../SvgIcon/SvgIcon'

export interface TextFieldProps {
  disabled?: boolean
  validationRegexErrorMessage: string
  label?: string
  leadingIcon?: ReactNode
  onSubmit: (data: FormValues) => void
  trailingIcon?: ReactNode
  validationRegex: RegExp
  height?: number
  isSubmitting: boolean
  isSubmitSuccess: boolean
  defaultValue?: string
  useDefaultValueAsPreset?: boolean
  serverSideErrorMessage?: string
  onFocus?: () => void
  autoFocus?: boolean
}

export type FormValues = {
  input?: string
}

interface StyledTextFieldProps {
  error?: boolean
  validationRegexErrorMessage: string
  serverSideErrorMessage?: string
  getValues?: string
  reactHookFormIsSubmitted?: boolean
  label?: string
  leadingIcon?: ReactNode
  trailingValidationIcon?: boolean
  validationRegex: RegExp
  fullWidth?: boolean
}

const StyledTextField = styled.input<StyledTextFieldProps>((props) => ({
  background: props.theme.colors.white,
  color: props.disabled ? 'transparent' : undefined,
  fontFamily: props.theme.typography.fontFamily.primary,
  padding: '12px',
  paddingLeft: props.leadingIcon ? '35px' : undefined,
  border: `none`,
  boxSizing: 'border-box',
  borderRadius: '2px',
  height: props.height ? props.height : 40,
  width: '100%',
  label: props.label ? props.label : undefined,
  disabled: props.disabled ? props.disabled : false,
  paddingRight: props.trailingValidationIcon ? '55px' : undefined,
  outlineStyle: props.serverSideErrorMessage
    ? 'solid'
    : props.error
      ? 'solid'
      : props.reactHookFormIsSubmitted && props.getValues
        ? 'solid'
        : undefined,
  outlineColor: props.error
    ? props.theme.colors.red
    : props.serverSideErrorMessage
      ? props.theme.colors.red
      : props.reactHookFormIsSubmitted && props.getValues
        ? props.theme.colors.green
        : props.theme.colors.black,
  outlineWidth: 3,
  '&:focus': {
    outline: props.serverSideErrorMessage
      ? `solid ${props.theme.colors.red}`
      : props.error
        ? undefined
        : props.reactHookFormIsSubmitted && props.getValues
          ? undefined
          : 0,
  },
  '&:hover': {
    cursor: props.disabled ? 'not-allowed' : undefined,
  },
}))

const TextFieldContainer = styled.span({
  position: 'relative',
  display: 'inline-flex',
  height: 1,
  width: '100%',
})

const Label = styled.label((props) => ({
  display: 'block',
  paddingBottom: '4px',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: '14px',
}))

const ValidationPopup = styled.div((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: '14px',
  color: props.theme.colors.white,
  padding: '12px',
  background: props.theme.colors.red,
  position: 'absolute',
  display: 'inline-flex',
  width: '200px',
  boxShadow: `0 0 30px ${props.theme.colors.red}`,
}))

const LeadingIcon = styled.span({
  position: 'absolute',
  width: '100%',
  height: '100%',
  svg: {
    position: 'absolute',
    top: '10px',
    left: '10px',
  },
})

const Disabled = styled.span({
  position: 'absolute',
  width: '100%',
  height: '100%',
  textAlign: 'center',
  cursor: 'not-allowed',
  svg: {
    position: 'absolute',
    left: '45%',
    top: '10px',
  },
})

const DisabledIcon: FunctionComponent = () => {
  return (
    <Disabled>
      <SvgIcon size={'large'} stroke="gray">
        <Slash />
      </SvgIcon>
    </Disabled>
  )
}

const CheckIconContainer = styled.label<Pick<CheckIconProps, 'error'>>((props) => ({
  position: 'absolute',
  width: '100%',
  height: '100%',
  top: '19px',
  svg: {
    position: 'absolute',
    right: 0,
    margin: '5px 30px 5px 5px',
    '&:hover': {
      color: props.error ? undefined : props.theme.colors.green,
      cursor: props.error ? 'not-allowed' : 'pointer',
    },
  },
}))

const SubmitIcon: FunctionComponent<CheckIconProps> = ({
  error,
  handleSubmitIconMouseOver,
  handleSubmitIconMouseOut,
}) => {
  return (
    <CheckIconContainer error={error}>
      <StyledInput type="submit" disabled={error} />
      <SvgIcon size={'large'} stroke={'dark'}>
        <Check onMouseOver={handleSubmitIconMouseOver} onMouseOut={handleSubmitIconMouseOut} />
      </SvgIcon>
    </CheckIconContainer>
  )
}

interface CheckIconProps {
  error?: boolean
  isSubmitting?: boolean
  handleSubmitIconMouseOver: () => void
  handleSubmitIconMouseOut: () => void
}

const StyledInput = styled.input({
  display: 'none',
})

const RevertIconContainer = styled.label((props) => ({
  position: 'absolute',
  width: '100%',
  top: '19px',
  svg: {
    position: 'absolute',
    right: 0,
    padding: '5px',
    '&:hover': {
      color: props.theme.colors.red,
      cursor: 'pointer',
    },
  },
}))

const RevertIcon: FunctionComponent<RevertIconProps> = ({
  revert,
  handleRevertIconMouseOver,
  handleRevertIconMouseOut,
}) => {
  return (
    <RevertIconContainer>
      <SvgIcon size={'large'} stroke="dark">
        <CornerUpLeft
          onMouseOver={handleRevertIconMouseOver}
          onMouseOut={handleRevertIconMouseOut}
          onClick={() => {
            revert()
          }}
        >
          <StyledInput type="reset" />
        </CornerUpLeft>
      </SvgIcon>
    </RevertIconContainer>
  )
}

const LoadingContainer = styled.div({
  position: 'absolute',
  width: '100%',
  padding: '7px',
  right: 0,
  textAlign: 'end',
  '&:hover': {
    cursor: 'not-allowed',
  },
})

const LoadingIcon: FunctionComponent = () => {
  return (
    <LoadingContainer>
      <LoadingSpinner variant="dark" />
    </LoadingContainer>
  )
}

const SubmitToolTipContainer = styled.div((props) => ({
  position: 'absolute',
  display: 'flex',
  alignItems: 'center',
  top: 42,
  left: '100%',
  marginLeft: -50,
  backgroundColor: props.theme.colors.green,
  color: props.theme.colors.darkBlue,
  padding: 10,
  fontFamily: props.theme.typography.fontFamily.primary,
}))

const SubmitToolTip: FunctionComponent = () => {
  return <SubmitToolTipContainer>Submit</SubmitToolTipContainer>
}

const UndoTipContainer = styled.div((props) => ({
  position: 'absolute',
  display: 'flex',
  alignItems: 'center',
  top: 42,
  left: '100%',
  marginLeft: -27,
  backgroundColor: props.theme.colors.green,
  color: props.theme.colors.darkBlue,
  padding: 10,
  fontFamily: props.theme.typography.fontFamily.primary,
}))

const UndoTip: FunctionComponent = () => {
  return <UndoTipContainer>Undo</UndoTipContainer>
}
interface RevertIconProps {
  revert: () => void
  handleRevertIconMouseOver: () => void
  handleRevertIconMouseOut: () => void
}

export type TextFieldRefHandlers = {
  handleClear: () => void
  handleRevert: () => void
}

const _TextField: ForwardRefRenderFunction<TextFieldRefHandlers, TextFieldProps> = (props: TextFieldProps, ref) => {
  const {
    disabled,
    label,
    height,
    leadingIcon,
    validationRegexErrorMessage,
    validationRegex,
    onSubmit,
    isSubmitting,
    isSubmitSuccess,
    defaultValue,
    useDefaultValueAsPreset = true,
    onFocus,
    serverSideErrorMessage,
    autoFocus,
    ...args
  } = props
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<FormValues>({ defaultValues: { input: defaultValue } })
  const watchInputValues = watch('input')
  const getInputValues = getValues('input')
  const inputValue = watchInputValues
  const handleRevert = () => {
    reset({ input: defaultValue })
    setRevertHovering(false)
  }
  const [isRevertHovering, setRevertHovering] = useState(false)
  const [isSubmitHovering, setSubmitHovering] = useState(false)
  const isDefaultInputValueEligible = useDefaultValueAsPreset ? getInputValues !== defaultValue : true

  const handleRevertIconMouseOver = () => {
    setRevertHovering(true)
  }

  const handleRevertIconMouseOut = () => {
    setRevertHovering(false)
  }

  const handleSubmitIconMouseOver = () => {
    setSubmitHovering(true)
  }

  const handleSubmitIconMouseOut = () => {
    setSubmitHovering(false)
  }

  const handleClear = () => {
    reset({ input: '' })
  }

  useImperativeHandle(ref, () => {
    return {
      handleClear: handleClear,
      handleRevert: handleRevert,
    }
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {label && <Label>{label}</Label>}
      <TextFieldContainer>
        {leadingIcon && !disabled && <LeadingIcon> {leadingIcon} </LeadingIcon>}
        {disabled && <DisabledIcon />}
        {isSubmitting && <LoadingIcon />}
        {getInputValues && isDefaultInputValueEligible && !isSubmitting && !isSubmitSuccess && !disabled && (
          <>
            <SubmitIcon
              handleSubmitIconMouseOut={handleSubmitIconMouseOut}
              handleSubmitIconMouseOver={handleSubmitIconMouseOver}
              error={errors['input'] !== undefined}
            />
            <RevertIcon
              revert={handleRevert}
              handleRevertIconMouseOver={handleRevertIconMouseOver}
              handleRevertIconMouseOut={handleRevertIconMouseOut}
            />
          </>
        )}
        <StyledTextField
          defaultValue={defaultValue}
          readOnly={isSubmitting}
          error={errors['input'] !== undefined}
          validationRegexErrorMessage={validationRegexErrorMessage}
          reactHookFormIsSubmitted={isSubmitted}
          leadingIcon={leadingIcon}
          trailingValidationIcon={inputValue != null}
          validationRegex={validationRegex}
          serverSideErrorMessage={serverSideErrorMessage}
          height={height}
          onFocus={onFocus}
          disabled={disabled}
          autoFocus={autoFocus}
          {...register('input', { pattern: { value: validationRegex, message: validationRegexErrorMessage } })}
          getValues={inputValue}
          type="text"
          {...args}
        />
        {isSubmitHovering && !disabled && isDefaultInputValueEligible && <SubmitToolTip />}
        {isRevertHovering && !disabled && isDefaultInputValueEligible && <UndoTip />}
      </TextFieldContainer>
      {(serverSideErrorMessage || errors['input']) && !disabled && (
        <ValidationPopup>
          {serverSideErrorMessage && serverSideErrorMessage}
          {serverSideErrorMessage && errors['input'] && (
            <>
              <br /> <br />
            </>
          )}
          {errors['input'] && errors['input'].message}
        </ValidationPopup>
      )}
    </form>
  )
}

export const TextField = forwardRef(_TextField)
