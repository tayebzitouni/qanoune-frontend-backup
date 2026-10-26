/*
 * Class names where the last word wins, for the few conflicts the design's
 * components actually produce.
 *
 * The design merges a component's own classes with the caller's (a button's
 * `rounded-md` and the caller's `rounded-full`, a size's `h-10` and the caller's
 * `h-14`) with tailwind-merge. Both utilities would otherwise be present and the
 * stylesheet's order, not the caller's intent, would decide. This covers the
 * groups that show up here, not the whole of Tailwind.
 */

const TEXT_SIZE = /^text-(xs|sm|base|lg|xl|[2-9]xl|\[.*\])$/
const TEXT_ALIGN = /^text-(left|center|right|justify|start|end)$/

const groupOf = (utility: string): string | null => {
  if (utility.startsWith('size-')) return 'size'
  if (/^h-/.test(utility)) return 'h'
  if (/^w-/.test(utility)) return 'w'
  if (/^min-h-/.test(utility)) return 'min-h'
  if (/^px-/.test(utility)) return 'px'
  if (/^py-/.test(utility)) return 'py'
  if (/^p-/.test(utility)) return 'p'
  if (/^gap-/.test(utility)) return 'gap'
  if (/^whitespace-/.test(utility)) return 'whitespace'
  if (/^items-/.test(utility)) return 'items'
  if (/^justify-/.test(utility)) return 'justify'
  if (
    /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(
      utility,
    )
  ) {
    return 'font-weight'
  }
  if (/^rounded(-|$)/.test(utility)) return 'rounded'
  if (/^bg-/.test(utility)) return 'bg'
  if (
    /^border-(primary|border|input|gold|destructive|transparent)/.test(utility)
  ) {
    return 'border-color'
  }
  if (TEXT_ALIGN.test(utility)) return 'text-align'
  if (TEXT_SIZE.test(utility)) return 'text-size'
  if (utility.startsWith('text-')) return 'text-color'
  if (/^shadow(-|$)/.test(utility)) return 'shadow'
  return null
}

const split = (token: string): { variant: string; utility: string } => {
  const cut = token.lastIndexOf(':')
  return cut === -1
    ? { variant: '', utility: token }
    : { variant: token.slice(0, cut + 1), utility: token.slice(cut + 1) }
}

/** Joins class strings; a later class replaces an earlier one of the same kind. */
export const merge = (
  ...parts: (string | false | null | undefined)[]
): string => {
  const tokens = parts.filter(Boolean).join(' ').split(/\s+/).filter(Boolean)

  const keep: boolean[] = tokens.map(() => true)
  tokens.forEach((token, index) => {
    const { variant, utility } = split(token)
    const group = groupOf(utility)
    if (!group) return
    for (let earlier = 0; earlier < index; earlier += 1) {
      if (!keep[earlier]) continue
      const other = split(tokens[earlier])
      const otherGroup = groupOf(other.utility)
      if (other.variant !== variant || !otherGroup) continue
      const conflicts =
        otherGroup === group ||
        // `size-20` sets both sides, so it replaces an earlier height or width.
        (group === 'size' && (otherGroup === 'h' || otherGroup === 'w')) ||
        // `p-4` replaces an earlier px/py.
        (group === 'p' && (otherGroup === 'px' || otherGroup === 'py'))
      if (conflicts) keep[earlier] = false
    }
  })
  return tokens.filter((_, index) => keep[index]).join(' ')
}

export default merge
