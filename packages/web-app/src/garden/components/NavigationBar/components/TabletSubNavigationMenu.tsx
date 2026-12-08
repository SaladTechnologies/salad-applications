import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import type { SubnavigationItem } from '../menu/MenuItems'
import { MobileScrollbar } from './MobileScrollbar'

const StyledSubNavContainer = styled.div<Pick<TabletSubNavigationProps, 'showSubNav'>>((props) => ({
  background: props.theme.colors.mediumGreen,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.5)',
  height: '100%',
  position: 'absolute',
  right: props.showSubNav ? '-70%' : 0,
  transition: '1s',
  width: props.showSubNav ? '100%' : '0%',
}))

const StyledCategoryColumns = styled.div({
  display: 'flex',
  flexDirection: 'column',
  marginTop: 74,
  paddingBottom: 300, // provides enough buffer for scrolling to bottom
})

const StyledCategory = styled.div({
  display: 'flex',
  flexDirection: 'column',
  margin: '5px 30px 10px 30px',
})

const StyledCategoryHeader = styled.div((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 12,
  letterSpacing: '0.05em',
  lineHeight: '18px',
  marginBottom: 10,
  textTransform: 'uppercase',
}))

const StyledLink = styled.a((props) => ({
  color: props.theme.colors.lightGreen,
  cursor: 'pointer',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  letterSpacing: '0.05em',
  lineHeight: '150%',
  marginBottom: 5,
  maxWidth: 180,
  textDecoration: 'none',
  wordWrap: 'break-word',
}))

interface TabletSubNavigationProps {
  onInternalRoute: (path: string) => void
  onLogOut?: () => void
  showSubNav: boolean
  subNavCategories: SubnavigationItem[]
}

export const TabletSubNavigationMenu: FunctionComponent<TabletSubNavigationProps> = ({
  onInternalRoute,
  onLogOut,
  showSubNav,
  subNavCategories,
}) => {
  return (
    <StyledSubNavContainer showSubNav={showSubNav}>
      <MobileScrollbar isTablet={true}>
        <StyledCategoryColumns>
          {subNavCategories.map((category) => (
            <StyledCategory key={category.id}>
              <StyledCategoryHeader>{category.heading}</StyledCategoryHeader>
              {category.links.map((link) => (
                <div key={link.id}>
                  {link.logout ? (
                    <StyledLink aria-label={link.label} onClick={onLogOut} key={link.id} as="span">
                      {link.label}
                    </StyledLink>
                  ) : link.link.startsWith('https') || link.link.startsWith('http') ? (
                    <StyledLink aria-label={link.label} href={link.link} rel="noopener noreferrer" key={link.id}>
                      {link.label}
                    </StyledLink>
                  ) : (
                    <StyledLink
                      aria-label={link.label}
                      onClick={() => onInternalRoute(link.link)}
                      key={link.id}
                      as="span"
                    >
                      {link.label}
                    </StyledLink>
                  )}
                </div>
              ))}
            </StyledCategory>
          ))}
        </StyledCategoryColumns>
      </MobileScrollbar>
    </StyledSubNavContainer>
  )
}
