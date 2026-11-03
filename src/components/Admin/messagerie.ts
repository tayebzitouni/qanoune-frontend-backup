/*
 * The admin Messagerie pages through every message written between the clients and
 * the cabinets. These are the parts of it that need no page.
 */

/** Messages per page: what the list shows at once. */
export const PAGE_SIZE = 20

/** How many pages `total` messages make (at least one, even with none). */
export const pageCount = (total: number, size: number = PAGE_SIZE): number =>
  Math.max(1, Math.ceil(Math.max(0, total) / size))
