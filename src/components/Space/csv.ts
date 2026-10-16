/*
 * CSV a French Excel opens cleanly: semicolons between cells, a byte-order mark
 * so accents survive, CRLF between rows. Kept apart from the pages so the
 * escaping (a quote inside a cell, a semicolon in a name) is pinned by a test.
 */

const BOM = String.fromCharCode(0xfeff)

export const csvCell = (value: unknown): string =>
  `"${String(value ?? '').replace(/"/g, '""')}"`

export const toCsv = (header: string[], rows: unknown[][]): string =>
  `${BOM}${[header, ...rows]
    .map((row) => row.map(csvCell).join(';'))
    .join('\r\n')}`

/** A decimal in French form: `12.5` → `12,5`. */
export const frenchNumber = (value: number): string =>
  String(value).replace('.', ',')

/** Hand the browser a text file to save. */
export const downloadCsv = (filename: string, content: string): void => {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10000)
}
