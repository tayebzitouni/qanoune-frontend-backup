import React, { useState } from 'react'
import { LuEye, LuPlus, LuTrash2 } from 'react-icons/lu'

import { AdminAPI, Listing } from '@/api/admin.api'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  Tone,
} from '@/components/Lv/ui'

import AdminFrame from './AdminFrame'
import useAsync from './useAsync'

/*
 * Guides (articles) and events share one admin page: a creation panel beside a
 * grid of what exists, with publish / archive and delete on each card. The two
 * differ only in their fields and their statuses, which the page passes in.
 *
 * Content is HTML (the public site renders it as such). The rich-text editor of
 * the previous back-office is not part of this page.
 */

export type ContentItem = {
  id: string
  title: string
  subtitle?: string | null
  status?: string
  isPublished?: boolean
  viewsCount?: number
  createdAt: string
  updatedAt?: string
  startAt?: string
  categories?: { displayName: string }[]
}

export type FieldSpec = {
  name: string
  label: string
  type?: 'text' | 'number' | 'datetime-local' | 'url'
  required?: boolean
  options?: string[]
  /** Several values, sent as a JSON array like the previous back-office did. */
  multiple?: boolean
}

type Props = {
  title: string
  heroTitle: string
  heroSubtitle: string
  noun: string
  createLabel: string
  endpoint: 'articles' | 'events'
  fields: FieldSpec[]
  describe: (item: ContentItem) => {
    kicker: string
    meta: string
    tone: Tone
    badge: string
    published: boolean
  }
  /** What to send to change a status, given whether it should become public. */
  statusBody: (publish: boolean) => Record<string, unknown>
  optionsPath?: string
}

type Options = {
  countryOptions?: string[]
  categoryOptions?: { displayName: string }[]
}

