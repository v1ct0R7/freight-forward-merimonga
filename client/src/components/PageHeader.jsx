// every page that still shows sampleData.js says so under its title
const PageHeader = ({ title, sample = true, children }) => {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="glass-panel px-5 py-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {sample && <p className="text-sm text-muted-foreground">Të dhëna shembull, ende pa lidhje me serverin</p>}
      </div>
      {children}
    </header>
  )
}

export default PageHeader
