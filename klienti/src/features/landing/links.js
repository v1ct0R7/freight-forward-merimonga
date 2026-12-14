/** Wizard link that goes through login when needed. */
export function wizardLink(user, mode) {
  const target = mode ? `/app/dergese-e-re?menyra=${mode}` : '/app/dergese-e-re'
  return user ? target : `/hyr?next=${encodeURIComponent(target)}`
}
