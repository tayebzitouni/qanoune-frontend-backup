import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  LuArrowDown,
  LuArrowUp,
  LuEye,
  LuEyeOff,
  LuExternalLink,
  LuHeartHandshake,
  LuPencil,
  LuPlus,
  LuTrash2,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { AdminPartner } from '@/api/models/partner'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import Modal from '@/components/EspacePro/Modal'
import {
  Badge,
  Button,
  cx,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  Switch,
} from '@/components/Lv/ui'

/*
 * "Legaltech et institutions partenaires" of the adhesion page, managed here:
 * add a partner, change its logo or text, put it first, hide it, remove it. What
 * is published shows on /adhesion at once.
 */

const MAX_DESCRIPTION = 600

type Form = {
  name: string
  kind: string
  description: string
  website: string
  logoMonochrome: boolean
  isPublished: boolean
  removeLogo: boolean
}

const EMPTY: Form = {
  name: '',
  kind: '',
  description: '',
  website: '',
  logoMonochrome: false,
  isPublished: true,
  removeLogo: false,
}

const formOf = (partner: AdminPartner): Form => ({
  name: partner.name,
  kind: partner.kind ?? '',
  description: partner.description ?? '',
  website: partner.website ?? '',
  logoMonochrome: partner.logoMonochrome,
  isPublished: partner.isPublished,
  removeLogo: false,
})

const Logo = ({
  src,
  name,
  monochrome,
  className,
}: {
  src: string | null
  name: string
  monochrome?: boolean
  className?: string
}) => (
  <div
    className={cx(
      'flex h-24 items-center justify-center rounded-lg bg-secondary p-3',
      className,
    )}
  >
    {src ? (
      <img
        src={src}
        alt={`Logo ${name}`}
        className={cx(
          'h-16 w-full max-w-40 object-contain',
          monochrome && 'brightness-0',
        )}
      />
    ) : (
      <span className='text-base font-bold text-primary-deep'>{name}</span>
    )}
  </div>
)

