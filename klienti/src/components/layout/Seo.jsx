import { useTranslation } from 'react-i18next'

/** Title, description, share image, hreflang and robots. React 19 hoists these into <head>. */
export function Seo({ title, description, image = '/og/share.jpg', noindex = false, path = '/' }) {
  const { i18n } = useTranslation()
  const full = title ? `${title} · Merimonga` : 'Merimonga'
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={i18n.language === 'en' ? 'en_GB' : 'sq_AL'} />
      {noindex ? <meta name="robots" content="noindex, nofollow" /> : <meta name="robots" content="index, follow" />}
      {!noindex && <link rel="alternate" hrefLang="sq" href={`${path}?lang=sq`} />}
      {!noindex && <link rel="alternate" hrefLang="en" href={`${path}?lang=en`} />}
    </>
  )
}
