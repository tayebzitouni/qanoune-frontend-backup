import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuSave, LuSend, LuUsers } from 'react-icons/lu'

import CampaignsAPI, {
  AudiencePreview,
  CampaignInput,
  Segment,
} from '@/api/campaigns.api'
import { Button, Card, INPUT, Notice, cx } from '@/components/Lv/ui'

import useAsync from './useAsync'

/*
 * One screen to write a campaign: its message on the left, who it reaches below,
 * and on the right exactly what a recipient would receive — rendered by the same
 * function a real send uses, so the preview cannot flatter the mail.
 */

export const BLANK: CampaignInput = {
  name: '',
  subject: '',
  heading: '',
  body: '',
  ctaLabel: '',
  ctaUrl: '',
  audience: { segment: '' },
  extraRecipients: [],
}

const useDebounced = <T,>(value: T, delay = 600): T => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const Field = ({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) => (
  <label className='block text-sm'>
    <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
      {label}
    </span>
    {children}
    {hint && (
      <span className='mt-1 block text-xs text-muted-foreground'>{hint}</span>
    )}
  </label>
)

type Props = {
  /** Present when editing an existing draft. */
  id?: string
  initial?: CampaignInput
}

const CampaignForm = ({ id, initial = BLANK }: Props) => {
  const router = useRouter()
  const [form, setForm] = useState<CampaignInput>(initial)
  const [extraText, setExtraText] = useState(initial.extraRecipients.join('\n'))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<{
    subject: string
    html: string
  } | null>(null)
  const [previewError, setPreviewError] = useState('')
  const [audience, setAudience] = useState<AudiencePreview | null>(null)

  const segments = useAsync(() => CampaignsAPI.segments(), [])
  const templates = useAsync(() => CampaignsAPI.templates(), [])
  const [testTo, setTestTo] = useState('')
  const [info, setInfo] = useState('')

  const fromTemplate = (templateId: string) => {
    const template = templates.data?.find((item) => item.id === templateId)
    if (!template) return
    setForm((current) => ({
      ...current,
      name: current.name || template.name,
      subject: template.subject,
      heading: template.heading,
      body: template.body,
      ctaLabel: template.ctaLabel ?? '',
      ctaUrl: template.ctaUrl ?? '',
    }))
    setInfo(`Modèle « ${template.name} » appliqué.`)
  }

  const messageOf = () => ({
    name: form.name || 'Message',
    subject: form.subject,
    heading: form.heading,
    body: form.body,
    ctaLabel: form.ctaLabel,
    ctaUrl: form.ctaUrl,
  })

  const saveAsTemplate = async () => {
    setError('')
    setInfo('')
    try {
      await CampaignsAPI.createTemplate({
        ...messageOf(),
        name: form.name || form.subject,
      })
      templates.reload()
      setInfo('Enregistré comme modèle.')
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Modèle non enregistré.',
      )
    }
  }

  const sendTest = async () => {
    setError('')
    setInfo('')
    try {
      const result = await CampaignsAPI.sendTest(messageOf(), testTo.trim())
      setInfo(`Test envoyé à ${result.to}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Test non envoyé.')
    }
  }
  const extraList = extraText
    .split(/[\s,;]+/)
    .map((value) => value.trim())
    .filter(Boolean)

  const set = <K extends keyof CampaignInput>(
    key: K,
    value: CampaignInput[K],
  ) => setForm((current) => ({ ...current, [key]: value }))

  const content = useDebounced({
    subject: form.subject,
    heading: form.heading,
    body: form.body,
    ctaLabel: form.ctaLabel,
    ctaUrl: form.ctaUrl,
    name: form.name,
    audience: form.audience,
    extraRecipients: extraList,
  })

  // What a recipient would see, from the back end's own renderer. An incomplete
  // form simply has no preview yet.
  useEffect(() => {
    let current = true
    if (
      !content.subject ||
      !content.heading ||
      !content.body ||
      !content.audience.segment
    ) {
      setPreview(null)
      setPreviewError('')
      return undefined
    }
    CampaignsAPI.preview({ ...content, name: content.name || 'Aperçu' })
      .then((result) => {
        if (current) {
          setPreview(result)
          setPreviewError('')
        }
      })
      .catch((cause) => {
        if (current) {
          setPreview(null)
          setPreviewError(cause instanceof Error ? cause.message : '')
        }
      })
    return () => {
      current = false
    }
  }, [content])

  // How many people the audience reaches today.
  const audienceKey = JSON.stringify([
    content.audience,
    content.extraRecipients,
  ])
  useEffect(() => {
    let current = true
    if (!content.audience.segment) {
      setAudience(null)
      return undefined
    }
    CampaignsAPI.audience(content.audience, content.extraRecipients)
      .then((result) => current && setAudience(result))
      .catch(() => current && setAudience(null))
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audienceKey])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const input = { ...form, extraRecipients: extraList }
      const saved = id
        ? await CampaignsAPI.update(id, input)
        : await CampaignsAPI.create(input)
      await router.push(`/admin/campagnes/${saved.id}`)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Enregistrement impossible.',
      )
      setSaving(false)
    }
  }

  const selected = segments.data?.segments.find(
    (segment) => segment.key === form.audience.segment,
  )

  return (
    <form
      onSubmit={save}
      className='grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]'
    >
      <div className='space-y-6'>
        {error && <Notice tone='error'>{error}</Notice>}
        {info && <Notice tone='success'>{info}</Notice>}

        <Card title='1 · Le message'>
          <div className='space-y-4'>
            {(templates.data?.length ?? 0) > 0 && (
              <Field
                label='Partir d’un modèle'
                hint='Remplit l’objet, le titre, le texte et le bouton. Vous pouvez ensuite tout modifier.'
              >
                <select
                  className={INPUT}
                  defaultValue=''
                  onChange={(event) => fromTemplate(event.target.value)}
                >
                  <option value=''>Choisir un modèle…</option>
                  {(templates.data ?? []).map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label='Nom interne' hint='Visible seulement par l’équipe.'>
              <input
                required
                className={INPUT}
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
              />
            </Field>
            <Field
              label='Objet du message'
              hint='Vous pouvez utiliser {{prenom}}.'
            >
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
            <Field
              label='Texte (HTML)'
              hint='Variables : {{prenom}}, {{nom}}, {{email}}. Le lien de désabonnement est ajouté automatiquement.'
            >
              <textarea
                required
                rows={9}
                className={cx(INPUT, 'h-auto py-2 font-mono text-xs')}
                value={form.body}
                onChange={(event) => set('body', event.target.value)}
                placeholder='<p>Bonjour {{prenom}},</p><p>Voici les nouveautés…</p>'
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
              <Field label='Bouton (lien)' hint='https://… ou /chemin du site'>
                <input
                  className={INPUT}
                  value={form.ctaUrl}
                  onChange={(event) => set('ctaUrl', event.target.value)}
                />
              </Field>
            </div>
          </div>
        </Card>

        <Card title='Envoyer un test'>
          <div className='flex flex-wrap items-end gap-3'>
            <label className='block min-w-[16rem] flex-1 text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Votre adresse e-mail
              </span>
              <input
                type='email'
                className={INPUT}
                value={testTo}
                onChange={(event) => setTestTo(event.target.value)}
                placeholder='equipe@qanoune.com'
              />
            </label>
            <Button
              variant='outline'
              onClick={sendTest}
              disabled={
                !testTo.trim() || !form.subject || !form.heading || !form.body
              }
            >
              <LuSend /> Envoyer un test
            </Button>
            <Button
              variant='ghost'
              onClick={saveAsTemplate}
              disabled={!form.subject || !form.heading || !form.body}
            >
              <LuSave /> Enregistrer comme modèle
            </Button>
          </div>
          <p className='mt-2 text-xs text-muted-foreground'>
            Le test est un seul message, marqué [TEST], envoyé à cette adresse :
            aucune campagne n’est lancée.
          </p>
        </Card>

        <Card title='2 · Les destinataires'>
          <div className='grid gap-3 sm:grid-cols-2'>
            {(segments.data?.segments ?? []).map((segment: Segment) => (
              <button
                type='button'
                key={segment.key}
                onClick={() =>
                  set('audience', { ...form.audience, segment: segment.key })
                }
                className={cx(
                  'rounded-xl border p-3 text-left transition-colors',
                  form.audience.segment === segment.key
                    ? 'border-primary bg-primary-soft'
                    : 'border-border bg-card hover:bg-muted/50',
                )}
              >
                <span className='block text-sm font-semibold text-primary-deep'>
                  {segment.label}
                </span>
                <span className='block text-xs text-muted-foreground'>
                  {segment.description}
                </span>
              </button>
            ))}
          </div>

          <div className='mt-4 grid gap-4 sm:grid-cols-3'>
            <Field label='Pays (optionnel)'>
              <input
                className={INPUT}
                value={form.audience.country ?? ''}
                onChange={(event) =>
                  set('audience', {
                    ...form.audience,
                    country: event.target.value,
                  })
                }
                placeholder='Algérie'
              />
            </Field>
            <Field label='Profession (optionnel)'>
              <input
                className={INPUT}
                value={form.audience.profession ?? ''}
                onChange={(event) =>
                  set('audience', {
                    ...form.audience,
                    profession: event.target.value,
                  })
                }
                placeholder='Avocat'
              />
            </Field>
            <Field label='Offre (optionnel)'>
              <input
                className={INPUT}
                value={form.audience.plan ?? ''}
                onChange={(event) =>
                  set('audience', {
                    ...form.audience,
                    plan: event.target.value,
                  })
                }
                placeholder='plan-oustad'
              />
            </Field>
          </div>

          <div className='mt-4'>
            <Field
              label='Adresses de test (optionnel)'
              hint='Une par ligne : elles reçoivent la campagne en plus de l’audience. Pour un essai, choisissez une audience puis n’utilisez que ces adresses.'
            >
              <textarea
                rows={3}
                className={cx(INPUT, 'h-auto py-2')}
                value={extraText}
                onChange={(event) => setExtraText(event.target.value)}
                placeholder='equipe@exemple.com'
              />
            </Field>
          </div>

          <div className='mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-primary-soft p-3 text-sm text-primary-deep'>
            <LuUsers className='size-5 shrink-0' />
            {audience ? (
              <span>
                <strong>{audience.reachable}</strong> personne
                {audience.reachable > 1 ? 's' : ''} recevraient ce message
                {audience.optedOut > 0 &&
                  ` · ${audience.optedOut} désabonnée${audience.optedOut > 1 ? 's' : ''} ignorée${audience.optedOut > 1 ? 's' : ''}`}
                {selected ? ` · ${selected.label}` : ''}
              </span>
            ) : (
              <span>
                Choisissez une audience pour voir combien de personnes elle
                touche.
              </span>
            )}
          </div>
        </Card>

        <div className='flex flex-wrap items-center gap-3'>
          <Button type='submit' disabled={saving || !form.audience.segment}>
            <LuSave /> {saving ? 'Enregistrement…' : 'Enregistrer le brouillon'}
          </Button>
          <Button
            variant='outline'
            onClick={() =>
              router.push(id ? `/admin/campagnes/${id}` : '/admin/campagnes')
            }
            disabled={saving}
          >
            Annuler
          </Button>
          <p className='text-xs text-muted-foreground'>
            L’enregistrement n’envoie rien : l’envoi se lance depuis la fiche de
            la campagne.
          </p>
        </div>
      </div>

      <div className='xl:sticky xl:top-20 xl:self-start'>
        <Card title='Aperçu du message'>
          {previewError && <Notice tone='error'>{previewError}</Notice>}
          {preview ? (
            <>
              <p className='mb-2 text-xs text-muted-foreground'>
                Objet :{' '}
                <strong className='text-primary-deep'>{preview.subject}</strong>
              </p>
              <iframe
                title='Aperçu du message'
                sandbox=''
                srcDoc={preview.html}
                className='h-[560px] w-full rounded-lg border border-border bg-white'
              />
            </>
          ) : (
            <p className='text-sm text-muted-foreground'>
              Renseignez l’objet, le titre, le texte et l’audience : l’aperçu
              apparaît ici, tel que le recevra une personne.
            </p>
          )}
        </Card>
      </div>
    </form>
  )
}

export default CampaignForm
