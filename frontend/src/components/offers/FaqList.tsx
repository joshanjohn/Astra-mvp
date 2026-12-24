import { MaterialIcon } from '../ui/MaterialIcon';

/** Questions as native disclosure widgets: keyboard-ready, and the answers stay in the HTML for search. */
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-border-sand border-y border-border-sand">
      {items.map(({ q, a }) => (
        <details key={q} className="group py-1">
          <summary className="flex items-center justify-between gap-4 cursor-pointer list-none min-h-[56px] py-3 font-title-lg text-[19px] leading-7 text-on-surface [&::-webkit-details-marker]:hidden">
            <h3 className="font-[inherit] text-[inherit]">{q}</h3>
            <MaterialIcon name="expand_more" className="text-[22px] text-primary shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="faq-answer pb-space-md pr-10 font-body-md text-body-md text-on-surface-variant max-w-[70ch]">{a}</p>
        </details>
      ))}
    </div>
  );
}
