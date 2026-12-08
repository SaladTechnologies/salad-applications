import type { ComponentType, ReactNode } from 'react'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'

// The page's styles and layout are not under test: render plain elements, so the test needs no theme.
vi.mock('react-jss', () => ({
  default:
    () =>
    <P extends object>(Component: ComponentType<P>) =>
    (props: Omit<P, 'classes'>) => <Component {...(props as P)} classes={{}} />,
}))
vi.mock('react-responsive', () => ({ useMediaQuery: () => true }))
vi.mock('../../garden', () => ({
  Button: () => null,
  Layout: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}))
// These pull in the root store; the page only needs them inert.
vi.mock('../../components', () => ({
  ErrorText: () => null,
  Head: () => null,
  Scrollbar: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  mobileSize: 0,
}))
vi.mock('../dedicated-nodes', async () => vi.importActual<object>('../dedicated-nodes/utils'))
vi.mock('./components/DedicatedNodeRow', () => ({ DedicatedNodeRow: () => null }))
vi.mock('./components/EnrollmentToken', () => ({ EnrollmentToken: () => null }))

const { DedicatedNodesPage } = await import('./DedicatedNodesPage')

/** The page with access and an empty list, opened from a link naming `linkedEk`. */
const page = (linkedEk: string) => (
  <DedicatedNodesPage
    hasAccess
    isEnrollmentChecked
    isEnrollmentLoadError={false}
    nodes={[]}
    hasMoreNodes={false}
    isListLoaded
    isListLoading={false}
    loadEnrollment={() => undefined}
    loadNodes={() => undefined}
    loadMoreNodes={() => undefined}
    approveNode={async () => Promise.resolve(true)}
    refuseNode={async () => Promise.resolve(true)}
    revokeNode={async () => Promise.resolve(true)}
    clearActionError={() => undefined}
    linkedEk={linkedEk}
  />
)

describe('DedicatedNodesPage', () => {
  it('starts filtered to the linked machine, follows a new link, and clears when the link is removed', () => {
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true)
    const container = document.createElement('div')
    const root = createRoot(container)
    const filter = () => container.querySelector('input')?.value

    act(() => {
      root.render(page('abc'))
    })
    const linked = filter()
    act(() => {
      root.render(page('def'))
    })
    const relinked = filter()
    act(() => {
      root.render(page(''))
    })
    const unlinked = filter()
    act(() => {
      root.unmount()
    })

    expect([linked, relinked, unlinked]).toStrictEqual(['abc', 'def', ''])
  })
})
