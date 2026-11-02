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
 * The details printed on the payment documents: the issuer's name, the RC, NIF
 * and NIS, the address, the contact details and the VAT rate. The document is
 * always a receipt (REÇU), never an invoice, and carries no signature, stamp or
 * bank block.
 *
 * They are edited here, saved in the database and used by the document at once. A
 * box left empty means "use the default"; a detail that is empty everywhere is
 * simply not printed: nothing is invented.
 */
type Seller = {
  documentKind: 'recu' | 'facture'
  name: string
  addressLine: string
  addressCity: string
  registration: string | null
  capital: string | null
  nif: string | null
  nis: string | null
  phone: string | null
  email: string | null
  website: string | null
  vatRate: number | null
}

type Stored = Partial<Record<string, string | number | boolean>>

type View = { stored: Stored; effective: Seller; defaults: Seller }

type Field = {
  name: string
  label: string
  /** What the document prints now, read from the effective seller. */
  used: (seller: Seller) => string | null
  help?: string
  type?: 'text' | 'number' | 'email'
  /** RC, NIF, NIS: can be flagged as temporary stand-ins. */
  identifier?: boolean
}

type Group = { title: string; note?: string; fields: Field[] }

const GROUPS: Group[] = [
  {
    title: 'Émetteur',
    fields: [
      {
        name: 'brandName',
        label: 'Nom de l’émetteur',
        used: (s) => s.name,
        help: 'Le nom imprimé sur le reçu.',
      },
      { name: 'capital', label: 'Capital social', used: (s) => s.capital },
      {
        name: 'addressLine',
        label: 'Adresse (rue)',
        used: (s) => s.addressLine,
      },
      {
        name: 'addressCity',
        label: 'Code postal, ville, pays',
        used: (s) => s.addressCity,
      },
    ],
  },
  {
    title: 'Identifiants (RC, NIF, NIS)',
    note: 'Vides, ils ne sont pas imprimés.',
    fields: [
      {
        name: 'registration',
        label: 'RC (registre du commerce)',
        used: (s) => s.registration,
        identifier: true,
      },
      { name: 'nif', label: 'NIF', used: (s) => s.nif, identifier: true },
      { name: 'nis', label: 'NIS', used: (s) => s.nis, identifier: true },
    ],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'phone', label: 'Téléphone', used: (s) => s.phone },
      {
        name: 'email',
        label: 'E-mail',
        used: (s) => s.email,
        type: 'email',
      },
      { name: 'website', label: 'Site web', used: (s) => s.website },
    ],
  },
  {
    title: 'TVA',
    fields: [
      {
        name: 'vatRate',
        label: 'Taux de TVA (%)',
        used: (s) => (s.vatRate === null ? null : `${s.vatRate} %`),
        type: 'number',
        help: 'Saisissez 0 si aucune TVA n’est applicable : le reçu indique alors TVA 0 %. Laissé vide tant que le régime n’est pas confirmé, le reçu n’indique que le montant payé, sans détail HT / TVA. Un taux sépare le prix hors taxe de la TVA dans le montant payé.',
      },
    ],
  },
]

const ALL_FIELDS = GROUPS.flatMap((group) => group.fields)

const Page = () => {
  const view = useAsync(() => AdminAPI.get<View>('receipt-settings'), [])
  const [form, setForm] = useState<Record<string, string>>({})
  const [temporary, setTemporary] = useState(false)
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
    loadPreview()
  }, [view.data])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      await AdminAPI.put<View>('receipt-settings', {
        ...form,
        documentKind: 'recu',
        temporaryIdentifiers: temporary,
      })
      await view.reload()
      setNotice({
        tone: 'success',
        text: 'Enregistré : les prochains documents utilisent ces informations.',
      })
    } catch (e) {
      setNotice({ tone: 'error', text: (e as Error).message })
    } finally {
      setSaving(false)
    }
  }

  const effective = view.data?.effective

  return (
    <AdminFrame title='Reçus'>
      <Hero
        title='Informations des reçus'
        subtitle='Les informations imprimées sur le reçu de paiement (en dinars par SATIM et en euros) : nom de l’émetteur, RC, NIF, NIS, téléphone, site, TVA. Modifiez-les ici : elles sont utilisées aussitôt, sans toucher au modèle du reçu.'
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
                          inputMode={
                            field.type === 'number' ? 'decimal' : undefined
                          }
                          step={field.type === 'number' ? '0.01' : undefined}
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
                                ? `Utilisé aujourd’hui : ${used} (défaut). Laissez vide pour le garder.`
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

            <div>
              <Button type='submit' disabled={saving}>
                <LuSave /> {saving ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </div>
          </form>

          <Card
            title='Aperçu du reçu SATIM'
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
