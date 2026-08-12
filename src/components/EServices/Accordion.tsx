import React, { useState } from 'react'
import { LuChevronDown } from 'react-icons/lu'

export type AccordionEntry = {
  /** Rendered inside the trigger. The export underlines these on the cards. */
  label: React.ReactNode
  content: React.ReactNode
}

type Props = {
  items: AccordionEntry[]
  className?: string
  /** Adds the gold underline the export uses on the subscription cards. */
  variant?: 'plain' | 'gold'
}

/**
 * Single-open, collapsible accordion.
 *
 * The export used @radix-ui/react-accordion (type="single" collapsible), which
 * this codebase does not have. Same behaviour, hand-rolled: one panel open at a
 * time, clicking the open one closes it.
 */
const Accordion = (props: Props) => {
  const { items, className, variant = 'plain' } = props
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className={className ? `es_acc ${className}` : 'es_acc'}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div className='es_acc_item' key={i}>
            <button
              type='button'
              className={`es_acc_trigger${isOpen ? ' is_open' : ''}`}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span
                className={
                  variant === 'gold' ? 'es_acc_label is_gold' : 'es_acc_label'
                }
              >
                {item.label}
              </span>
              <LuChevronDown />
            </button>
            {isOpen && <div className='es_acc_content'>{item.content}</div>}
          </div>
        )
      })}
    </div>
  )
}

export default Accordion
