import styled from '@emotion/styled'
import { X } from '../../icons'
import type { FunctionComponent } from 'react'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { FieldValues, SubmitHandler } from 'react-hook-form'
import { Controller, useForm } from 'react-hook-form'
import { Avatar } from '../Avatar'
import { SvgIcon } from '../SvgIcon'

const StyledAvatarList = styled.form({
  display: 'grid',
  columnGap: 36,
  gridTemplateColumns: 'repeat(auto-fill, 48px)',
  gridRowEnd: 0,
  rowGap: 30,
})

interface StyledAvatarProps {
  highlight: boolean
}

const StyledAvatar = styled.div<Pick<StyledAvatarProps, 'highlight'>>((props) => ({
  position: 'relative',
  transition: 'all .3s ease-in-out',
  '&:hover': {
    transform: props.highlight ? 'scale(1)' : 'scale(1.8)',
    zIndex: 1,
  },
  '&:hover:active': {
    transform: 'scale(1)',
    zIndex: 1,
  },
}))

const StyledInput = styled.input({
  height: 'inherit',
  opacity: 0,
  position: 'absolute',
  pointerEvents: 'none',
  width: 'inherit',
})

interface StyledErrorBoxProps extends AvatarSelectionFormProps {
  formLeftPosition: number | undefined
  formWidth: number | undefined
  selectedAvatarLeftPosition: number | undefined
}

const StyledErrorBox = styled.div<
  Pick<StyledErrorBoxProps, 'formLeftPosition' | 'formWidth' | 'selectedAvatarLeftPosition'>
>((props) => {
  let onRightSide: boolean
  let leftPosition: number | undefined
  let rightPosition: number | undefined

  if (props.selectedAvatarLeftPosition && props.formLeftPosition && props.formWidth) {
    const pixelsFromRight = props.formWidth < 250 ? 100 : 150
    onRightSide = props.selectedAvatarLeftPosition > props.formWidth - pixelsFromRight
    leftPosition = onRightSide ? undefined : props.selectedAvatarLeftPosition > props.formLeftPosition + 10 ? -80 : 0
    rightPosition = onRightSide ? 0 : undefined
  } else {
    leftPosition = -80
    rightPosition = undefined
  }

  return {
    background: props.theme.colors.red,
    borderRadius: '0px 2px 2px 2px',
    boxShadow: '0px 0px 24px #F13834',
    left: leftPosition,
    right: rightPosition,
    marginTop: 10,
    minWidth: 230,
    position: 'absolute',
    zIndex: 1,
  }
})

const StyledErrorMessage = styled.div((props) => ({
  alignItems: 'center',
  color: props.theme.colors.white,
  display: 'flex',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  justifyContent: 'space-between',
  padding: 12,
}))

const StyledErrorCloseIcon = styled.span({
  cursor: 'pointer',
  display: 'inline-flex',
})

export interface Avatar {
  description: string
  id: string
  imageUrl: string
  name: string
}

export interface AvatarSelectionFormProps {
  avatars: Avatar[]
  error?: {
    avatar: string
    message: string
  }
  onResetError: (id?: string) => void
  onSelectAvatar: (id?: string) => void
  selectedAvatar?: string
  submittingAvatar?: string
}

export const AvatarSelectionForm: FunctionComponent<AvatarSelectionFormProps> = ({
  avatars,
  error,
  onResetError,
  onSelectAvatar,
  selectedAvatar,
  submittingAvatar,
}) => {
  const { control, handleSubmit } = useForm()
  const handleSelectAvatar: SubmitHandler<FieldValues> = useCallback(
    (data) => {
      onSelectAvatar(data['avatar'])
    },
    [onSelectAvatar],
  )

  const [formLeftPosition, setFormLeftPosition] = useState<number | undefined>(undefined)
  const [formWidth, setFormWidth] = useState<number | undefined>(undefined)
  const [selectedAvatarLeftPosition, setSelectedAvatarLeftPosition] = useState<number | undefined>(undefined)

  const formRef = useRef<HTMLFormElement | null>(null)
  const avatarRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useLayoutEffect(() => {
    if (formRef.current) {
      setFormWidth(formRef.current.offsetWidth)
      setFormLeftPosition(formRef.current.offsetLeft)
    }

    if (avatarRefs.current && error?.avatar) {
      setSelectedAvatarLeftPosition(avatarRefs.current[error.avatar]?.offsetLeft)
    }

    const updatePosition = () => {
      if (formRef.current) {
        setFormWidth(formRef.current.offsetWidth)
        setFormLeftPosition(formRef.current.offsetLeft)
      }

      if (avatarRefs.current && error?.avatar) {
        setSelectedAvatarLeftPosition(avatarRefs.current[error.avatar]?.offsetLeft)
      }
    }
    window.addEventListener('resize', updatePosition)
    updatePosition()
    return () => window.removeEventListener('resize', updatePosition)
  }, [formRef, avatarRefs, error?.avatar])

  return (
    <StyledAvatarList ref={formRef}>
      <Controller
        control={control}
        name="avatar"
        render={({ field }) => (
          <>
            {avatars.map((avatar) => {
              return (
                <StyledAvatar
                  key={avatar.id}
                  ref={(element) => {
                    avatarRefs.current[avatar.id] = element
                  }}
                  highlight={avatar.id === submittingAvatar || avatar.id === error?.avatar}
                >
                  <label htmlFor={avatar.id}>
                    <StyledInput
                      type="radio"
                      {...field}
                      value={avatar.id}
                      id={avatar.id}
                      onChange={(e) => {
                        field.onChange(e.target.value)
                        handleSubmit(handleSelectAvatar)()
                      }}
                    />
                    <Avatar
                      alt={avatar.name ? avatar.name : ''}
                      src={avatar.imageUrl}
                      variant={
                        avatar.id === error?.avatar
                          ? 'error'
                          : avatar.id === submittingAvatar
                            ? 'pulse'
                            : avatar.id === selectedAvatar
                              ? 'highlighted'
                              : undefined
                      }
                    />
                  </label>
                  {avatar.id === error?.avatar && (
                    <StyledErrorBox
                      formLeftPosition={formLeftPosition}
                      formWidth={formWidth}
                      selectedAvatarLeftPosition={selectedAvatarLeftPosition}
                    >
                      <StyledErrorMessage>
                        {error.message}{' '}
                        <StyledErrorCloseIcon onClick={() => onResetError(avatar.id)}>
                          <SvgIcon size="small" stroke="light">
                            <X />
                          </SvgIcon>
                        </StyledErrorCloseIcon>
                      </StyledErrorMessage>
                    </StyledErrorBox>
                  )}
                </StyledAvatar>
              )
            })}
          </>
        )}
      />
    </StyledAvatarList>
  )
}
