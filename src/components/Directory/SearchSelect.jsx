const SearchSelect = ({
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
}) => {
  const localItems = parent
    ? parentValue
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
      const payload = reset
        ? { [name]: e.target.value, [reset]: '' }
        : { [name]: e.target.value }
      onChange(payload)
    }
  }
  return (
    <div className={wrapperCls}>
      <select
        type='text'
        className={inputCls}
        id={name}
        name={name}
        onChange={doOnChange}
        value={value}
      >
        <option value='' disabled hidden>
          {label}
        </option>
        <option value=''>Tout</option>
        {localItems.map((item) => (
          <option key={item.name} value={item.name}>
            {item.displayName}
          </option>
        ))}
      </select>
    </div>
  )
}

export default SearchSelect
