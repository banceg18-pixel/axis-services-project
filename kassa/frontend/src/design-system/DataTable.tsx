import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cx } from './cx'
import { Skeleton } from './Feedback'

export type SortDirection = 'asc' | 'desc'
export interface SortState {
  key: string
  direction: SortDirection
}

export interface Column<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  align?: 'left' | 'right'
  mono?: boolean
  /** Le tri est fait par le serveur : la table ne fait que signaler la demande. */
  sortable?: boolean
  /** Masque la colonne dans la vue cartes (mobile). */
  hideOnMobile?: boolean
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[] | undefined
  getRowId: (row: T) => string
  /** Libellé accessible du tableau. */
  caption: string
  loading?: boolean
  /** Contenu affiché quand la liste est vide (EmptyState). */
  empty: ReactNode
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  onRowClick?: (row: T) => void
  selectedId?: string
  /** Pied de tableau, typiquement <Pagination />. */
  footer?: ReactNode
  nowrap?: boolean
}

const SKELETON_ROWS = 5

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  loading = false,
  empty,
  sort,
  onSortChange,
  onRowClick,
  selectedId,
  footer,
  nowrap = false,
}: DataTableProps<T>) {
  const toggleSort = (key: string) => {
    if (!onSortChange) return
    const direction: SortDirection = sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc'
    onSortChange({ key, direction })
  }

  if (!loading && rows !== undefined && rows.length === 0) {
    return <div className="ks-card">{empty}</div>
  }

  const mobileColumns = columns.filter((c) => !c.hideOnMobile)

  return (
    <div className="ks-card ks-table-wrap" style={{ overflow: 'hidden' }} aria-busy={loading || undefined}>
      <div style={{ overflowX: 'auto' }}>
        <table className={cx('ks-table', nowrap && 'ks-table--nowrap')}>
          <caption className="ks-sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => {
                const active = sort?.key === col.key
                const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : col.sortable ? 'none' : undefined
                return (
                  <th key={col.key} scope="col" className={col.align === 'right' ? 'num' : undefined} aria-sort={ariaSort}>
                    {col.sortable && onSortChange ? (
                      <button type="button" className="ks-sort" onClick={() => toggleSort(col.key)}>
                        {col.header}
                        {active ? (
                          sort.direction === 'asc' ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />
                        ) : (
                          <ArrowUpDown size={12} aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {loading || rows === undefined
              ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                  <tr key={`skeleton-${i}`}>
                    {columns.map((col) => (
                      <td key={col.key}>
                        <Skeleton width="70%" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => {
                  const id = getRowId(row)
                  return (
                    <tr
                      key={id}
                      data-clickable={onRowClick ? 'true' : undefined}
                      aria-selected={selectedId !== undefined ? selectedId === id : undefined}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                    >
                      {columns.map((col, index) => (
                        <td key={col.key} className={cx(col.align === 'right' && 'num', col.mono && 'mono')}>
                          {/* Le premier contenu de ligne est un bouton pour que la ligne soit atteignable au clavier. */}
                          {index === 0 && onRowClick ? (
                            <button
                              type="button"
                              className="ks-sort"
                              style={{ textTransform: 'none', letterSpacing: 'normal', font: 'inherit' }}
                              onClick={(e) => {
                                e.stopPropagation()
                                onRowClick(row)
                              }}
                            >
                              {col.cell(row)}
                            </button>
                          ) : (
                            col.cell(row)
                          )}
                        </td>
                      ))}
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>

      {/* Vue cartes pour les petits écrans (affichée par CSS sous 768px). */}
      <ul className="ks-table-cards" aria-label={caption}>
        {loading || rows === undefined
          ? Array.from({ length: 3 }, (_, i) => (
              <li key={`skeleton-${i}`}>
                <Skeleton width="60%" />
                <Skeleton width="40%" />
              </li>
            ))
          : rows.map((row) => {
              const content = mobileColumns.map((col) => (
                <span className="ks-tc-row" key={col.key}>
                  <span>{col.header}</span>
                  <span className={col.mono ? 'ks-mono' : undefined}>{col.cell(row)}</span>
                </span>
              ))
              return (
                <li key={getRowId(row)}>
                  {onRowClick ? (
                    <button type="button" className="ks-tc-open" onClick={() => onRowClick(row)}>
                      {content}
                    </button>
                  ) : (
                    content
                  )}
                </li>
              )
            })}
      </ul>
      {footer}
    </div>
  )
}
