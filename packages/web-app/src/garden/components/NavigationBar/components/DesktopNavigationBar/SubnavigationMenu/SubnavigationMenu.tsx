import styled from '@emotion/styled'
import type { FunctionComponent, ReactElement } from 'react'
import { Container } from '../../../../Container'
import type { SubnavigationItem } from '../../../menu/MenuItems'

const StyledSubNavContainer = styled.div((props) => ({
  alignItems: 'center',
  background: props.theme.colors.mediumGreen,
  boxShadow: '0px 4px 20px rgba(10, 33, 51, 0.5)',
  display: 'flex',
  justifyContent: 'space-between',
  height: 'auto',
  width: '100%',
}))

const StyledCategoryColumns = styled.div({
  display: 'flex',
  padding: '25px 15px 15px 267px',
  position: 'relative',
})

const StyledBonusCard = styled.div({
  position: 'absolute',
  right: 15,
  width: 320,
})

const StyledBonusViewAll = styled.span((props) => ({
  color: props.theme.colors.lightGreen,
  cursor: 'pointer',
  display: 'inline-block',
  fontSize: 12,
  fontFamily: props.theme.typography.fontFamily.primary,
  marginTop: 10,
  textAlign: 'right',
  textDecoration: 'underline',
  width: '100%',
}))

const StyledCategory = styled.div({
  display: 'flex',
  flexDirection: 'column',
  margin: '5px 30px 10px 30px',
})

const StyledCategoryHeader = styled.div((props) => ({
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 14,
  letterSpacing: '0.05em',
  lineHeight: '18px',
  marginBottom: 15,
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
  textDecoration: 'none',
}))

export interface SubNavigationProps {
  bonusCard?: ReactElement
  onClickViewAllBonuses?: () => void
  onInternalRoute: (path: string) => void
  onMouseLeave: () => void
  subNavCategories: SubnavigationItem[]
}

export const SubNavigationMenu: FunctionComponent<SubNavigationProps> = ({
  bonusCard,
  onClickViewAllBonuses,
  onInternalRoute,
  onMouseLeave,
  subNavCategories,
}) => {
  return (
    <StyledSubNavContainer onMouseLeave={onMouseLeave}>
      <Container>
        <StyledCategoryColumns>
          {subNavCategories.map((category) => (
            <StyledCategory key={category.id}>
              <StyledCategoryHeader>{category.heading}</StyledCategoryHeader>
              {category.links.map((link) => (
                <div key={link.id}>
                  {link.link.startsWith('https') || link.link.startsWith('http') ? (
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
          {bonusCard !== undefined && (
            <StyledBonusCard>
              {bonusCard}
              <StyledBonusViewAll onClick={onClickViewAllBonuses}>See All</StyledBonusViewAll>
            </StyledBonusCard>
          )}
        </StyledCategoryColumns>
      </Container>
    </StyledSubNavContainer>
  )
}
