import { describe, expect, it } from 'vitest'

import { Comment } from '@/api/models/comment'
import { buildThreads, withoutBranch } from '@/components/Blog/commentThreads'

const c = (id: string, parentId: string | null, at: string): Comment =>
  ({
    id,
    parentId,
    firstName: id,
    lastName: '',
    message: id,
    createdAt: at,
  }) as Comment

describe('comment threads', () => {
  const list = [
    c('r2', null, '2026-10-24T12:00:00Z'),
    c('a2', 'r1', '2026-10-24T10:30:00Z'),
    c('r1', null, '2026-10-24T09:00:00Z'),
    c('a1', 'r1', '2026-10-24T10:00:00Z'),
    c('b1', 'a1', '2026-10-24T11:00:00Z'),
  ]

  it('puts the newest comment on the article first and answers oldest first', () => {
    const threads = buildThreads(list)
    expect(threads.map((t) => t.comment.id)).toEqual(['r2', 'r1'])
    const r1 = threads[1]
    expect(r1.replies.map((t) => t.comment.id)).toEqual(['a1', 'a2'])
    expect(r1.replies[0].replies.map((t) => t.comment.id)).toEqual(['b1'])
  })

  it('keeps a reply whose parent is missing as a comment of its own', () => {
    const threads = buildThreads([c('x', 'gone', '2026-10-24T09:00:00Z')])
    expect(threads.map((t) => t.comment.id)).toEqual(['x'])
  })

  it('removes a comment with everything under it, and nothing else', () => {
    expect(
      withoutBranch(list, 'a1')
        .map((x) => x.id)
        .sort(),
    ).toEqual(['a2', 'r1', 'r2'])
    expect(withoutBranch(list, 'r1').map((x) => x.id)).toEqual(['r2'])
  })
})
