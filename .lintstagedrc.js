import path from 'path'

/*
 * Run Next's lint binary through node. Returning `next lint ...` as a shell
 * string makes lint-staged on Windows emit a broken `cmd /c "next ^^^"lint^^^"`
 * line that never starts the linter and hangs the commit hook.
 */
const buildEslintCommand = (filenames) => {
  const files = filenames
    .map((f) => path.relative(process.cwd(), f))
    .join(' --file ')
  return [`node node_modules/next/dist/bin/next lint --fix --file ${files}`]
}

export default {
  '*.{js,jsx,ts,tsx}': buildEslintCommand,
  '*.{js, jsx,css,md}': 'prettier --write',
}
