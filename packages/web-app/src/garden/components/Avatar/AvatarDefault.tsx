import type { FunctionComponent, ReactElement } from 'react'
import { Avatar } from './Avatar'
import SaladAvatar from './assets/SaladAvatar.png'

export interface AvatarDefaultProps {
  avatarSize?: number
  onClick?: () => void
  variant?: 'highlighted' | 'pulse' | 'error' | 'outlined'
  children?: ReactElement
}

export const AvatarDefault: FunctionComponent<AvatarDefaultProps> = ({ avatarSize, onClick, variant, children }) => {
  return (
    <Avatar avatarSize={avatarSize} alt="Salad Avatar" src={SaladAvatar} onClick={onClick} variant={variant}>
      {children}
    </Avatar>
  )
}
