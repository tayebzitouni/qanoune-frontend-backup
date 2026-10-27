import React from 'react'
import { LuLock, LuMessageCircle, LuPencil } from 'react-icons/lu'

import { EmptyState, Skeletons, cx } from '@/components/Lv/ui'

import type { ContentItem, Permissions } from '../Admin/ContentAdmin'

/*
 * "Mes articles", as the Figma draws it: one white card holding a row per
 * article — its date and number of comments, its title in bold, whether it is
 * online, and a round edit button on the right — and under the card a wide pink
 * bar to write a new one.
 *
 * Whether an article is online is the team's call (they review what a cabinet
 * writes), so the switch only shows it. The edit button is live only while the
 * back end would accept the change; once an article is in review or published
 * it says why instead of offering a button that would fail.
 */

type Info = {
  badge: string
  published: boolean
  tone: 'success' | 'warn' | 'danger' | 'muted' | 'info'
}

type Props = {
  items: ContentItem[]
  loading: boolean
  describe: (item: ContentItem) => Info
  allowed?: (item: ContentItem) => Permissions
  onEdit: (item: ContentItem) => void
  onCreate: () => void
  createLabel: string
}

const longDate = (iso?: string): string => {
  const date = iso ? new Date(iso) : null
  if (!date || Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const commentsOf = (item: ContentItem): number =>
  (item.comments ?? []).filter((comment) => comment.status !== 'hidden').length

/** The Figma toggle: green and on when online, red and off otherwise. */
const OnlineSwitch = ({ on, label }: { on: boolean; label: string }) => (
  <span
    role='img'
    aria-label={label}
    className={cx(
      'relative inline-block h-6 w-12 shrink-0 rounded-full',
      on ? 'bg-[#a8e6b8]' : 'bg-[#ffd0d6]',
    )}
  >
    <span
      className={cx(
        'absolute top-0.5 size-5 rounded-full shadow',
        on ? 'right-0.5 bg-[#1f9d3a]' : 'left-0.5 bg-[#ff445b]',
      )}
    />
  </span>
)

const ArticleRows = ({
  items,
  loading,
  describe,
  allowed,
  onEdit,
  onCreate,
  createLabel,
}: Props) => (
  <div className='space-y-6'>
    <section className='rounded-[28px] bg-white p-6 shadow-[0_8px_30px_-16px_rgba(44,23,153,0.25)] md:p-8'>
      <h2 className='border-b border-[#e3e6f0] pb-3 text-xl font-bold text-[#0f0a3c]'>
        Mes articles
      </h2>

      {loading && items.length === 0 ? (
        <div className='pt-6'>
          <Skeletons count={3} />
        </div>
      ) : items.length === 0 ? (
        <div className='pt-6'>
          <EmptyState title='Aucun article pour le moment'>
            Rédigez le premier avec le bouton ci-dessous.
          </EmptyState>
        </div>
      ) : (
        <ul className='space-y-4 pt-6'>
          {items.map((item) => {
            const info = describe(item)
            const can = allowed?.(item) ?? {
              edit: true,
              status: true,
              remove: true,
            }
            const comments = commentsOf(item)
            return (
              <li
                key={item.id}
                className='flex items-center gap-4 rounded-2xl bg-[#f8fbff] px-5 py-4 shadow-[0_4px_14px_-6px_rgba(44,23,153,0.28)]'
              >
                <div className='min-w-0 flex-1'>
                  <p className='flex flex-wrap items-center gap-x-3 text-sm text-[#0f0a3c]'>
                    <span>{longDate(item.createdAt)}</span>
                    <span
                      aria-hidden='true'
                      className='h-5 w-px bg-[#0f0a3c]/60'
                    />
                    <span className='inline-flex items-center gap-1.5'>
                      <LuMessageCircle className='size-4' aria-hidden='true' />
                      {comments} commentaire{comments > 1 ? 's' : ''}
                    </span>
                  </p>
                  <h3 className='mt-1.5 text-[0.95rem] font-bold leading-snug text-[#1b1178]'>
                    {item.title}
                  </h3>
                  <p className='mt-2 flex items-center gap-2 text-sm text-[#0f0a3c]'>
                    <OnlineSwitch
                      on={info.published}
                      label={info.published ? 'En ligne' : 'Hors ligne'}
                    />
                    {info.published
                      ? 'Publiée'
                      : info.badge === 'En relecture'
                        ? 'En relecture'
                        : 'Hors ligne'}
                  </p>
                  {can.note && (
                    <p className='mt-2 text-xs text-muted-foreground'>
                      {can.note}
                    </p>
                  )}
                </div>
                <button
                  type='button'
                  onClick={() => onEdit(item)}
                  disabled={!can.edit}
                  aria-label={
                    can.edit
                      ? `Modifier « ${item.title} »`
                      : `« ${item.title} » ne peut plus être modifié`
                  }
                  title={can.edit ? 'Modifier' : can.note}
                  className={cx(
                    'grid size-[62px] shrink-0 place-items-center rounded-full text-white',
                    can.edit
                      ? 'bg-[#2a0ac3] hover:bg-[#2208a0]'
                      : 'cursor-not-allowed bg-[#2a0ac3]/35',
                  )}
                >
                  {can.edit ? (
                    <LuPencil className='size-6' />
                  ) : (
                    <LuLock className='size-5' />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>

    <button
      type='button'
      onClick={onCreate}
      className='flex h-[68px] w-full items-center justify-center rounded-md bg-[#e82499] text-xl font-bold text-white transition-opacity hover:opacity-90'
    >
      {createLabel}
    </button>
  </div>
)

export default ArticleRows
