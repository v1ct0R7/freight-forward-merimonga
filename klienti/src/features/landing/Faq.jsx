import { useTranslation } from 'react-i18next'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/shadcn/accordion'
import { PROHIBITED_GOODS } from '@/config/services'

const ITEMS = ['volumetric', 'prohibited', 'insurance', 'customs', 'times', 'tracking']

export function Faq() {
  const { t } = useTranslation()
  return (
    <section id="pyetje" data-nav-theme="light" className="scroll-mt-24 bg-fog" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pt-32 pb-28 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-40 lg:pb-36">
        <h2 id="faq-title" className="text-section">{t('landing.faq.title')}</h2>
        <Accordion type="single" collapsible className="border-t border-mist">
          {ITEMS.map((id) => (
            <AccordionItem key={id} value={id}>
              <AccordionTrigger>{t(`landing.faq.items.${id}.q`)}</AccordionTrigger>
              <AccordionContent>
                <p className="measure">{t(`landing.faq.items.${id}.a`)}</p>
                {id === 'prohibited' && PROHIBITED_GOODS.length > 0 && (
                  <>
                    <p className="mt-3">{t('landing.faq.items.prohibited.list')}</p>
                    <ul className="mt-2 list-disc pl-5">{PROHIBITED_GOODS.map((g) => <li key={g}>{g}</li>)}</ul>
                  </>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
