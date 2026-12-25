/** The routes that open the login popup over the landing page. */
export const isAuthPath = (pathname) => /^\/(hyr|regjistrohu|rivendos-fjalekalimin)\/?$/.test(pathname)
