import React, { useEffect, useRef } from 'react'
import {
  LuBold,
  LuHeading2,
  LuItalic,
  LuLink,
  LuList,
  LuListOrdered,
  LuQuote,
  LuUnderline,
} from 'react-icons/lu'

type Props = {
  value: string
  onChange: (value: string) => void
}

type Tool = {
  label: string
  shortLabel: string
  icon: React.ReactNode
  command: string
  argument?: string
}

const TOOLS: Tool[] = [
  {
    label: 'Titre de section',
    shortLabel: 'Titre',
    icon: <LuHeading2 />,
    command: 'formatBlock',
    argument: 'h2',
  },
  { label: 'Gras', shortLabel: 'Gras', icon: <LuBold />, command: 'bold' },
  {
    label: 'Italique',
    shortLabel: 'Italique',
    icon: <LuItalic />,
    command: 'italic',
  },
  {
    label: 'Souligné',
    shortLabel: 'Souligné',
    icon: <LuUnderline />,
    command: 'underline',
  },
  {
    label: 'Liste à puces',
    shortLabel: 'Puces',
    icon: <LuList />,
    command: 'insertUnorderedList',
  },
  {
    label: 'Liste numérotée',
    shortLabel: 'Numéros',
    icon: <LuListOrdered />,
    command: 'insertOrderedList',
  },
  {
    label: 'Citation',
    shortLabel: 'Citation',
    icon: <LuQuote />,
    command: 'formatBlock',
    argument: 'blockquote',
  },
]

/** Browser editor: people format an article without ever seeing its HTML. */
const RichTextEditor = ({ value, onChange }: Props) => {
  const editor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (
      editor.current &&
      document.activeElement !== editor.current &&
      editor.current.innerHTML !== value
    ) {
      editor.current.innerHTML = value
    }
  }, [value])

  const execute = (command: string, argument?: string) => {
    editor.current?.focus()
    document.execCommand(command, false, argument)
    onChange(editor.current?.innerHTML ?? '')
  }

  const addLink = () => {
    const entered = window
      .prompt('Adresse du lien (https://… ou /page du site)')
      ?.trim()
    if (!entered) return
    // A page of this site (/cgv) or the cookie panel needs no protocol.
    if (/^\/(?!\/)/.test(entered) || entered === '#cookie-preferences') {
      execute('createLink', entered)
      return
    }
    try {
      const url = new URL(entered)
      if (!['http:', 'https:', 'mailto:'].includes(url.protocol))
        throw new Error()
      execute('createLink', url.toString())
    } catch {
      window.alert('Utilisez une adresse https:// valide.')
    }
  }

  return (
    <div className='mt-1 overflow-hidden rounded-md border border-border bg-white'>
      <div
        className='flex flex-wrap gap-1 border-b border-border bg-muted/40 p-2'
        role='toolbar'
        aria-label='Mise en forme du contenu'
      >
        {TOOLS.map((tool) => (
          <button
            key={tool.label}
            type='button'
            title={tool.label}
            aria-label={tool.label}
            className='flex h-9 items-center gap-1.5 rounded px-2.5 text-primary-deep hover:bg-white focus:outline-none focus:ring-2 focus:ring-primary'
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => execute(tool.command, tool.argument)}
          >
            {tool.icon}
            <span className='hidden text-xs font-medium sm:inline'>
              {tool.shortLabel}
            </span>
          </button>
        ))}
        <button
          type='button'
          title='Ajouter un lien'
          aria-label='Ajouter un lien'
          className='flex h-9 items-center gap-1.5 rounded px-2.5 text-primary-deep hover:bg-white focus:outline-none focus:ring-2 focus:ring-primary'
          onMouseDown={(event) => event.preventDefault()}
          onClick={addLink}
        >
          <LuLink />
          <span className='hidden text-xs font-medium sm:inline'>Lien</span>
        </button>
      </div>
      <div
        ref={editor}
        contentEditable
        suppressContentEditableWarning
        role='textbox'
        aria-multiline='true'
        aria-label='Contenu de l’article'
        data-placeholder='Rédigez votre article ici…'
        className='min-h-[480px] px-6 py-5 text-base leading-8 text-foreground outline-none empty:before:pointer-events-none empty:before:text-[#8b879f] empty:before:content-[attr(data-placeholder)] [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/30 [&_blockquote]:bg-muted/20 [&_blockquote]:py-2 [&_blockquote]:pl-4 [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-7 [&_p]:mb-4 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-7'
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onPaste={(event) => {
          // Pasted documents often carry scripts, styles and tracking markup.
          // Keep their readable text; formatting can be reapplied with the bar.
          event.preventDefault()
          document.execCommand(
            'insertText',
            false,
            event.clipboardData.getData('text/plain'),
          )
        }}
      />
    </div>
  )
}

export default RichTextEditor
