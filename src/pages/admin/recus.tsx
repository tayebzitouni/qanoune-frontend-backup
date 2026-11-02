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
 * The details printed on the payment documents: the company, its address, its
 * registration, the Algerian identifiers, the contact details, the VAT rate, and
 * whether the SATIM document is called a receipt or an invoice.
 *
 * They are edited here, saved in the database and used by the document at once. A
 * box left empty means "use the default" (the identity of the legal framework);
 * a detail that is empty everywhere is simply not printed: nothing is invented.
 */
type Seller = {
  documentKind: 'recu' | 'facture'
  name: string
  legalName: string
  addressLine: string
  addressCity: string
  registration: string | null
  capital: string | null
  nif: string | null
  nis: string | null
  phone: string | null
  email: string | null
  website: string | null
  bank: { name: string; account: string; bic: string } | null
  signatoryName: string | null
  signatoryTitle: string | null
  vatRate: number
}

type Stored = Partial<Record<string, string | number>>

type View = { stored: Stored; effective: Seller; defaults: Seller }

type Field = {
  name: string
  label: string
  /** What the document prints now, read from the effective seller. */
  used: (seller: Seller) => string | null
  help?: string
  type?: 'text' | 'number' | 'email'
}

type Group = { title: string; note?: string; fields: Field[] }

const GROUPS: Group[] = [
  {
    title: 'Identité de l’émetteur',
    fields: [
      {
        name: 'brandName',
        label: 'Nom affiché (marque)',
        used: (s) => s.name,
      },
      {
        name: 'legalName',
        label: 'Raison sociale',
        used: (s) => s.legalName,
      },
      {
        name: 'registration',
        label: 'RCS / registre du commerce',
        used: (s) => s.registration,
      },
      { name: 'capital', label: 'Capital social', used: (s) => s.capital },
    ],
  },
  {
    title: 'Adresse',
    fields: [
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
    title: 'Identifiants fiscaux algériens',
    note: 'À renseigner si les reçus en dinars sont émis au nom d’une entité algérienne. Vides, ils ne sont pas imprimés.',
    fields: [
      { name: 'nif', label: 'NIF', used: (s) => s.nif },
      { name: 'nis', label: 'NIS', used: (s) => s.nis },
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
        used: (s) => `${s.vatRate} %`,
        type: 'number',
        help: '0 si aucune TVA n’est applicable. Le taux sert à séparer le prix hors taxe de la TVA dans le montant payé.',
      },
    ],
  },
  {
    title: 'Facultatif',
    note: 'Ne s’appliquent pas à un paiement par carte (SATIM) : laissez vide, rien n’est imprimé.',
    fields: [
      { name: 'bankName', label: 'Banque', used: (s) => s.bank?.name ?? null },
      {
        name: 'bankAccount',
        label: 'Numéro de compte',
        used: (s) => s.bank?.account ?? null,
      },
      { name: 'bankBic', label: 'BIC', used: (s) => s.bank?.bic ?? null },
      {
        name: 'signatoryName',
        label: 'Signataire (nom)',
        used: (s) => s.signatoryName,
      },
      {
        name: 'signatoryTitle',
        label: 'Signataire (fonction)',
        used: (s) => s.signatoryTitle,
      },
    ],
  },
]

const ALL_FIELDS = GROUPS.flatMap((group) => group.fields)

const Page = () => {
  const view = useAsync(() => AdminAPI.get<View>('receipt-settings'), [])
  const [form, setForm] = useState<Record<string, string>>({})
  const [kind, setKind] = useState<'recu' | 'facture'>('recu')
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
    setKind(data.stored.documentKind === 'facture' ? 'facture' : 'recu')
    loadPreview()
  }, [view.data])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      await AdminAPI.put<View>('receipt-settings', {
        ...form,
        documentKind: kind,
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
        subtitle='Les informations imprimées sur le reçu de paiement (en dinars par SATIM et en euros) : société, adresse, identifiants, contact, TVA. Modifiez-les ici : elles sont utilisées aussitôt.'
      />

      {view.error && <Notice tone='error'>{view.error}</Notice>}
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      {view.loading && !view.data ? (
        <Skeletons count={4} />
      ) : (
        <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
          <form onSubmit={save} className='grid gap-6'>
            <Card title='Le document'>
              <label className='block text-sm'>
                Nom du document pour les paiements SATIM
                <select
                  className={`${INPUT} mt-1`}
                  value={kind}
                  onChange={(event) =>
                    setKind(event.target.value as 'recu' | 'facture')
                  }
                >
                  <option value='recu'>Reçu (comme tous les paiements)</option>
                  <option value='facture'>Facture</option>
                </select>
                <span className='mt-1 block text-xs text-muted-foreground'>
                  Chaque paiement donne un reçu. Choisissez « Facture »
                  seulement si vous disposez des identifiants et d’une
                  numérotation de facture en règle.
                </span>
              </label>
            </Card>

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
                          value={form[field.name] ?? ''}
                          placeholder={used ?? 'Non renseigné'}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              [field.name]: event.target.value,
                            })
                          }
                        />
                        <span className='mt-1 block text-xs text-muted-foreground'>
                          {form[field.name]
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
              Montants d’exemple. L’aperçu montre les informations déjà
              enregistrées : enregistrez, puis actualisez.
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
