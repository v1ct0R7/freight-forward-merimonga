import { Outlet } from 'react-router-dom'
import { SiteNav } from './SiteNav'
import { SiteFooter } from './SiteFooter'

export default function PublicLayout() {
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
