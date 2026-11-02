import React from 'react'
import { LuSearch } from 'react-icons/lu'

export type BannerTag = {
  key: string
  label: React.ReactNode
  /** What a screen reader says when the label is only a flag. */
  title?: string
}

type Props = {
  title: React.ReactNode
  description?: React.ReactNode
  query: string
  onQuery: (value: string) => void
  placeholder: string
  tags: BannerTag[]
  active: string[]
  onToggle: (key: string) => void
}

/**
 * The blue band that opens each LawAssis section in the design (section-banner):
 * the title, a short line, a search box and the tags that filter the list below.
 * The webinar library draws the same band with its own state.
 */
const SectionBanner = ({
  title,
  description,
  query,
  onQuery,
  placeholder,
  tags,
  active,
  onToggle,
}: Props) => (
  <div className='la_lib_banner'>
    <div className='la_lib_inner'>
      <h2 className='ac_h2 is_light'>{title}</h2>
      {description ? <p className='la_lib_lead'>{description}</p> : null}
      <label className='la_lib_search'>
        <span className='la_sr'>{placeholder}</span>
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={placeholder}
        />
        <LuSearch aria-hidden='true' />
      </label>
      {tags.length ? (
        <div className='la_lib_filters'>
          {tags.map((tag) => (
            <button
              key={tag.key}
              type='button'
              aria-pressed={active.includes(tag.key)}
              aria-label={tag.title}
              title={tag.title}
              className={active.includes(tag.key) ? 'is_on' : undefined}
              onClick={() => onToggle(tag.key)}
            >
              {tag.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  </div>
)

/** Adds the value to the list, or takes it out when it is already there. */
export const toggleIn = (list: string[], value: string): string[] =>
  list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value]

export default SectionBanner
