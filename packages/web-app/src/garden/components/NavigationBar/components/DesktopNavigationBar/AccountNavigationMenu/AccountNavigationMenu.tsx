import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'

const StyledItemHeader = styled.div((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  lineHeight: '150%',
  marginBottom: 8,
  textTransform: 'uppercase',
  letterSpacing: 1,
  color: props.theme.colors.white,
}))

const StyledLinkContainer = styled.div({
  display: 'flex',
  gap: 4,
})

const StyledLink = styled.a((props) => ({
  color: props.theme.colors.lightGreen,
  cursor: 'pointer',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  letterSpacing: '0.05em',
  lineHeight: '18px',
  marginBottom: 5,
  textDecoration: 'none',
}))

export interface AccountNavigationMenuItem {
  title: string
  url: string
  links: { label: string; link: string; logout?: boolean }[]
}

export interface AccountNavigationMenuProps {
  onInternalRouteClick: (path: string) => void
  onLogOutClick: () => void
  menuItems: AccountNavigationMenuItem[]
}

export const AccountNavigationMenu: FunctionComponent<AccountNavigationMenuProps> = ({
  onInternalRouteClick,
  onLogOutClick,
  menuItems,
}) => (
  <>
    {menuItems.map((item) => (
      <div key={item.title}>
        <StyledItemHeader>{item.title}</StyledItemHeader>
        {item.links.map((link) => (
          <StyledLinkContainer key={link.label}>
            {link.logout ? (
              <StyledLink aria-label={link.label} onClick={onLogOutClick} as="span">
                {link.label}
              </StyledLink>
            ) : (
              <StyledLink aria-label={link.label} onClick={() => onInternalRouteClick(link.link)} as="span">
                {link.label}
              </StyledLink>
            )}
          </StyledLinkContainer>
        ))}
      </div>
    ))}
  </>
)
