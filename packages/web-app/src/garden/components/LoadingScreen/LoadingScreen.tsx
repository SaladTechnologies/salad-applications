import styled from '@emotion/styled'
import type { FunctionComponent } from 'react'
import { Text } from '../Text'
import SaladLoadingLogo from './assets/SaladLoadingLogo.gif'

const LoadingScreenContainer = styled.div({
  flex: 1,
  backgroundImage: 'linear-gradient(to right, #56A431 , #AACF40)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100vh',
  zIndex: 1,
  flexWrap: 'wrap',
  textAlign: 'center',
})

const ImageContainer = styled.div({
  paddingBottom: 64,
  width: '100%',
})

const StyledTextContainer = styled.div((props) => ({
  color: props.theme.colors.darkBlue,
}))

export const LoadingScreen: FunctionComponent = () => {
  return (
    <LoadingScreenContainer>
      <div>
        <ImageContainer>
          <img height={100} width={87} src={SaladLoadingLogo} alt="loading" />
        </ImageContainer>
        <StyledTextContainer>
          <Text variant="baseXL">
            Fetching (a few) ingredients <br /> from the pantry...
          </Text>
        </StyledTextContainer>
      </div>
    </LoadingScreenContainer>
  )
}
