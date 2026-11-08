import React, { useState } from 'react'
import {
  LuCalendarClock,
  LuHistory,
  LuPencil,
  LuTrash2,
  LuUserPlus,
} from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import {
  ROLE_LABELS,
  TeamMemberView,
  TeamRole,
} from '@/components/Admin/meetingsView'
import MemberHistory from '@/components/Admin/MemberHistory'
import useAsync from '@/components/Admin/useAsync'
import Modal from '@/components/EspacePro/Modal'
import {
  Avatar,
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  StatCard,
  Switch,
} from '@/components/Lv/ui'

const ROLES = Object.entries(ROLE_LABELS) as [TeamRole, string][]

type Member = TeamMemberView & { permissions: string[] }
type Module = { key: string; label: string }

interface Draft {
  email: string
  firstName: string
  lastName: string
  role: TeamRole
  permissions: string[]
}

/**
 * Add or edit one member: who they are, what meetings they take, and which admin
 * pages they may open. A member sees nothing else (the menu hides it and the API
 * refuses it), and can be given more at any time.
 */
const MemberForm = ({
  member,
  modules,
  onClose,
  onSaved,
}: {
  member: Member | null
  modules: Module[]
  onClose: () => void
  onSaved: (message: string) => void
}) => {
  const [draft, setDraft] = useState<Draft>({
    email: member?.email ?? '',
    firstName: member?.firstName ?? '',
    lastName: member?.lastName ?? '',
    role: member?.role ?? 'both',
    permissions: member?.permissions ?? [],
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const toggle = (key: string) =>
    setDraft((current) => ({
      ...current,
      permissions: current.permissions.includes(key)
        ? current.permissions.filter((entry) => entry !== key)
        : [...current.permissions, key],
    }))

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      if (member) {
        await AdminAPI.put(`team/members/${member.id}`, {
          role: draft.role,
          permissions: draft.permissions,
          ...(member.isAdministrator
            ? {}
            : { firstName: draft.firstName, lastName: draft.lastName }),
        })
        onSaved(`${member.name} est à jour.`)
      } else {
        const created = await AdminAPI.post<Member & { invited: boolean }>(
          'team/members',
          draft,
        )
        onSaved(
          created.invited
            ? `${created.name} est ajouté(e). Un e-mail lui permet de choisir son mot de passe.`
            : `${created.name} est ajouté(e) à l’équipe.`,
        )
      }
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title={member ? `Modifier ${member.name}` : 'Ajouter un membre'}
      subtitle={
        member
          ? member.email ?? undefined
          : 'Un compte d’équipe est créé ; le membre choisit son mot de passe par e-mail.'
      }
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <Button variant='outline' disabled={busy} onClick={onClose}>
            Annuler
          </Button>
          <Button disabled={busy} onClick={save}>
            {busy ? 'Enregistrement…' : member ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </>
      }
    >
      <div className='space-y-4 text-sm'>
        {error && <Notice tone='error'>{error}</Notice>}
        {!member && (
          <label className='block'>
            <span className='mb-1 block font-medium'>E-mail *</span>
            <input
              className={INPUT}
              type='email'
              value={draft.email}
              placeholder='prenom.nom@qanoune.com'
              onChange={(event) =>
                setDraft({ ...draft, email: event.target.value })
              }
            />
          </label>
        )}
        {!member?.isAdministrator && (
          <div className='grid gap-3 sm:grid-cols-2'>
            <label className='block'>
              <span className='mb-1 block font-medium'>Prénom</span>
              <input
                className={INPUT}
                value={draft.firstName}
                onChange={(event) =>
                  setDraft({ ...draft, firstName: event.target.value })
                }
              />
            </label>
            <label className='block'>
              <span className='mb-1 block font-medium'>Nom de famille</span>
              <input
                className={INPUT}
                value={draft.lastName}
                onChange={(event) =>
                  setDraft({ ...draft, lastName: event.target.value })
                }
              />
            </label>
          </div>
        )}
        <label className='block'>
          <span className='mb-1 block font-medium'>Rendez-vous pris</span>
          <select
            className={INPUT}
            value={draft.role}
            onChange={(event) =>
              setDraft({ ...draft, role: event.target.value as TeamRole })
            }
          >
            {ROLES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <fieldset className='rounded-xl border border-border bg-card p-4'>
          <legend className='px-1 font-semibold text-primary-deep'>
            Pages accessibles
          </legend>
          <p className='mb-3 text-xs text-muted-foreground'>
            Le membre n’ouvre que les pages cochées ; toutes les autres lui sont
            fermées. Cocher une page lui donne toutes ses actions. Les pages
            Équipe et Horaires restent réservées aux administrateurs.
          </p>
          <div className='mb-3 flex gap-2'>
            <Button
              size='sm'
              variant='outline'
              onClick={() =>
                setDraft({
                  ...draft,
                  permissions: modules.map((module) => module.key),
                })
              }
            >
              Tout cocher
            </Button>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setDraft({ ...draft, permissions: [] })}
            >
              Aucune
            </Button>
          </div>
          <div className='grid gap-2 sm:grid-cols-2'>
            {modules.map((module) => (
              <label
                key={module.key}
                className='flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-primary-soft'
              >
                <input
                  type='checkbox'
                  checked={draft.permissions.includes(module.key)}
                  onChange={() => toggle(module.key)}
                />
                {module.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </Modal>
  )
}

const Page = () => {
  const members = useAsync(() => AdminAPI.get<Member[]>('team/members'), [])
  const modules = useAsync(() => AdminAPI.get<Module[]>('team/modules'), [])
  const settings = useAsync(
    () => AdminAPI.get<{ suitsMinutes: number }>('team/settings'),
    [],
  )

  const [editing, setEditing] = useState<Member | 'new' | null>(null)
  const [history, setHistory] = useState<Member | null>(null)
  const [message, setMessage] = useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const [minutes, setMinutes] = useState('')
  const { ask, dialog } = useConfirm()

  const rows = members.data ?? []
  const moduleLabel = (key: string) =>
    modules.data?.find((module) => module.key === key)?.label ?? key

  const setActive = (member: Member, isActive: boolean) =>
    ask({
      title: isActive
        ? `Réactiver ${member.name} ?`
        : `Désactiver ${member.name} ?`,
      tone: isActive ? 'primary' : 'danger',
      confirmLabel: isActive ? 'Oui, réactiver' : 'Oui, désactiver',
      message: isActive
        ? 'Le membre redevient disponible pour les nouveaux rendez-vous.'
        : 'Le membre ne reçoit plus de nouveaux rendez-vous et ne peut plus être choisi à la réservation. Ses rendez-vous à venir restent à réattribuer.',
      run: async () => {
        await AdminAPI.put(`team/members/${member.id}`, { isActive })
        await members.reload()
        setMessage({
          tone: 'success',
          text: `${member.name} est ${isActive ? 'réactivé(e)' : 'désactivé(e)'}.`,
        })
      },
    })

  const remove = (member: Member) =>
    ask({
      title: `Retirer ${member.name} de l’équipe ?`,
      tone: 'danger',
      confirmLabel: 'Oui, retirer de l’équipe',
      message: (
        <>
          {member.name} ne prendra plus de rendez-vous et son accès d’équipe est
          fermé. Ses rendez-vous passés gardent son nom dans l’historique. S’il
          lui reste des rendez-vous à venir, réattribuez-les d’abord.
        </>
      ),
      run: async () => {
        await AdminAPI.del(`team/members/${member.id}`)
        await members.reload()
        setMessage({ tone: 'success', text: `${member.name} a été retiré(e).` })
      },
    })

  const saveMinutes = () =>
    ask({
      title: 'Changer la durée des rendez-vous Suits ?',
      confirmLabel: 'Oui, enregistrer',
      message: `Les prochains rendez-vous Suits dureront ${minutes} minutes. Les rendez-vous déjà pris ne changent pas.`,
      run: async () => {
        await AdminAPI.put('team/settings', { suitsMinutes: Number(minutes) })
        await settings.reload()
        setMinutes('')
        setMessage({
          tone: 'success',
          text: 'Durée enregistrée : elle s’applique aux prochaines réservations Suits.',
        })
      },
    })

  const active = rows.filter((member) => member.isActive).length
  const upcoming = rows.reduce((sum, member) => sum + member.upcoming, 0)

  return (
    <AdminFrame title='Équipe'>
      <Hero
        title='Équipe Qanoune'
        subtitle='Les personnes qui prennent les rendez-vous et travaillent dans l’administration. Chaque membre a un compte, un rôle et les pages que vous lui ouvrez ; les horaires sont communs à toute l’équipe. Le moteur de réservation répartit les rendez-vous sans jamais en donner deux en même temps à la même personne.'
        actions={
          <>
            <ButtonLink href='/admin/horaires' variant='hero'>
              <LuCalendarClock /> Horaires de l’équipe
            </ButtonLink>
            <Button variant='gold' onClick={() => setEditing('new')}>
              <LuUserPlus /> Ajouter un membre
            </Button>
          </>
        }
      />

      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      {members.error && <Notice tone='error'>{members.error}</Notice>}

      <div className='mb-6 grid gap-4 sm:grid-cols-3'>
        <StatCard icon={<LuUserPlus />} value={rows.length} label='Membres' />
        <StatCard
          icon={<LuHistory />}
          value={active}
          label='Actifs'
          hint={
            rows.length - active
              ? `${rows.length - active} inactif(s)`
              : undefined
          }
        />
        <StatCard
          icon={<LuCalendarClock />}
          value={upcoming}
          label='Rendez-vous à venir'
        />
      </div>

      <div className='mb-6 grid gap-5 lg:grid-cols-[1fr_20rem]'>
        <div>
          {members.loading && !members.data ? (
            <Skeletons count={3} />
          ) : rows.length ? (
            <ul className='space-y-3'>
              {rows.map((member) => (
                <li
                  key={member.id}
                  className={`rounded-2xl border border-border bg-card p-4 shadow-card ${
                    member.isActive ? '' : 'opacity-70'
                  }`}
                >
                  <div className='flex flex-wrap items-start gap-x-4 gap-y-3'>
                    <Avatar name={member.name} />
                    <div className='min-w-0 flex-1'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <p className='font-semibold'>{member.name}</p>
                        <Badge tone='info'>{member.roleLabel}</Badge>
                        {member.isAdministrator && (
                          <Badge tone='warn'>Administrateur</Badge>
                        )}
                        {!member.isActive && (
                          <Badge tone='muted'>Inactif</Badge>
                        )}
                        {member.toReassign > 0 && (
                          <Badge tone='danger'>
                            {member.toReassign} à réattribuer
                          </Badge>
                        )}
                      </div>
                      <p className='text-sm text-muted-foreground'>
                        {member.email ?? '—'} · {member.upcoming} rendez-vous à
                        venir
                      </p>
                      <p className='mt-2 flex flex-wrap items-center gap-1.5 text-xs'>
                        {member.isAdministrator ? (
                          <span className='text-muted-foreground'>
                            Administrateur : toutes les pages.
                          </span>
                        ) : member.permissions.length ? (
                          <>
                            <span className='text-muted-foreground'>
                              Pages :
                            </span>
                            {member.permissions.map((key) => (
                              <span
                                key={key}
                                className='rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary-deep'
                              >
                                {moduleLabel(key)}
                              </span>
                            ))}
                          </>
                        ) : (
                          <span className='text-muted-foreground'>
                            Aucune page d’administration : seulement ses propres
                            rendez-vous.
                          </span>
                        )}
                      </p>
                    </div>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Switch
                        label={`${member.name} actif`}
                        checked={member.isActive}
                        onChange={(next) => setActive(member, next)}
                      />
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => setHistory(member)}
                      >
                        <LuHistory /> Historique
                      </Button>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => setEditing(member)}
                      >
                        <LuPencil /> Modifier
                      </Button>
                      <Button
                        size='sm'
                        variant='danger'
                        onClick={() => remove(member)}
                      >
                        <LuTrash2 /> Retirer
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<LuUserPlus />}
              title='Aucun membre pour l’instant'
            >
              Tant qu’aucun membre n’est ajouté, la réservation continue
              d’utiliser l’ancien agenda commun. Ajoutez un premier membre : il
              démarre avec les horaires actuels de l’équipe.
            </EmptyState>
          )}
        </div>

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

      {editing && modules.data && (
        <MemberForm
          member={editing === 'new' ? null : editing}
          modules={modules.data}
          onClose={() => setEditing(null)}
          onSaved={async (text) => {
            setEditing(null)
            setMessage({ tone: 'success', text })
            await members.reload()
          }}
        />
      )}
      {history && (
        <MemberHistory member={history} onClose={() => setHistory(null)} />
      )}
      {dialog}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
