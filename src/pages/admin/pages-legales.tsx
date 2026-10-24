import React, { useState } from 'react'
import { LuHistory, LuPencil, LuSend } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import RichTextEditor from '@/components/Admin/RichTextEditor'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  Card,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  Switch,
} from '@/components/Lv/ui'
import { frenchDate } from '@/components/Space/format'

type Summary = {
  slug: string
  title: string
  version: number
  acceptanceVersion: number
  requiresAcceptance: boolean
  audience: 'ALL' | 'PRO'
  publishedAt: string
  acceptedCurrent: number
}

type Detail = Omit<Summary, 'acceptedCurrent'> & {
  content: string
  versions: {
    version: number
    title: string
    changeNote: string | null
    requiredAcceptance: boolean
    publishedAt: string
  }[]
}

const Editor = ({
  slug,
  onClose,
  onPublished,
}: {
  slug: string
  onClose: () => void
  onPublished: (text: string) => void
}) => {
  const detail = useAsync(
    () => AdminAPI.get<Detail>(`legal-documents/${slug}`),
    [slug],
  )
  const [title, setTitle] = useState<string | null>(null)
  const [content, setContent] = useState<string | null>(null)
  const [requiresAcceptance, setRequiresAcceptance] = useState<boolean | null>(
    null,
  )
  const [askToReaccept, setAskToReaccept] = useState(false)
  const [changeNote, setChangeNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (detail.loading && !detail.data) return <Skeletons count={3} />
  if (!detail.data) {
    return (
      <Notice tone='error'>{detail.error || 'Document introuvable.'}</Notice>
    )
  }
  const doc = detail.data

  const currentTitle = title ?? doc.title
  const currentContent = content ?? doc.content
  const asked = requiresAcceptance ?? doc.requiresAcceptance
  const changed =
    currentTitle !== doc.title ||
    currentContent !== doc.content ||
    asked !== doc.requiresAcceptance

  const publish = async () => {
    setSaving(true)
    setError('')
    try {
      const result = await AdminAPI.put<{ version: number; notified: number }>(
        `legal-documents/${slug}`,
        {
          title: currentTitle,
          content: currentContent,
          requiresAcceptance: asked,
          askToReaccept: asked && askToReaccept,
          changeNote,
        },
      )
      onPublished(
        result.notified > 0
          ? `Version ${result.version} publiée. ${result.notified} personne${
              result.notified > 1 ? 's' : ''
            } notifiée${result.notified > 1 ? 's' : ''} (espace et e-mail) pour approuver.`
          : `Version ${result.version} publiée.`,
      )
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='space-y-6'>
      <Card
        title={`Modifier « ${doc.title} »`}
        action={
          <Button size='sm' variant='ghost' onClick={onClose}>
            Retour à la liste
          </Button>
        }
      >
        {error && <Notice tone='error'>{error}</Notice>}
        <div className='grid gap-4'>
          <label className='text-sm'>
            Titre
            <input
              className={`${INPUT} mt-1`}
              value={currentTitle}
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <div className='text-sm'>
            Contenu
            <RichTextEditor value={currentContent} onChange={setContent} />
            <p className='mt-1 text-xs text-muted-foreground'>
              Pour afficher le bouton « Gérer les cookies », ajoutez un lien
              vers <code>#cookie-preferences</code>. Les liens vers une autre
              page du site s’écrivent <code>/cgv</code>.
            </p>
          </div>

          <div className='rounded-xl border border-border bg-muted/20 p-4'>
            <div className='flex items-center justify-between gap-3'>
              <span className='text-sm font-medium text-primary-deep'>
                Ce document doit être accepté par les utilisateurs
                {doc.audience === 'PRO' && ' (professionnels)'}
              </span>
              <Switch
                label='Document soumis à acceptation'
                checked={asked}
                onChange={setRequiresAcceptance}
              />
            </div>
            {asked && (
              <div className='mt-3 flex items-start justify-between gap-3 border-t border-border pt-3'>
                <span className='text-sm'>
                  <strong>Demander une nouvelle approbation</strong> pour cette
                  modification. Chaque personne concernée recevra une
                  notification dans son espace et un e-mail, et verra un rappel
                  jusqu’à son approbation. Laissez désactivé pour une simple
                  correction.
                </span>
                <Switch
                  label='Demander une nouvelle approbation'
                  checked={askToReaccept}
                  onChange={setAskToReaccept}
                />
              </div>
            )}
          </div>

          <label className='text-sm'>
            Note de version (visible dans l’historique
            {askToReaccept ? ' et dans l’e-mail envoyé' : ''})
            <textarea
              className={`${INPUT} mt-1`}
              rows={3}
              maxLength={2000}
              placeholder='Ex. : ajout du délai de rétractation pour les forfaits.'
              value={changeNote}
              onChange={(event) => setChangeNote(event.target.value)}
            />
          </label>

          <div className='flex flex-wrap items-center gap-3'>
            <Button onClick={publish} disabled={saving || !changed}>
              <LuSend /> {saving ? 'Publication…' : 'Publier'}
            </Button>
            {!changed && (
              <span className='text-xs text-muted-foreground'>
                Aucune modification à publier.
              </span>
            )}
          </div>
        </div>
      </Card>

      <Card title='Historique des versions'>
        <ul className='divide-y divide-border text-sm'>
          {doc.versions.map((entry) => (
            <li
              key={entry.version}
              className='flex flex-wrap gap-x-4 gap-y-1 py-3'
            >
              <span className='font-medium text-primary-deep'>
                Version {entry.version}
              </span>
              <span className='text-muted-foreground'>
                {frenchDate(entry.publishedAt)}
              </span>
              {entry.requiredAcceptance && (
                <Badge tone='warn'>Approbation demandée</Badge>
              )}
              {entry.changeNote && (
                <span className='basis-full text-muted-foreground'>
                  {entry.changeNote}
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

const Page = () => {
  const list = useAsync(() => AdminAPI.get<Summary[]>('legal-documents'), [])
  const [editing, setEditing] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  const close = () => {
    setEditing(null)
    list.reload()
  }

  return (
    <AdminFrame title='Pages légales'>
      <Hero
        title='Pages légales'
        subtitle='CGU, CGV, confidentialité, cookies, charte et mentions : modifiez le texte, il apparaît aussitôt sur le site. Chaque publication est versionnée.'
      />
      {notice && <Notice tone='success'>{notice}</Notice>}
      {list.error && <Notice tone='error'>{list.error}</Notice>}

      {editing ? (
        <Editor
          slug={editing}
          onClose={() => setEditing(null)}
          onPublished={(text) => {
            setNotice(text)
            close()
          }}
        />
      ) : list.loading && !list.data ? (
        <Skeletons count={6} />
      ) : (
        <div className='grid gap-4 sm:grid-cols-2'>
          {(list.data ?? []).map((doc) => (
            <article
              key={doc.slug}
              className='rounded-2xl border border-border bg-card p-5 shadow-card'
            >
              <div className='flex items-start justify-between gap-2'>
                <p className='text-xs font-medium uppercase tracking-wide text-gold-foreground'>
                  /{doc.slug}
                </p>
                <Badge tone={doc.requiresAcceptance ? 'warn' : 'muted'}>
                  {doc.requiresAcceptance
                    ? doc.audience === 'PRO'
                      ? 'Acceptation pros'
                      : 'Acceptation requise'
                    : 'Information'}
                </Badge>
              </div>
              <h3 className='mt-2 font-semibold text-primary-deep'>
                {doc.title}
              </h3>
              <p className='mt-2 flex items-center gap-1.5 text-xs text-muted-foreground'>
                <LuHistory className='size-3.5' />
                Version {doc.version} — {frenchDate(doc.publishedAt)}
              </p>
              {doc.requiresAcceptance && (
                <p className='mt-1 text-xs text-muted-foreground'>
                  {doc.acceptedCurrent} compte
                  {doc.acceptedCurrent > 1 ? 's' : ''} à jour de l’approbation
                </p>
              )}
              <div className='mt-4 flex flex-wrap gap-2'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => {
                    setNotice('')
                    setEditing(doc.slug)
                  }}
                >
                  <LuPencil /> Modifier
                </Button>
                <a
                  className='inline-flex h-8 items-center px-2 text-xs text-primary hover:underline'
                  href={`/${doc.slug}`}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  Voir la page
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
