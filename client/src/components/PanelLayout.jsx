import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Menu } from "lucide-react"
import Logo from "../assets/logo.png"
import Road from "./Road"
import Sidebar from "./Sidebar"
import { Button } from "@/components/shadcn/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/shadcn/sheet"

const ROAD = "M 190 -120 C 40 220 40 560 330 740 C 620 910 1080 800 1560 960"

const PanelLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="road-page lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 lg:p-5">
      <Road path={ROAD} />

      <aside className="glass-nav sticky top-5 hidden h-[calc(100dvh-2.5rem)] overflow-y-auto lg:block">
        <Sidebar />
      </aside>

      <div className="glass-panel sticky top-2 z-20 m-2 flex items-center justify-between px-4 py-1 lg:hidden">
        <img src={Logo} alt="Dërgesa" className="h-14" />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Hap menunë">
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="border-0 bg-dark-blue pt-10 text-white">
            <SheetTitle className="sr-only">Menuja</SheetTitle>
            <SheetDescription className="sr-only">Faqet e panelit</SheetDescription>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <main className="mx-auto w-full max-w-6xl p-4 lg:px-0 lg:py-2">
        <Outlet />
      </main>
    </div>
  )
}

export default PanelLayout
