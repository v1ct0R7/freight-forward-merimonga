import { useState } from 'react'
import { toast } from 'sonner'
import { ChevronDown, Info, Plus, Trash2 } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/shadcn/accordion'
import { Badge } from '@/components/shadcn/badge'
import { Button } from '@/components/shadcn/button'
import { Calendar } from '@/components/shadcn/calendar'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/shadcn/carousel'
import { Checkbox } from '@/components/shadcn/checkbox'
import { Combobox } from '@/components/shadcn/combobox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/shadcn/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/shadcn/dropdown-menu'
import { Field, FieldDescription, FieldError, FieldLabel, FieldWarning } from '@/components/shadcn/field'
import { Input } from '@/components/shadcn/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover'
import { Progress } from '@/components/shadcn/progress'
import { RadioCard, RadioGroup, RadioGroupItem } from '@/components/shadcn/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { Separator } from '@/components/shadcn/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/shadcn/sheet'
import { Skeleton } from '@/components/shadcn/skeleton'
import { Slider } from '@/components/shadcn/slider'
import { Switch } from '@/components/shadcn/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/shadcn/tooltip'
import { Label } from '@/components/shadcn/label'
import { Notch } from '@/components/Notch'
import { Glass } from '@/components/Glass'
import { Seo } from '@/components/layout/Seo'
import { StatusBadge } from '@/features/shipments/status'
import { STATUS_KEYS } from '@/features/shipments/statuses'
import { IsoBox } from '@/features/shipment/fields/IsoBox'

const COLORS = [
  ['nardo', '#686A6C'], ['nardo-deep', '#4D5053'], ['graphite', '#2A2D30'], ['ink', '#121416'], ['fog', '#F3F4F4'],
  ['mist', '#DDDFE0'], ['steel', '#A9ACAF'], ['signal', '#FF6A2B'], ['signal-deep', '#C2410C'], ['success', '#1B7F4B'], ['danger', '#B3261E'],
]

function Block({ title, children, className }) {
  return (
    <section className={className} aria-labelledby={`b-${title}`}>
      <h2 id={`b-${title}`} className="text-eyebrow text-nardo-deep">{title}</h2>
      <div className="mt-4 flex flex-wrap items-start gap-3">{children}</div>
    </section>
  )
}

