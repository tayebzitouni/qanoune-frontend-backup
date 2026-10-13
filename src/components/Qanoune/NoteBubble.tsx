import React, { PropsWithChildren } from 'react'

type Props = {
  title?: string
  className?: string
}

/**
 * Official Qanoune note. On phones it becomes a compact disclosure so a long
 * explanation does not occupy most of the screen; from tablet size upward the
 * complete note remains visible as before.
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
      <details className='qa_note_details'>
        <summary className='qa_note_summary'>
          <span>{title}</span>
          <span className='qa_note_more'>Lire</span>
        </summary>
        <div className='qa_note_body'>
          <p>
            <strong className='qa_note_title'>{title}</strong> {children}
          </p>
        </div>
      </details>
    </div>
  )
}

export default NoteBubble
