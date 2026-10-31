import React, { useState } from 'react'
import { LuCalendarClock, LuHistory, LuUserPlus } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import {
  ROLE_LABELS,
  TeamMemberView,
  TeamRole,
} from '@/components/Admin/meetingsView'
import MemberHistory from '@/components/Admin/MemberHistory'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  Switch,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'

const ROLES = Object.entries(ROLE_LABELS) as [TeamRole, string][]

const Page = () => {
  const members = useAsync(
    () => AdminAPI.get<TeamMemberView[]>('team/members'),
    [],
  )
  const settings = useAsync(
    () => AdminAPI.get<{ suitsMinutes: number }>('team/settings'),
    [],
  )

  const [form, setForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    role: 'both' as TeamRole,
  })
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [working, setWorking] = useState('')
  const [minutes, setMinutes] = useState('')
  const [history, setHistory] = useState<TeamMemberView | null>(null)

  const add = async (event: React.FormEvent) => {
    event.preventDefault()
    setAdding(true)
    setMessage(null)
    try {
      const created = await AdminAPI.post<
        TeamMemberView & { invited: boolean }
      >('team/members', form)
      setMessage({
        tone: 'success',
        text: created.invited
          ? `${created.name} est ajouté(e). Un e-mail lui permet de choisir son mot de passe.`
          : `${created.name} est ajouté(e) à l’équipe.`,
      })
      setForm({ email: '', firstName: '', lastName: '', role: 'both' })
      await members.reload()
    } catch (e) {
      setMessage({ tone: 'error', text: (e as Error).message })
    } finally {
      setAdding(false)
    }
  }

  const update = async (
    member: TeamMemberView,
    patch: { role?: TeamRole; isActive?: boolean },
  ) => {
    setWorking(member.id)
    setMessage(null)
    try {
      await AdminAPI.put(`team/members/${member.id}`, patch)
      await members.reload()
    } catch (e) {
      setMessage({ tone: 'error', text: (e as Error).message })
    } finally {
      setWorking('')
    }
  }

  const saveMinutes = async () => {
    setMessage(null)
    try {
      await AdminAPI.put('team/settings', { suitsMinutes: Number(minutes) })
      await settings.reload()
      setMinutes('')
      setMessage({
        tone: 'success',
        text: 'Durée enregistrée : elle s’applique aux prochaines réservations Suits.',
      })
    } catch (e) {
      setMessage({ tone: 'error', text: (e as Error).message })
    }
  }

  const rows = members.data ?? []

  return (
    <AdminFrame title='Équipe'>
      <Hero
        title='Équipe Qanoune'
        subtitle='Les personnes qui prennent les rendez-vous. Chaque membre a un compte Qanoune et un rôle ; les horaires sont communs à toute l’équipe. Le moteur de réservation répartit les E-Consultations et les rendez-vous Suits entre eux, sans jamais donner deux rendez-vous en même temps à la même personne.'
        actions={
          <ButtonLink href='/admin/horaires' variant='hero'>
            <LuCalendarClock /> Horaires de l’équipe
          </ButtonLink>
        }
      />

      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      {members.error && <Notice tone='error'>{members.error}</Notice>}

      <div className='mb-6 grid gap-5 lg:grid-cols-[1fr_20rem]'>
        <Card title='Ajouter un membre'>
          <form onSubmit={add} className='grid gap-3 sm:grid-cols-2'>
            <label className='block sm:col-span-2'>
              <span className='mb-1 block text-sm font-medium'>E-mail</span>
              <input
                className={INPUT}
                type='email'
                required
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder='prenom.nom@qanoune.com'
              />
            </label>
            <label className='block'>
              <span className='mb-1 block text-sm font-medium'>Prénom</span>
              <input
                className={INPUT}
                value={form.firstName}
                onChange={(event) =>
                  setForm({ ...form, firstName: event.target.value })
                }
              />
            </label>
            <label className='block'>
              <span className='mb-1 block text-sm font-medium'>Nom</span>
              <input
                className={INPUT}
                value={form.lastName}
                onChange={(event) =>
                  setForm({ ...form, lastName: event.target.value })
                }
              />
            </label>
            <label className='block sm:col-span-2'>
              <span className='mb-1 block text-sm font-medium'>Rôle</span>
              <select
                className={INPUT}
                value={form.role}
                onChange={(event) =>
                  setForm({ ...form, role: event.target.value as TeamRole })
                }
              >
                {ROLES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <p className='text-xs text-muted-foreground sm:col-span-2'>
              Prénom et nom ne servent que pour une nouvelle personne ; une
              adresse administrateur existante est simplement ajoutée à
              l’équipe. Le membre reçoit un e-mail pour choisir son mot de passe
              : vous n’en saisissez aucun.
            </p>
            <div className='sm:col-span-2'>
              <Button type='submit' disabled={adding}>
                <LuUserPlus /> {adding ? 'Ajout…' : 'Ajouter à l’équipe'}
              </Button>
            </div>
          </form>
        </Card>

        <Card title='Rendez-vous Suits'>
          <p className='text-sm text-muted-foreground'>
            Durée d’un rendez-vous Suits. Les E-Consultations durent 30 minutes.
          </p>
          <p className='mt-3 text-2xl font-semibold'>
            {settings.data ? `${settings.data.suitsMinutes} min` : '…'}
          </p>
          <div className='mt-3 flex gap-2'>
            <input
              className={INPUT}
              inputMode='numeric'
              placeholder='Minutes (10 à 180)'
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
            <Button disabled={!minutes} onClick={saveMinutes}>
              Enregistrer
            </Button>
          </div>
        </Card>
      </div>

      {members.loading && !members.data ? (
        <Skeletons count={4} />
      ) : rows.length ? (
        <TableWrap>
          <THead
            columns={['Membre', 'Rôle', 'Actif', 'À venir', 'Historique']}
          />
          <TBody>
            {rows.map((member) => (
              <tr key={member.id} className='hover:bg-muted/40'>
                <Td>
                  <p className='font-medium'>{member.name}</p>
                  <p className='text-xs text-muted-foreground'>
                    {member.email ?? '—'}
                    {member.isAdministrator ? ' · administrateur' : ''}
                  </p>
                </Td>
                <Td>
                  <select
                    aria-label={`Rôle de ${member.name}`}
                    className='h-9 rounded-md border border-input bg-background px-2 text-sm'
                    disabled={working === member.id}
                    value={member.role}
                    onChange={(event) =>
                      update(member, { role: event.target.value as TeamRole })
                    }
                  >
                    {ROLES.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Td>
                <Td>
                  <Switch
                    label={`${member.name} actif`}
                    checked={member.isActive}
                    disabled={working === member.id}
                    onChange={(next) => update(member, { isActive: next })}
                  />
                </Td>
                <Td>
                  {member.upcoming}
                  {member.toReassign > 0 && (
                    <span className='ml-2'>
                      <Badge tone='warn'>À réattribuer</Badge>
                    </span>
                  )}
                </Td>
                <Td>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => setHistory(member)}
                  >
                    <LuHistory /> Voir
                  </Button>
                </Td>
              </tr>
            ))}
          </TBody>
        </TableWrap>
      ) : (
        <EmptyState icon={<LuUserPlus />} title='Aucun membre pour l’instant'>
          Tant qu’aucun membre n’est ajouté, la réservation continue d’utiliser
          l’ancien agenda commun. Ajoutez un premier membre : il démarre avec
          les horaires actuels de l’équipe.
        </EmptyState>
      )}
      {history && (
        <MemberHistory member={history} onClose={() => setHistory(null)} />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
