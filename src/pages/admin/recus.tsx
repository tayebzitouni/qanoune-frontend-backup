import React, { useEffect, useState } from 'react'
import { LuEye, LuSave } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import useAsync from '@/components/Admin/useAsync'
import {
  Button,
  Card,
  Hero,
  INPUT,
  Notice,
  Skeletons,
} from '@/components/Lv/ui'

/*
 * The company printed on the payment receipts.
 *
 * Qanoune is published under JuridiLab, and the law makes the receipt name the
 * company that is paid: the receipt is JuridiLab's own (its layout, its logo, its
 * details). None of that is written into the layout: it is read from here when a
 * receipt is made, so the team can change the name, the address, the RC, the NIF,
 * the NIS, the contact details, the line in the footer and the logo at any time,
 * and the next receipt uses them.
 *
 * A box left empty means "use the default" (JuridiLab's own detail); a detail that
 * is empty everywhere (the NIS, the capital) is simply not printed.
 */
type Company = {
  name: string
  legalName: string
  tagline: string
  addressLine: string
  addressCity: string
  registration: string | null
  capital: string | null
  nif: string | null
  nis: string | null
  phone: string | null
  email: string | null
  website: string | null
  logoUrl: string
}

type Stored = Partial<Record<string, string | number | boolean>>

type View = { stored: Stored; effective: Company; defaults: Company }

type Field = {
  name: string
  label: string
  /** What the receipt prints now, read from the effective company. */
  used: (company: Company) => string | null
  help?: string
  type?: 'text' | 'email'
  /** RC, NIF, NIS: can be flagged as temporary stand-ins. */
  identifier?: boolean
}

type Group = { title: string; note?: string; fields: Field[] }

const GROUPS: Group[] = [
  {
    title: 'Société',
    fields: [
      {
        name: 'brandName',
        label: 'Nom affiché',
        used: (c) => c.name,
        help: 'Le nom en bas du reçu, avant la phrase.',
      },
      {
        name: 'legalName',
        label: 'Raison sociale',
        used: (c) => c.legalName,
        help: 'Imprimée dans la ligne légale du pied de page.',
      },
      {
        name: 'tagline',
        label: 'Phrase du pied de page',
        used: (c) => c.tagline,
        help: 'Après le nom : « JuridiLab - … ».',
      },
    ],
  },
  {
    title: 'Adresse',
    fields: [
      {
        name: 'addressLine',
        label: 'Adresse (rue)',
        used: (c) => c.addressLine,
      },
      {
        name: 'addressCity',
        label: 'Code postal, ville, pays',
        used: (c) => c.addressCity,
      },
    ],
  },
  {
    title: 'Identifiants (RC, NIF, NIS)',
    note: 'Vides et sans valeur par défaut, ils ne sont pas imprimés.',
    fields: [
      {
        name: 'registration',
        label: 'RC (registre du commerce)',
        used: (c) => c.registration,
        identifier: true,
      },
      { name: 'nif', label: 'NIF', used: (c) => c.nif, identifier: true },
      { name: 'nis', label: 'NIS', used: (c) => c.nis, identifier: true },
      { name: 'capital', label: 'Capital social', used: (c) => c.capital },
    ],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'phone', label: 'Téléphone', used: (c) => c.phone },
      {
        name: 'email',
        label: 'E-mail',
        used: (c) => c.email,
        type: 'email',
      },
      { name: 'website', label: 'Site web', used: (c) => c.website },
    ],
  },
]

const ALL_FIELDS = GROUPS.flatMap((group) => group.fields)

