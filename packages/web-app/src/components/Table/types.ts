import type { JSX } from 'react'

type TableRowItem = string | number | JSX.Element

export type TableRow = Array<TableRowItem>

export type TableTitles = Array<JSX.Element | string>
