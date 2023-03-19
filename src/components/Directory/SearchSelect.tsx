import { Named } from "@/api/models/common"

type Props = {
  name:string
  label: string
  value?: string
  items: Named[]
  parent?: string
  parentValue?:string
  reset?:string
  wrapperCls?: string
  inputCls?: string
  onChange: (a: any) => void
  onChangeEvent?: (p: any) => void
}
const SearchSelect = (props: Props) => {
  const {
    name,
    label,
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
  const doOnChange = (e) => {
    if (onChangeEvent) {
      onChangeEvent(e)
    } else {
      const value = e.target.value === 'ALL' ? undefined : e.target.value 
      const payload = reset
        ? { [name]: value, [reset]: '' }
        : { [name]: value }
      onChange(payload)
    }
  }
  return (
    <div className={wrapperCls}>
      <select
        className={inputCls}
        id={name}
        name={name}
        onChange={doOnChange}
        value={value}
        defaultValue=''
      >
        <option value='' disabled hidden>
          {label}
        </option>
        <option value='ALL'>Tout</option>
        {localItems?.map((item) => (
          <option key={item.slug} value={item.slug}>
            {item.displayName}
          </option>
        ))}
      </select>
    </div>
  )
}
export default SearchSelect

