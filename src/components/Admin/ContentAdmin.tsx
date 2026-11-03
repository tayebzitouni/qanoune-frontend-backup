import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  LuArrowDown,
  LuArrowUp,
  LuEye,
  LuImagePlus,
  LuPencil,
  LuPlus,
  LuSparkles,
  LuTrash2,
  LuUploadCloud,
  LuX,
} from 'react-icons/lu'

import { AdminAPI, Listing } from '@/api/admin.api'
import { generateCover } from '@/components/Blog/coverGenerator'
import {
  coverDataUrl,
  listOf,
  previewUrl,
  saveGuidePreview,
} from '@/components/Blog/guidePreview'
import ArticleRows from '@/components/EspacePro/ArticleRows'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Pills,
  SearchField,
  Skeletons,
  Tone,
} from '@/components/Lv/ui'

import AdminFrame from './AdminFrame'
import type { MeetState } from './eventMeet'
import RichTextEditor from './RichTextEditor'
import useAsync from './useAsync'

/*
 * Guides (articles) and events share one page: a form beside a grid of what
 * exists, with search, a status filter, and publish / archive, edit and delete
 * on each card. The two differ only in their fields and their statuses, which
 * the page passes in.
 *
 * `ContentManager` is the body, so the cabinet space can offer the same tool
 * for its own articles; `ContentAdmin` wraps it in the admin frame.
 *
 * Article content is written through a visual editor. The API sanitizes the
 * generated markup before the public site renders it.
 */

export type ContentItem = {
  id: string
  title: string
  subtitle?: string | null
  content?: string | null
  country?: string | null
  imageUrl?: string | null
  status?: string
  isPublished?: boolean
  isActivated?: boolean
  viewsCount?: number
  createdAt: string
  updatedAt?: string
  startAt?: string
  endAt?: string | null
  price?: number | null
  /** webinar | video | podcast (events). */
  mediaType?: string
  /** Position in the public list, inside its type. */
  sortOrder?: number
  speakerName?: string | null
  speakerRole?: string | null
  videoUrl?: string | null
  calendlyEvent?: string | null
  /** The programme and the format of a webinar. */
  programme?: string | null
  format?: string | null
  /** A webinar: the price in dinars, the places, and whether registration is open. */
  priceDzd?: number | null
  capacity?: number | null
  isRegistrationOpen?: boolean
  /** A webinar: how many registrations it has (the list of the back-office). */
  registrations?: { held: number; confirmed: number; total: number }
  /** A webinar: its Google Meet link, and whether the team has to add one. */
  meet?: MeetState | null
  categories?: { displayName: string }[]
  /** Only read for the cabinet's article list (how many remarks it has). */
  comments?: { status?: string }[]
  tags?: { name?: string; displayName?: string }[]
  /** Who wrote it, as the admin and professional lists return it. */
  user?: {
    account?: {
      id?: string
      firstName?: string | null
      lastName?: string | null
      profession?: string | null
      description?: string | null
    } | null
  } | null
}

export type FieldSpec = {
  name: string
  label: string
  type?: 'text' | 'number' | 'datetime-local' | 'url'
  required?: boolean
  options?: string[]
  /** What each option is called in the list, when not its own value. */
  optionLabels?: Record<string, string>
  /** Several values, sent as a JSON array like the previous back-office did. */
  multiple?: boolean
  /** Shown only when the type field has one of these values. */
  types?: string[]
  /** Help written under the label. */
  help?: string
}

/** The kind of content chosen first, which decides the fields that follow. */
export type TypeField = {
  name: string
  label: string
  options: { value: string; label: string }[]
}

/** What the person may do with one item (a cabinet's article in review: nothing). */
export type Permissions = {
  edit: boolean
  status: boolean
  remove: boolean
  /** Said under the card when something is locked. */
  note?: string
}

