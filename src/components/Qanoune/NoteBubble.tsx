import React, { PropsWithChildren } from 'react'

type Props = {
  title?: string
  className?: string
}

/**
 * Note officielle Qanoune : avatar de l'assistante + bandeau crème arrondi.
 * Ported from the Qanoune Connect export (components/qanoune/note-bubble.tsx).
 *
 * The export shipped four avatar poses and used pose 3 on the e-services page.
 * Only pose 1 is carried over here: the other three PNGs are 600–690 kB each,
 * which is not worth spending on a 64 px avatar.
 */
const NoteBubble = (props: PropsWithChildren<Props>) => {
  const { title = 'À noter :', className, children } = props

  return (
    <div className={className ? `qa_note ${className}` : 'qa_note'}>
      <span className='qa_note_avatar'>
        <img
          src='/img/qanoune-avatar.png'
          alt='Assistante Qanoune'
          width={512}
          height={512}
          loading='lazy'
        />
      </span>
      <div className='qa_note_body'>
        <p>
          <strong>{title}</strong> {children}
        </p>
      </div>
    </div>
  )
}

export default NoteBubble