const Page = () => {
  const view = useAsync(() => AdminAPI.get<View>('receipt-settings'), [])
  const [form, setForm] = useState<Record<string, string>>({})
  const [temporary, setTemporary] = useState(false)
  const [logo, setLogo] = useState<File | null>(null)
  const [resetLogo, setResetLogo] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [preview, setPreview] = useState('')
  const [loadingPreview, setLoadingPreview] = useState(false)

  const loadPreview = async () => {
    setLoadingPreview(true)
    try {
      const { html } = await AdminAPI.get<{ html: string }>(
        'receipt-settings/preview',
      )
      setPreview(html)
    } catch {
      setPreview('')
    } finally {
      setLoadingPreview(false)
    }
  }

  // What was saved fills the form once; the preview is the document as it prints.
  useEffect(() => {
    const data = view.data
    if (!data) return
    setForm(
      Object.fromEntries(
        ALL_FIELDS.map((field) => [
          field.name,
          data.stored[field.name] === undefined
            ? ''
            : String(data.stored[field.name]),
        ]),
      ),
    )
    setTemporary(data.stored.temporaryIdentifiers === true)
    setLogo(null)
    setResetLogo(false)
    loadPreview()
  }, [view.data])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      // One multipart form, so a new logo travels with the details.
      const body = new FormData()
      ALL_FIELDS.forEach((field) =>
        body.append(field.name, form[field.name] ?? ''),
      )
      body.append('temporaryIdentifiers', String(temporary))
      // The logo already held stays unless one is chosen or the default is asked for.
      const heldLogo = view.data?.stored.logoUrl
      body.append('logoUrl', resetLogo || logo ? '' : String(heldLogo ?? ''))
      if (logo && !resetLogo) body.append('logo', logo)
      await AdminAPI.form<View>('receipt-settings', body, 'PUT')
      await view.reload()
      setNotice({
        tone: 'success',
        text: 'Enregistré : les prochains reçus utilisent ces informations.',
      })
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setSaving(false)
    }
  }

  const effective = view.data?.effective
  const customLogo = Boolean(view.data?.stored.logoUrl)

  return (
    <AdminFrame title='Reçus'>
      <Hero
        title='Reçu de paiement'
        subtitle='Les reçus en dinars restent ceux de JuridiLab : ce formulaire change leur nom, leur adresse, leur RC, leur NIF, leur NIS, leur contact et leur logo. Les reçus en euros sont ceux de QANOUNE.COM (QN) et ne passent pas par ce formulaire.'
      />

      {view.error && <Notice tone='error'>{view.error}</Notice>}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      {temporary && (
        <Notice tone='warn'>
          Valeurs temporaires de test : le RC, le NIF et le NIS ci-dessous sont
          des valeurs provisoires de l’environnement de test, pas des
          identifiants réels. Remplacez-les, puis décochez la case «
          Identifiants temporaires ».
        </Notice>
      )}

      {view.loading && !view.data ? (
        <Skeletons count={4} />
      ) : (
        <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
          <form onSubmit={save} className='grid gap-6'>
            {GROUPS.map((group) => (
              <Card key={group.title} title={group.title}>
                {group.note && (
                  <p className='mb-3 text-xs text-muted-foreground'>
                    {group.note}
                  </p>
                )}
                <div className='grid gap-4 sm:grid-cols-2'>
                  {group.fields.map((field) => {
                    const used = effective ? field.used(effective) : null
                    const typed = form[field.name]
                    return (
                      <label key={field.name} className='block text-sm'>
                        {field.label}
                        <input
                          className={`${INPUT} mt-1`}
                          type={field.type ?? 'text'}
                          value={typed ?? ''}
                          placeholder={used ?? 'Non renseigné'}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              [field.name]: event.target.value,
                            })
                          }
                        />
                        <span className='mt-1 block text-xs text-muted-foreground'>
                          {typed && field.identifier && temporary
                            ? 'Valeur temporaire de test (staging) : à remplacer par l’identifiant réel.'
                            : typed
                              ? 'Valeur saisie ici.'
                              : used
                                ? `Utilisé aujourd’hui : ${used} (défaut JuridiLab). Laissez vide pour le garder.`
                                : 'Vide : rien n’est imprimé.'}
                        </span>
                        {field.help && (
                          <span className='mt-1 block text-xs text-muted-foreground'>
                            {field.help}
                          </span>
                        )}
                      </label>
                    )
                  })}
                </div>
                {group.fields.some((field) => field.identifier) && (
                  <label className='mt-4 flex items-start gap-2 text-sm'>
                    <input
                      type='checkbox'
                      className='mt-1'
                      checked={temporary}
                      onChange={(event) => setTemporary(event.target.checked)}
                    />
                    <span>
                      Identifiants temporaires
                      <span className='block text-xs text-muted-foreground'>
                        Cochez tant que le RC, le NIF et le NIS sont des valeurs
                        de test. Un avertissement reste affiché ici jusqu’à ce
                        que vous décochiez.
                      </span>
                    </span>
                  </label>
                )}
              </Card>
            ))}

            <Card title='Logo'>
              <div className='flex flex-wrap items-center gap-4'>
                {effective && (
                  <img
                    src={effective.logoUrl}
                    alt='Logo actuel du reçu'
                    className='h-20 w-auto rounded-md border border-border bg-white p-2'
                  />
                )}
                <div className='min-w-0 flex-1 text-sm'>
                  <p className='text-xs text-muted-foreground'>
                    {customLogo
                      ? 'Logo choisi ici.'
                      : 'Logo JuridiLab (par défaut).'}{' '}
                    PNG, JPG ou SVG, 5 Mo au plus.
                  </p>
                  <input
                    type='file'
                    accept='image/png,image/jpeg,image/svg+xml'
                    className='mt-2 block w-full text-sm'
                    aria-label='Choisir un nouveau logo'
                    onChange={(event) => {
                      setLogo(event.target.files?.[0] ?? null)
                      setResetLogo(false)
                    }}
                  />
                  {customLogo && (
                    <label className='mt-3 flex items-start gap-2'>
                      <input
                        type='checkbox'
                        className='mt-1'
                        checked={resetLogo}
                        onChange={(event) => {
                          setResetLogo(event.target.checked)
                          if (event.target.checked) setLogo(null)
                        }}
                      />
                      <span>Revenir au logo JuridiLab</span>
                    </label>
                  )}
                </div>
              </div>
            </Card>

            <div>
              <Button type='submit' disabled={saving}>
                <LuSave /> {saving ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </div>
          </form>

          <Card
            title='Aperçu du reçu'
            action={
              <Button
                size='sm'
                variant='outline'
                disabled={loadingPreview}
                onClick={loadPreview}
              >
                <LuEye /> {loadingPreview ? 'Actualisation…' : 'Actualiser'}
              </Button>
            }
          >
            <p className='mb-3 text-xs text-muted-foreground'>
              Montants d’exemple. L’aperçu montre les informations enregistrées
              et se met à jour à chaque enregistrement.
            </p>
            {preview ? (
              <iframe
                title='Aperçu du reçu'
                sandbox=''
                srcDoc={preview}
                className='h-[900px] w-full rounded-md border border-border bg-white'
              />
            ) : (
              <p className='text-sm text-muted-foreground'>
                L’aperçu n’est pas disponible pour le moment.
              </p>
            )}
          </Card>
        </div>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