export type ManagerProps = {
  noun: string
  createLabel: string
  endpoint: 'articles' | 'events'
  /** Where the list is read from, when it is not the endpoint itself. */
  listPath?: string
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
  /** Extra form fields an update needs besides the visible ones. */
  updateExtras?: (item: ContentItem) => Record<string, string>
  allowed?: (item: ContentItem) => Permissions
  optionsPath?: string
  /** Shown above the form, to say what happens after saving. */
  hint?: string
  /** `rows` is the cabinet's "Mes articles" list; `cards` the admin grid. */
  layout?: 'cards' | 'rows'
  /** The kind of content, chosen before anything else. */
  typeField?: TypeField
  /** The description is the subtitle: no separate long text to write. */
  hideContent?: boolean
  /** Words for showing and hiding an item on the site. */
  statusLabels?: { hide: string; show: string }
  /** Items can be moved up and down inside their type. */
  reorder?: boolean
  /** Something more at the bottom of each card (a webinar's registrations). */
  extra?: (item: ContentItem, reload: () => Promise<void>) => React.ReactNode
  /** A warning above the list, from the items it holds (a webinar without a link). */
  listNotice?: (items: ContentItem[]) => React.ReactNode
}

type Props = ManagerProps & {
  title: string
  heroTitle: string
  heroSubtitle: string
}

type Options = {
  countryOptions?: string[]
  categoryOptions?: { displayName: string }[]
}

/** The country codes the back end stores, as people read them. */
const COUNTRY_NAMES: Record<string, string> = {
  DZA: 'Algérie',
  TUN: 'Tunisie',
  MAR: 'Maroc',
  FRA: 'France',
  BEL: 'Belgique',
  ALL: 'International',
}

const ALL: Permissions = { edit: true, status: true, remove: true }

