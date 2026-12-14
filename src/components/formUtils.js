import { useFormContext, get } from 'react-hook-form'

export const fieldId = (name) => `f-${name.replace(/[.[\]]+/g, '-')}`

/** Wires label, description, error and warning ids to a control. */
export function useFieldA11y(name, { description, warning } = {}) {
  const { formState: { errors } } = useFormContext()
  const error = get(errors, name)
  const id = fieldId(name)
  const describedBy = [description && `${id}-desc`, error && `${id}-err`, warning && `${id}-warn`].filter(Boolean).join(' ') || undefined
  return { id, error, describedBy, invalid: Boolean(error) }
}

/** Flattens RHF errors into [{ name, message }]. */
export function flattenErrors(errors, prefix = '') {
  const out = []
  for (const [key, value] of Object.entries(errors ?? {})) {
    if (!value || key === 'ref' || key === 'root') continue
    const name = prefix ? `${prefix}.${key}` : key
    if (typeof value.message === 'string' && value.type !== undefined) out.push({ name, message: value.message })
    else if (typeof value === 'object') out.push(...flattenErrors(value, name))
  }
  return out
}

/** Maps server field errors ({ "goods.value": "v.value_required" }) back onto the form. */
export function applyServerErrors(setError, fieldErrors) {
  if (!fieldErrors) return false
  let first = true
  for (const [name, message] of Object.entries(fieldErrors)) {
    setError(name, { type: 'server', message }, { shouldFocus: first })
    first = false
  }
  return true
}