const Editor = ({
  partner,
  onClose,
  onSaved,
}: {
  partner: AdminPartner | null
  onClose: () => void
  onSaved: (text: string) => void
}) => {
  const [form, setForm] = useState<Form>(partner ? formOf(partner) : EMPTY)
  // The editor lives in the admin's shadow root, where document.getElementById
  // cannot see the form.
  const formRef = useRef<HTMLFormElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  )
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const shownLogo =
    preview ?? (form.removeLogo ? null : partner?.logoUrl ?? null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Le nom du partenaire est obligatoire.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const data = new FormData()
      data.append('name', form.name)
      data.append('kind', form.kind)
      data.append('description', form.description)
      data.append('website', form.website)
      data.append('logoMonochrome', String(form.logoMonochrome))
      data.append('isPublished', String(form.isPublished))
      if (file) data.append('logo', file)
      else if (form.removeLogo) data.append('removeLogo', 'true')
      if (partner) await AdminAPI.form(`partners/${partner.id}`, data, 'PUT')
      else await AdminAPI.form('partners', data, 'POST')
      onSaved(
        partner
          ? `« ${form.name.trim()} » a été mis à jour.`
          : `« ${form.name.trim()} » a été ajouté.`,
      )
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'L’enregistrement a échoué.',
      )
      setSaving(false)
    }
  }

  return (
    <Modal
      wide
      title={partner ? 'Modifier le partenaire' : 'Ajouter un partenaire'}
      subtitle='Il apparaît sur la page d’adhésion dès qu’il est publié.'
      onClose={onClose}
      footer={
        <>
          <Button variant='outline' onClick={onClose} disabled={saving}>
            Annuler
          </Button>
          <Button
            variant='gold'
            onClick={() => formRef.current?.requestSubmit()}
            disabled={saving}
          >
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id='partner-form'
        onSubmit={submit}
        className='grid gap-4'
      >
        {error && <Notice tone='error'>{error}</Notice>}

        <label className='grid gap-1.5 text-sm font-medium text-primary-deep'>
          Nom
          <input
            className={INPUT}
            value={form.name}
            maxLength={120}
            onChange={(event) => set('name', event.target.value)}
            required
          />
        </label>
        <label className='grid gap-1.5 text-sm font-medium text-primary-deep'>
          Type (sous le nom)
          <input
            className={INPUT}
            value={form.kind}
            maxLength={80}
            placeholder='Legaltech, Assurance, Association…'
            onChange={(event) => set('kind', event.target.value)}
          />
        </label>
        <label className='grid gap-1.5 text-sm font-medium text-primary-deep'>
          Description
          <textarea
            className='min-h-24 w-full rounded-md border border-transparent bg-form-field px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring'
            value={form.description}
            maxLength={MAX_DESCRIPTION}
            onChange={(event) => set('description', event.target.value)}
          />
          <span className='text-xs font-normal text-muted-foreground'>
            {form.description.length} / {MAX_DESCRIPTION}
          </span>
        </label>
        <label className='grid gap-1.5 text-sm font-medium text-primary-deep'>
          Site web (facultatif)
          <input
            className={INPUT}
            value={form.website}
            placeholder='https://www.exemple.com'
            onChange={(event) => set('website', event.target.value)}
          />
        </label>

        <div className='grid gap-2'>
          <span className='text-sm font-medium text-primary-deep'>Logo</span>
          <Logo
            src={shownLogo}
            name={form.name || 'Partenaire'}
            monochrome={form.logoMonochrome}
          />
          <input
            type='file'
            accept='image/*'
            aria-label='Choisir un logo'
            className='text-sm'
            onChange={(event) => {
              const chosen = event.target.files?.[0] ?? null
              if (chosen && chosen.size > 5 * 1024 * 1024) {
                setError(
                  'Ce logo dépasse 5 Mo : choisissez un fichier plus léger.',
                )
                event.target.value = ''
                return
              }
              setError('')
              setFile(chosen)
              set('removeLogo', false)
            }}
          />
          <p className='text-xs text-muted-foreground'>
            PNG, JPG ou SVG, 5 Mo au plus. Sans logo, le nom est affiché.
          </p>
          {(partner?.logoUrl || file) && (
            <button
              type='button'
              className='w-fit text-xs text-destructive hover:underline'
              onClick={() => {
                setFile(null)
                set('removeLogo', true)
              }}
            >
              Retirer le logo
            </button>
          )}
        </div>

        <div className='flex flex-wrap items-center gap-x-8 gap-y-3'>
          <label className='flex items-center gap-2 text-sm text-primary-deep'>
            <Switch
              label='Logo en noir'
              checked={form.logoMonochrome}
              onChange={(next) => set('logoMonochrome', next)}
            />
            Logo en noir (pour un logo trop coloré)
          </label>
          <label className='flex items-center gap-2 text-sm text-primary-deep'>
            <Switch
              label='Publié'
              checked={form.isPublished}
              onChange={(next) => set('isPublished', next)}
            />
            Publié sur le site
          </label>
        </div>
      </form>
    </Modal>
  )
}

