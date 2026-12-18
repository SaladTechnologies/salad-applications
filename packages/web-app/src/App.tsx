import { SearchProvider } from '@elastic/react-search-ui'
import AppSearchAPIConnector from '@elastic/search-ui-app-search-connector'
import classNames from 'classnames'
import type { JSX } from 'react'
import { useEffect } from 'react'
import { Scrollbars } from 'react-custom-scrollbars-2'
import type { UseErrorBoundaryApi } from 'react-error-boundary'
import { useErrorBoundary } from 'react-error-boundary'
import type { WithStyles } from 'react-jss'
import withStyles from 'react-jss'
import type { ToastTransitionProps } from 'react-toastify/unstyled'
import { Bounce, ToastContainer } from 'react-toastify/unstyled'
import { Outlet } from '@tanstack/react-router'
import { MobileDevice, NotMobile } from './components'
import { config } from './config'
import type { Profile } from './account/profile.ts'
import { NavigationBarContainer } from './modules/home-views'
import type { SearchHistory } from './routing/search-history.ts'
import type { SaladTheme } from './SaladTheme'
import type { RootStore } from './Store'
import { getStore, useStore } from './Store'
import { createAlgoliaConnector } from './search/algolia-connector.ts'
import { storeClickStorage, storeSearchUserToken } from './search/store-search-events.ts'

/**
 * React-toastify's Bounce, except that a toast shown while the window has no focus stays paused until the window gets
 * focus, as in react-toastify 7: 11 starts every toast's countdown once it has bounced in.
 */
const BounceWhenFocused = (props: ToastTransitionProps): JSX.Element => (
  <Bounce
    {...props}
    playToast={() => {
      if (document.hasFocus()) {
        props.playToast()
      }
    }}
  />
)

/** Turns off react-toastify 11's Alt+T shortcut, which 7 did not have. Module level, so it never re-binds. */
const noHotKeys = (): boolean => false

const styles = (theme: SaladTheme) => ({
  mainWindow: {
    userSelect: 'none',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  mobileMainWindow: {
    userSelect: 'none',
    color: theme.lightGreen,
    display: 'flex',
    flexDirection: 'column',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mobileContent: {
    flex: 1,
    padding: 20,
    paddingBottom: 100,
    marginTop: 60,
  },
  mobileNavigationContainer: {
    position: 'relative',
    '& > div > div': {
      borderBottom: `solid 1px ${theme.lightGreen}`,
    },
  },
  container: {
    display: 'flex',
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    display: 'flex',
    flex: 1,
    maxWidth: 1600,
    position: 'relative',
    marginTop: 60,
  },
  withBanner: {
    marginTop: 115,
  },
})

/** The store's search provider, chosen by configuration. App Search stays the default until the cutover to Algolia. */
const searchConnector = () => {
  if (config.searchProvider === 'algolia') {
    return createAlgoliaConnector({
      applicationId: config.algoliaApplicationId,
      searchKey: config.algoliaSearchKey,
      indexName: config.algoliaIndexName,
      // The sort replicas kitchen/search-infra creates, one for each sort in RewardFilterList but relevance.
      sorts: ['name_asc', 'price_asc', 'price_desc'],
      userToken: storeSearchUserToken(),
      // Read at each click, as Mixpanel's identify follows sign-in and sign-out.
      authenticatedUserToken: () => getStore().profile.currentProfile?.id,
      clickStorage: storeClickStorage(),
    })
  }
  return new AppSearchAPIConnector({
    endpointBase: config.searchUrl,
    engineName: config.searchEngine,
    searchKey: config.searchKey,
  })
}

const searchConfig = {
  apiConnector: searchConnector(),
  searchQuery: {
    resultsPerPage: 100,
    facets: {
      tags: {
        type: 'value',
        size: 100,
      },
      platform: {
        type: 'value',
        size: 100,
      },
      price: {
        type: 'range',
        ranges: [
          { from: 0, to: 0.5, name: 'Under $0.50' },
          { from: 0.5, to: 1, name: '$0.50 to $1' },
          { from: 1, to: 5, name: '$1 to $5' },
          { from: 5, to: 10, name: '$5 to $10' },
          { from: 10, name: '$10 & Above' },
        ],
      },
    },
  },
  pathname: '/store/search',
}

interface AppProps extends WithStyles<typeof styles> {
  setErrorBoundary: (errorBoundary: UseErrorBoundaryApi<Error>) => void
  withInstallReminder: boolean
  searchHistory: SearchHistory
  /** The signed-in user's profile, which says whether the install reminder shows. */
  profile: Profile | undefined
  /** Whether the user closed the install reminder. */
  isInstallReminderClosed: boolean
  /** Whether the user is signed in: `undefined` until it is known. */
  isAuthenticated: boolean | undefined
}

const _App = ({ classes, searchHistory, setErrorBoundary, withInstallReminder }: AppProps) => {
  const errorBoundary = useErrorBoundary()

  useEffect(() => {
    setErrorBoundary(errorBoundary)
  }, [setErrorBoundary, errorBoundary])

  return (
    <>
      <MobileDevice>
        <div className={classes.mobileMainWindow}>
          <div className={classes.mobileNavigationContainer}>
            <NavigationBarContainer />
          </div>
          <Scrollbars>
            <div className={classes.mobileContent}>
              <Outlet />
            </div>
          </Scrollbars>
        </div>
      </MobileDevice>
      <NotMobile>
        <div className={classes.mainWindow}>
          <NavigationBarContainer />
          <div className={classes.container}>
            <div className={classNames(classes.content, withInstallReminder && classes.withBanner)}>
              <SearchProvider
                config={{
                  ...searchConfig,
                  history: searchHistory,
                }}
              >
                <Outlet />
              </SearchProvider>
            </div>
            {/*
              react-toastify 7 closed a toast on a click and let a mouse drag it away; 11 needs them named. 11's
              shortcut and the label naming it are off, as 7 had neither.
            */}
            <ToastContainer
              className="app-toasts"
              closeOnClick
              draggable
              transition={BounceWhenFocused}
              hotKeys={noHotKeys}
              aria-label={undefined}
            />
          </div>
        </div>
      </NotMobile>
    </>
  )
}

const mapStoreToProps = (store: RootStore, props: AppProps): any => ({
  ...props,
  setErrorBoundary: store.errorBoundary.setErrorBoundary,
  withInstallReminder: store.profile.withInstallReminder(
    props.profile,
    props.isInstallReminderClosed,
    props.isAuthenticated,
  ),
})

const StyledApp = withStyles(styles)(_App)

/** The app's frame: the navigation bar, the page, and the install reminder's space. */
export const App = (props: Omit<AppProps, 'classes' | 'setErrorBoundary' | 'withInstallReminder'>) => (
  <StyledApp {...mapStoreToProps(useStore(), props as AppProps)} />
)
