/** Maps an ApiError from auth endpoints to a translation key. Never reveals which credential was wrong. */
export function authErrorKey(error) {
  if (!error) return null
  switch (error.code) {
    case 'invalid_credentials':
    case 'unauthorized':
      return 'auth.errors.invalid'
    case 'too_many_attempts':
      return 'auth.errors.tooMany'
    case 'not_verified':
      return 'auth.errors.notVerified'
    case 'network':
      return 'auth.errors.network'
    case 'token_invalid':
      return 'auth.errors.token'
    default:
      return error.status >= 500 ? 'auth.errors.server' : 'auth.errors.generic'
  }
}
