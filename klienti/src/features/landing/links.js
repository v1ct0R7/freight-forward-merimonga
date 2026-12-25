/** Wizard link that goes through the login popup when needed. */
export function wizardLink(user, mode) {
  const target = mode ? `/app/dergese-e-re?menyra=${mode}` : '/app/dergese-e-re'
  return user ? target : `/hyr?next=${encodeURIComponent(target)}`
}

/** Link props: a guest gets the login popup, and the page behind it must not jump to the top. */
export function wizardProps(user, mode) {
  return { to: wizardLink(user, mode), preventScrollReset: !user }
}
