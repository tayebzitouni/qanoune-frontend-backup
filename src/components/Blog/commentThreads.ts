import { Comment } from '@/api/models/comment'

export type CommentNode = { comment: Comment; replies: CommentNode[] }

const time = (comment: Comment): number => new Date(comment.createdAt).getTime()

/**
 * The flat list from the API as threads: comments on the article first (newest
 * first), each with the replies under it (oldest first, so a conversation reads
 * in the order it happened). A reply whose parent is not in the list is a
 * comment of its own rather than lost.
 */
export const buildThreads = (comments: Comment[]): CommentNode[] => {
  const nodes = new Map<string, CommentNode>(
    comments.map((comment) => [comment.id, { comment, replies: [] }]),
  )
  const roots: CommentNode[] = []

  comments.forEach((comment) => {
    const node = nodes.get(comment.id) as CommentNode
    const parent = comment.parentId ? nodes.get(comment.parentId) : undefined
    if (parent) parent.replies.push(node)
    else roots.push(node)
  })

  const byOldest = (a: CommentNode, b: CommentNode) =>
    time(a.comment) - time(b.comment)
  nodes.forEach((node) => node.replies.sort(byOldest))
  return roots.sort((a, b) => time(b.comment) - time(a.comment))
}

/** The list without a comment and everything under it. */
export const withoutBranch = (
  comments: Comment[],
  removedId: string,
): Comment[] => {
  const doomed = new Set<string>([removedId])
  let grew = true
  while (grew) {
    grew = false
    comments.forEach((comment) => {
      if (
        comment.parentId &&
        doomed.has(comment.parentId) &&
        !doomed.has(comment.id)
      ) {
        doomed.add(comment.id)
        grew = true
      }
    })
  }
  return comments.filter((comment) => !doomed.has(comment.id))
}
