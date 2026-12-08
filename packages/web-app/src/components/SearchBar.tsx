import { faSearch } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import classnames from 'classnames'
import type { ChangeEvent, KeyboardEvent, ReactNode } from 'react'
import { Component } from 'react'
import type { WithStyles } from 'react-jss'
import withStyles from 'react-jss'
import type { SaladTheme } from '../SaladTheme'

const styles = (theme: SaladTheme) => ({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 2,
    display: 'inline-flex',
    padding: '10px 10px 10px 5px',
    flexWrap: 'nowrap',
    color: theme.lightGreen,
    flexDirection: 'column',
    backgroundColor: `${theme.darkBlue}CC`,
    marginTop: 10,
  },
  row: {
    display: 'flex',
    alignItems: 'baseline',
  },
  icon: {
    margin: 5,
    height: 10,
  },
  errorText: {
    color: theme.orange,
    marginLeft: 28,
    fontFamily: theme.fontGroteskLight25,
    fontSize: 12,
  },
  textInput: {
    fontFamily: theme.fontGroteskLight25,
    fontSize: 12,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    letterSpacing: 1,
    color: theme.lightGreen,
    paddingBottom: 5,
    borderBottom: `1px solid ${theme.lightGreen}`,
    opacity: 1,
    width: 200, //This is used to drive the width of the entire search bar
    '&::placeholder': {
      opacity: 0.5,
      color: theme.lightGreen,
    },
  },
})

interface Props extends WithStyles<typeof styles> {
  text?: string
  error?: string
  onTextEntered?: (txt: string) => void
  /**
   * Called with the text when Enter is pressed, once per press however long it is held, and not when it confirms IME
   * text.
   */
  onSubmit?: (txt: string) => void
}

class _SearchBar extends Component<Props> {
  handleTextEntry = (event: ChangeEvent<HTMLInputElement>) => {
    const { onTextEntered } = this.props
    if (onTextEntered != null) {
      onTextEntered(event.target.value)
    }
  }
  handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.repeat && !event.nativeEvent.isComposing) {
      this.props.onSubmit?.(event.currentTarget.value)
    }
  }
  public override render(): ReactNode {
    const { text, error, classes } = this.props

    return (
      <div className={classnames(classes.container)}>
        <div className={classnames(classes.row)}>
          <FontAwesomeIcon className={classes.icon} icon={faSearch} />
          <input
            className={classes.textInput}
            type="text"
            value={text}
            placeholder="SEARCH"
            onChange={this.handleTextEntry}
            onKeyDown={this.handleKeyDown}
          />
        </div>
        {error && <div className={classes.errorText}>{error}</div>}
      </div>
    )
  }
}

export const SearchBar = withStyles(styles)(_SearchBar)
