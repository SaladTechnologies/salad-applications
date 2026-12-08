import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { Button } from '../Button'

const StyledBonusCard = styled.div({
  display: 'flex',
  maxWidth: 395,
})

const StyledImage = styled.img<Pick<BonusCardProps, 'variant'>>((props) => ({
  height: props.variant === 'small' ? 88 : 246,
  boxShadow:
    props.variant === 'small'
      ? '6.6005px 14.3342px 24.0012px rgba(10, 33, 51, 0.45)'
      : '11.6005px 19.3342px 29.0012px rgba(10, 33, 51, 0.45)',
  maxWidth: props.variant === 'small' ? 65 : 184,
  width: props.variant === 'small' ? 65 : '100%',
  '@media (max-width: 400px)': {
    height: props.variant === 'small' ? 88 : '100%',
  },
}))

const StyledBox = styled.div<Pick<BonusCardProps, 'variant'>>((props) => ({
  background:
    'linear-gradient(145deg, rgba(252, 252, 252, 0.06) -32.65%, rgba(252, 252, 252, 0.006) 33.12%, rgba(252, 252, 252, 0.06) 56.13%, rgba(252, 252, 252, 0.12) 99.63%)',
  backdropFilter: 'blur(20px)',
  borderImage:
    'linear-gradient(186.54deg, rgba(252, 252, 252, 0.5), rgba(252, 252, 252, 0), rgba(252, 252, 252, 0.7)) 1',
  borderStyle: 'solid',
  borderWidth: '1px 1px 1px 0',
  boxShadow:
    '34px 34px 50px rgba(0, 0, 0, 0.1), 16px 8px 73px rgba(252, 252, 252, 0.05), inset -8px -6px 80px rgba(252, 252, 252, 0.05)',
  height: props.variant === 'small' ? 64 : 162,
  marginTop: props.variant === 'small' ? 22.1 : 30,
  maxWidth: props.variant === 'small' ? 254 : 209,
  minWidth: props.variant === 'small' ? 'auto' : 153,
  width: '100%',
  '@media (max-width: 400px)': {
    marginTop: props.variant === 'small' ? 21 : 8,
  },
}))

const StyledContent = styled.div<Pick<BonusCardProps, 'variant'>>((props) => ({
  alignItems: props.variant === 'small' ? 'center' : 'unset',
  display: 'flex',
  flexDirection: props.variant === 'small' ? 'row' : 'column',
  justifyContent: 'space-between',
  height: props.variant === 'small' ? 64 : 130,
  padding: props.variant === 'small' ? '0px 12px 0px 20px' : '16px 20px 16px 26px',
}))

const StyledSmallContentContainer = styled.div({
  display: 'flex',
  flexDirection: 'column',
})

const StyledHeader = styled.span<Pick<BonusCardProps, 'variant'>>((props) => ({
  color: props.theme.colors.lightGreen,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 12,
  marginBottom: props.variant === 'small' ? 3 : 0,
  maxWidth: props.variant === 'small' ? 145 : 'auto',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}))

const StyledTitle = styled.span<Pick<BonusCardProps, 'variant'>>((props) => ({
  color: props.theme.colors.darkBlue,
  display: '-webkit-box',
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 18,
  lineHeight: '22px',
  maxWidth: 145,
  overflow: 'hidden',
  '@media (max-width: 400px)': {
    maxWidth: props.variant === 'small' ? 120 : 145,
  },
  textTransform: 'capitalize',
  WebkitLineClamp: '2',
  WebkitBoxOrient: 'vertical',
}))

const StyledDescription = styled.span((props) => ({
  color: props.theme.colors.darkBlue,
  fontFamily: props.theme.typography.fontFamily.primary,
  fontSize: 12,
  height: 16,
  marginBottom: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}))

export interface BonusCardProps {
  buttonLabel: string
  description: string
  header: string
  image: string
  imageAlt: string
  isLoading?: boolean
  onClick: () => void
  title: string
  variant?: 'large' | 'small'
}

export const BonusCard: FunctionComponent<BonusCardProps> = ({
  buttonLabel,
  description,
  header,
  image,
  imageAlt,
  isLoading,
  onClick,
  title,
  variant,
}) => {
  return (
    <StyledBonusCard>
      <StyledImage alt={imageAlt} src={image} variant={variant} />
      <StyledBox variant={variant}>
        <StyledContent variant={variant}>
          {variant === 'small' ? (
            <StyledSmallContentContainer>
              <StyledHeader variant={variant}>{header}</StyledHeader>
              <StyledTitle variant={variant}>{title}</StyledTitle>
            </StyledSmallContentContainer>
          ) : (
            <>
              <StyledHeader>{header}</StyledHeader>
              <StyledTitle variant={variant}>{title}</StyledTitle>
            </>
          )}
          {variant === 'small' ? null : <StyledDescription>{description}</StyledDescription>}
          <Button label={buttonLabel} onClick={onClick} variant="primary-basic" isLoading={isLoading} />
        </StyledContent>
      </StyledBox>
    </StyledBonusCard>
  )
}
