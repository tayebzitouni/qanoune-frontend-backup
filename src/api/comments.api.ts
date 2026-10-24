import { proxied } from './booking.api'
import { Comment } from './models/comment'
import { UUID } from './models/common'

/**
 * Comments under articles.
 *
 * Reading them is public and arrives with the article. Writing needs a
 * signed-in account, so these go through the Next proxy, which holds the
 * session token. The author is always the account behind the token: nothing
 * here names who is commenting.
 */
const CommentsAPI = {
  add: async (params: {
    articleId: UUID
    message: string
    /** The comment being answered, for a reply. */
    parentId?: UUID
  }): Promise<Comment> =>
    (await proxied('comments/add/to/article', {
      method: 'POST',
      body: JSON.stringify(params),
    })) as Comment,

  update: async (id: UUID, message: string): Promise<Comment> =>
    (await proxied(`comments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ message }),
    })) as Comment,

  remove: async (id: UUID): Promise<void> => {
    await proxied(`comments/${id}`, { method: 'DELETE' })
  },
}

export default CommentsAPI