/** `2026-10-22T09:30:00Z` → what a datetime-local input shows, in local time. */
export const toLocalInput = (iso?: string | null): string => {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * What a datetime-local input holds is a wall-clock time in the admin's own zone.
 * The server reads a time without a zone as UTC, so the instant is sent instead:
 * showing a stored time with `toLocalInput` and saving it back then changes nothing.
 */
export const fromLocalInput = (value: string): string => {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toISOString()
}

/** What a field sends: a date as an instant, an empty number as 0 (free, none). */
export const valueToSend = (field: FieldSpec, raw: string): string => {
  if (field.type === 'datetime-local') return fromLocalInput(raw)
  if (field.type === 'number') return raw.trim() === '' ? '0' : raw.trim()
  return raw
}

/** The form values of an item being edited. */
export const valuesOf = (
  item: ContentItem,
  fields: FieldSpec[],
): Record<string, string> =>
  Object.fromEntries(
    fields.map((field) => {
      const raw = (item as unknown as Record<string, unknown>)[field.name]
      if (field.name === 'categories') {
        return [
          field.name,
          (item.categories ?? []).map((entry) => entry.displayName).join(', '),
        ]
      }
      if (field.name === 'tags') {
        return [
          field.name,
          (item.tags ?? [])
            .map((entry) => entry.name ?? entry.displayName ?? '')
            .filter(Boolean)
            .join(', '),
        ]
      }
      if (field.type === 'datetime-local') {
        return [field.name, toLocalInput(raw as string | null)]
      }
      return [field.name, raw === null || raw === undefined ? '' : String(raw)]
    }),
  )

/** Decode content written by the legacy back-office. */
const fromStored = (html?: string | null): string =>
  (html ?? '').replace(/&quot;/g, '"')

export const ContentManager = ({
  noun,
  createLabel,
  endpoint,
  listPath,
  fields,
  describe,
  statusBody,
  updateExtras,
  allowed,
  optionsPath,
  hint,
  layout = 'cards',
  typeField,
  hideContent = false,
  statusLabels,
  reorder = false,
  extra,
  listNotice,
}: ManagerProps) => {
  const list = useAsync(
    () =>
      AdminAPI.get<Listing<ContentItem>>(listPath ?? endpoint, {
        limit: 100,
        page: 0,
      }),
    [],
  )
  const options = useAsync(
    () => AdminAPI.get<Options>(optionsPath ?? `${endpoint}/select/options`),
    [],
  )

  const blank = () =>
    Object.fromEntries(
      [
        ...fields.map((field) => field.name),
        ...(typeField ? [typeField.name] : []),
      ].map((name) => [name, '' as string]),
    ) as Record<string, string>
  const [form, setForm] = useState<Record<string, string>>(blank)
  const [content, setContent] = useState('')
  const [cover, setCover] = useState<File | null>(null)
  const [coverUrl, setCoverUrl] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [variant, setVariant] = useState(0)
  const coverPreview = useMemo(
    () => (cover ? URL.createObjectURL(cover) : null),
    [cover],
  )
  useEffect(
    () => () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    },
    [coverPreview],
  )
  const [editing, setEditing] = useState<ContentItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [working, setWorking] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [preview, setPreview] = useState(false)
  const isArticle = endpoint === 'articles'
  // Guides and events share the layout the team asked for: the list first, an
  // « Ajouter » button, and the form only once it is opened.
  const collapsible = isArticle || endpoint === 'events'
  const [formOpen, setFormOpen] = useState(!collapsible)
  const formBox = useRef<HTMLDivElement>(null)

  // With a type field, the form is the type selector first, then only the fields
  // of that type.
  const typeValue = typeField ? form[typeField.name] ?? '' : ''
  const formReady = !typeField || Boolean(typeValue)
  const visibleFields = fields.filter(
    (field) => !field.types || field.types.includes(typeValue),
  )
  const typeLabel =
    typeField?.options.find((option) => option.value === typeValue)?.label ?? ''
  const [typeFilter, setTypeFilter] = useState('all')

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

  const reset = () => {
    setForm(blank())
    setContent('')
    setCover(null)
    setGenerated(false)
    setVariant(0)
    setCoverUrl('')
    setEditing(null)
    setPreview(false)
    if (collapsible) setFormOpen(false)
  }

  const openCreate = () => {
    setForm(blank())
    setContent('')
    setCover(null)
    setGenerated(false)
    setVariant(0)
    setCoverUrl('')
    setEditing(null)
    setPreview(false)
    setNotice(null)
    setFormOpen(true)
    window.setTimeout(
      () =>
        formBox.current?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'start',
        }),
      0,
    )
  }

  const startEdit = (item: ContentItem) => {
    setEditing(item)
    setForm({
      ...valuesOf(item, fields),
      ...(typeField
        ? {
            [typeField.name]: String(
              (item as unknown as Record<string, unknown>)[typeField.name] ??
                '',
            ),
          }
        : {}),
    })
    setContent(fromStored(item.content))
    setCover(null)
    setGenerated(false)
    setVariant(0)
    setCoverUrl(item.imageUrl ?? '')
    setNotice(null)
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /**
   * Show the guide as it is in the form right now — saved or not — in a new tab,
   * without saving or publishing anything.
   *
   * The tab is opened first, while the click is still the click, because browsers
   * refuse a tab opened after an await. The draft is then stored under a fresh id
   * and the tab is sent to that id, so it can only ever show this draft (see
   * guidePreview.ts for why the id matters).
   */
  const previewGuide = async () => {
    const tab = window.open('about:blank', '_blank')
    const coverSrc = cover
      ? await coverDataUrl(cover)
      : coverUrl.trim() || editing?.imageUrl || ''
    const account = editing?.user?.account
    const id = saveGuidePreview({
      title: form.title ?? '',
      subtitle: form.subtitle ?? '',
      country: form.country ?? '',
      categories: listOf(form.categories ?? ''),
      tags: listOf(form.tags ?? ''),
      content,
      coverUrl: coverSrc ?? '',
      author: account
        ? {
            id: account.id,
            firstName: account.firstName ?? '',
            lastName: account.lastName ?? '',
            profession: account.profession ?? null,
            description: account.description ?? null,
          }
        : null,
    })
    if (!id) {
      tab?.close()
      setNotice({
        tone: 'error',
        text: 'L’aperçu n’a pas pu être préparé par ce navigateur.',
      })
      return
    }
    if (tab) tab.location.href = previewUrl(id)
    else window.location.assign(previewUrl(id))
  }

  const generate = async () => {
    if (!(form.title ?? '').trim()) {
      setNotice({
        tone: 'error',
        text: 'Saisissez d’abord le titre : l’image est créée à partir du sujet.',
      })
      return
    }
    setGenerating(true)
    setNotice(null)
    try {
      const file = await generateCover(
        {
          title: form.title ?? '',
          subtitle: form.subtitle ?? '',
          categories: listOf(form.categories ?? ''),
          // The kind of content is part of the subject of the picture.
          tags: [typeLabel, ...listOf(form.tags ?? '')].filter(Boolean),
        },
        variant,
      )
      setCover(file)
      setGenerated(true)
      setVariant((current) => current + 1)
      setCoverUrl('')
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setGenerating(false)
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const readableContent = content.replace(/<[^>]*>/g, '').trim()
    if (!hideContent && !readableContent) {
      setNotice({ tone: 'error', text: 'Le contenu ne peut pas être vide.' })
      return
    }
    setSaving(true)
    setNotice(null)
    try {
      const data = new FormData()
      if (typeField) data.append(typeField.name, typeValue)
      visibleFields.forEach((field) => {
        const raw = form[field.name] ?? ''
        if (field.multiple) {
          const values = raw
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean)
          data.append(field.name, JSON.stringify(values))
        } else {
          data.append(field.name, valueToSend(field, raw))
        }
      })
      data.append('content', content)
      if (editing) {
        Object.entries(updateExtras?.(editing) ?? {}).forEach(([key, value]) =>
          data.append(key, value),
        )
      }
      if (cover) data.append('coverImage', cover)
      else if (endpoint === 'articles' && coverUrl.trim()) {
        data.append('imageUrl', coverUrl.trim())
      }

      // FormData carries its own content-type, so it goes through unwrapped.
      const res = await fetch(
        `/api/admin-proxy/${endpoint}${editing ? `/${editing.id}` : ''}`,
        {
          method: editing ? 'PUT' : 'POST',
          credentials: 'same-origin',
          headers: { 'x-qanoune-admin': '1' },
          body: data,
        },
      )
      if (!res.ok) {
        let message = editing
          ? 'La modification a échoué.'
          : 'La création a échoué.'
        try {
          const body = await res.json()
          const raw = typeof body === 'string' ? body : body?.message
          if (typeof body?.fr === 'string' && body.fr) message = body.fr
          else if (typeof raw === 'string') {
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

      setNotice({
        tone: 'success',
        text: editing ? `${noun} modifié.` : `${noun} créé.`,
      })
      reset()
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
      if (editing?.id === item.id) reset()
      await list.reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setWorking('')
    }
  }

  const items = list.data?.list ?? []

  // Moves an item one place up or down among the items of its own type, then asks
  // the server to keep that order (it is the order of the public page).
  const move = async (item: ContentItem, delta: -1 | 1) => {
    const type = typeField
      ? (item as unknown as Record<string, unknown>)[typeField.name]
      : null
    const group = items
      .filter((other) =>
        typeField
          ? (other as unknown as Record<string, unknown>)[typeField.name] ===
            type
          : true,
      )
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    const index = group.findIndex((other) => other.id === item.id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= group.length) return
    const ids = group.map((other) => other.id)
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    setWorking(item.id)
    setNotice(null)
    try {
      await AdminAPI.put(`${endpoint}/order`, { ids })
      await list.reload()
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setWorking('')
    }
  }

  // One filter per status the items actually have, so it never offers an empty
  // choice.
  const badges = useMemo(() => {
    const counts = new Map<string, number>()
    items.forEach((item) => {
      const { badge } = describe(item)
      counts.set(badge, (counts.get(badge) ?? 0) + 1)
    })
    return Array.from(counts.entries())
  }, [items, describe])

  const shown = items.filter((item) => {
    const info = describe(item)
    if (filter !== 'all' && info.badge !== filter) return false
    if (
      typeField &&
      typeFilter !== 'all' &&
      (item as unknown as Record<string, unknown>)[typeField.name] !==
        typeFilter
    ) {
      return false
    }
    const needle = search.trim().toLowerCase()
    return (
      !needle ||
      `${item.title} ${item.subtitle ?? ''}`.toLowerCase().includes(needle)
    )
  })

  return (
    <>
      {(list.error || notice) && (
        <Notice tone={notice?.tone ?? 'error'}>
          {notice?.text ?? list.error}
        </Notice>
      )}

      {listNotice?.(items)}

      {collapsible && !formOpen && layout === 'cards' && (
        <div className='mb-6 flex justify-end'>
          <Button onClick={openCreate}>
            <LuPlus />{' '}
            {isArticle ? `Ajouter un ${noun.toLowerCase()}` : createLabel}
          </Button>
        </div>
      )}

      <div
        className={
          collapsible
            ? 'grid grid-cols-1 gap-8'
            : 'grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)]'
        }
      >
        {(!collapsible || formOpen) && (
          <div
            id='content-form'
            ref={formBox}
            className={
              collapsible ? 'scroll-mt-24' : 'h-fit lg:sticky lg:top-20'
            }
          >
            <Card
              title={editing ? `Modifier « ${editing.title} »` : createLabel}
              className='qanoune-form h-fit'
              action={
                (collapsible || editing) && (
                  <Button size='sm' variant='ghost' onClick={reset}>
                    <LuX /> {collapsible ? 'Fermer' : 'Annuler'}
                  </Button>
                )
              }
            >
              {hint && !editing && (
                <p className='mb-3 text-xs text-muted-foreground'>{hint}</p>
              )}
              <form
                onSubmit={submit}
                className={
                  collapsible ? 'grid gap-5 md:grid-cols-2' : 'grid gap-3'
                }
              >
                {typeField && (
                  <label className='text-sm md:col-span-2'>
                    {typeField.label}
                    <select
                      required
                      className={`${INPUT} mt-1`}
                      value={typeValue}
                      disabled={Boolean(editing)}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          [typeField.name]: event.target.value,
                        })
                      }
                    >
                      <option value=''>Choisir le type…</option>
                      {typeField.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {editing ? (
                      <span className='mt-1 block text-xs text-muted-foreground'>
                        Le type ne change pas après la création : créez un
                        nouveau contenu pour un autre type.
                      </span>
                    ) : (
                      !typeValue && (
                        <span className='mt-1 block text-xs text-muted-foreground'>
                          Choisissez d’abord le type : seuls les champs utiles à
                          ce type s’affichent ensuite.
                        </span>
                      )
                    )}
                  </label>
                )}
                {formReady &&
                  visibleFields.map((field) => {
                    const choices = optionsFor(field)
                    return (
                      <label key={field.name} className='text-sm'>
                        {field.label}
                        {field.help && (
                          <span className='mt-0.5 block text-xs text-muted-foreground'>
                            {field.help}
                          </span>
                        )}
                        {choices.length && !field.multiple ? (
                          <select
                            required={field.required}
                            className={`${INPUT} mt-1`}
                            value={form[field.name]}
                            onChange={(event) =>
                              setForm({
                                ...form,
                                [field.name]: event.target.value,
                              })
                            }
                          >
                            <option value=''>Choisir…</option>
                            {choices.map((choice) => (
                              <option key={choice} value={choice}>
                                {field.name === 'country'
                                  ? COUNTRY_NAMES[choice] ?? choice
                                  : field.optionLabels?.[choice] ?? choice}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            required={field.required}
                            type={field.type ?? 'text'}
                            min={field.type === 'number' ? 0 : undefined}
                            step={field.type === 'number' ? 1 : undefined}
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
                              setForm({
                                ...form,
                                [field.name]: event.target.value,
                              })
                            }
                          />
                        )}
                      </label>
                    )
                  })}
                {formReady && !hideContent && (
                  <div
                    className={
                      collapsible ? 'text-sm md:col-span-2' : 'text-sm'
                    }
                  >
                    <div className='flex items-center justify-between'>
                      <label htmlFor='article-content'>
                        {endpoint === 'articles'
                          ? `Contenu ${noun === 'Guide' ? 'du guide' : 'de l’article'}`
                          : 'Description'}
                      </label>
                      <Pills
                        label='Contenu'
                        value={preview ? 'preview' : 'write'}
                        onChange={(next) => setPreview(next === 'preview')}
                        options={[
                          { value: 'write', label: 'Écrire' },
                          { value: 'preview', label: 'Aperçu' },
                        ]}
                      />
                    </div>
                    {preview ? (
                      // Sandboxed with no permissions: the article is shown as a
                      // visitor would see it, and nothing in it can run.
                      <iframe
                        title='Aperçu du contenu'
                        sandbox=''
                        srcDoc={`<base target="_blank"><style>body{font:15px/1.6 Poppins,system-ui,sans-serif;color:#1d1b4c;margin:12px}img{max-width:100%}</style>${content}`}
                        className='mt-1 h-[500px] w-full rounded-md border border-border bg-white'
                      />
                    ) : endpoint === 'articles' ? (
                      <div id='article-content'>
                        <RichTextEditor value={content} onChange={setContent} />
                      </div>
                    ) : (
                      <textarea
                        id='article-content'
                        required
                        rows={8}
                        className='mt-1 w-full rounded-md p-3 text-sm'
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                      />
                    )}
                  </div>
                )}
                {formReady && (
                  <>
                    <label className='flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/35 bg-primary/[0.03] p-6 text-center transition hover:border-primary hover:bg-primary/[0.06]'>
                      <LuUploadCloud className='mb-3 size-9 text-primary' />
                      <span className='font-semibold text-primary-deep'>
                        Téléverser l’image depuis votre appareil
                      </span>
                      {editing?.imageUrl && (
                        <span className='mt-1 block text-xs text-muted-foreground'>
                          Laissez vide pour garder l’image actuelle.
                        </span>
                      )}
                      <input
                        type='file'
                        accept='image/*'
                        className='sr-only'
                        onChange={(event) => {
                          const chosen = event.target.files?.[0] ?? null
                          if (chosen && chosen.size > 5 * 1024 * 1024) {
                            setNotice({
                              tone: 'error',
                              text: 'Cette image dépasse 5 Mo : choisissez un fichier plus léger.',
                            })
                            event.target.value = ''
                            return
                          }
                          setCover(chosen)
                          setGenerated(false)
                        }}
                      />
                      <span className='mt-2 block text-sm text-muted-foreground'>
                        {cover && !generated
                          ? `Fichier choisi : ${cover.name}`
                          : 'Cliquez ici pour choisir un fichier JPG, PNG ou WebP'}
                      </span>
                      <span className='mt-1 block text-xs text-muted-foreground'>
                        Taille maximale : 5 Mo
                      </span>
                    </label>
                    {endpoint === 'articles' && (
                      <label className='flex min-h-[170px] flex-col justify-center rounded-xl border border-border bg-muted/20 p-6 text-sm'>
                        <span className='flex items-center gap-2 font-semibold text-primary-deep'>
                          <LuImagePlus className='size-5 text-primary' />
                          Ou importer l’image depuis une URL
                        </span>
                        <input
                          type='url'
                          className={`${INPUT} mt-1`}
                          placeholder='https://exemple.com/image.jpg'
                          value={coverUrl}
                          disabled={!!cover}
                          onChange={(event) => setCoverUrl(event.target.value)}
                        />
                        {cover && (
                          <span className='mt-1 block text-xs text-muted-foreground'>
                            Le fichier téléversé sera utilisé en priorité.
                          </span>
                        )}
                      </label>
                    )}
                    <div
                      className={`flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-6 text-sm ${
                        collapsible ? 'md:col-span-2' : ''
                      }`}
                    >
                      <span className='flex items-center gap-2 font-semibold text-primary-deep'>
                        <LuSparkles className='size-5 text-primary' />
                        Ou générer automatiquement une image liée au sujet
                      </span>
                      <p className='text-xs text-muted-foreground'>
                        L’image est dessinée à partir du titre, du sous-titre,
                        des catégories et des mots-clés : un pictogramme adapté
                        au sujet (famille, travail, immobilier, contrat…) aux
                        couleurs de Qanoune. Vous pouvez la regénérer ou la
                        remplacer par la vôtre.
                      </p>
                      <div className='flex flex-wrap items-center gap-4'>
                        <Button
                          type='button'
                          variant='outline'
                          disabled={generating}
                          onClick={generate}
                        >
                          <LuSparkles />{' '}
                          {generating
                            ? 'Création…'
                            : generated
                              ? 'Générer une autre image'
                              : 'Générer l’image'}
                        </Button>
                        {coverPreview && (
                          <figure className='m-0'>
                            <img
                              src={coverPreview}
                              alt='Image de couverture choisie'
                              className='h-44 w-auto rounded-lg border border-border object-cover'
                            />
                            <figcaption className='mt-1 text-xs text-muted-foreground'>
                              {generated
                                ? 'Image générée : elle sera enregistrée avec ce contenu.'
                                : 'Image choisie.'}
                            </figcaption>
                          </figure>
                        )}
                      </div>
                    </div>
                    {isArticle && (
                      <Button
                        type='button'
                        variant='outline'
                        className='mt-1 md:col-span-2'
                        onClick={previewGuide}
                      >
                        <LuEye /> Prévisualiser sur le site
                      </Button>
                    )}
                    <Button
                      type='submit'
                      disabled={saving}
                      className={collapsible ? 'mt-1 md:col-span-2' : 'mt-1'}
                    >
                      {editing ? <LuPencil /> : <LuPlus />}{' '}
                      {saving
                        ? 'Enregistrement…'
                        : editing
                          ? 'Enregistrer les modifications'
                          : 'Créer'}
                    </Button>
                  </>
                )}
              </form>
            </Card>
          </div>
        )}

        {layout === 'rows' ? (
          <ArticleRows
            items={items}
            loading={list.loading}
            describe={describe}
            allowed={allowed}
            onEdit={startEdit}
            onCreate={openCreate}
            createLabel={`Rédiger un nouvel ${noun.toLowerCase()}`}
          />
        ) : (
          <div>
            {items.length > 0 && (
              <div className='mb-4 space-y-3'>
                <SearchField
                  value={search}
                  onChange={setSearch}
                  placeholder={`Rechercher un ${noun.toLowerCase()}`}
                />
                {typeField && (
                  <Pills
                    label='Filtrer par type'
                    value={typeFilter}
                    onChange={setTypeFilter}
                    options={[
                      {
                        value: 'all',
                        label: 'Tous les types',
                        count: items.length,
                      },
                      ...typeField.options.map((option) => ({
                        value: option.value,
                        label: option.label,
                        count: items.filter(
                          (item) =>
                            (item as unknown as Record<string, unknown>)[
                              typeField.name
                            ] === option.value,
                        ).length,
                      })),
                    ]}
                  />
                )}
                {badges.length > 1 && (
                  <Pills
                    label='Filtrer par statut'
                    value={filter}
                    onChange={setFilter}
                    options={[
                      { value: 'all', label: 'Tous', count: items.length },
                      ...badges.map(([badge, count]) => ({
                        value: badge,
                        label: badge,
                        count,
                      })),
                    ]}
                  />
                )}
              </div>
            )}

            {list.loading && !list.data ? (
              <Skeletons count={4} />
            ) : shown.length ? (
              <div className='grid gap-4 sm:grid-cols-2'>
                {shown.map((item) => {
                  const info = describe(item)
                  const can = allowed?.(item) ?? ALL
                  return (
                    <article
                      key={item.id}
                      className='overflow-hidden rounded-2xl border border-border bg-card shadow-card'
                    >
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt=''
                          loading='lazy'
                          className='h-32 w-full object-cover'
                          onError={(event) => {
                            // A cover that cannot load is simply not shown.
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      )}
                      <div className='p-5'>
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
                        {can.note && (
                          <p className='mt-2 text-xs text-muted-foreground'>
                            {can.note}
                          </p>
                        )}
                        <div className='mt-4 flex flex-wrap gap-2'>
                          {can.edit && (
                            <Button
                              size='sm'
                              variant='outline'
                              disabled={working === item.id}
                              onClick={() => startEdit(item)}
                            >
                              <LuPencil /> Modifier
                            </Button>
                          )}
                          {can.status && (
                            <Button
                              size='sm'
                              variant={info.published ? 'outline' : 'primary'}
                              disabled={working === item.id}
                              onClick={() =>
                                setPublished(item, !info.published)
                              }
                            >
                              {info.published
                                ? statusLabels?.hide ?? 'Archiver'
                                : statusLabels?.show ?? 'Publier'}
                            </Button>
                          )}
                          {can.remove && (
                            <Button
                              size='sm'
                              variant='danger'
                              disabled={working === item.id}
                              onClick={() => remove(item)}
                            >
                              <LuTrash2 /> Supprimer
                            </Button>
                          )}
                          {reorder && (
                            <span className='ml-auto flex gap-1'>
                              <Button
                                size='sm'
                                variant='outline'
                                aria-label='Monter dans la liste'
                                title='Monter dans la liste'
                                disabled={working === item.id}
                                onClick={() => move(item, -1)}
                              >
                                <LuArrowUp />
                              </Button>
                              <Button
                                size='sm'
                                variant='outline'
                                aria-label='Descendre dans la liste'
                                title='Descendre dans la liste'
                                disabled={working === item.id}
                                onClick={() => move(item, 1)}
                              >
                                <LuArrowDown />
                              </Button>
                            </span>
                          )}
                        </div>
                        {extra?.(item, async () => list.reload())}
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : items.length ? (
              <EmptyState title='Aucun résultat'>
                Modifiez la recherche ou le filtre.
              </EmptyState>
            ) : (
              <EmptyState title={`Aucun ${noun.toLowerCase()} pour le moment`}>
                {collapsible
                  ? 'Ajoutez le premier avec le bouton ci-dessus.'
                  : 'Créez le premier avec le formulaire.'}
              </EmptyState>
            )}
          </div>
        )}
      </div>
    </>
  )
}

const ContentAdmin = ({
  title,
  heroTitle,
  heroSubtitle,
  ...manager
}: Props) => (
  <AdminFrame title={title}>
    <Hero title={heroTitle} subtitle={heroSubtitle} />
    <ContentManager {...manager} />
  </AdminFrame>
)

export default ContentAdmin