/** Phase 1 deliverable (development only, /komponentet): every component and its states. */
export default function ComponentsPage() {
  const [country, setCountry] = useState('AL')
  const [date, setDate] = useState()
  const [slider, setSlider] = useState([40])

  return (
    <div data-nav-theme="light" className="bg-fog">
      <Seo title="Komponentet" noindex />
      <div className="mx-auto grid max-w-[1200px] gap-14 px-5 pt-36 pb-24 sm:px-10">
        <header>
          <p className="text-eyebrow text-nardo-deep">Faza 1 · vetëm në zhvillim</p>
          <h1 className="mt-2 text-section">Komponentet</h1>
        </header>

        <Block title="Ngjyrat">
          {COLORS.map(([n, hex]) => (
            <div key={n} className="w-32">
              <div className="h-16 rounded-[6px] border border-mist" style={{ background: hex }} />
              <p className="mt-2 font-mono text-[12px]">{n}</p>
              <p className="font-mono text-[12px] text-nardo-deep">{hex}</p>
            </div>
          ))}
        </Block>

        <Block title="Tipografia">
          <div className="grid w-full gap-4">
            <p className="text-hero">Titull hero 82</p>
            <p className="text-section">Titull seksioni 70</p>
            <p className="text-title">Titull 32</p>
            <p className="text-lg">Tekst 18 · Ngarkesa jote, në lëvizje.</p>
            <p className="font-mono text-[13px] num">Mono 13 · 1 234,56 kg · DRG-2026-000101</p>
            <p className="text-eyebrow">Eyebrow mono</p>
          </div>
        </Block>

        <Block title="Butonat">
          <Button>Llogarit</Button>
          <Button variant="dark">I errët</Button>
          <Button variant="light">I bardhë</Button>
          <Button variant="outline">Kontur</Button>
          <Button variant="secondary">Dytësor</Button>
          <Button variant="ghost">Fantazmë</Button>
          <Button variant="link">Lidhje</Button>
          <Button variant="destructive"><Trash2 aria-hidden />Fshi</Button>
          <Button size="sm">I vogël</Button>
          <Button size="lg">I madh</Button>
          <Button size="icon" variant="outline"><Plus aria-hidden /><span className="sr-only">Shto</span></Button>
          <Button disabled>Çaktivizuar</Button>
        </Block>

        <Block title="Fushat dhe gjendjet">
          <div className="grid w-full gap-6 md:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="d-ok">Normal</FieldLabel>
              <Input id="d-ok" placeholder="120" aria-describedby="d-ok-desc" />
              <FieldDescription id="d-ok-desc">Në centimetra.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="d-err">Me gabim</FieldLabel>
              <Input id="d-err" defaultValue="12,5.3" aria-invalid aria-describedby="d-err-err" />
              <FieldError id="d-err-err" message="v.ambiguous_decimal" />
            </Field>
            <Field>
              <FieldLabel htmlFor="d-warn" optional>Me paralajmërim</FieldLabel>
              <Input id="d-warn" defaultValue="1500" aria-describedby="d-warn-warn" />
              <FieldWarning id="d-warn-warn" message="w.heavy" />
            </Field>
            <Field>
              <FieldLabel htmlFor="d-dis">Çaktivizuar</FieldLabel>
              <Input id="d-dis" disabled defaultValue="Jo e ndryshueshme" />
            </Field>
            <Field>
              <FieldLabel htmlFor="d-sel">Select</FieldLabel>
              <Select defaultValue="pallet">
                <SelectTrigger id="d-sel"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="box">Kuti</SelectItem>
                  <SelectItem value="pallet">Paletë</SelectItem>
                  <SelectItem value="crate">Arkë druri</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="d-cb">Combobox</FieldLabel>
              <Combobox
                id="d-cb"
                value={country}
                onChange={setCountry}
                options={[{ value: 'AL', label: 'Shqipëri' }, { value: 'XK', label: 'Kosovë' }, { value: 'IT', label: 'Itali' }]}
                placeholder="Zgjidh vendin"
                searchPlaceholder="Kërko"
                emptyText="Asnjë rezultat"
              />
            </Field>
          </div>
        </Block>

        <Block title="Zgjedhjet">
          <label htmlFor="d-check" className="flex min-h-11 items-center gap-3"><Checkbox id="d-check" defaultChecked />Mund të vendoset mbi të tjera</label>
          <label htmlFor="d-check2" className="flex min-h-11 items-center gap-3"><Checkbox id="d-check2" />Kjo anë lart</label>
          <label htmlFor="d-switch" className="flex min-h-11 items-center gap-3"><Switch id="d-switch" defaultChecked />Sigurim</label>
          <RadioGroup defaultValue="a" className="flex gap-4" aria-label="Radio">
            <label htmlFor="r-a" className="flex min-h-11 items-center gap-2"><RadioGroupItem id="r-a" value="a" />Për copë</label>
            <label htmlFor="r-b" className="flex min-h-11 items-center gap-2"><RadioGroupItem id="r-b" value="b" />Për rresht</label>
          </RadioGroup>
          <RadioGroup defaultValue="road" className="grid w-full grid-cols-3 gap-3" aria-label="Mënyra">
            <RadioCard id="rc-road" value="road">Rrugë</RadioCard>
            <RadioCard id="rc-sea" value="sea">Det</RadioCard>
            <RadioCard id="rc-air" value="air">Ajër</RadioCard>
          </RadioGroup>
          <div className="w-72">
            <Label htmlFor="d-slider">Slider: {slider[0]}</Label>
            <Slider id="d-slider" className="mt-3" value={slider} onValueChange={setSlider} max={100} step={1} aria-label="Slider" />
          </div>
        </Block>

        <Block title="Kalendari">
          <div className="rounded-[10px] border border-mist bg-white p-3">
            <Calendar mode="single" selected={date} onSelect={setDate} />
          </div>
        </Block>

        <Block title="Dritaret dhe menutë">
          <Dialog>
            <DialogTrigger asChild><Button variant="outline">Dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ta pranojmë ofertën?</DialogTitle>
                <DialogDescription>Shembull dialogu me fokus të bllokuar dhe Escape për mbyllje.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Anulo</Button></DialogClose>
                <DialogClose asChild><Button>Po, prano</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Sheet>
            <SheetTrigger asChild><Button variant="outline">Sheet</Button></SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menyja</SheetTitle>
                <SheetDescription>Sheet anësor.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <Popover>
            <PopoverTrigger asChild><Button variant="outline">Popover</Button></PopoverTrigger>
            <PopoverContent className="text-[14px]">Kodi HS klasifikon mallin për doganën.</PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Menu<ChevronDown aria-hidden /></Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Libri i adresave</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Magazina Tiranë</DropdownMenuItem>
              <DropdownMenuItem>Zyra Prishtinë</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="outline" size="icon"><Info aria-hidden /><span className="sr-only">Info</span></Button></TooltipTrigger>
            <TooltipContent>Tooltip</TooltipContent>
          </Tooltip>
          <Button variant="outline" onClick={() => toast('Adresa u ruajt.')}>Toast</Button>
        </Block>

        <Block title="Tabs, accordion, carousel">
          <Tabs defaultValue="cm" className="w-72">
            <TabsList><TabsTrigger value="cm">cm</TabsTrigger><TabsTrigger value="in">in</TabsTrigger></TabsList>
            <TabsContent value="cm" className="pt-3 text-[14px]">Centimetra</TabsContent>
            <TabsContent value="in" className="pt-3 text-[14px]">Inç</TabsContent>
          </Tabs>
          <Accordion type="single" collapsible className="w-full max-w-md border-t border-mist">
            <AccordionItem value="a"><AccordionTrigger>Çfarë është pesha vëllimore?</AccordionTrigger><AccordionContent>Hapësira që zë malli, e kthyer në kg.</AccordionContent></AccordionItem>
            <AccordionItem value="b"><AccordionTrigger>Si e ndjek dërgesën?</AccordionTrigger><AccordionContent>Me numrin e gjurmimit.</AccordionContent></AccordionItem>
          </Accordion>
          <Carousel label="Shembull" className="w-full max-w-md">
            <CarouselContent>
              {[1, 2, 3].map((n) => <CarouselItem key={n}><div className="flex h-32 items-center justify-center rounded-[10px] bg-nardo text-white">Slide {n}</div></CarouselItem>)}
            </CarouselContent>
            <div className="mt-3 flex gap-2"><CarouselPrevious /><CarouselNext /></div>
          </Carousel>
        </Block>

        <Block title="Statuset, badge, progress, skeleton">
          {STATUS_KEYS.map((s) => <StatusBadge key={s} status={s} />)}
          <Separator className="my-2 w-full" />
          <Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="outline">Outline</Badge><Badge variant="success">Success</Badge><Badge variant="danger">Danger</Badge><Badge variant="signal">Signal</Badge>
          <div className="w-full max-w-md"><Progress value={60} aria-label="Ecuria" /></div>
          <div className="grid w-full max-w-md gap-2"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4" /><Skeleton className="h-4 w-3/4" /></div>
        </Block>

        <Block title="Tabela">
          <Table>
            <TableHeader><TableRow><TableHead>Numri</TableHead><TableHead>Rruga</TableHead><TableHead className="text-right">Pesha</TableHead></TableRow></TableHeader>
            <TableBody>
              <TableRow><TableCell className="font-mono">DRG-2026-000101</TableCell><TableCell>Prishtinë → Durrës</TableCell><TableCell className="text-right font-mono num">736 kg</TableCell></TableRow>
              <TableRow><TableCell className="font-mono">DRG-2026-000102</TableCell><TableCell>Shangai → Durrës</TableCell><TableCell className="text-right font-mono num">1 FCL</TableCell></TableRow>
            </TableBody>
          </Table>
        </Block>

        <Block title="Notch dhe Glass">
          <div className="relative mt-8 h-40 w-full overflow-visible rounded-b-[10px] bg-ink">
            <Notch direction="up" fill="var(--color-ink)" />
            <p className="p-6 text-white">Notch: skaji i seksionit</p>
          </div>
          <Notch variant="panel" fill="var(--color-nardo-deep)" className="dark w-full max-w-md text-white" contentClassName="p-6">
            <p className="text-eyebrow text-white/80">Paneli me notch</p>
            <p className="mt-2 text-[3rem] leading-none num">32 kg</p>
          </Notch>
          <div className="relative flex h-56 w-full items-center justify-center gap-4 overflow-hidden rounded-[10px] bg-[url('/stills/terminal.webp')] bg-cover bg-center p-6">
            <Glass tint="dark" className="rounded-[10px] p-5">Glass i errët · tekst i bardhë</Glass>
            <Glass tint="light" className="rounded-[10px] p-5">Glass i çelët · tekst ink</Glass>
          </div>
        </Block>

        <Block title="IsoBox">
          <IsoBox length="120" width="80" height="100" size={260} className="w-72 rounded-[10px] bg-white p-4" />
          <IsoBox length="60" width="40" height="40" size={260} className="w-72 rounded-[10px] bg-white p-4" />
          <IsoBox length="" width="" height="" className="w-72 rounded-[10px] bg-white p-4" />
        </Block>
      </div>
    </div>
  )
}
