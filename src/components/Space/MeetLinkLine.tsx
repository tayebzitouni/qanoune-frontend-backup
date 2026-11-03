import React, { useState } from 'react'
import { LuCheck, LuCopy, LuVideo } from 'react-icons/lu'

/*
 * The Google Meet link of a consultation or an event, written out: the address
 * itself, to open or to copy. A button alone ("Rejoindre") hid the link, and it
 * could not be copied to send to someone.
 *
 * Only a Google Meet address is written out, whatever the data holds.
 */
const MEET = /^https:\/\/meet\.google\.com\/[A-Za-z0-9?=&_.-]+$/

export const meetAddressOf = (
  value: string | null | undefined,
): string | null =>
  typeof value === 'string' && MEET.test(value.trim()) ? value.trim() : null

const MeetLinkLine = ({
  link,
  label = 'Lien Google Meet',
  className = '',
}: {
  link: string | null | undefined
  label?: string
  className?: string
}) => {
  const [copied, setCopied] = useState(false)
  const address = meetAddressOf(link)
  if (!address) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // No clipboard (an old browser, an insecure page): the link is still on screen.
    }
  }

  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${className}`}
    >
      <LuVideo className='size-3.5 text-primary' aria-hidden />
      <span className='font-medium text-primary-deep'>{label} :</span>
      <a
        href={address}
        target='_blank'
        rel='noopener noreferrer'
        className='break-all text-primary underline'
      >
        {address.replace(/^https:\/\//, '')}
      </a>
      <button
        type='button'
        onClick={copy}
        className='inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground hover:text-primary-deep'
      >
        {copied ? (
          <>
            <LuCheck className='size-3' aria-hidden /> Copié
          </>
        ) : (
          <>
            <LuCopy className='size-3' aria-hidden /> Copier
          </>
        )}
      </button>
    </p>
  )
}

export default MeetLinkLine
