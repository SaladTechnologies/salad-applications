import type { ReactNode } from 'react'
import { Component } from 'react'
import { SearchBar } from '../../../../../components'

/** How long typing must pause before the search runs, so a word costs one search instead of one per key. */
export const searchDebounceMs = 300

interface Props {
  searchTerm?: string
  setSearchTerm?: (text: string, options: { shouldClearFilters: boolean; debounce: number }) => void
  error?: string
}

class _RewardSearchBar extends Component<Props> {
  /** Searches once typing pauses; clearing the text searches at once. */
  handleText = (text: string) => {
    this.props.setSearchTerm?.(text, { shouldClearFilters: false, debounce: text === '' ? 0 : searchDebounceMs })
  }

  /** Searches at once, cancelling the search waiting on the pause. */
  handleSubmit = (text: string) => {
    this.props.setSearchTerm?.(text, { shouldClearFilters: false, debounce: 0 })
  }

  public override render(): ReactNode {
    const { error, searchTerm } = this.props
    return (
      <SearchBar
        error={error && 'Search Unavailable'}
        text={searchTerm}
        onTextEntered={this.handleText}
        onSubmit={this.handleSubmit}
      />
    )
  }
}

export const RewardSearchBar = _RewardSearchBar
