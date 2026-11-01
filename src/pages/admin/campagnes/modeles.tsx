import React, { useState } from 'react'
import { LuCopy, LuPencil, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu'

import CampaignsAPI, { EmailTemplate, TemplateInput } from '@/api/campaigns.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import useAsync from '@/components/Admin/useAsync'
import {
  BackLink,
  Button,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  cx,
} from '@/components/Lv/ui'
import { frenchDate } from '@/components/Space/format'

const BLANK: TemplateInput = {
  name: '',
  subject: '',
  heading: '',
  body: '',
  ctaLabel: '',
  ctaUrl: '',
}

const Field = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <label className='block text-sm'>
    <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
      {label}
    </span>
    {children}
  </label>
)

const Editor = ({
  template,
  onClose,
  onSaved,
}: {
  template: EmailTemplate | null
  onClose: () => void
  onSaved: (text: string) => void
}) => {
  const [form, setForm] = useState<TemplateInput>(
    template
      ? {
          name: template.name,
          subject: template.subject,
          heading: template.heading,
          body: template.body,
          ctaLabel: template.ctaLabel ?? '',
          ctaUrl: template.ctaUrl ?? '',
        }
      : BLANK,
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (key: keyof TemplateInput, value: string) =>
    setForm((current) => ({ ...current, [key]: value }))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (template) await CampaignsAPI.updateTemplate(template.id, form)
      else await CampaignsAPI.createTemplate(form)
      onSaved(template ? 'Modèle mis à jour.' : 'Modèle créé.')
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Enregistrement impossible.',
      )
      setSaving(false)
    }
  }

  return (
    <Card
      title={template ? `Modifier « ${template.name} »` : 'Nouveau modèle'}
      action={
        <Button size='sm' variant='ghost' onClick={onClose}>
          Retour à la liste
        </Button>
      }
    >
      <form onSubmit={save} className='space-y-4'>
        {error && <Notice tone='error'>{error}</Notice>}
        <Field label='Nom du modèle'>
          <input
            required
            className={INPUT}
            value={form.name}
            onChange={(event) => set('name', event.target.value)}
          />
        </Field>
        <Field label='Objet du message'>
          <input
            required
            className={INPUT}
            value={form.subject}
            onChange={(event) => set('subject', event.target.value)}
          />
        </Field>
        <Field label='Titre affiché dans le message'>
          <input
            required
            className={INPUT}
            value={form.heading}
            onChange={(event) => set('heading', event.target.value)}
          />
        </Field>
        <Field label='Texte (HTML) — variables : {{prenom}}, {{nom}}, {{email}}'>
          <textarea
            required
            rows={10}
            className={cx(INPUT, 'h-auto py-2 font-mono text-xs')}
            value={form.body}
            onChange={(event) => set('body', event.target.value)}
          />
        </Field>
        <div className='grid gap-4 sm:grid-cols-2'>
          <Field label='Bouton (texte)'>
            <input
              className={INPUT}
              value={form.ctaLabel}
              onChange={(event) => set('ctaLabel', event.target.value)}
            />
          </Field>
          <Field label='Bouton (lien)'>
            <input
              className={INPUT}
              value={form.ctaUrl}
              onChange={(event) => set('ctaUrl', event.target.value)}
              placeholder='https://… ou /chemin'
            />
          </Field>
        </div>
        <p className='text-xs text-muted-foreground'>
          Le lien de désabonnement et la mention sur les e-mails importants sont
          ajoutés automatiquement au pied de chaque message.
        </p>
        <Button type='submit' disabled={saving}>
          <LuSave /> {saving ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </form>
    </Card>
  )
}

const Page = () => {
  const list = useAsync(() => CampaignsAPI.templates(), [])
  const [editing, setEditing] = useState<EmailTemplate | 'new' | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const { ask, dialog } = useConfirm()

  const duplicate = async (template: EmailTemplate) => {
    setError('')
    try {
      await CampaignsAPI.duplicateTemplate(template.id)
      setNotice(`« ${template.name} » dupliqué.`)
      list.reload()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Duplication impossible.',
      )
    }
  }

  const remove = (template: EmailTemplate) =>
    ask({
      title: `Supprimer « ${template.name} » ?`,
      tone: 'danger',
      confirmLabel: 'Oui, supprimer',
      message:
        'Le modèle disparaît de la liste. Les campagnes déjà créées avec lui ne changent pas.',
      run: async () => {
        await CampaignsAPI.removeTemplate(template.id)
        setNotice(`« ${template.name} » supprimé.`)
        list.reload()
      },
    })

  return (
    <AdminFrame title='Modèles d’e-mail'>
      <BackLink href='/admin/campagnes'>Campagnes</BackLink>
      <Hero
        title='Modèles d’e-mail'
        subtitle='Écrivez un message une fois, réutilisez-le pour vos campagnes. Un modèle ne contient pas d’audience.'
        actions={
          !editing ? (
            <Button variant='gold' onClick={() => setEditing('new')}>
              <LuPlus /> Nouveau modèle
            </Button>
          ) : undefined
        }
      />
      {dialog}
      {notice && <Notice tone='success'>{notice}</Notice>}
      {(error || list.error) && (
        <Notice tone='error'>{error || list.error}</Notice>
      )}

      {editing ? (
        <Editor
          template={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(text) => {
            setNotice(text)
            setEditing(null)
            list.reload()
          }}
        />
      ) : list.loading && !list.data ? (
        <Skeletons count={4} />
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title='Aucun modèle'>
          Créez votre premier modèle.
        </EmptyState>
      ) : (
        <div className='grid gap-4 sm:grid-cols-2'>
          {(list.data ?? []).map((template) => (
            <article
              key={template.id}
              className='rounded-2xl border border-border bg-card p-5 shadow-card'
            >
              <h3 className='font-semibold text-primary-deep'>
                {template.name}
              </h3>
              <p className='mt-1 text-sm text-muted-foreground'>
                Objet : {template.subject}
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>
                Modifié le {frenchDate(template.updatedAt)}
              </p>
              <div className='mt-4 flex flex-wrap gap-2'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => {
                    setNotice('')
                    setEditing(template)
                  }}
                >
                  <LuPencil /> Modifier
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => duplicate(template)}
                >
                  <LuCopy /> Dupliquer
                </Button>
                <Button
                  size='sm'
                  variant='ghost'
                  onClick={() => remove(template)}
                >
                  <LuTrash2 /> Supprimer
                </Button>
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
