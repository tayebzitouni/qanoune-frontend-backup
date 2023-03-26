/**
 * Upper case the first letter of all words in the line
 * and lower case the rest of the word
 */
export const capitalise = (line: string): string => {
  return line
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

export const DEFAULT_PAGE_SIZE = 6

// https://upmostly.com/typescript/implementing-groupby-in-typescript
export const groupBy = <T>(arr: T[], fn: (item: T) => any) => {
  return arr.reduce<Record<string, T[]>>((prev, curr) => {
      const groupKey = fn(curr);
      const group = prev[groupKey] || [];
      group.push(curr);
      return { ...prev, [groupKey]: group };
  }, {});
}
