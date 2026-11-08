import React, { useState } from 'react'

import { AdminAPI } from '@/api/admin.api'
import { ProAccount } from '@/api/models/proAccount'
import {
  ProfileForm,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import { Button, INPUT, Notice, SidePanel, cx } from '@/components/Lv/ui'
import IndicatifPhone from '@/components/Phone/IndicatifPhone'

/*
 * The team corrects a cabinet's profile (a typo in the name, a wrong city, a
 * missing skill) without asking the cabinet to log in. It saves through the very
 * same mapping the cabinet's own form uses, so the two cannot disagree about
 * what a save may touch: skills are always sent, the address is replaced as a
 * whole, an account is never deactivated by an edit.
 */

type Props = {
  accountId: string
  account: ProAccount
  onClose: () => void
  onSaved: () => void | Promise<void>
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

const CabinetEditor = ({ accountId, account, onClose, onSaved }: Props) => {
  const [form, setForm] = useState<ProfileForm>(() => toProfileForm(account))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const setAddress = (key: keyof ProfileForm['address'], value: string) =>
    setForm((current) => ({
      ...current,
      address: { ...current.address, [key]: value },
    }))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await AdminAPI.put(
        `accounts/${accountId}`,
        toUpdatePayload(form, account, { includeAddress: true }),
      )
      await onSaved()
      onClose()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'L’enregistrement a échoué.',
      )
    }
    setSaving(false)
  }

  return (
    <SidePanel
      title='Modifier le profil du cabinet'
      subtitle='Les changements sont visibles aussitôt par le cabinet et dans l’annuaire.'
      onClose={onClose}
    >
      <form onSubmit={save} className='space-y-4'>
        {error && <Notice tone='error'>{error}</Notice>}

        <div className='grid gap-3 sm:grid-cols-2'>
          <Field label='Prénom'>
            <input
              required
              className={INPUT}
              value={form.firstName}
              onChange={(event) => set('firstName', event.target.value)}
            />
          </Field>
          <Field label='Nom de famille'>
            <input
              required
              className={INPUT}
              value={form.lastName}
              onChange={(event) => set('lastName', event.target.value)}
            />
          </Field>
          <Field label='Profession'>
            <input
              className={INPUT}
              value={form.profession}
              onChange={(event) => set('profession', event.target.value)}
            />
          </Field>
          <Field label='Genre'>
            <select
              className={INPUT}
              value={form.sex}
              onChange={(event) => set('sex', event.target.value)}
            >
              <option value=''>—</option>
              <option value='homme'>Homme</option>
              <option value='femme'>Femme</option>
            </select>
          </Field>
          <Field label='E-mail'>
            <input
              type='email'
              className={INPUT}
              value={form.email}
              onChange={(event) => set('email', event.target.value)}
            />
          </Field>
          <Field label='Téléphone'>
            <IndicatifPhone
              inputClassName={INPUT}
              value={form.phone}
              onChange={(phone) => set('phone', phone)}
            />
          </Field>
        </div>

        <Field label='Présentation'>
          <textarea
            rows={5}
            className={cx(INPUT, 'h-auto py-2')}
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
          />
        </Field>

        <div className='space-y-2'>
          <span className='block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
            Adresse
          </span>
          <input
            className={INPUT}
            placeholder='Rue'
            disabled={form.remote}
            value={form.address.street}
            onChange={(event) => setAddress('street', event.target.value)}
          />
          <div className='grid gap-2 sm:grid-cols-3'>
            <input
              className={INPUT}
              placeholder='Code postal'
              disabled={form.remote}
              value={form.address.zipcode}
              onChange={(event) => setAddress('zipcode', event.target.value)}
            />
            <input
              className={INPUT}
              placeholder='Ville'
              value={form.address.city}
              onChange={(event) => setAddress('city', event.target.value)}
            />
            <input
              className={INPUT}
              placeholder='Pays'
              disabled={form.remote}
              value={form.address.country}
              onChange={(event) => setAddress('country', event.target.value)}
            />
          </div>
          <label className='flex items-start gap-2 text-sm'>
            <input
              type='checkbox'
              className='mt-1'
              checked={form.remote}
              onChange={(event) => set('remote', event.target.checked)}
            />
            <span>Exerce à distance (seule la ville est renseignée)</span>
          </label>
        </div>

        <Field label='Compétences (une par ligne)'>
          <textarea
            rows={3}
            className={cx(INPUT, 'h-auto py-2')}
            value={form.skills.join('\n')}
            onChange={(event) => set('skills', event.target.value.split('\n'))}
          />
        </Field>

        <div className='flex gap-2'>
          <Button type='submit' disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
          <Button variant='outline' onClick={onClose} disabled={saving}>
            Annuler
          </Button>
        </div>
      </form>
    </SidePanel>
  )
}

export default CabinetEditor
