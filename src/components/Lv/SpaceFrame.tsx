import Head from 'next/head'
import React from 'react'

import LvRoot from './LvRoot'
import SpaceShell, { NavGroup } from './SpaceShell'
import { Skeletons } from './ui'

type Props = {
  /** The page's own title; the site name is appended. */
  title: string
  /** "Espace cabinet", "Espace client". */
  spaceLabel: string
  groups: NavGroup[]
  user: { name: string; role: string }
  onLogout: () => void
  /** The notification bell, shown in the header. */
  headerExtra?: React.ReactNode
  /** While the session is still being read, or a redirect is under way. */
  waiting?: boolean
  children: React.ReactNode
}

/**
 * The frame of the cabinet and client spaces: the shared shell inside its own
 * style root, with a skeleton while the session is read. Redirecting people who
 * are not meant to be here stays with each page, which knows who that is.
 */
const SpaceFrame = ({
  title,
  spaceLabel,
  groups,
  user,
  onLogout,
  headerExtra,
  waiting,
  children,
}: Props) => (
  <>
    <Head>
      <title>{`${title} | Qanoune`}</title>
      <meta name='robots' content='noindex' />
    </Head>
    <LvRoot>
      {waiting ? (
        <div className='mx-auto max-w-xl px-4 py-16'>
          <Skeletons count={3} />
        </div>
      ) : (
        <SpaceShell
          spaceLabel={spaceLabel}
          groups={groups}
          user={user}
          onLogout={onLogout}
          headerExtra={headerExtra}
        >
          {children}
        </SpaceShell>
      )}
    </LvRoot>
  </>
)

export default SpaceFrame