const ContentAdmin = ({
  title,
  heroTitle,
  heroSubtitle,
  noun,
  createLabel,
  endpoint,
  fields,
  describe,
  statusBody,
  optionsPath,
}: Props) => {
  const list = useAsync(
    () => AdminAPI.get<Listing<ContentItem>>(endpoint, { limit: 50, page: 0 }),
    [],
  )
  const options = useAsync(
    () => AdminAPI.get<Options>(optionsPath ?? `${endpoint}/select/options`),
    [],
  )

  const blank = () =>
    Object.fromEntries(
      fields.map((field) => [field.name, '' as string]),
    ) as Record<string, string>
  const [form, setForm] = useState<Record<string, string>>(blank)
  const [content, setContent] = useState('')
  const [cover, setCover] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [working, setWorking] = useState('')

  const optionsFor = (field: FieldSpec): string[] => {
    if (field.options) return field.options
    if (field.name === 'country') return options.data?.countryOptions ?? []
    if (field.name === 'categories') {
      return (
        options.data?.categoryOptions?.map((item) => item.displayName) ?? []
      )
    }
    return []
  }

  const create = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      const data = new FormData()
      fields.forEach((field) => {
        const raw = form[field.name] ?? ''
        if (field.multiple) {
          const values = raw
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean)
          data.append(field.name, JSON.stringify(values))
        } else {
          data.append(field.name, raw)
        }
      })
      // The public site stores the content as an HTML attribute-safe string.
      data.append('content', content.replace(/"/g, '&quot;'))
      if (cover) data.append('coverImage', cover)

      // FormData carries its own content-type, so it goes through unwrapped.
      const res = await fetch(`/api/admin-proxy/${endpoint}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'x-qanoune-admin': '1' },
        body: data,
      })
      if (!res.ok) {
        let message = 'La création a échoué.'
        try {
          const body = await res.json()
          const raw = typeof body === 'string' ? body : body?.message
          if (typeof raw === 'string') {
            try {
              message = JSON.parse(raw).fr || message
            } catch {
              if (raw.length < 240) message = raw
            }
          }
        } catch {
          // keep the generic message
        }
        throw new Error(message)
      }

      setForm(blank())
      setContent('')
      setCover(null)
      setNotice({ tone: 'success', text: `${noun} créé.` })
      await list.reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setSaving(false)
    }
  }

  const setPublished = async (item: ContentItem, publish: boolean) => {
    setWorking(item.id)
    setNotice(null)
    try {
      await AdminAPI.put(`${endpoint}/status/${item.id}`, statusBody(publish))
      await list.reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setWorking('')
    }
  }

  const remove = async (item: ContentItem) => {
    if (
      !window.confirm(
        `Supprimer « ${item.title} » ? Cette action est définitive.`,
      )
    )
      return
    setWorking(item.id)
    setNotice(null)
    try {
      await AdminAPI.del(`${endpoint}/${item.id}`)
      await list.reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setWorking('')
    }
  }

  const items = list.data?.list ?? []

  return (
    <AdminFrame title={title}>
      <Hero title={heroTitle} subtitle={heroSubtitle} />

      {(list.error || notice) && (
        <Notice tone={notice?.tone ?? 'error'}>
          {notice?.text ?? list.error}
        </Notice>
      )}

      <div className='grid gap-6 lg:grid-cols-[360px_1fr]'>
        <Card title={createLabel} className='qanoune-form h-fit'>
          <form onSubmit={create} className='grid gap-3'>
            {fields.map((field) => {
              const choices = optionsFor(field)
              return (
                <label key={field.name} className='text-sm'>
                  {field.label}
                  {choices.length && !field.multiple ? (
                    <select
                      required={field.required}
                      className={`${INPUT} mt-1`}
                      value={form[field.name]}
                      onChange={(event) =>
                        setForm({ ...form, [field.name]: event.target.value })
                      }
                    >
                      <option value=''>Choisir…</option>
                      {choices.map((choice) => (
                        <option key={choice}>{choice}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required={field.required}
                      type={field.type ?? 'text'}
                      className={`${INPUT} mt-1`}
                      placeholder={
                        field.multiple
                          ? choices.length
                            ? choices.join(', ')
                            : 'Séparés par des virgules'
                          : undefined
                      }
                      value={form[field.name]}
                      onChange={(event) =>
                        setForm({ ...form, [field.name]: event.target.value })
                      }
                    />
                  )}
                </label>
              )
            })}
            <label className='text-sm'>
              Contenu (HTML)
              <textarea
                required
                rows={6}
                className='mt-1 w-full rounded-md p-3 text-sm'
                value={content}
                onChange={(event) => setContent(event.target.value)}
              />
            </label>
            <label className='text-sm'>
              Image de couverture
              <input
                type='file'
                accept='image/*'
                className='mt-1 block w-full text-sm'
                onChange={(event) => setCover(event.target.files?.[0] ?? null)}
              />
            </label>
            <Button type='submit' disabled={saving} className='mt-1'>
              <LuPlus /> {saving ? 'Création…' : 'Créer'}
            </Button>
          </form>
        </Card>

        <div>
          {list.loading && !list.data ? (
            <Skeletons count={4} />
          ) : items.length ? (
            <div className='grid gap-4 sm:grid-cols-2'>
              {items.map((item) => {
                const info = describe(item)
                return (
                  <article
                    key={item.id}
                    className='rounded-2xl border border-border bg-card p-5 shadow-card'
                  >
                    <div className='flex items-start justify-between gap-2'>
                      <p className='text-xs font-medium uppercase tracking-wide text-gold-foreground'>
                        {info.kicker}
                      </p>
                      <Badge tone={info.tone}>{info.badge}</Badge>
                    </div>
                    <h3 className='mt-2 font-semibold text-primary-deep'>
                      {item.title}
                    </h3>
                    <p className='mt-2 flex items-center gap-1.5 text-xs text-muted-foreground'>
                      <LuEye className='size-3.5' />
                      {info.meta}
                    </p>
                    <div className='mt-4 flex flex-wrap gap-2'>
                      <Button
                        size='sm'
                        variant={info.published ? 'outline' : 'primary'}
                        disabled={working === item.id}
                        onClick={() => setPublished(item, !info.published)}
                      >
                        {info.published ? 'Archiver' : 'Publier'}
                      </Button>
                      <Button
                        size='sm'
                        variant='danger'
                        disabled={working === item.id}
                        onClick={() => remove(item)}
                      >
                        <LuTrash2 /> Supprimer
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <EmptyState title={`Aucun ${noun.toLowerCase()} pour le moment`}>
              Créez le premier avec le formulaire.
            </EmptyState>
          )}
        </div>
      </div>
    </AdminFrame>
  )
}

export default ContentAdmin