const Page = () => {
  const list = useAsync(() => AdminAPI.get<AdminPartner[]>('partners'), [])
  const [editing, setEditing] = useState<AdminPartner | 'new' | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const partners = useMemo(() => list.data ?? [], [list.data])

  const run = async (id: string, action: () => Promise<void>, ok: string) => {
    setBusy(id)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(ok)
      await list.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'L’opération a échoué.')
    } finally {
      setBusy('')
    }
  }

  const toggle = (partner: AdminPartner) =>
    run(
      partner.id,
      async () => {
        const data = new FormData()
        data.append('isPublished', String(!partner.isPublished))
        await AdminAPI.form(`partners/${partner.id}`, data, 'PUT')
      },
      partner.isPublished
        ? `« ${partner.name} » est masqué du site.`
        : `« ${partner.name} » est visible sur le site.`,
    )

  const remove = (partner: AdminPartner) => {
    if (
      !window.confirm(
        `Retirer « ${partner.name} » des partenaires ? Cette action est définitive.`,
      )
    ) {
      return
    }
    run(
      partner.id,
      async () => {
        await AdminAPI.del(`partners/${partner.id}`)
      },
      `« ${partner.name} » a été retiré.`,
    )
  }

  // Moving one partner renumbers the list in steps of ten, so the order is
  // always explicit and two partners never share a place.
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= partners.length) return
    const next = [...partners]
    ;[next[index], next[target]] = [next[target], next[index]]
    run(
      partners[index].id,
      async () => {
        await Promise.all(
          next.map(async (partner, position) => {
            const rank = (position + 1) * 10
            if (partner.rank === rank) return
            const data = new FormData()
            data.append('rank', String(rank))
            await AdminAPI.form(`partners/${partner.id}`, data, 'PUT')
          }),
        )
      },
      'L’ordre a été mis à jour.',
    )
  }

  return (
    <AdminFrame title='Partenaires'>
      <Hero
        title='Partenaires'
        subtitle='Les partenaires de « Legaltech et institutions partenaires », sur la page d’adhésion : ajoutez-en, changez un logo, modifiez l’ordre ou masquez-en un.'
        actions={
          <Button variant='gold' onClick={() => setEditing('new')}>
            <LuPlus /> Ajouter un partenaire
          </Button>
        }
      />
      {notice && <Notice tone='success'>{notice}</Notice>}
      {(error || list.error) && (
        <Notice tone='error'>{error || list.error}</Notice>
      )}

      {list.loading && !list.data ? (
        <Skeletons count={5} />
      ) : partners.length === 0 ? (
        <EmptyState
          icon={<LuHeartHandshake />}
          title='Aucun partenaire pour le moment'
        >
          La section « Legaltech et institutions partenaires » est masquée tant
          qu’aucun partenaire n’est publié.
        </EmptyState>
      ) : (
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {partners.map((partner, index) => (
            <article
              key={partner.id}
              className={cx(
                'flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card',
                !partner.isPublished && 'opacity-75',
              )}
            >
              <Logo
                src={partner.logoUrl}
                name={partner.name}
                monochrome={partner.logoMonochrome}
              />
              <div className='mt-4 flex items-start justify-between gap-2'>
                <div className='min-w-0'>
                  <h3 className='truncate font-semibold text-primary-deep'>
                    {partner.name}
                  </h3>
                  {partner.kind && (
                    <p className='text-xs text-muted-foreground'>
                      {partner.kind}
                    </p>
                  )}
                </div>
                <Badge tone={partner.isPublished ? 'success' : 'muted'}>
                  {partner.isPublished ? 'Publié' : 'Masqué'}
                </Badge>
              </div>
              {partner.description && (
                <p className='mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground'>
                  {partner.description}
                </p>
              )}
              {partner.website && (
                <a
                  href={partner.website}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline'
                >
                  <LuExternalLink className='size-3.5' /> Site du partenaire
                </a>
              )}
              <div className='mt-4 flex flex-wrap items-center gap-2'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => setEditing(partner)}
                  disabled={busy === partner.id}
                >
                  <LuPencil /> Modifier
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => toggle(partner)}
                  disabled={busy === partner.id}
                >
                  {partner.isPublished ? <LuEyeOff /> : <LuEye />}
                  {partner.isPublished ? 'Masquer' : 'Afficher'}
                </Button>
                <Button
                  size='sm'
                  variant='danger'
                  onClick={() => remove(partner)}
                  disabled={busy === partner.id}
                >
                  <LuTrash2 /> Retirer
                </Button>
                <span className='ml-auto flex gap-1'>
                  <Button
                    size='sm'
                    variant='ghost'
                    aria-label={`Monter ${partner.name}`}
                    onClick={() => move(index, -1)}
                    disabled={Boolean(busy) || index === 0}
                  >
                    <LuArrowUp />
                  </Button>
                  <Button
                    size='sm'
                    variant='ghost'
                    aria-label={`Descendre ${partner.name}`}
                    onClick={() => move(index, 1)}
                    disabled={Boolean(busy) || index === partners.length - 1}
                  >
                    <LuArrowDown />
                  </Button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <Editor
          partner={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(text) => {
            setEditing(null)
            setError('')
            setNotice(text)
            list.reload()
          }}
        />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
