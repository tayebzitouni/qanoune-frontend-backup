import React from 'react'

import { Named } from '@/api/models/common'

type Props = {
  name: string
  label: string
  valueField?: string
  labelField?: string
  value?: string
  items: Named[]
  parent?: string
  parentValue?: string
  reset?: string
  wrapperCls?: string
  inputCls?: string
  onChange?: (a: Record<string, unknown>) => void
  onChangeEvent?: (event: React.ChangeEvent<HTMLSelectElement>) => void
}
const SelectField = (props: Props) => {
  const {
    name,
    label,
    valueField = 'slug',
    labelField = 'displayName',
    value,
    items,
    parent,
    parentValue,
    reset,
    wrapperCls,
    inputCls,
    onChange,
    onChangeEvent,
  } = props

  const localItems = parent
    ? parentValue !== undefined
      ? items.filter(
          (x) =>
            parent in x &&
            x[parent].toLowerCase() === parentValue.toLowerCase(),
        )
      : []
    : items
  const doOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onChangeEvent) {
      onChangeEvent(e)
    } else {
      const value = e.target.value === 'ALL' ? undefined : e.target.value
      const payload = reset ? { [name]: value, [reset]: '' } : { [name]: value }
      onChange(payload)
    }
  }
  // A long list (the competences) may come with headings: `group` on the items.
  const groupOf = (item: Named) => (item as Named & { group?: string }).group
  const groups = Array.from(
    new Set(localItems.map(groupOf).filter(Boolean)),
  ) as string[]
  const renderItem = (item: Named, idx: number) => (
    <option key={`${valueField}-${idx}`} value={item[valueField]}>
      {item[labelField]}
    </option>
  )
  return (
    <div className={wrapperCls}>
      <select
        className={inputCls}
        id={name}
        name={name}
        onChange={doOnChange}
        value={value}
      >
        <option value='' disabled hidden>
          {label}
        </option>
        <option value='ALL'>Tout</option>
        {groups.length > 0
          ? [
              ...groups.map((group) => (
                <optgroup key={group} label={group}>
                  {localItems
                    .filter((item) => groupOf(item) === group)
                    .map(renderItem)}
                </optgroup>
              )),
              ...localItems.filter((item) => !groupOf(item)).map(renderItem),
            ]
          : localItems?.map(renderItem)}
      </select>
    </div>
  )
}
export default SelectField
