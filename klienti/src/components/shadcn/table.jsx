import { cn } from '@/lib/utils'

function Table({ className, ...props }) {
  return (
    <div data-slot="table-container" data-lenis-prevent className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn('w-full caption-bottom text-[15px]', className)} {...props} />
    </div>
  )
}
const TableHeader = ({ className, ...p }) => <thead className={cn('[&_tr]:border-b', className)} {...p} />
const TableBody = ({ className, ...p }) => <tbody className={cn('[&_tr:last-child]:border-0', className)} {...p} />
const TableFooter = ({ className, ...p }) => <tfoot className={cn('border-t font-medium', className)} {...p} />
const TableRow = ({ className, ...p }) => <tr className={cn('border-b border-mist transition-colors hover:bg-fog/60 data-[state=selected]:bg-mist', className)} {...p} />
const TableHead = ({ className, ...p }) => <th className={cn('h-11 px-3 text-left align-middle text-eyebrow font-normal whitespace-nowrap text-nardo-deep', className)} {...p} />
const TableCell = ({ className, ...p }) => <td className={cn('px-3 py-3 align-middle', className)} {...p} />
const TableCaption = ({ className, ...p }) => <caption className={cn('mt-4 text-sm text-muted-foreground', className)} {...p} />

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
