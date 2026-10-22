import React, { useRef, useState } from 'react'
import { LuCamera, LuPencil } from 'react-icons/lu'

import SpaceAPI from '@/api/space.api'
import { Button, initialsOf } from '@/components/Lv/ui'
import { prepareUpload } from '@/components/Space/imageFile'

type Props = {
  name: string
  /** The photo the account has now, if any. */
  src?: string | null
  /** Called once the new photo is stored, so the page reloads the account. */
  onUploaded: () => void | Promise<void>
  /**
   * `card` is the profile card of the cabinet space: a square photo with a small
   * pencil in its corner, as in the design, instead of a round one with a button.
   */
  variant?: 'default' | 'card'
}

/**
 * The cabinet's profile photo, with a way to change it.
 *
 * Any picture works: a WebP or a HEIC from a phone is converted to a JPEG in the
 * browser, and an oversized photo is shrunk, so the usual "format not accepted"
 * never reaches the person.
 */
const AvatarUploader = ({
  name,
  src,
  onUploaded,
  variant = 'default',
}: Props) => {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [broken, setBroken] = useState(false)

  const choose = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setBusy(true)
    setError('')
    try {
      const ready = await prepareUpload(file, { pdfAllowed: false })
      await SpaceAPI.uploadAvatar(ready)
      setBroken(false)
      await onUploaded()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'La photo n’a pas pu être envoyée.',
      )
    }
    setBusy(false)
  }

  if (variant === 'card') {
    return (
      <div className='relative'>
        {src && !broken ? (
          <img
            src={src}
            alt={`Photo de ${name}`}
            className='aspect-square w-full rounded-lg object-cover'
            onError={() => setBroken(true)}
          />
        ) : (
          <span className='grid aspect-square w-full place-items-center rounded-lg bg-primary-soft text-4xl font-semibold text-primary-deep'>
            {initialsOf(name)}
          </span>
        )}
        <button
          type='button'
          aria-label='Changer la photo'
          title='Changer la photo'
          disabled={busy}
          onClick={() => input.current?.click()}
          className='absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-[#2c1799] shadow hover:bg-white disabled:opacity-60'
        >
          <LuPencil className='size-4' />
        </button>
        <input
          ref={input}
          type='file'
          accept='image/*,.heic,.heif'
          hidden
          onChange={choose}
          aria-label='Choisir une photo de profil'
        />
        {error && (
          <p role='alert' className='mt-2 text-center text-xs text-destructive'>
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className='flex flex-col items-center'>
      {src && !broken ? (
        <img
          src={src}
          alt={`Photo de ${name}`}
          className='size-24 rounded-full object-cover ring-2 ring-gold/40'
          onError={() => setBroken(true)}
        />
      ) : (
        <span className='grid size-24 place-items-center rounded-full bg-primary-soft text-2xl font-semibold text-primary-deep ring-2 ring-gold/40'>
          {initialsOf(name)}
        </span>
      )}

      <Button
        className='mt-3'
        size='sm'
        variant='outline'
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        <LuCamera /> {busy ? 'Envoi…' : 'Changer la photo'}
      </Button>
      <input
        ref={input}
        type='file'
        accept='image/*,.heic,.heif'
        hidden
        onChange={choose}
        aria-label='Choisir une photo de profil'
      />
      {error && (
        <p role='alert' className='mt-2 text-center text-xs text-destructive'>
          {error}
        </p>
      )}
    </div>
  )
}

export default AvatarUploader
