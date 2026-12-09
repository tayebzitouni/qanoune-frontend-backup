import React, { useEffect, useState } from 'react'
import { LuCheck, LuPencil, LuX } from 'react-icons/lu'

import api from '@/api'
import AccountAPI, { AccountError } from '@/api/account.api'
import { FlatCity, FlatCountry } from '@/api/models/common'
import { ProAccount } from '@/api/models/proAccount'
import {
  ProfileForm,
  toProfileForm,
  toUpdatePayload,
} from '@/components/EspacePro/profileMapping'
import { Button, Fact, INPUT, Notice } from '@/components/Lv/ui'
import IndicatifPhone from '@/components/Phone/IndicatifPhone'

/*
 * A client edits their own details: name, phone, where they live. The e-mail is
 * their login, so it is shown and not changed here. Saved through /api/account,
 * which fixes the account from the session, with the same mapping the cabinet's
 * profile uses (so a save can never deactivate the account or drop its address
 * by accident).
 */

type Props = {
  /** Called after a save, so the page reloads what it shows. */
  onSaved: () => void | Promise<void>
}

const ClientProfileEditor = ({ onSaved }: Props) => {
  const [account, setAccount] = useState<ProAccount | null>(null)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [countries, setCountries] = useState<FlatCountry[]>([])
  const [cities, setCities] = useState<FlatCity[]>([])

  useEffect(() => {
    AccountAPI.getMine()
      .then((mine) => {
        setAccount(mine)
        setForm(toProfileForm(mine))
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : 'Chargement impossible',
        ),
      )
    api
      .getCountries()
      .then((res) => {
        setCountries(res.countries)
        setCities(res.cities)
      })
      .catch(() => {
        // Country and city stay free text if the lists cannot be loaded.
      })
  }, [])

  if (!form || !account) {
    return error ? <Notice tone='error'>{error}</Notice> : null
  }

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setForm((current) => (current ? { ...current, [key]: value } : current))
  const setAddress = (key: keyof ProfileForm['address'], value: string) =>
    setForm((current) =>
      current
        ? { ...current, address: { ...current.address, [key]: value } }
        : current,
    )

  const cancel = () => {
    setForm(toProfileForm(account))
    setEditing(false)
    setError('')
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const updated = await AccountAPI.updateMine(
        toUpdatePayload({ ...form, remote: false }, account, {
          includeAddress: true,
        }),
      )
      setAccount(updated)
      setForm(toProfileForm(updated))
      setEditing(false)
      setDone(true)
      await onSaved()
    } catch (cause) {
      setError(
        cause instanceof AccountError
          ? cause.message
          : 'Vos informations n’ont pas pu être enregistrées.',
      )
    }
    setSaving(false)
  }

  const countryNames = countries.map((country) => country.displayName)
  const citiesForCountry = cities.filter(
    (city) => city.country === form.address.country,
  )

  return (
    <div className='mt-6 border-t border-border pt-5'>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='text-sm font-semibold text-primary-deep'>
          Mes informations
        </h3>
        {!editing && (
          <Button
            size='sm'
            variant='outline'
            onClick={() => {
              setDone(false)
              setEditing(true)
            }}
          >
            <LuPencil /> Modifier
          </Button>
        )}
      </div>

      {error && (
        <div className='mt-3'>
          <Notice tone='error'>{error}</Notice>
        </div>
      )}
      {done && !editing && (
        <div className='mt-3'>
          <Notice tone='success'>Vos informations sont à jour.</Notice>
        </div>
      )}

      {editing ? (
        <form onSubmit={save} className='mt-4 space-y-4'>
          <div className='grid gap-3 sm:grid-cols-2'>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Prénom
              </span>
              <input
                required
                className={INPUT}
                value={form.firstName}
                onChange={(event) => set('firstName', event.target.value)}
              />
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Nom de famille
              </span>
              <input
                required
                className={INPUT}
                value={form.lastName}
                onChange={(event) => set('lastName', event.target.value)}
              />
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Genre
              </span>
              <select
                className={INPUT}
                value={form.sex}
                onChange={(event) => set('sex', event.target.value)}
              >
                <option value=''>—</option>
                <option value='homme'>Homme</option>
                <option value='femme'>Femme</option>
              </select>
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Téléphone
              </span>
              <IndicatifPhone
                inputClassName={INPUT}
                value={form.phone}
                onChange={(phone) => set('phone', phone)}
              />
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Pays
              </span>
              {countryNames.length ? (
                <select
                  className={INPUT}
                  value={form.address.country}
                  onChange={(event) => {
                    setAddress('country', event.target.value)
                    // A city from the previous country is not in the new one.
                    setAddress('city', '')
                  }}
                >
                  <option value=''>Choisir…</option>
                  {countryNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={INPUT}
                  value={form.address.country}
                  onChange={(event) =>
                    setAddress('country', event.target.value)
                  }
                />
              )}
            </label>
            <label className='block text-sm'>
              <span className='mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                Ville / commune
              </span>
              {citiesForCountry.length ? (
                <select
                  className={INPUT}
                  value={form.address.city}
                  onChange={(event) => setAddress('city', event.target.value)}
                >
                  <option value=''>Choisir…</option>
                  {citiesForCountry.map((city) => (
                    <option key={city.slug} value={city.displayName}>
                      {city.displayName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={INPUT}
                  value={form.address.city}
                  onChange={(event) => setAddress('city', event.target.value)}
                />
              )}
            </label>
          </div>
          <p className='text-xs text-muted-foreground'>
            Votre adresse e-mail ({form.email || 'non renseignée'}) est votre
            identifiant de connexion : elle se modifie en écrivant à
            contact@qanoune.com.
          </p>
          <div className='flex gap-2'>
            <Button type='submit' disabled={saving}>
              <LuCheck /> {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
            <Button variant='outline' onClick={cancel} disabled={saving}>
              <LuX /> Annuler
            </Button>
          </div>
        </form>
      ) : (
        <dl className='mt-4 grid gap-4 sm:grid-cols-2'>
          <Fact label='Prénom'>{form.firstName || '—'}</Fact>
          <Fact label='Nom de famille'>{form.lastName || '—'}</Fact>
          <Fact label='Genre'>
            {form.sex === 'homme'
              ? 'Homme'
              : form.sex === 'femme'
                ? 'Femme'
                : '—'}
          </Fact>
          <Fact label='Téléphone'>{form.phone || '—'}</Fact>
          <Fact label='Localisation'>
            {[form.address.city, form.address.country]
              .filter(Boolean)
              .join(', ') || '—'}
          </Fact>
        </dl>
      )}
    </div>
  )
}

export default ClientProfileEditor
