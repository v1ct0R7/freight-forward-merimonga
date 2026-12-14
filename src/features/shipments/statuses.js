import { FileText, Hourglass, Receipt, CircleCheck, PackageCheck, Truck, Landmark, Navigation, CircleCheckBig, TriangleAlert, CircleX } from 'lucide-react'

/** Every status has text, an icon and a colour: never colour alone. */
export const STATUSES = {
  draft: { icon: FileText, cls: 'bg-mist text-ink', progress: 0 },
  awaiting_quote: { icon: Hourglass, cls: 'bg-mist text-ink', progress: 5 },
  quote_ready: { icon: Receipt, cls: 'bg-mist text-signal-deep', progress: 10 },
  confirmed: { icon: CircleCheck, cls: 'bg-ink text-white', progress: 20 },
  picked_up: { icon: PackageCheck, cls: 'bg-ink text-white', progress: 35 },
  in_transit: { icon: Truck, cls: 'bg-signal text-ink', progress: 60 },
  in_customs: { icon: Landmark, cls: 'bg-graphite text-white', progress: 75 },
  out_for_delivery: { icon: Navigation, cls: 'bg-signal text-ink', progress: 90 },
  delivered: { icon: CircleCheckBig, cls: 'bg-success text-white', progress: 100 },
  delayed: { icon: TriangleAlert, cls: 'bg-danger text-white', progress: 60 },
  cancelled: { icon: CircleX, cls: 'bg-mist text-nardo-deep line-through', progress: 0 },
}
export const STATUS_KEYS = Object.keys(STATUSES)
