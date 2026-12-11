import { useId } from 'react';
import type { Key, ReactNode } from 'react';
import { cx } from '../cx';

export type TableAlign = 'start' | 'center' | 'end';
export type SortDirection = 'ascending' | 'descending';
export type TableDensity = 'comfortable' | 'compact';

export interface TableSort {
  key: string;
  direction: SortDirection;
}

export interface TableColumn<Row> {
  /** Unique id of the column. Also the property shown when there is no `cell`. */
  key: string;
  header: ReactNode;
  /** What to show in this column for a row. Defaults to `row[key]`. */
  cell?: (row: Row) => ReactNode;
  /** Use 'end' for numbers, so digits line up. */
  align?: TableAlign;
  /** Shows a sort button in the header. Needs `onSortChange` on the table. */
  sortable?: boolean;
  /** Marks the cells in this column as row headers, e.g. a name column. */
  isRowHeader?: boolean;
  /** Any CSS width, such as '8rem' or '20%'. */
  width?: string;
}

export interface TableProps<Row> {
  /** Names the table for screen readers. Required; hide it with `hideCaption` if a visible heading already says it. */
  caption: ReactNode;
  hideCaption?: boolean;
  columns: TableColumn<Row>[];
  rows: Row[];
  /** A stable, unique key for each row, such as its id. */
  getRowKey: (row: Row, index: number) => Key;
  /** The current sort. The table does not sort rows itself: sort them and pass them in. */
  sort?: TableSort;
  /** Called with the new sort when a sortable header is pressed. */
  onSortChange?: (sort: TableSort) => void;
  /** compact fits more rows on screen, for dense data. */
  density?: TableDensity;
  /** Keeps the header row visible while the table scrolls vertically. Set a max height on the wrapper with `className`. */
  stickyHeader?: boolean;
  /** Shown in place of rows when there are none. */
  emptyMessage?: ReactNode;
  /**
   * Shows placeholder rows while data loads, and marks the table busy.
   * Existing rows are hidden, so stale data is never mistaken for new.
   */
  loading?: boolean;
  /** How many placeholder rows to show while loading. Match the expected page size. Default 5. */
  loadingRows?: number;
  /** Read out to screen readers while loading. Default "Loading…". */
  loadingLabel?: string;
  /** Class for the scroll wrapper around the table. */
  className?: string;
}

function defaultCell<Row>(row: Row, key: string): ReactNode {
  const value = (row as Record<string, unknown>)[key];
  if (value === null || value === undefined) return '';
  return typeof value === 'string' || typeof value === 'number' ? value : String(value);
}

function SortIcon({ direction }: { direction?: SortDirection }) {
  return (
    <svg className="bds-table__sort-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M5 6.5 8 3.5l3 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={direction === 'descending' ? 0.35 : 1}
      />
      <path
        d="M5 9.5 8 12.5l3-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={direction === 'ascending' ? 0.35 : 1}
      />
    </svg>
  );
}

/**
 * A table for comparing structured data across rows and columns.
 * Not for page layout.
 */
export function Table<Row>({
  caption,
  hideCaption = false,
  columns,
  rows,
  getRowKey,
  sort,
  onSortChange,
  density = 'comfortable',
  stickyHeader = false,
  emptyMessage = 'No results.',
  loading = false,
  loadingRows = 5,
  loadingLabel = 'Loading…',
  className,
}: TableProps<Row>) {
  const captionId = useId();

  function nextSort(key: string): TableSort {
    if (sort?.key === key) {
      return { key, direction: sort.direction === 'ascending' ? 'descending' : 'ascending' };
    }
    return { key, direction: 'ascending' };
  }

  return (
    <div
      className={cx('bds-table-wrapper', className)}
      role="region"
      aria-labelledby={captionId}
      // The wrapper scrolls sideways on small screens. It is focusable and named
      // so keyboard users can scroll it too (WCAG 2.1.1, axe scrollable-region-focusable).
      // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
      tabIndex={0}
    >
      <table
        className={cx(
          'bds-table',
          `bds-table--${density}`,
          stickyHeader && 'bds-table--sticky-header',
        )}
        aria-busy={loading || undefined}
      >
        <caption id={captionId} className={cx('bds-table__caption', hideCaption && 'bds-visually-hidden')}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const sorted = sort?.key === column.key ? sort.direction : undefined;
              const canSort = column.sortable && onSortChange;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={canSort ? (sorted ?? 'none') : undefined}
                  className={cx(
                    'bds-table__header',
                    `bds-table__cell--${column.align ?? 'start'}`,
                  )}
                  style={column.width ? { width: column.width } : undefined}
                >
                  {canSort ? (
                    <button
                      type="button"
                      className="bds-table__sort"
                      onClick={() => onSortChange(nextSort(column.key))}
                    >
                      {column.header}
                      <SortIcon direction={sorted} />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <>
              <tr>
                <td className="bds-table__loading" colSpan={columns.length}>
                  <span className="bds-visually-hidden">{loadingLabel}</span>
                </td>
              </tr>
              {Array.from({ length: loadingRows }, (_, index) => (
                <tr key={index} className="bds-table__skeleton-row" aria-hidden="true">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx('bds-table__cell', `bds-table__cell--${column.align ?? 'start'}`)}
                    >
                      <span className="bds-skeleton" />
                    </td>
                  ))}
                </tr>
              ))}
            </>
          ) : rows.length === 0 ? (
            <tr>
              <td className="bds-table__empty" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={getRowKey(row, index)}>
                {columns.map((column) => {
                  const CellTag = column.isRowHeader ? 'th' : 'td';
                  return (
                    <CellTag
                      key={column.key}
                      scope={column.isRowHeader ? 'row' : undefined}
                      className={cx('bds-table__cell', `bds-table__cell--${column.align ?? 'start'}`)}
                    >
                      {column.cell ? column.cell(row) : defaultCell(row, column.key)}
                    </CellTag>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
