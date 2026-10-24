import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useMemo, useState } from 'react'

import { BookingError } from '@/api/booking.api'
import CommentsAPI from '@/api/comments.api'
import { Comment } from '@/api/models/comment'
import { signInHref, useSession } from '@/components/session/SessionProvider'

import { buildThreads, CommentNode, withoutBranch } from './commentThreads'

const MAX_LENGTH = 2000

type Props = {
  articleId: string
  initial: Comment[]
}

const formatDate = (iso: string): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const initialOf = (comment: Comment): string =>
  (comment.firstName || '?').trim().charAt(0).toUpperCase()

/**
 * What readers say under an article, and what they answer to each other.
 *
 * Anyone reads the visible comments; writing — a comment or a reply — needs an
 * account. The author of a comment is the signed-in account (the back end never
 * trusts a name from the page) and only that author edits or deletes it; the
 * team can also delete, for moderation, and deleting a comment removes the
 * replies under it. The buttons below are a convenience: the back end enforces
 * the same rules on every request.
 */
const ArticleComments = ({ articleId, initial }: Props) => {
  const router = useRouter()
  const { session, loading } = useSession()

  const [comments, setComments] = useState<Comment[]>(initial)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyDraft, setReplyDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rowError, setRowError] = useState<{ id: string; text: string } | null>(
    null,
  )

  const threads = useMemo(() => buildThreads(comments), [comments])

  const isAdmin = session?.accountType === 'ADMIN'
  const isMine = (comment: Comment) =>
    !!session && !!comment.accountId && comment.accountId === session.accountId

  const failure = (e: unknown): string =>
    (e as BookingError).status === 401
      ? 'Votre session a expiré. Reconnectez-vous pour commenter.'
      : (e as Error).message

  const post = async (event: React.FormEvent) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message || posting) return

    setPosting(true)
    setError(null)
    try {
      const created = await CommentsAPI.add({ articleId, message })
      setComments((current) => [created, ...current])
      setDraft('')
    } catch (e) {
      setError(failure(e))
    } finally {
      setPosting(false)
    }
  }

  const sendReply = async (parent: Comment) => {
    const message = replyDraft.trim()
    if (!message || busyId) return

    setBusyId(parent.id)
    setRowError(null)
    try {
      const created = await CommentsAPI.add({
        articleId,
        message,
        parentId: parent.id,
      })
      setComments((current) => [created, ...current])
      setReplyingTo(null)
      setReplyDraft('')
    } catch (e) {
      setRowError({ id: parent.id, text: failure(e) })
    } finally {
      setBusyId(null)
    }
  }

  const startEdit = (comment: Comment) => {
    setEditingId(comment.id)
    setEditDraft(comment.message)
    setReplyingTo(null)
    setRowError(null)
  }

  const saveEdit = async (comment: Comment) => {
    const message = editDraft.trim()
    if (!message || busyId) return

    setBusyId(comment.id)
    setRowError(null)
    try {
      const saved = await CommentsAPI.update(comment.id, message)
      setComments((current) =>
        current.map((item) => (item.id === comment.id ? saved : item)),
      )
      setEditingId(null)
    } catch (e) {
      setRowError({ id: comment.id, text: (e as Error).message })
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (comment: Comment) => {
    if (busyId) return
    // eslint-disable-next-line no-alert
    if (
      !window.confirm(
        'Supprimer ce commentaire ? Les réponses qu’il a reçues seront supprimées avec lui.',
      )
    )
      return

    setBusyId(comment.id)
    setRowError(null)
    try {
      await CommentsAPI.remove(comment.id)
      setComments((current) => withoutBranch(current, comment.id))
    } catch (e) {
      setRowError({ id: comment.id, text: (e as Error).message })
    } finally {
      setBusyId(null)
    }
  }

  const renderNode = ({ comment, replies }: CommentNode, depth: number) => {
    const editing = editingId === comment.id
    const replying = replyingTo === comment.id
    const mine = isMine(comment)
    return (
      <li key={comment.id} className='art_comment'>
        <span className='art_comment_avatar' aria-hidden='true'>
          {initialOf(comment)}
        </span>
        <div className='art_comment_body'>
          <div className='art_comment_head'>
            <strong>
              {comment.firstName} {comment.lastName}
            </strong>
            <span className='art_comment_date'>
              {formatDate(comment.createdAt)}
              {comment.edited ? ' · modifié' : ''}
            </span>
          </div>

          {editing ? (
            <>
              <textarea
                className='art_comments_input'
                rows={4}
                maxLength={MAX_LENGTH}
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                aria-label='Modifier votre commentaire'
              />
              <div className='art_comment_actions'>
                <button
                  type='button'
                  className='qa_btn is_primary'
                  disabled={!editDraft.trim() || busyId === comment.id}
                  onClick={() => saveEdit(comment)}
                >
                  Enregistrer
                </button>
                <button
                  type='button'
                  className='qa_btn is_ghost'
                  onClick={() => setEditingId(null)}
                >
                  Annuler
                </button>
              </div>
            </>
          ) : (
            <p className='art_comment_text'>{comment.message}</p>
          )}

          {rowError?.id === comment.id && (
            <p className='art_comments_error' role='alert'>
              {rowError.text}
            </p>
          )}

          {!editing && (
            <div className='art_comment_actions'>
              {session ? (
                <button
                  type='button'
                  className='art_comment_link'
                  onClick={() => {
                    setReplyingTo(replying ? null : comment.id)
                    setReplyDraft('')
                    setRowError(null)
                  }}
                >
                  Répondre
                </button>
              ) : (
                !loading && (
                  <Link href={signInHref(router.asPath)}>
                    <a className='art_comment_link'>
                      Se connecter pour répondre
                    </a>
                  </Link>
                )
              )}
              {mine && (
                <button
                  type='button'
                  className='art_comment_link'
                  onClick={() => startEdit(comment)}
                >
                  Modifier
                </button>
              )}
              {(mine || isAdmin) && (
                <button
                  type='button'
                  className='art_comment_link is_danger'
                  disabled={busyId === comment.id}
                  onClick={() => remove(comment)}
                >
                  Supprimer
                </button>
              )}
            </div>
          )}

          {replying && session && (
            <div className='art_reply_form'>
              <textarea
                className='art_comments_input'
                rows={3}
                maxLength={MAX_LENGTH}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder={`Répondre à ${comment.firstName}…`}
                aria-label={`Répondre à ${comment.firstName}`}
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
              />
              <div className='art_comment_actions'>
                <button
                  type='button'
                  className='qa_btn is_primary'
                  disabled={!replyDraft.trim() || busyId === comment.id}
                  onClick={() => sendReply(comment)}
                >
                  {busyId === comment.id ? 'Publication…' : 'Répondre'}
                </button>
                <button
                  type='button'
                  className='qa_btn is_ghost'
                  onClick={() => setReplyingTo(null)}
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {replies.length > 0 && (
            <ul
              className={`art_comments_list art_comment_replies${
                depth >= 2 ? ' is_flat' : ''
              }`}
            >
              {replies.map((reply) => renderNode(reply, depth + 1))}
            </ul>
          )}
        </div>
      </li>
    )
  }

  return (
    <section className='art_comments' aria-labelledby='art_comments_title'>
      <h3 id='art_comments_title' className='art_comments_title'>
        {comments.length === 0
          ? 'Commentaires'
          : `${comments.length} commentaire${comments.length > 1 ? 's' : ''}`}
      </h3>

      {comments.length === 0 && (
        <p className='art_comments_empty'>
          Aucun commentaire pour le moment. Soyez le premier à réagir.
        </p>
      )}

      {threads.length > 0 && (
        <ul className='art_comments_list'>
          {threads.map((node) => renderNode(node, 0))}
        </ul>
      )}

      <div className='art_comments_form'>
        <h4>Laisser un commentaire</h4>

        {loading ? null : session ? (
          <form onSubmit={post}>
            <p className='art_comments_as'>
              Vous commentez en tant que{' '}
              <strong>
                {session.firstName} {session.lastName}
              </strong>
              .
            </p>
            <textarea
              className='art_comments_input'
              rows={4}
              maxLength={MAX_LENGTH}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder='Votre commentaire…'
              aria-label='Votre commentaire'
            />
            <div className='art_comments_foot'>
              <span className='art_comments_count'>
                {draft.length} / {MAX_LENGTH}
              </span>
              <button
                type='submit'
                className='qa_btn is_primary'
                disabled={!draft.trim() || posting}
              >
                {posting ? 'Publication…' : 'Publier'}
              </button>
            </div>
            {error && (
              <p className='art_comments_error' role='alert'>
                {error}
              </p>
            )}
          </form>
        ) : (
          <p className='art_comments_signin'>
            Connectez-vous pour laisser un commentaire.{' '}
            <Link href={signInHref(router.asPath)}>
              <a className='qa_btn is_primary'>Se connecter</a>
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

export default ArticleComments
